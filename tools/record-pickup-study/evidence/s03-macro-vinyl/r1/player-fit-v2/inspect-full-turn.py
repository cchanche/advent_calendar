"""Offline T009 diagnostic only: existing rim candidate with Photo 1, no live UI."""
import importlib.util
import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[6]
HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("preparation", ROOT / "tools/record-pickup-study/prepare-turntable.py")
prep = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prep)
assets = ROOT / "tools/record-pickup-study/assets/turntable"
recipe = json.loads((assets / "preparation-r1.json").read_text())
rim = recipe["preparations"][1]
matrix = rim["fit"]["forwardMatrix"]
matrix = [v/matrix[8] for v in matrix]
player = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
plane = Image.open(assets / "platter-neutral-r1.png").convert("RGBA")
record = Image.open(assets / "photo-1-r1.png").convert("RGBA")
factor = 1024/575
mounted = prep.transform(record, (1300, 1300),
    [factor, 0, 1102-650*factor, 0, factor, 1102-650*factor, 0, 0, 1])
plane = Image.alpha_composite(plane, mounted)
spindle = Image.new("RGBA", player.size)
mask = Image.new("L", player.size)
ImageDraw.Draw(mask).ellipse((802, 965, 835, 1002), fill=255)
spindle.paste(player, (0, 0), mask)
board = Image.new("RGB", (2000, 1500), "#171717")
labels = ImageDraw.Draw(board)
crops = Image.new("RGB", (900, 1320), "#171717")
crop_labels = ImageDraw.Draw(crops)
for index, angle in enumerate(range(0, 360, 30)):
    t = math.radians(-angle)
    c, s = math.cos(t), math.sin(t)
    turn = [c, -s, 650-c*650+s*650, s, c, 650-s*650-c*650, 0, 0, 1]
    # Plane → rotation → measured projection, sampled into fixed player pixels.
    layer = prep.transform(plane, player.size, prep.multiply(turn, matrix))
    scene = Image.alpha_composite(Image.alpha_composite(player, layer), spindle)
    dark = Image.new("RGBA", player.size, "#171717")
    dark.alpha_composite(scene)
    dark.convert("RGB").save(HERE / f"full-turn-{angle:03d}.png")
    thumbnail = dark.crop((130, 320, 1860, 1690)).resize((500, 396), Image.Resampling.LANCZOS)
    board.paste(thumbnail, (index%4*500, index//4*500+30))
    labels.text((index%4*500+12, index//4*500+8), f"Existing R1 candidate / {angle} degrees", fill="white")
    # Every quarter-turn at unchanged source scale, anchored to the original red sector.
    if angle % 90 == 0:
        row = angle//90
        crops.paste(dark.crop((210, 1230, 510, 1530)), (0, row*330+25))
        crops.paste(dark.crop((960, 1410, 1260, 1710)), (300, row*330+25))
        crops.paste(dark.crop((670, 280, 970, 580)), (600, row*330+25))
        crop_labels.text((8, row*330+5), f"{angle} degrees: fixed red / blue / top reference crops", fill="white")
board.save(HERE / "full-turn-contact-sheet.png")
crops.save(HERE / "full-turn-source-scale.png")
print("full-turn-diagnostic.ok poses=12 source-scale-quarter-turns=4")
