#!/usr/bin/env python3
"""Manually located individual-dot retouch with original-source donors and masks."""

import argparse
import importlib.util
import json
import math
from pathlib import Path
import statistics

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[6]
HERE = Path(__file__).resolve().parent
WIDTH = 4050
# Target centres measured on the illuminated-channel source map. Donors stay in
# the same photographed row. Bounds deliberately include whole edge/halo pixels.
DOTS = {
    "blue": [([693, 713, 736], 29.5, 9, 6, [669, 759, 782]),
             ([702, 729], 41.5, 12, 8, [668, 760]),
             ([684, 703, 721, 740], 54.5, 7, 6, [647, 665, 759, 777]),
             ([689, 712, 738], 66.5, 10, 7, [663, 764, 789])],
    "red": [([1592, 1614, 1637], 30, 9, 6, [1546, 1569, 1682]),
            ([1584, 1611, 1643], 42, 12, 8, [1551, 1673, 1703]),
            ([1584, 1602, 1620, 1640, 1658], 55, 7, 6, [1526, 1545, 1564, 1695, 1714]),
            ([1598, 1625, 1647], 67, 10, 7, [1547, 1573, 1699])],
}


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def smooth(x):
    x = min(1, max(0, x))
    return x*x*(3-2*x)


def main(output):
    output.mkdir(parents=True, exist_ok=False)
    old = HERE.parent / "player-retouch-v3"
    image = Image.open(old / "remeasured-polar.png").convert("RGB")
    base = image.convert("L")
    src = base.load()
    sampling = module("sampling", old / "assess-retouch.py")
    calibration = module("calibration", HERE.parent / "player-fit-v2/calibrate-player.py")
    prep = module("preparation", ROOT / "tools/record-pickup-study/prepare-turntable.py")
    fit = json.loads((old / "fit.json").read_text())
    source_image = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    original = source_image.load()

    def sample(column, radius):
        t = column/WIDTH*2*math.pi
        x, y = calibration.point(fit["inversePlaneToSource"], 650+radius*math.cos(t), 650+radius*math.sin(t))
        rgb = sampling.sample(original, x, y)
        return .299*rgb[0]+.587*rgb[1]+.114*rgb[2]

    patches = []
    for sector, rows in DOTS.items():
        channel = image.getchannel("B" if sector == "blue" else "R")
        pixels = channel.load()
        for targets, cy, rx, ry, donors in rows:
            for target, donor in zip(targets, donors):
                # Refine only the vertical centre inside the manually picked dot.
                # A local baseline removes illumination from centroid weighting.
                def centre(px):
                    values = [(x, y, pixels[x, y]) for x in range(px-4, px+5)
                              for y in range(round(cy)-4, round(cy)+5)]
                    low = min(v for _, _, v in values)
                    weights = [(x, y, max(0, v-low-15)) for x, y, v in values]
                    total = sum(v for _, _, v in weights)
                    return sum(y*v for _, y, v in weights)/total
                ty, dy = centre(target), centre(donor)
                patches.append({"sector": sector, "target": [target, ty], "donor": [donor, dy],
                                "radius": [rx, ry]})
    # Only the flat dark gaps receive low-frequency baseline repair. Photographic
    # donor pixels replace each damaged dot, with elliptical masks in those gaps.
    background = base.filter(ImageFilter.MinFilter(11)).filter(ImageFilter.GaussianBlur(3))
    dark = background.load()
    sectors = [("blue", 675, 750, 655, 780), ("red", 1578, 1653, 1548, 1693)]

    def retouch(column, radius, value):
        y = radius-565
        for name, left, right, ref_left, ref_right in sectors:
            if left-15 <= column <= right+15 and 573 <= radius <= 645:
                t = min(1, max(0, (column-left)/(right-left)))
                weight = smooth(min((column-left+15)/15, (right+15-column)/15))
                iy = min(94, max(0, round(y)))
                ix = min(WIDTH-1, max(0, round(column)))
                if 22 <= y <= 74:
                    target = dark[ref_left, iy]*(1-t)+dark[ref_right, iy]*t
                    value = max(0, value-(dark[ix, iy]-target)*weight)
                else:
                    # A rail has no dot phase. Copy the same-radius local metal
                    # from both adjacent sides and interpolate the illumination.
                    reference = sample(ref_left, radius)*(1-t)+sample(ref_right, radius)*t
                    value = value*(1-weight)+reference*weight
        for patch in patches:
            tx, ty = patch["target"]
            dx, dy = patch["donor"]
            rx, ry = patch["radius"]
            distance = math.sqrt(((column-tx)/rx)**2+((y-ty)/ry)**2)
            if distance < 1:
                weight = smooth((1-distance)/.25)
                donor = sample(column-tx+dx, radius-ty+dy)
                value = value*(1-weight)+donor*weight
        return min(255, max(0, value))

    trial = base.copy()
    dst = trial.load()
    for _, left, right, _, _ in sectors:
        for x in range(left-20, right+21):
            for y in range(8, 81):
                dst[x, y] = round(retouch(x, y+565, src[x, y]))
    trial.save(output / "dot-retouch-polar.png")
    for name, left, right in [("red", 1480, 1800), ("blue", 560, 830)]:
        board = Image.new("RGB", ((right-left)*3, 618), "#171717")
        draw = ImageDraw.Draw(board)
        for index, (label, im) in enumerate([("Source grayscale", base), ("Individual-dot manual retouch", trial)]):
            draw.text((5, index*309+5), label, fill="white")
            board.paste(im.crop((left, 0, right, 95)).resize(((right-left)*3, 285), Image.Resampling.NEAREST), (0, index*309+24))
        board.save(output / f"{name}-dots-comparison-3x.png")
    plane = prep.transform(source_image, (1300, 1300), fit["inversePlaneToSource"])
    dst = plane.load()
    for y in range(1300):
        for x in range(1300):
            radius = math.hypot(x-650, y-650)
            if 573 <= radius <= 645:
                column = math.atan2(y-650, x-650)%(2*math.pi)/(2*math.pi)*WIDTH
                rgb = dst[x, y]
                value = round(retouch(column, radius, .299*rgb[0]+.587*rgb[1]+.114*rgb[2]))
                dst[x, y] = (value, value, value, rgb[3])
    plane.putalpha(prep.circular_mask(plane.size, (650, 650), 644, 1))
    plane.save(output / "platter-dot-retouch-v4.png", compress_level=6)
    (output / "dot-retouch.json").write_text(json.dumps({"revision": "player-dot-retouch-v4",
        "polarWidth": WIDTH, "patches": patches, "sectors": sectors,
        "method": "Manual individual-dot centres and elliptical masks; same-row original-source donors; dark-gap baseline subtraction and source-derived rail interpolation."}, indent=2)+"\n")
    print(f"individual-retouch.ok dots={len(patches)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    main(parser.parse_args().output)
