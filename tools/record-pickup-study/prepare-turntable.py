#!/usr/bin/env python3
"""Offline, recipe-driven photographic preparation. No runtime or network use."""

import argparse
import hashlib
import json
import math
from pathlib import Path
import shutil
import sys
import tempfile

from PIL import Image, ImageChops, ImageDraw, ImageFilter
import PIL


ROOT = Path(__file__).resolve().parents[2]
ORIGINALS = {
    "photo-1": "record_1.jpg",
    "photo-2": "record_2.png",
    "player": "at-lp120xusb_04.webp",
}
SOURCE_PATHS = {
    "photo-1": "tools/record-pickup-study/assets/turntable/photo-1-source.jpg",
    "photo-2": "tools/record-pickup-study/assets/turntable/photo-2-source.png",
    "player": "tools/record-pickup-study/assets/turntable/player-source.webp",
}


class PreparationError(Exception):
    """A safe, deliberately value-free diagnostic category."""


def require(condition, category):
    if not condition:
        raise PreparationError(category)


def finite(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and math.isfinite(value)


def vector(value, size, category):
    require(isinstance(value, list) and len(value) == size and all(map(finite, value)), category)


def matrix(value, width, height):
    vector(value, 9, "geometry.nonfinite")
    a, b, c, d, e, f, g, h, i = value
    det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)
    require(abs(det) > 1e-12, "geometry.singular")
    den = [g * x + h * y + i for x, y in [(0, 0), (width, 0), (0, height), (width, height)]]
    require(min(den) > 1e-8 or max(den) < -1e-8, "geometry.denominator")
    require(abs(i) > 1e-8, "geometry.denominator")


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def source_path(record):
    require(record.get("id") in ORIGINALS, "source.identity")
    # Historical recipes retain the original upload names; both explicit aliases
    # resolve to the preserved asset bytes, never a removed repository-root file.
    require(record.get("path") in {ORIGINALS[record["id"]], SOURCE_PATHS[record["id"]]}, "source.path")
    path = ROOT / SOURCE_PATHS[record["id"]]
    require(path.is_file() and not path.is_symlink(), "source.missing")
    require(record.get("integrity", {}).get("algorithm") == "sha256", "source.integrity")
    require(digest(path) == record["integrity"].get("value"), "source.integrity")
    with Image.open(path) as image:
        require((image.width, image.height, image.format) ==
                (record.get("width"), record.get("height"), record.get("format")), "source.dimensions")
    return path


def validate(recipe, output):
    require(isinstance(recipe, dict) and recipe.get("revision"), "recipe.invalid")
    sources = recipe.get("sources")
    require(isinstance(sources, list) and len(sources) == 3, "source.inventory")
    paths = {source["id"]: source_path(source) for source in sources}
    require(set(paths) == set(ORIGINALS), "source.inventory")
    # Resolve only after rejecting every existing symlink component. A fresh empty
    # directory is accepted so callers can use mktemp; originals are never outputs.
    require(not any(p.is_symlink() for p in [output, *output.parents]), "destination.unsafe")
    require(output.resolve() != ROOT and output.resolve() not in paths.values(), "destination.unsafe")
    require(not output.exists() or (output.is_dir() and not any(output.iterdir())), "destination.not-fresh")
    preparations = recipe.get("preparations")
    require(isinstance(preparations, list) and preparations, "recipe.outputs")
    names = set()
    for item in preparations:
        require(item.get("sourceId") in paths and item.get("revision"), "recipe.source")
        require(item.get("purpose") in {"record", "neutral-platter", "fixed-player", "fixed-occluder"}, "recipe.purpose")
        export = item.get("export", {})
        w, h = export.get("width"), export.get("height")
        require(type(w) is int and type(h) is int and 0 < w <= 8000 and 0 < h <= 8000, "export.dimensions")
        require(export.get("format") in {"PNG", "WEBP"}, "export.format")
        outputs = item.get("outputs")
        require(isinstance(outputs, list) and len(outputs) == 1, "recipe.outputs")
        name = outputs[0].get("path")
        require(isinstance(name, str) and name == Path(name).name and name not in {"", ".", ".."}, "destination.unsafe")
        require(name not in names and name not in ORIGINALS.values(), "destination.unsafe")
        require(Path(name).suffix.lower() == {"PNG": ".png", "WEBP": ".webp"}[export["format"]], "export.format")
        names.add(name)
        require(outputs[0].get("width") == w and outputs[0].get("height") == h, "export.dimensions")
        fit = item.get("fit", {})
        require(fit.get("kind") in {"copy", "identity", "affine", "projective"}, "geometry.unknown")
        if fit["kind"] == "copy":
            with Image.open(paths[item["sourceId"]]) as image:
                require((w, h, export["format"]) == (image.width, image.height, image.format), "export.copy")
            require(not item.get("crop") and not item.get("repairMasks") and not item.get("neutralization"), "recipe.copy")
            continue
        require(export["format"] == "PNG", "export.format")
        require(fit.get("direction") == "output-to-source", "geometry.direction")
        matrix(fit.get("matrix"), w, h)
        crop = item.get("crop", {})
        vector(crop.get("pivot"), 2, "geometry.pivot")
        x, y = crop["pivot"]
        radius = crop.get("radius")
        require(finite(radius) and 0 < radius <= min(x, y, w - x, h - y), "geometry.radius")
        feather = crop.get("edgeFeatherPx")
        require(finite(feather) and 0 <= feather <= 2, "geometry.feather")
        donors = item.get("repairDonors", [])
        masks = item.get("repairMasks", [])
        require(isinstance(donors, list) and isinstance(masks, list) and len(donors) == len(masks), "repair.mapping")
        for mask, donor in zip(masks, donors):
            require(mask.get("kind") == "annular-sector" and donor.get("kind") == "rotated-source", "repair.kind")
            vector(mask.get("angles"), 2, "repair.angles")
            lo, hi = mask["angles"]
            require(0 <= lo < hi <= 360, "repair.angles")
            vector(mask.get("radii"), 2, "repair.radii")
            inner, outer = mask["radii"]
            require(0 <= inner < outer <= radius + 2, "repair.radii")
            require(finite(mask.get("featherPx")) and 0 <= mask["featherPx"] <= 8, "repair.feather")
            require(finite(donor.get("angleOffset")), "repair.donor")
        neutral = item.get("neutralization")
        if neutral:
            require(neutral.get("kind") in {"rim-luminance", "rim-channel-recovery", "rim-polar-rows"}, "neutralization.kind")
            require(finite(neutral.get("innerRadius")) and 0 < neutral["innerRadius"] < radius, "neutralization.radius")
            if neutral["kind"] == "rim-polar-rows":
                require(neutral.get("polarWidth") == 4050 and neutral.get("polarInner") == 565
                        and neutral.get("polarHeight") == 95, "neutralization.polar")
                rows = neutral.get("rows")
                require(isinstance(rows, list) and len(rows) == 12, "neutralization.rows")
                for row in rows:
                    require(row.get("sector") in {"red", "blue"}, "neutralization.sector")
                    vector(row.get("radii"), 2, "neutralization.radii")
                    require(574 <= row["radii"][0] < row["radii"][1] <= 645, "neutralization.radii")
                    require(type(row.get("shiftPixels")) is int and abs(row["shiftPixels"]) <= 520,
                            "neutralization.shift")
                    require(finite(row.get("gain")) and 0 < row["gain"] <= 3
                            and finite(row.get("offset")), "neutralization.tone")
            for sector in neutral.get("sectors", []):
                vector(sector.get("angles"), 2, "neutralization.angles")
                require(0 <= sector["angles"][0] < sector["angles"][1] <= 360, "neutralization.angles")
                require(finite(sector.get("gain")) and 0 < sector["gain"] <= 3, "neutralization.gain")
                require(finite(sector.get("featherDegrees")) and sector["featherDegrees"] > 0, "neutralization.feather")
        occluder = item.get("occluder")
        if occluder:
            require(isinstance(occluder, list), "occluder.invalid")
            for box in occluder:
                vector(box, 4, "occluder.geometry")
                require(0 <= box[0] < box[2] <= w and 0 <= box[1] < box[3] <= h, "occluder.geometry")
    return paths


def transform(image, size, values):
    values = [v / values[8] for v in values]
    # Premultiplied interpolation avoids importing RGB from transparent exterior.
    return image.convert("RGBa").transform(size, Image.Transform.PERSPECTIVE,
                                          values[:8], Image.Resampling.BICUBIC).convert("RGBA")


def multiply(a, b):
    return [sum(a[row * 3 + k] * b[k * 3 + col] for k in range(3))
            for row in range(3) for col in range(3)]


def circular_mask(size, pivot, radius, feather):
    # Analytic subpixel boundary, with a narrow inward feather. Opaque interior
    # cannot expose the original mat/rim beneath it.
    mask = Image.new("L", size, 0)
    draw = ImageDraw.Draw(mask)
    x, y = pivot
    draw.ellipse((x-radius+1, y-radius+1, x+radius-1, y+radius-1), fill=255)
    pixels = mask.load()
    for py in range(max(0, int(y-radius-2)), min(size[1], math.ceil(y+radius+2))):
        dx = math.sqrt(max(0, radius*radius - (py-y)**2))
        for left, right in [(x-dx-3, x-dx+3), (x+dx-3, x+dx+3)]:
            for px in range(max(0, math.floor(left)), min(size[0], math.ceil(right)+1)):
                distance = math.hypot(px-x, py-y)
                pixels[px, py] = round(255 * min(1, max(0, (radius-distance) / max(1, feather))))
    return mask


def prepare(item, path, target):
    if item["fit"]["kind"] == "copy":
        shutil.copyfile(path, target)
        return
    with Image.open(path) as source:
        source.load()
        rgba = source.convert("RGBA")
        size = (item["export"]["width"], item["export"]["height"])
        fit = item["fit"]["matrix"]
        result = transform(rgba, size, fit)
        cx, cy = item["crop"]["pivot"]
        for region, donor in zip(item.get("repairMasks", []), item.get("repairDonors", [])):
            angle = math.radians(donor["angleOffset"])
            c, s = math.cos(angle), math.sin(angle)
            turn = [c, -s, cx-c*cx+s*cy, s, c, cy-s*cx-c*cy, 0, 0, 1]
            # Each repaired pixel samples the original directly, not a previously
            # rectified/exported image. Unrepaired pixels retain the main sample.
            replacement = transform(rgba, size, multiply(fit, turn))
            mask = Image.new("L", size, 0)
            pixels = mask.load()
            low, high = region["angles"]
            inner, outer = region["radii"]
            feather = max(1, region["featherPx"])
            for y in range(max(0, math.floor(cy-outer)), min(size[1], math.ceil(cy+outer+1))):
                for x in range(max(0, math.floor(cx-outer)), min(size[0], math.ceil(cx+outer+1))):
                    dx, dy = x-cx, y-cy
                    r = math.hypot(dx, dy)
                    if not inner <= r <= outer:
                        continue
                    t = math.degrees(math.atan2(dy, dx)) % 360
                    if low <= t <= high:
                        edge = min(r-inner, outer-r, math.radians(t-low)*r, math.radians(high-t)*r)
                        pixels[x, y] = round(255*min(1, max(0, edge/feather)))
            result = Image.composite(replacement, result, mask)
        neutral = item.get("neutralization")
        if neutral and neutral["kind"] == "rim-polar-rows":
            result = polar_rows(rgba, result, fit, neutral)
        elif neutral:
            inner = circular_mask(size, (cx, cy), neutral["innerRadius"], 1)
            gray = result.convert("L").convert("RGBA")
            if neutral["kind"] == "rim-channel-recovery":
                pixels, original = gray.load(), result.load()
                for y in range(size[1]):
                    for x in range(size[0]):
                        radius = math.hypot(x-cx, y-cy)
                        if not neutral["innerRadius"]-1 <= radius <= item["crop"]["radius"]+1:
                            continue
                        angle = math.degrees(math.atan2(y-cy, x-cx)) % 360
                        for sector in neutral.get("sectors", []):
                            lo, hi = sector["angles"]
                            if lo <= angle <= hi:
                                weight = min(1, (angle-lo)/sector["featherDegrees"], (hi-angle)/sector["featherDegrees"])
                                weight = weight*weight*(3-2*weight)
                                value = min(255, min(original[x, y][:3])*sector["gain"])
                                v = round(pixels[x, y][0]*(1-weight)+value*weight)
                                pixels[x, y] = (v, v, v, original[x, y][3])
            gray.putalpha(result.getchannel("A"))
            result = Image.composite(result, gray, inner)
        alpha = circular_mask(size, (cx, cy), item["crop"]["radius"], item["crop"]["edgeFeatherPx"])
        if item.get("occluder"):
            alpha = Image.new("L", size, 0)
            draw = ImageDraw.Draw(alpha)
            for box in item["occluder"]:
                draw.ellipse(box, fill=255)
        result.putalpha(ImageChops.multiply(result.getchannel("A"), alpha))
        profile = source.info.get("icc_profile")
        result.save(target, format="PNG", compress_level=6, **({"icc_profile": profile} if profile else {}))


def polar_rows(source, plane, fit, neutral):
    """Exact accepted V3 method: source bilinear polar sample, row donors, round trip.

    The extra resample and boundary-dot imperfections are owner-accepted, recorded
    tradeoffs. Do not silently replace this with a new retouch or claim lost detail
    was recovered. Every pixel still derives from the supplied player photograph.
    """
    width, height, inner = neutral["polarWidth"], neutral["polarHeight"], neutral["polarInner"]
    strip = Image.new("RGB", (width, height))
    src, dst = source.load(), strip.load()
    for x in range(width):
        angle = x / width * 2 * math.pi
        for y in range(height):
            radius = inner + y
            px, py = 650 + radius * math.cos(angle), 650 + radius * math.sin(angle)
            den = fit[6]*px + fit[7]*py + fit[8]
            sx, sy = (fit[0]*px+fit[1]*py+fit[2])/den, (fit[3]*px+fit[4]*py+fit[5])/den
            ix, iy = math.floor(sx), math.floor(sy)
            require(0 <= ix < source.width-1 and 0 <= iy < source.height-1, "geometry.sample")
            fx, fy = sx-ix, sy-iy
            dst[x, y] = tuple(round(sum(src[ix+dx, iy+dy][c]*wx*wy
                              for dx, wx in [(0, 1-fx), (1, fx)]
                              for dy, wy in [(0, 1-fy), (1, fy)])) for c in range(3))
    gray = strip.convert("L")
    repaired = gray.copy()
    src, dst = gray.load(), repaired.load()
    for row in neutral["rows"]:
        angles = (58, 67) if row["sector"] == "blue" else (138, 150)
        left, right = [round(v/360*width) for v in angles]
        y0, y1 = [r-inner for r in row["radii"]]
        for x in range(left-12, right+13):
            weight = min(1, (x-left+12)/12, (right+12-x)/12)
            weight = weight*weight*(3-2*weight)
            for y in range(y0, y1):
                value = max(0, min(255, src[(x+row["shiftPixels"]) % width, y]*row["gain"]+row["offset"]))
                dst[x, y] = round(src[x, y]*(1-weight)+value*weight)
    pixels = plane.load()
    for y in range(plane.height):
        for x in range(plane.width):
            radius = math.hypot(x-650, y-650)
            if 574 <= radius < 645:
                sx = math.atan2(y-650, x-650) % (2*math.pi)/(2*math.pi)*width
                sy = radius-inner
                ix, iy = math.floor(sx), math.floor(sy)
                fx, fy = sx-ix, sy-iy
                value = round(sum(dst[(ix+dx) % width, iy+dy]*wx*wy
                              for dx, wx in [(0, 1-fx), (1, fx)]
                              for dy, wy in [(0, 1-fy), (1, fy)]))
                pixels[x, y] = (value, value, value, 255)
    return plane


def run(recipe_path, output):
    try:
        recipe = json.loads(recipe_path.read_text())
    except (OSError, ValueError):
        raise PreparationError("recipe.unreadable") from None
    paths = validate(recipe, output)
    output.parent.mkdir(parents=True, exist_ok=True)
    # Export into a sibling staging directory. Publish only a complete set after
    # successful export and a second original-integrity check.
    stage = Path(tempfile.mkdtemp(prefix=".turntable-stage-", dir=output.parent))
    try:
        results = []
        for item in recipe["preparations"]:
            name = item["outputs"][0]["path"]
            try:
                prepare(item, paths[item["sourceId"]], stage / name)
            except (OSError, ValueError, MemoryError):
                raise PreparationError("export.failed") from None
            results.append({"path": name, "sourceId": item["sourceId"], "revision": item["revision"],
                            "width": item["export"]["width"], "height": item["export"]["height"],
                            "integrity": {"algorithm": "sha256", "value": digest(stage/name)}})
        for source in recipe["sources"]:
            source_path(source)
        (stage/"preparation-output.json").write_text(json.dumps({"revision": recipe["revision"],
            "python": sys.version.split()[0], "pillow": PIL.__version__, "outputs": results}, indent=2)+"\n")
        # Recheck freshness at publication, never merge into a nonempty directory.
        require(not output.exists() or (output.is_dir() and not any(output.iterdir())), "destination.not-fresh")
        if output.exists():
            output.rmdir()
        stage.rename(output)
    finally:
        if stage.exists():
            shutil.rmtree(stage)
    print(f"preparation.ok outputs={len(results)} originals=unchanged")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--recipe", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    try:
        run(args.recipe, args.output.absolute())
    except PreparationError as error:
        print(f"preparation.error {error}", file=sys.stderr)
        return 1
    except (OSError, ValueError, KeyError, TypeError, OverflowError):
        print("preparation.error recipe-or-filesystem.invalid", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
