#!/usr/bin/env python3
"""Offline full-turn coverage of an explicit T009 candidate; not a live study."""

import argparse
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

from retouch import ROOT, HERE, module


def inspect(candidate, output):
    output.mkdir(parents=True, exist_ok=False)
    prep = module("prep", ROOT / "tools/record-pickup-study/prepare-turntable.py")
    fit = json.loads((HERE.parent / "player-retouch-v3/fit.json").read_text())
    player = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    plane = Image.open(candidate).convert("RGBA")
    record = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/photo-1-r1.png").convert("RGBA")
    factor = 1024 / 575
    mounted = prep.transform(record, (1300, 1300),
                             [factor, 0, 1102 - 650 * factor,
                              0, factor, 1102 - 650 * factor, 0, 0, 1])
    plane = Image.alpha_composite(plane, mounted)
    # Source-only temporary cap. T010 must separately measure its final extent.
    cap = Image.new("RGBA", player.size)
    mask = Image.new("L", player.size)
    ImageDraw.Draw(mask).ellipse((802, 965, 835, 1002), fill=255)
    cap.paste(player, (0, 0), mask)
    board = Image.new("RGB", (2000, 1500), "#171717")
    labels = ImageDraw.Draw(board)
    crops = Image.new("RGB", (1200, 1320), "#171717")
    crop_labels = ImageDraw.Draw(crops)
    # Fixed references: red lamp / blue lamp / top / right rim and arm.
    boxes = [(210, 1230, 510, 1530), (960, 1410, 1260, 1710),
             (670, 280, 970, 580), (1290, 810, 1590, 1110)]
    for index, angle in enumerate(range(0, 360, 30)):
        t = math.radians(-angle)
        c, s = math.cos(t), math.sin(t)
        turn = [c, -s, 650 - c * 650 + s * 650,
                s, c, 650 - s * 650 - c * 650, 0, 0, 1]
        layer = prep.transform(plane, player.size,
                               prep.multiply(turn, fit["forwardSourceToPlane"]))
        scene = Image.new("RGBA", player.size, "#171717")
        scene.alpha_composite(player)
        scene.alpha_composite(layer)
        scene.alpha_composite(cap)
        thumbnail = scene.crop((130, 320, 1860, 1690)).resize((500, 396), Image.Resampling.LANCZOS)
        board.paste(thumbnail, (index % 4 * 500, index // 4 * 500 + 30))
        labels.text((index % 4 * 500 + 12, index // 4 * 500 + 8),
                    f"V4 continuous right-donor trial / {angle} degrees", fill="white")
        if angle % 90 == 0:
            row = angle // 90
            for col, box in enumerate(boxes):
                crops.paste(scene.crop(box), (col * 300, row * 330 + 25))
            crop_labels.text((8, row * 330 + 5),
                             f"{angle} degrees: fixed red / blue / top / right reference crops", fill="white")
        if angle == 0:
            scene.convert("RGB").save(output / "zero-pose.png")
    board.save(output / "full-turn-contact-sheet.png")
    crops.save(output / "full-turn-source-scale.png")
    (output / "inspection.json").write_text(json.dumps({
        "revision": "player-continuous-v4-right-donors", "angles": list(range(0, 360, 30)),
        "candidate": candidate.name, "fit": "player-retouch-v3/fit.json",
        "record": "photo-1-r1.png", "mountRadius": 575, "fixedSourceCropBoxes": boxes,
        "temporarySpindleCap": [802, 965, 835, 1002],
        "scope": "Offline preparation diagnostic; Photo 2, live A/B, final fixed occluders and owner/phone acceptance remain pending."
    }, indent=2) + "\n")
    print("full-turn.ok poses=12 fixed-reference-crops=16")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidate", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    inspect(args.candidate, args.output)
