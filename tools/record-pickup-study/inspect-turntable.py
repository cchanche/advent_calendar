#!/usr/bin/env python3
"""Render both prepared candidates at twelve poses, preserving source-scale crops."""
import argparse
import importlib.util
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
SPEC = importlib.util.spec_from_file_location("prep", HERE / "prepare-turntable.py")
PREP = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PREP)


def inspect(output):
    output.mkdir(parents=True, exist_ok=False)
    assets = HERE / "assets/turntable"
    recipe = json.loads((assets / "preparation-r2.json").read_text())
    rim_spec = recipe["preparations"][1]
    player = Image.open(assets / "player-source.webp").convert("RGBA")
    rim = Image.open(assets / "platter-neutral-r2.png").convert("RGBA")
    cap = Image.open(assets / "hardware-r2.png").convert("RGBA")
    for pid, filename, pivot, radius in [
        ("photo-1", "photo-1-r1.png", [1102,1102], 1024),
        ("photo-2", "photo-2-source.png", recipe["scene"]["photo2"]["pivot"], recipe["scene"]["photo2"]["radius"]),
    ]:
        record = Image.open(assets / filename).convert("RGBA")
        scale = radius / 575
        mounted = PREP.transform(record, rim.size, [scale,0,pivot[0]-650*scale,0,scale,pivot[1]-650*scale,0,0,1])
        plane = Image.alpha_composite(rim, mounted)
        board = Image.new("RGB", (2000,1500), "#171717")
        crops = Image.new("RGB", (900,1320), "#171717")
        for index, angle in enumerate(range(0,360,30)):
            t = math.radians(-angle)
            c,s = math.cos(t), math.sin(t)
            turn = [c,-s,650-c*650+s*650,s,c,650-s*650-c*650,0,0,1]
            layer = PREP.transform(plane, player.size, PREP.multiply(turn,rim_spec["fit"]["forwardMatrix"]))
            scene = Image.new("RGBA", player.size, "#171717")
            for part in [player,layer,cap]:
                scene.alpha_composite(part)
            board.paste(scene.crop((130,320,1860,1690)).resize((500,396),Image.Resampling.LANCZOS), (index%4*500,index//4*500+30))
            ImageDraw.Draw(board).text((index%4*500+10,index//4*500+8),f"Accepted V3 / {pid} / {angle} degrees",fill="white")
            if angle % 90 == 0:
                row=angle//90
                for column,box in enumerate([(210,1230,510,1530),(960,1410,1260,1710),(670,280,970,580)]):
                    crops.paste(scene.crop(box),(column*300,row*330+25))
                ImageDraw.Draw(crops).text((8,row*330+5),f"{angle} degrees / red, blue, top / source scale",fill="white")
        board.save(output/f"{pid}-full-turn.png")
        crops.save(output/f"{pid}-source-scale.png")
    print("inspection.ok candidates=2 poses=24 source-scale-quarter-turns=8")


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output",required=True,type=Path)
    inspect(parser.parse_args().output)
