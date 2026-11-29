#!/usr/bin/env python3
"""Assess independently registered photographic dot rows; diagnostic, not a recipe."""

import argparse
import json
import math
from pathlib import Path
import statistics

from PIL import Image, ImageDraw

from importlib.util import module_from_spec, spec_from_file_location


ROOT = Path(__file__).resolve().parents[6]


def module(name, path):
    spec = spec_from_file_location(name, path)
    result = module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def correlation(a, b):
    ma, mb = statistics.mean(a), statistics.mean(b)
    da, db = [v-ma for v in a], [v-mb for v in b]
    return sum(x*y for x, y in zip(da, db))/max(1, math.sqrt(sum(x*x for x in da)*sum(y*y for y in db)))


def assess(source_dir, output):
    output.mkdir(parents=True, exist_ok=False)
    strip = Image.open(source_dir / "remeasured-polar.png").convert("L")
    width, height = strip.size
    src = strip.load()
    result = strip.copy()
    dst = result.load()
    report = []
    # Separate all four dot rows and two metallic rails. The radius spans use
    # the dark gaps between photographed rows; no authored replacement texture.
    rows = [(9, 23), (23, 34), (34, 45), (45, 55), (55, 69), (69, 80)]
    for name, angles in [("blue", (58, 67)), ("red", (138, 150))]:
        left, right = [round(v/360*width) for v in angles]
        for y0, y1 in rows:
            ranks = []
            indices = [(x, y) for x in list(range(left-32, left+4, 2))+list(range(right-4, right+32, 2))
                       for y in range(y0, y1, 2)]
            target = [src[x, y] for x, y in indices]
            # Nearby non-illuminated donors only. Choose one shift per row to
            # preserve periodic phase at both boundaries, then inspect all seams.
            for shift in range(-520, 521):
                if abs(shift) < right-left+70:
                    continue
                donor_angles = ((left+shift-32)/width*360, (right+shift+32)/width*360)
                if any(lo <= donor_angles[1] and hi >= donor_angles[0]
                       for lo, hi in [(54, 71), (134, 154)]):
                    continue
                donor = [src[(x+shift) % width, y] for x, y in indices]
                ranks.append((correlation(target, donor), shift))
            score, shift = max(ranks)
            # Fit the donor's black/white range against both unaffected edges.
            donor_values = [src[(x+shift) % width, y] for x, y in indices]
            mt, md = statistics.mean(target), statistics.mean(donor_values)
            gain = math.sqrt(statistics.pvariance(target)/max(1, statistics.pvariance(donor_values)))
            offset = mt-gain*md
            report.append({"sector": name, "radii": [565+y0, 565+y1],
                           "shiftPixels": shift, "correlation": score, "gain": gain, "offset": offset})
            for x in range(left-12, right+13):
                weight = min(1, (x-left+12)/12, (right+12-x)/12)
                weight = weight*weight*(3-2*weight)
                for y in range(y0, y1):
                    value = max(0, min(255, src[(x+shift) % width, y]*gain+offset))
                    dst[x, y] = round(src[x, y]*(1-weight)+value*weight)
        board = Image.new("RGB", (right-left+140, 3*(height+24)), "#191919")
        labels = ImageDraw.Draw(board)
        for row, (label, image) in enumerate([
                ("Source grayscale", strip),
                ("Local tone - rejected", Image.open(source_dir / "corrected-polar.png")),
                ("Independent photographic row donors", result)]):
            labels.text((4, row*(height+24)+5), label, fill="white")
            board.paste(image.crop((left-70, 0, right+70, height)).convert("RGB"), (0, row*(height+24)+24))
        board.save(output / f"{name}-row-comparison.png")
    result.save(output / "row-donor-polar.png")
    (output / "row-donors.json").write_text(json.dumps(report, indent=2)+"\n")
    # A 12-pose offline comparison tests the newly measured projection's coverage.
    # Sampling a diagnostic polar strip adds a resample; not a production export.
    prep = module("prep", ROOT / "tools/record-pickup-study/prepare-turntable.py")
    fit = json.loads((source_dir / "fit.json").read_text())
    player = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    plane = prep.transform(player, (1300, 1300), fit["inversePlaneToSource"])
    polar_pixels = result.load()
    pixels = plane.load()
    for y in range(1300):
        for x in range(1300):
            radius = math.hypot(x-650, y-650)
            if 574 <= radius < 645:
                sx = math.atan2(y-650, x-650)%(2*math.pi)/(2*math.pi)*width
                sy = radius-565
                ix, iy = math.floor(sx), math.floor(sy)
                fx, fy = sx-ix, sy-iy
                value = round(sum(polar_pixels[(ix+dx)%width, iy+dy]*wx*wy
                                  for dx, wx in [(0, 1-fx), (1, fx)]
                                  for dy, wy in [(0, 1-fy), (1, fy)]))
                pixels[x, y] = (value, value, value, 255)
    plane.putalpha(prep.circular_mask(plane.size, (650, 650), 644, 1))
    plane.save(output / "diagnostic-platter.png")
    record = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/photo-1-r1.png")
    scale = 1024/575
    mounted = prep.transform(record, plane.size, [scale, 0, 1102-650*scale, 0, scale, 1102-650*scale, 0, 0, 1])
    plane = Image.alpha_composite(plane, mounted)
    cap = Image.new("RGBA", player.size)
    mask = Image.new("L", player.size)
    ImageDraw.Draw(mask).ellipse((802, 965, 835, 1002), fill=255)
    cap.paste(player, (0, 0), mask)
    board = Image.new("RGB", (2000, 1500), "#171717")
    labels = ImageDraw.Draw(board)
    crops = Image.new("RGB", (900, 1320), "#171717")
    crop_labels = ImageDraw.Draw(crops)
    for index, angle in enumerate(range(0, 360, 30)):
        t = math.radians(-angle)
        c, s = math.cos(t), math.sin(t)
        turn = [c, -s, 650-c*650+s*650, s, c, 650-s*650-c*650, 0, 0, 1]
        layer = prep.transform(plane, player.size, prep.multiply(turn, fit["forwardSourceToPlane"]))
        scene = Image.new("RGBA", player.size, "#171717")
        for item in [player, layer, cap]:
            scene.alpha_composite(item)
        thumbnail = scene.crop((130, 320, 1860, 1690)).resize((500, 396), Image.Resampling.LANCZOS)
        board.paste(thumbnail, (index%4*500, index//4*500+30))
        labels.text((index%4*500+12, index//4*500+8), f"V3 diagnostic / {angle} degrees", fill="white")
        if angle % 90 == 0:
            row = angle//90
            for column, box in enumerate([(210, 1230, 510, 1530), (960, 1410, 1260, 1710), (670, 280, 970, 580)]):
                crops.paste(scene.crop(box), (column*300, row*330+25))
            crop_labels.text((8, row*330+5), f"{angle} degrees: fixed red / blue / top crops", fill="white")
    board.save(output / "full-turn-contact-sheet.png")
    crops.save(output / "full-turn-source-scale.png")
    print("row-donor-assessment.ok rows=12 poses=12")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    assess(args.source, args.output)
