"""Compare red-channel tonal reconstruction with the saved minimum-channel pass."""
import math
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
base = Image.open(HERE / "plane.png").convert("RGBA")
board = Image.new("RGB", (1000, 500), "#191919")
draw = ImageDraw.Draw(board)
for index, (black, gain) in enumerate([(20, .85), (40, 1), (60, 1.15), (80, 1.35), (100, 1.55)]):
    result = Image.open(HERE / "channel-1.85.png").convert("RGBA")
    src, dst = base.load(), result.load()
    for y in range(1300):
        for x in range(1300):
            radius = math.hypot(x-650, y-650)
            angle = math.degrees(math.atan2(y-650, x-650)) % 360
            if 574 <= radius <= 645 and 135 <= angle <= 153:
                weight = min(1, (angle-135)/3, (153-angle)/3)
                weight = weight*weight*(3-2*weight)
                rgb = src[x, y]
                gray = .299*rgb[0]+.587*rgb[1]+.114*rgb[2]
                recovered = max(0, min(255, (rgb[0]-black)*gain))
                value = round(gray*(1-weight)+recovered*weight)
                dst[x, y] = (value, value, value, dst[x, y][3])
    result.save(HERE / f"tonal-{black}.png")
    board.paste(result.crop((95, 925, 295, 1155)), (index*200, 25))
    draw.text((index*200+4, 5), f"red ({black}, {gain})", fill="white")
    board.paste(base.crop((95, 925, 295, 1155)), (index*200, 265))
board.save(HERE / "tonal-comparison.png")
print("tonal-comparison.ok")
