#!/usr/bin/env python3
"""Continue T009: continuous row coverage with seams between photographic dots.

This is an offline candidate, not an accepted preparation. Parameters from the
saved seam assessment are explicit input. Every donor samples the preserved original;
the polar strip is an inspection/measurement reference only.
"""

import argparse
import json
import math
from pathlib import Path
import statistics

from PIL import Image, ImageDraw

from retouch import ROOT, HERE, WIDTH, module, smooth, lerp, gray, correlation, sample_gray


def main(recipe_dir, output, normalize=False, right_donors=False):
    output.mkdir(parents=True, exist_ok=False)
    prior = HERE.parent / "player-retouch-v3"
    prep = module("prep", ROOT / "tools/record-pickup-study/prepare-turntable.py")
    calibration = module("calibration", HERE.parent / "player-fit-v2/calibrate-player.py")
    sampling = module("sampling", prior / "assess-retouch.py")
    fit = json.loads((prior / "fit.json").read_text())
    rows = json.loads((recipe_dir / "seam-retouch.json").read_text())["patches"]
    player = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    source = player.load()
    # Boundaries measured in dark inter-row gaps. The full angular mask continues
    # across every radial seam, so no illuminated source pixels survive there.
    sectors = [("blue", 676, 757, 650, 785), ("red", 1564, 1688, 1525, 1730)]
    centres = [594.5, 606.5, 619.5, 631.5]
    seams = [600.5, 613, 625]

    if right_donors:
        strip = Image.open(prior / "remeasured-polar.png").convert("L")
        pixels = strip.load()
        for row in [r for r in rows if r["sector"] == "blue"]:
            left, right = row["columns"]
            low, high = row["radii"]
            coordinates = [[(x, y) for x in xx
                            for y in range(low - 565 + 1, high - 565 - 1, 2)]
                           for xx in [range(left - 32, left - 12, 2),
                                      range(right + 12, right + 32, 2)]]
            targets = [[pixels[x, y] for x, y in points] for points in coordinates]
            candidates = []
            for shift in range(180, 451):
                scores = [correlation(values, [pixels[x + shift, y] for x, y in points])
                          for values, points in zip(targets, coordinates)]
                candidates.append((min(scores), shift))
            _, base_shift = max(candidates)
            for endpoint, target, points in zip(row["endpoints"], targets, coordinates):
                options = []
                for dx in range(-12, 13):
                    shift = base_shift + dx / 8
                    for sy in range(-8, 9):
                        dy = sy / 4
                        donor = [sample_gray(pixels, x + shift, y + dy) for x, y in points]
                        options.append((correlation(target, donor), shift, dy, donor))
                score, shift, dy, donor = max(options, key=lambda item: item[0])
                gain = math.sqrt(statistics.pvariance(target) / max(1, statistics.pvariance(donor)))
                endpoint.update({"shift": shift, "radialShift": dy, "gain": gain,
                                 "bias": statistics.mean(target) - gain * statistics.mean(donor),
                                 "correlation": score})

    if normalize:
        strip = Image.open(prior / "remeasured-polar.png").convert("L")
        pixels = strip.load()
        for name, left, right, _, _ in sectors:
            selected = [row for row in rows if row["sector"] == name]
            for row, centre in zip(selected, centres):
                for side, endpoint in enumerate(row["endpoints"]):
                    edge = left - 35 if side == 0 else right + 35
                    coordinates = [(x, y) for x in range(edge - 24, edge + 25)
                                   for y in range(round(centre - 565) - 5,
                                                  round(centre - 565) + 6)]
                    target = sorted(pixels[x, y] for x, y in coordinates)
                    donor = sorted(pixels[round(x + endpoint["shift"]),
                                          round(y + endpoint["radialShift"])]
                                   for x, y in coordinates)
                    lo, hi = round(len(target) * .1), round(len(target) * .95)
                    gain = (target[hi] - target[lo]) / max(1, donor[hi] - donor[lo])
                    endpoint["gain"] = gain
                    endpoint["bias"] = target[lo] - gain * donor[lo]

    def sample(column, radius):
        angle = column / WIDTH * 2 * math.pi
        x, y = calibration.point(fit["inversePlaneToSource"],
                                 650 + radius * math.cos(angle),
                                 650 + radius * math.sin(angle))
        return gray(sampling.sample(source, x, y))

    def row_value(row, column, radius):
        left, right = row["columns"]
        t = min(1, max(0, (column - left) / (right - left)))
        a, b = row["endpoints"]
        shift = lerp(a["shift"], b["shift"], t)
        dy = lerp(a["radialShift"], b["radialShift"], t)
        gain = lerp(a["gain"], b["gain"], t)
        bias = lerp(a["bias"], b["bias"], t)
        return min(255, max(0, sample(column + shift, radius + dy) * gain + bias))

    def repair(column, radius, original):
        for name, left, right, ref_left, ref_right in sectors:
            if not left - 8 <= column <= right + 8:
                continue
            selected = [row for row in rows if row["sector"] == name]
            index = sum(radius > seam for seam in seams)
            donor = row_value(selected[index], column, radius)
            # Blend two complete, registered donor fields only in the dark gap.
            # Unlike V4, this never blends an original illuminated radial seam.
            for i, seam in enumerate(seams):
                if abs(radius - seam) <= .75:
                    t = smooth((radius - seam + .75) / 1.5)
                    donor = lerp(row_value(selected[i], column, radius),
                                 row_value(selected[i + 1], column, radius), t)
            t = min(1, max(0, (column - left) / (right - left)))
            rail = lerp(sample(ref_left, radius), sample(ref_right, radius), t)
            row_weight = smooth((radius - 588) / 2) * smooth((638 - radius) / 2)
            donor = lerp(rail, donor, row_weight)
            weight = smooth(min((column - left + 8) / 8, (right + 8 - column) / 8))
            weight *= smooth((radius - 568) / 4) * smooth((645 - radius) / 2)
            original = lerp(original, donor, weight)
        return min(255, max(0, original))

    strip = Image.open(prior / "remeasured-polar.png").convert("L")
    trial = strip.copy()
    src, dst = strip.load(), trial.load()
    for _, left, right, _, _ in sectors:
        for x in range(left - 8, right + 9):
            for y in range(3, 81):
                dst[x, y] = round(repair(x, y + 565, src[x, y]))
    trial.save(output / "continuous-polar.png")
    for name, left, right in [("red", 1480, 1800), ("blue", 560, 830)]:
        board = Image.new("RGB", ((right - left) * 3, 618), "#171717")
        draw = ImageDraw.Draw(board)
        for i, (label, im) in enumerate([("Source grayscale", strip),
                                        ("Continuous source-donor row coverage", trial)]):
            draw.text((5, i * 309 + 5), label, fill="white")
            board.paste(im.crop((left, 0, right, 95)).resize(
                ((right - left) * 3, 285), Image.Resampling.NEAREST), (0, i * 309 + 24))
        board.save(output / f"{name}-continuous-comparison-3x.png")
    plane = prep.transform(player, (1300, 1300), fit["inversePlaneToSource"])
    dst = plane.load()
    for y in range(1300):
        for x in range(1300):
            radius = math.hypot(x - 650, y - 650)
            if 568 <= radius <= 645:
                column = math.atan2(y - 650, x - 650) % (2 * math.pi) / (2 * math.pi) * WIDTH
                value = round(repair(column, radius, gray(dst[x, y])))
                dst[x, y] = (value, value, value, dst[x, y][3])
    plane.putalpha(prep.circular_mask(plane.size, (650, 650), 644, 1))
    plane.save(output / "platter-continuous-v4.png", compress_level=6)
    (output / "continuous-retouch.json").write_text(json.dumps({
        "revision": "player-continuous-v4", "patches": rows, "sectors": sectors,
        "radialSeams": seams, "rowCentres": centres, "polarWidth": WIDTH,
        "rowQuantileNormalization": normalize,
        "blueRightSideDonors": right_donors,
        "method": "Continuous source-only donors through radial gaps; boundary phase/tone from seam-retouch input; original sampled once for each donor."}, indent=2) + "\n")
    print("continuous-retouch.ok sectors=2 dot-rows=8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recipe-dir", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--normalize", action="store_true")
    parser.add_argument("--right-donors", action="store_true")
    args = parser.parse_args()
    main(args.recipe_dir, args.output, args.normalize, args.right_donors)
