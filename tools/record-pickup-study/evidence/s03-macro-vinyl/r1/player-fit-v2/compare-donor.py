"""Measured dot-phase alignment for source-derived red/blue sector repairs."""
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
plane = Image.open(HERE / "plane.png").convert("RGB")
pixels = plane.load()


def strip(lo, hi, channel):
    values = []
    for radius in range(590, 637, 2):
        row = []
        for step in range(round((hi-lo)*5)):
            a = math.radians(lo+step/5)
            rgb = pixels[round(650+radius*math.cos(a)), round(650+radius*math.sin(a))]
            row.append(min(rgb) if channel == "min" else sum(rgb)/3)
        mean = sum(row)/len(row)
        length = math.sqrt(sum((v-mean)**2 for v in row)) or 1
        values.extend((v-mean)/length for v in row)
    return values


recipe = json.loads((ROOT / "tools/record-pickup-study/assets/turntable/preparation-r1.json").read_text())
item = recipe["preparations"][1]
fit = json.loads((HERE / "fit.json").read_text())
item["fit"]["matrix"] = fit["inversePlaneToSource"]
item["fit"]["forwardMatrix"] = fit["forwardSourceToPlane"]
item["crop"]["radius"] = 645
item["neutralization"] = {"kind": "rim-luminance", "innerRadius": 574}
measurements = []
for name, lo, hi in [("red", 137, 150), ("blue", 58, 68)]:
    target = strip(lo, hi, "min")
    scores = []
    for step in range(1800):
        start = step/5
        end = start+hi-lo
        if end >= 360 or not (end < 52 or start > 74) or not (end < 130 or start > 158):
            continue
        donor = strip(start, end, "mean")
        correlation = sum(a*b for a, b in zip(target, donor))/24
        scores.append((correlation, start-lo))
    scores.sort(reverse=True)
    selected = []
    for score, offset in scores:
        if all(abs(offset-other[1]) > 2 for other in selected):
            selected.append((score, offset))
        if len(selected) == 5:
            break
    measurements.append({"sector": name, "targetAngles": [lo, hi], "rankedOffsets": selected})
    board = Image.new("RGB", (1000, 280), "#191919")
    draw = ImageDraw.Draw(board)
    for index, (score, offset) in enumerate(selected):
        item["repairMasks"] = [{"kind": "annular-sector", "angles": [lo-1, hi+1], "radii": [573, 646], "featherPx": 2}]
        item["repairDonors"] = [{"kind": "rotated-source", "angleOffset": offset}]
        filename = f"donor-{name}-{index}.png"
        prep.prepare(item, ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp", HERE / filename)
        result = Image.open(HERE / filename)
        bounds = (95, 925, 295, 1155) if name == "red" else (835, 1110, 1035, 1340)
        board.paste(result.crop(bounds), (index*200, 25))
        draw.text((index*200+4, 5), f"{offset:.1f} deg / {score:.3f}", fill="white")
    board.save(HERE / f"donor-{name}-comparison.png")
(HERE / "donor-measurements.json").write_text(json.dumps(measurements, indent=2)+"\n")
print("donor-comparison.ok")
