#!/usr/bin/env python3
"""Refine V4 whole-row repairs with overlapping dark-gap seams and local rails."""

import argparse
import importlib.util
import json
import math
from pathlib import Path
import statistics

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[6]
HERE = Path(__file__).resolve().parent
WIDTH = 4050


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def smooth(x):
    x = min(1, max(0, x))
    return x*x*(3-2*x)


def main(recipe_dir, output):
    output.mkdir(parents=True, exist_ok=False)
    old = HERE.parent / "player-retouch-v3"
    sampling = module("sampling", old / "assess-retouch.py")
    calibration = module("calibration", HERE.parent / "player-fit-v2/calibrate-player.py")
    prep = module("preparation", ROOT / "tools/record-pickup-study/prepare-turntable.py")
    row_math = module("row_math", HERE / "retouch.py")
    fit = json.loads((old / "fit.json").read_text())
    recipe = json.loads((recipe_dir / "manual-retouch.json").read_text())
    rows = [p for p in recipe["patches"] if p["radii"][0] not in [573, 639]]
    # Place angular edges in complete-dot gaps and overlap adjacent radial bands.
    bounds = {"blue": [(681, 748), (683, 744), (674, 750), (676, 751)],
              "red": [(1580, 1670), (1568, 1658), (1574, 1667), (1586, 1685)]}
    strip = Image.open(old / "remeasured-polar.png").convert("L")
    strip_pixels = strip.load()
    for sector in bounds:
        for row, angular, radial in zip([r for r in rows if r["sector"]==sector], bounds[sector],
                                        [(587, 600), (600, 614), (614, 626), (626, 640)]):
            row["columns"] = list(angular)
            row["radii"] = list(radial)
            for side, endpoint in enumerate(row["endpoints"]):
                edge = angular[side]
                xx = range(edge-28, edge-8, 2) if side==0 else range(edge+8, edge+28, 2)
                yy = range(radial[0]-565+1, radial[1]-565-1, 2)
                coordinates = [(x, y) for x in xx for y in yy]
                target = [strip_pixels[x, y] for x, y in coordinates]
                options = []
                for sx in range(-8, 9):
                    shift = endpoint["shift"]+sx/4
                    for sy in range(-16, 17):
                        dy = sy/4
                        donor = [row_math.sample_gray(strip_pixels, x+shift, y+dy) for x, y in coordinates]
                        options.append((row_math.correlation(target, donor), shift, dy, donor))
                score, shift, dy, donor = max(options, key=lambda p:p[0])
                gain = math.sqrt(statistics.pvariance(target)/max(1,statistics.pvariance(donor)))
                bias = statistics.mean(target)-gain*statistics.mean(donor)
                endpoint.update({"shift": shift, "radialShift": dy, "gain": gain,
                                 "bias": bias, "correlation": score})
    player = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    source = player.load()

    def sample(column, radius):
        t = column/WIDTH*2*math.pi
        x, y = calibration.point(fit["inversePlaneToSource"], 650+radius*math.cos(t), 650+radius*math.sin(t))
        rgb = sampling.sample(source, x, y)
        return .299*rgb[0]+.587*rgb[1]+.114*rgb[2]

    rails = [("blue", 678, 748, 650, 780), ("red", 1570, 1675, 1525, 1720)]

    def retouch(column, radius, original):
        for sector, left, right, dl, dr in rails:
            if not left-20 <= column <= right+20:
                continue
            t = min(1, max(0, (column-left)/(right-left)))
            weight = smooth(min((column-left+20)/20, (right+20-column)/20))
            radial = max(1-smooth((radius-586)/2), smooth((radius-638)/2))
            radial *= smooth((radius-567)/3)*smooth((645-radius)/2)
            # Neighboring photographic rail profiles; no artificial white stroke.
            donor = sample(dl, radius)*(1-t)+sample(dr, radius)*t
            original = original*(1-weight*radial)+donor*weight*radial
        total, repaired = 0, 0
        for row in rows:
            low, high = row["radii"]
            left, right = row["columns"]
            if not (low-1 <= radius <= high+1 and left-4 <= column <= right+4):
                continue
            t = min(1, max(0, (column-left)/(right-left)))
            a, b = row["endpoints"]
            shift = a["shift"]*(1-t)+b["shift"]*t
            gain = a["gain"]*(1-t)+b["gain"]*t
            bias = a["bias"]*(1-t)+b["bias"]*t
            dy = a["radialShift"]*(1-t)+b["radialShift"]*t
            value = min(255, max(0, sample(column+shift, radius+dy)*gain+bias))
            weight = smooth(min((radius-low+1)/2, (high+1-radius)/2))
            weight *= smooth(min((column-left+4)/4, (right+4-column)/4))
            total += weight
            repaired += value*weight
        if total:
            original = original*(1-min(1,total))+repaired/max(1,total)
        return min(255, max(0, original))

    plane = prep.transform(player, (1300, 1300), fit["inversePlaneToSource"])
    dst = plane.load()
    for y in range(1300):
        for x in range(1300):
            radius = math.hypot(x-650, y-650)
            if 567 <= radius <= 645:
                column = math.atan2(y-650, x-650)%(2*math.pi)/(2*math.pi)*WIDTH
                rgb = dst[x, y]
                value = round(retouch(column, radius, .299*rgb[0]+.587*rgb[1]+.114*rgb[2]))
                dst[x, y] = (value, value, value, rgb[3])
    plane.putalpha(prep.circular_mask(plane.size, (650, 650), 644, 1))
    plane.save(output / "platter-seams-v4.png", compress_level=6)
    trial = strip.copy()
    src, dst = strip.load(), trial.load()
    for _, left, right, _, _ in rails:
        for x in range(left-20, right+21):
            for y in range(2, 81):
                dst[x, y] = round(retouch(x, y+565, src[x, y]))
    trial.save(output / "seams-polar.png")
    for name, left, right in [("red", 1480, 1800), ("blue", 560, 830)]:
        board = Image.new("RGB", ((right-left)*3, 618), "#171717")
        draw = ImageDraw.Draw(board)
        for index, (label, image) in enumerate([("Source grayscale", strip), ("Overlapping dark-gap seams", trial)]):
            draw.text((5, index*309+5), label, fill="white")
            board.paste(image.crop((left, 0, right, 95)).resize(((right-left)*3, 285), Image.Resampling.NEAREST), (0, index*309+24))
        board.save(output / f"{name}-seams-comparison-3x.png")
    (output / "seam-retouch.json").write_text(json.dumps({"revision": "player-seams-v4", "patches": rows,
        "rails": rails, "method": "Whole-row donors with overlapping radial masks in dark gaps; photographic rail-profile interpolation; direct original sampling."}, indent=2)+"\n")
    print("seam-retouch.ok dot-rows=8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recipe-dir", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    main(args.recipe_dir, args.output)
