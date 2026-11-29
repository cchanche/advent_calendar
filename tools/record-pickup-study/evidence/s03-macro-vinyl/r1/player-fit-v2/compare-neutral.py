"""Source-scale comparison of local channel recovery; no source edits."""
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
recipe = json.loads((ROOT / "tools/record-pickup-study/assets/turntable/preparation-r1.json").read_text())
fit = json.loads((HERE / "fit.json").read_text())
item = recipe["preparations"][1]
item["fit"]["matrix"] = fit["inversePlaneToSource"]
item["fit"]["forwardMatrix"] = fit["forwardSourceToPlane"]
item["crop"]["radius"] = 645
item["repairMasks"] = []
item["repairDonors"] = []

source = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
base = prep.transform(source, (1300, 1300), fit["inversePlaneToSource"])
compare = Image.new("RGB", (1000, 690), "#191919")
draw = ImageDraw.Draw(compare)
for col, gain in enumerate([1.4, 1.65, 1.85, 2.1, 2.4]):
    item["neutralization"]["sectors"][1]["gain"] = gain
    target = HERE / f"channel-{gain}.png"
    prep.prepare(item, ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp", target)
    result = Image.open(target)
    # Canonical red sector (~144 degrees), inner to outer rail.
    compare.paste(result.crop((95, 925, 295, 1155)), (col*200, 20))
    draw.text((col*200+10, 3), f"red gain {gain}", fill="white")
    compare.paste(result.crop((835, 1160, 1035, 1360)), (col*200, 260))
    draw.text((col*200+10, 243), "blue / rail", fill="white")
    compare.paste(base.crop((95, 925, 295, 1155)), (col*200, 460))
compare.save(HERE / "channel-comparison.png")
print("channel-comparison.ok")
