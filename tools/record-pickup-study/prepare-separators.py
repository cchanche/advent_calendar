#!/usr/bin/env python3
"""Prepare five transparent, small-radius dividers from the owner's photograph."""

import argparse
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SOURCE = HERE / "assets/separators/separator-source.png"
WIDTH, BODY_HEIGHT, TAB_HEIGHT = 600, 636, 86
HEIGHT = BODY_HEIGHT + TAB_HEIGHT
TAB_WIDTH, RADIUS = 160, 6
POSITIONS = {"left": 18, "center-left": 119, "center": 220, "center-right": 321, "right": 422}


def body_texture(source):
    """Remap only the rounded photo corners; keep its face and edge wear intact.

    The measured source body is approximately (193, 220)–(832, 902).
    A small inward trim excludes its white studio background. A square-to-circle
    corner map brings real photographed material into the newly smaller corners.
    """
    left, top, right, bottom = 197, 224, 827, 898
    corner = 52

    def source_point(x, y):
        sx = x / WIDTH * (right - left)
        sy = y / BODY_HEIGHT * (bottom - top)
        far_x, far_y = sx > (right - left) / 2, sy > (bottom - top) / 2
        nx = right - left - sx if far_x else sx
        ny = bottom - top - sy if far_y else sy
        if nx < corner and ny < corner:
            dx, dy = corner - nx, corner - ny
            scale = max(dx, dy) / math.hypot(dx, dy)
            nx, ny = corner - dx * scale, corner - dy * scale
            sx = right - left - nx if far_x else nx
            sy = bottom - top - ny if far_y else ny
        return left + sx, top + sy

    mesh = []
    for y in range(0, BODY_HEIGHT, 6):
        for x in range(0, WIDTH, 6):
            x1, y1 = min(x + 6, WIDTH), min(y + 6, BODY_HEIGHT)
            quad = sum((source_point(a, b) for a, b in [(x, y), (x, y1), (x1, y1), (x1, y)]), ())
            mesh.append(((x, y, x1, y1), quad))
    return source.transform(
        (WIDTH, BODY_HEIGHT), Image.Transform.MESH, mesh, Image.Resampling.BICUBIC
    )


def silhouette(tab_x):
    scale = 4
    mask = Image.new("L", (WIDTH * scale, HEIGHT * scale))
    draw = ImageDraw.Draw(mask)

    def box(coords):
        return tuple(round(value * scale) for value in coords)

    draw.rounded_rectangle(box((0, TAB_HEIGHT, WIDTH, HEIGHT)), RADIUS * scale, fill=255)
    draw.rounded_rectangle(
        box((tab_x, 0, tab_x + TAB_WIDTH, TAB_HEIGHT + RADIUS)), RADIUS * scale, fill=255
    )
    # Small concave shoulders make the tab and face one continuous piece of stock.
    for cx in (tab_x - RADIUS, tab_x + TAB_WIDTH + RADIUS):
        cy = TAB_HEIGHT - RADIUS
        x0, x1 = (cx, cx + RADIUS) if cx < tab_x else (cx - RADIUS, cx)
        draw.rectangle(box((x0, cy, x1, TAB_HEIGHT)), fill=255)
        draw.ellipse(box((cx - RADIUS, cy - RADIUS, cx + RADIUS, cy + RADIUS)), fill=0)
    return mask.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)


def variant(source, face, tab_x):
    texture = Image.new("RGB", (WIDTH, HEIGHT))
    # Extend the face's first row behind the tiny concave shoulders.
    texture.paste(face.crop((0, 0, WIDTH, 1)).resize((WIDTH, TAB_HEIGHT)), (0, 0))
    texture.paste(face, (0, TAB_HEIGHT))
    blend_height = 36
    # Use the photographed tab, without mirroring the lighting or baking in dates.
    tab = source.crop((406, 133, 620, 292)).resize(
        (TAB_WIDTH, TAB_HEIGHT + blend_height), Image.Resampling.LANCZOS
    )
    blend = Image.new("L", tab.size)
    draw = ImageDraw.Draw(blend)
    for y in range(tab.height):
        weight = min(1, max(0, (tab.height - 1 - y) / blend_height))
        weight = weight * weight * (3 - 2 * weight)
        draw.line((0, y, TAB_WIDTH, y), fill=round(255 * weight))
    texture.paste(tab, (tab_x, 0), blend)
    mask = silhouette(tab_x)
    # A restrained subpixel cut edge follows the new outline, including the tab.
    # Real source shading/wear supplies the rest; the exported exterior is transparent.
    inset = Image.new("L", mask.size)
    inset.paste(mask, (0, 1))
    upper_edge = ImageChops.subtract(mask, inset).point(lambda value: round(value * 0.16))
    texture.paste((250, 248, 238), (0, 0), upper_edge)
    texture.putalpha(mask)
    return texture


def prepare(output):
    output.mkdir(parents=True, exist_ok=True)
    with Image.open(SOURCE) as original:
        if original.size != (1024, 1024) or original.mode != "RGB":
            raise ValueError("The recipe requires the original 1024 x 1024 RGB separator.png")
        source = original.copy()
    face = body_texture(source)
    board = Image.new("RGB", (360 * len(POSITIONS), 522), "#171717")
    draw = ImageDraw.Draw(board)
    font_path = HERE / "assets/barlow-condensed-700.ttf"
    title_font = ImageFont.truetype(str(font_path), 23)
    note_font = ImageFont.truetype(str(font_path), 18)
    for index, (name, tab_x) in enumerate(POSITIONS.items()):
        image = variant(source, face, tab_x)
        image.save(output / f"separator-{name}.png", optimize=True)
        thumb = image.resize((330, 397), Image.Resampling.LANCZOS)
        board.paste(thumb, (15 + index * 360, 76), thumb)
        draw.text((15 + index * 360, 22), f"{name.upper()} / R2", font=title_font, fill="#faf6e9")
    draw.text((15, 492), "PHOTOGRAPHIC STOCK / TRANSPARENT / LIVE DATES ADDED IN HTML", font=note_font, fill="#c8c9ba")
    board.save(output / "contact-sheet.png", optimize=True)
    print(f"separators.ok variants={len(POSITIONS)} dimensions=600x722 radius=6 alpha=transparent")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=HERE / "assets/separators")
    prepare(parser.parse_args().output)
