#!/usr/bin/env python3
"""Record the owner-selected existing V3 result and measured static-scene inputs."""

import argparse
import copy
import json
import math
from pathlib import Path
import statistics

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "tools/record-pickup-study/assets/turntable"
EVIDENCE = ROOT / "tools/record-pickup-study/evidence/s03-macro-vinyl/r1/player-retouch-v3"


def promote(output):
    if output.exists():
        raise ValueError("destination.not-fresh")
    recipe = json.loads((ASSETS / "preparation-r1.json").read_text())
    fit = json.loads((EVIDENCE / "fit.json").read_text())
    recipe["revision"] = "preparation-r2-v3-accepted"
    recipe["reviewStatus"] = "reviewed"
    recipe["ownerAcceptance"] = {
        "date": "2026-11-28",
        "decision": "Use the best existing attempt; acceptable with later edits if visually bothersome.",
        "selected": "V3 row-donor full-turn comparison",
        "knownTradeoffs": "Residual tonal differences and shortened/doubled boundary dots; extra polar resampling.",
        "scope": "Prepared visual candidate; static study through T020. Phone and integrated motion review pending.",
    }
    recipe["evidence"] = ["../../evidence/s03-macro-vinyl/r1/README.md#owner-acceptance-and-preparation-exit"]
    photo, rim = recipe["preparations"]
    photo["reviewStatus"] = "reviewed"
    rim.update({
        "revision": "platter-neutral-r2-v3", "reviewStatus": "reviewed",
        "repairMasks": [], "repairDonors": [],
        "sourceLandmarks": "../../evidence/s03-macro-vinyl/r1/player-retouch-v3/fit.json",
        "fit": {"kind": "projective", "direction": "output-to-source",
                "matrix": fit["inversePlaneToSource"], "forwardMatrix": fit["forwardSourceToPlane"],
                "independentResidual": {"rms": fit["withheldRms"], "maxAbs": fit["withheldMaxAbs"]},
                "decision": fit["method"]},
        "neutralization": {"kind": "rim-polar-rows", "innerRadius": 574,
                           "polarWidth": 4050, "polarInner": 565, "polarHeight": 95,
                           "rows": json.loads((EVIDENCE / "row-donors.json").read_text()),
                           "note": "Exact V3 photographic row-donor method; owner-accepted defects and extra resampling."},
        "evidence": recipe["evidence"] + ["../../evidence/s03-macro-vinyl/r1/player-retouch-v3/README.md"],
    })
    rim["outputs"][0]["path"] = "platter-neutral-r2.png"
    rim["export"]["interpolation"] = "V3 bicubic plane, bilinear source polar sample and bilinear polar round trip"

    # Independently measure the opaque perimeter in Photo 2 about its visible
    # spindle aperture; retain every ray and the actual transparent exterior.
    photo2 = Image.open(ASSETS / "photo-2-source.png").convert("RGBA")
    pivot = [499, 501]
    alpha = photo2.getchannel("A")
    measurements = []
    for angle in range(0, 360, 5):
        t = math.radians(angle)
        points = [(r / 4, round(pivot[0]+r/4*math.cos(t)), round(pivot[1]+r/4*math.sin(t)))
                  for r in range(1800, 1980)]
        radius = max(r for r, x, y in points if 0 <= x < 1000 and 0 <= y < 1000 and alpha.getpixel((x, y)))
        measurements.append({"angle": angle, "radius": radius})
    radius = statistics.mean(p["radius"] for p in measurements)
    photo2_registration = {
        "pivot": pivot, "radius": radius, "orientationDegrees": 0,
        "method": "Visible spindle aperture centre at source scale, uncertainty 1px; 72 alpha-boundary rays at quarter-pixel radial steps.",
        "rms": math.sqrt(statistics.mean((p["radius"]-radius)**2 for p in measurements)),
        "maxAbs": max(abs(p["radius"]-radius) for p in measurements),
        "alphaBounds": list(alpha.getbbox()), "labelCentreOpaque": alpha.getpixel(tuple(pivot)) == 255,
        "rays": measurements,
        "decision": "Uniform mount at measured aperture; preserve white label and all existing pixels. No correction or crop.",
    }
    for source_id, name, registration in [
        ("photo-2", "photo-2-source.png", photo2_registration),
        ("player", "player-source.webp", {"pivot": [818, 982], "coordinates": "unmodified player source"}),
    ]:
        source = next(s for s in recipe["sources"] if s["id"] == source_id)
        recipe["preparations"].append({
            "revision": name.rsplit(".", 1)[0], "sourceId": source_id,
            "purpose": "record" if source_id == "photo-2" else "fixed-player",
            "fit": {"kind": "copy"}, "registration": registration,
            "export": {"width": source["width"], "height": source["height"], "format": source["format"],
                       "interpolation": "none; byte-identical source copy"},
            "outputs": [{"path": name, "width": source["width"], "height": source["height"]}],
            "reviewStatus": "reviewed", "evidence": recipe["evidence"],
        })
    # Same original-pixel cap as the accepted full-turn contact sheet. The parked
    # arm and lamp housings lie outside the moving coverage and need no patches.
    hardware = {
        "revision": "hardware-r2", "sourceId": "player", "purpose": "fixed-occluder",
        "fit": {"kind": "identity", "direction": "output-to-source", "matrix": [1,0,0,0,1,0,0,0,1]},
        "crop": {"pivot": [1000,1000], "radius": 1000, "edgeFeatherPx": 0},
        "occluder": [[802,965,835,1002]],
        "registration": {"pivot": [818,982], "note": "Single original-pixel spindle cap in fixed player coordinates; covers both photographed apertures."},
        "export": {"width": 2000, "height": 2000, "format": "PNG", "mode": "RGBA", "interpolation": "identity source pixels"},
        "outputs": [{"path": "hardware-r2.png", "width": 2000, "height": 2000}],
        "reviewStatus": "reviewed", "evidence": recipe["evidence"],
    }
    recipe["preparations"].append(hardware)
    recipe["scene"] = {"playerExtent": [2000,2000], "playerPivot": [818,982],
                       "platterPlane": {"extent": [1300,1300], "pivot": [650,650], "radius": 644,
                                        "projection": fit["inversePlaneToSource"]},
                       "recordMount": {"radius": 575}, "photo2": copy.deepcopy(photo2_registration)}
    output.write_text(json.dumps(recipe, indent=2)+"\n")
    print(f"promotion.ok outputs=5 photo2-radius={radius:.3f} photo2-rms={photo2_registration['rms']:.3f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    promote(parser.parse_args().output)
