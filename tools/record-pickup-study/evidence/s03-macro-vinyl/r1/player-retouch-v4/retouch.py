#!/usr/bin/env python3
"""T009 manual row masks, source-only registration and direct photographic sampling."""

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
# Manual masks follow complete dot rows, with boundaries in dark gaps. V3 cut
# through the bottom dots. Each row's illuminated span ends between whole dots.
PATCHES = [
    ("blue", 573, 587, 680, 735),
    ("blue", 587, 599, 680, 748),
    ("blue", 599, 614, 683, 756),
    ("blue", 614, 624, 688, 746),
    ("blue", 624, 639, 685, 756),
    ("blue", 639, 645, 685, 749),
    ("red", 573, 587, 1560, 1695),
    ("red", 587, 599, 1575, 1668),
    ("red", 599, 614, 1570, 1665),
    ("red", 614, 624, 1575, 1670),
    ("red", 624, 639, 1574, 1680),
    ("red", 639, 645, 1570, 1690),
]


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def lerp(a, b, t):
    return a*(1-t)+b*t


def smooth(x):
    x = min(1, max(0, x))
    return x*x*(3-2*x)


def gray(rgb):
    return .299*rgb[0]+.587*rgb[1]+.114*rgb[2]


def correlation(a, b):
    ma, mb = statistics.mean(a), statistics.mean(b)
    aa, bb = [v-ma for v in a], [v-mb for v in b]
    return sum(x*y for x, y in zip(aa, bb))/max(1, math.sqrt(sum(x*x for x in aa)*sum(y*y for y in bb)))


def sample_gray(pixels, x, y):
    ix, iy = math.floor(x), math.floor(y)
    fx, fy = x-ix, y-iy
    return sum(pixels[(ix+dx)%WIDTH, iy+dy]*wx*wy
               for dx, wx in [(0, 1-fx), (1, fx)] for dy, wy in [(0, 1-fy), (1, fy)])


def main(output):
    output.mkdir(parents=True, exist_ok=False)
    prior = HERE.parent / "player-retouch-v3"
    strip = Image.open(prior / "remeasured-polar.png").convert("L")
    src = strip.load()
    rows = []
    for sector, r0, r1, left, right in PATCHES:
        # Register each boundary independently in unaffected photographic pixels.
        # Interpolate the subpixel phase through the masked row, retaining dot
        # count and eliminating the whole-sector fixed-offset seam.
        edges = [list(range(left-24, left+2, 2)), list(range(right-2, right+24, 2))]
        yy = range(r0-565+1, r1-565-1, 2)
        profiles = [[src[x, y] for x in xx for y in yy] for xx in edges]
        ranks = []
        for offset in range(-440, 441):
            if abs(offset) < right-left+100:
                continue
            low, high = left+offset-28, right+offset+28
            if any(low < hi and high > lo for lo, hi in [(610, 800), (1510, 1750)]):
                continue
            scores = [correlation(values, [src[(x+offset)%WIDTH, y] for x in xx for y in yy])
                      for xx, values in zip(edges, profiles)]
            ranks.append((min(scores), offset))
        _, offset = max(ranks)
        endpoints = []
        for xx, values in zip(edges, profiles):
            choices = []
            for step in range(-12, 13):
                shift = offset+step/8
                donor = [sample_gray(src, x+shift, y) for x in xx for y in yy]
                choices.append((correlation(values, donor), shift, donor))
            score, shift, donor = max(choices, key=lambda entry: entry[0])
            gain = math.sqrt(statistics.pvariance(values)/max(1, statistics.pvariance(donor)))
            bias = statistics.mean(values)-gain*statistics.mean(donor)
            endpoints.append({"shift": shift, "gain": gain, "bias": bias, "correlation": score})
        rows.append({"sector": sector, "radii": [r0, r1], "columns": [left, right],
                     "endpoints": endpoints})
    (output / "manual-retouch.json").write_text(json.dumps({
        "revision": "player-retouch-v4", "polarWidth": WIDTH, "patches": rows,
        "radialFeather": 1, "angularFeatherColumns": 3,
        "method": "Manually bounded whole dot rows; independently registered source-donor phase and tone at both endpoints; direct original-source sample per repaired pixel."}, indent=2)+"\n")

    def repair(column, radius, original, donor_sample):
        for row in rows:
            r0, r1 = row["radii"]
            left, right = row["columns"]
            if r0 <= radius <= r1 and left-3 <= column <= right+3:
                t = min(1, max(0, (column-left)/(right-left)))
                a, b = row["endpoints"]
                shift = lerp(a["shift"], b["shift"], t)
                gain = lerp(a["gain"], b["gain"], t)
                bias = lerp(a["bias"], b["bias"], t)
                donor = max(0, min(255, donor_sample(column+shift, radius)*gain+bias))
                weight = smooth(min(radius-r0, r1-radius))*smooth(min((column-left+3)/3, (right+3-column)/3))
                original = lerp(original, donor, weight)
        return original

    trial = strip.copy()
    pixels = trial.load()
    for row in rows:
        r0, r1 = row["radii"]
        left, right = row["columns"]
        for x in range(left-3, right+4):
            for y in range(r0-565, r1-565+1):
                pixels[x, y] = round(repair(x, y+565, src[x, y], lambda u, r: sample_gray(src, u, r-565)))
    trial.save(output / "manual-polar.png")
    for name, left, right in [("red", 1480, 1800), ("blue", 560, 830)]:
        board = Image.new("RGB", ((right-left)*3, (95*3+24)*2), "#171717")
        draw = ImageDraw.Draw(board)
        for index, (label, image) in enumerate([("Source grayscale", strip), ("V4 whole-row retouch", trial)]):
            draw.text((5, index*309+5), label, fill="white")
            board.paste(image.crop((left, 0, right, 95)).resize(((right-left)*3, 285), Image.Resampling.NEAREST), (0, index*309+24))
        board.save(output / f"{name}-comparison-3x.png")

    prep = module("prep", ROOT / "tools/record-pickup-study/prepare-turntable.py")
    calibration = module("calibration", HERE.parent / "player-fit-v2/calibrate-player.py")
    sampling = module("sampling", prior / "assess-retouch.py")
    fit = json.loads((prior / "fit.json").read_text())
    player = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    source = player.load()
    plane = prep.transform(player, (1300, 1300), fit["inversePlaneToSource"])
    dst = plane.load()

    def donor_sample(column, radius):
        t = column/WIDTH*2*math.pi
        x, y = calibration.point(fit["inversePlaneToSource"], 650+radius*math.cos(t), 650+radius*math.sin(t))
        return gray(sampling.sample(source, x, y))

    for y in range(1300):
        for x in range(1300):
            radius = math.hypot(x-650, y-650)
            if 573 <= radius <= 645:
                column = math.atan2(y-650, x-650)%(2*math.pi)/(2*math.pi)*WIDTH
                value = round(repair(column, radius, gray(dst[x, y]), donor_sample))
                dst[x, y] = (value, value, value, dst[x, y][3])
    plane.putalpha(prep.circular_mask(plane.size, (650, 650), 644, 1))
    plane.save(output / "platter-manual-v4.png", compress_level=6)
    print("manual-retouch.ok masks=12 original-source-sampling=true")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    main(parser.parse_args().output)
