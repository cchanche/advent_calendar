"""Source-scale dot/rail inspection for the owner-authorized T009 retouch."""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


HERE = Path(__file__).resolve().parent


def inspect(output):
    output.mkdir(parents=True, exist_ok=False)
    strip = Image.open(HERE.parent / "player-retouch-v3/remeasured-polar.png").convert("RGB")
    reports = []
    for name, bounds, channel in [("blue", (560, 830), 2), ("red", (1480, 1800), 0)]:
        crop = strip.crop((bounds[0], 0, bounds[1], strip.height))
        image = crop.getchannel(channel)
        # Subtract broad local illumination to isolate each photographed dot.
        floor = image.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(3))
        pixels, baseline = image.load(), floor.load()
        seen = set()
        components = []
        for y in range(20, 71):
            for x in range(crop.width):
                if (x, y) in seen or pixels[x, y]-baseline[x, y] < 35:
                    continue
                todo = [(x, y)]
                points = []
                while todo:
                    px, py = todo.pop()
                    if ((px, py) in seen or not (0 <= px < crop.width and 19 <= py < 72)
                            or pixels[px, py]-baseline[px, py] < 35):
                        continue
                    seen.add((px, py))
                    points.append((px, py))
                    todo.extend([(px-1, py), (px+1, py), (px, py-1), (px, py+1)])
                if len(points) < 5:
                    continue
                xs, ys = zip(*points)
                components.append({"x": sum(xs)/len(xs)+bounds[0], "y": sum(ys)/len(ys),
                                   "area": len(points), "bounds": [min(xs)+bounds[0], min(ys), max(xs)+bounds[0]+1, max(ys)+1]})
        components.sort(key=lambda p: (round(p["y"]/10), p["x"]))
        enlarged = crop.resize((crop.width*4, crop.height*4), Image.Resampling.NEAREST)
        draw = ImageDraw.Draw(enlarged)
        for i, item in enumerate(components):
            x, y = (item["x"]-bounds[0])*4, item["y"]*4
            draw.ellipse((x-3, y-3, x+3, y+3), outline="lime")
            draw.text((x+4, y-12), str(i), fill="yellow")
        enlarged.save(output / f"{name}-dot-map.png")
        crop.resize((crop.width*4, crop.height*4), Image.Resampling.NEAREST).save(output / f"{name}-source-4x.png")
        reports.append({"sector": name, "bounds": bounds, "channel": channel, "dots": components})
    (output / "dot-inventory.json").write_text(json.dumps(reports, indent=2)+"\n")
    print("dot-inspection.ok sectors=2")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    inspect(parser.parse_args().output)
