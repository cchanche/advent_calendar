#!/usr/bin/env python3
"""Source-only T009 diagnostic; preserve prior candidates and write fresh evidence."""

import argparse
import importlib.util
import json
import math
from pathlib import Path
import statistics

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[6]
ASSETS = ROOT / "tools/record-pickup-study/assets/turntable"
HERE = Path(__file__).resolve().parent


def module(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    result = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(result)
    return result


def sample(pixels, x, y):
    ix, iy = math.floor(x), math.floor(y)
    fx, fy = x-ix, y-iy
    return tuple(sum(pixels[ix+dx, iy+dy][c] * wx * wy
                     for dx, wx in [(0, 1-fx), (1, fx)]
                     for dy, wy in [(0, 1-fy), (1, fy)]) for c in range(3))


def polar(source, projection, width=4050, inner=565, height=95):
    result = Image.new("RGB", (width, height))
    src, dst = source.load(), result.load()
    for x in range(width):
        angle = x/width*2*math.pi
        for y in range(height):
            radius = inner+y
            px, py = projection(650+radius*math.cos(angle), 650+radius*math.sin(angle))
            dst[x, y] = tuple(round(v) for v in sample(src, px, py))
    return result


def quantile(values, fraction):
    ordered = sorted(values)
    return ordered[round((len(ordered)-1)*fraction)]


def assess(output):
    output.mkdir(parents=True, exist_ok=False)
    calibration = module("calibration", HERE.parent / "player-fit-v2/calibrate-player.py")
    source = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGB")
    previous = json.loads((HERE.parent / "player-fit-v2/fit.json").read_text())
    inverse = previous["inversePlaneToSource"]
    strip = polar(source, lambda x, y: calibration.point(inverse, x, y))
    strip.save(output / "source-polar.png")
    # Outer-rail centroid restricted to the actual bright rail, with a local
    # baseline and angular median to suppress individual dot crossings.
    points = []
    pixels = strip.load()
    for angle in range(0, 360, 5):
        column = round(angle/360*strip.width)
        profile = []
        for radius in range(635, 645):
            values = [statistics.mean(pixels[(column+dx) % strip.width, radius-565])
                      for dx in range(-5, 6)]
            profile.append(statistics.median(values))
        floor = min(profile)
        weights = [max(0, v-floor-20) for v in profile]
        radius = sum((635+i)*v for i, v in enumerate(weights))/sum(weights)
        t = math.radians(angle)
        point = calibration.point(inverse, 650+radius*math.cos(t), 650+radius*math.sin(t))
        points.append({"angle": angle, "point": list(point), "previousPlaneRadius": radius})
    forward = calibration.fit([p["point"] for p in points[::2]], [818, 982])
    inverse = calibration.inverse(forward)
    checks = calibration.residuals(forward, [p["point"] for p in points[1::2]])
    report = {"forwardSourceToPlane": forward, "inversePlaneToSource": inverse,
              "outerRail": points, "withheldRms": math.sqrt(statistics.mean(v*v for v in checks)),
              "withheldMaxAbs": max(map(abs, checks)),
              "method": "Local angular-median rail centroid within previous plane radii 635..644; all even rays fit, all odd rays withheld; no rejection. Prior fit supplies search window only."}
    (output / "fit.json").write_text(json.dumps(report, indent=2)+"\n")
    strip = polar(source, lambda x, y: calibration.point(inverse, x, y))
    strip.save(output / "remeasured-polar.png")
    annotated = source.copy()
    draw = ImageDraw.Draw(annotated)
    rail = [calibration.point(inverse, 650+640*math.cos(math.radians(t)),
                             650+640*math.sin(math.radians(t))) for t in range(361)]
    draw.line(rail, fill=(0, 255, 180), width=1)
    annotated.save(output / "fit-overlay.png")
    # Red illumination retains markedly better signal in red than the minimum
    # channel. Compare local black/white normalization, without replacing dots.
    corrected = strip.convert("L")
    src = strip.load()
    measurements = []
    for name, angles, channel in [("blue", (54, 71), 2), ("red", (134, 154), 0)]:
        left, right = [round(t/360*strip.width) for t in angles]
        crop = strip.crop((left-60, 0, right+60, strip.height))
        channels = Image.new("RGB", (crop.width, 4*(crop.height+22)), "#191919")
        labels = ImageDraw.Draw(channels)
        for row, (label, image) in enumerate([("Original", crop),
                ("Red", crop.getchannel("R")), ("Green", crop.getchannel("G")),
                ("Blue", crop.getchannel("B"))]):
            labels.text((4, row*(crop.height+22)+4), label, fill="white")
            channels.paste(image.convert("RGB"), (0, row*(crop.height+22)+22))
        channels.save(output / f"{name}-channels.png")
        # The four dot rows are normalized together, using overlapping windows
        # and smoothly interpolated reference levels. Rails are assessed separately.
        lows, highs = [], []
        for x in range(left-60, right+61):
            values = [src[xx, y][channel] for xx in range(x-16, x+17)
                      for y in range(23, 69)]
            lows.append(quantile(values, .18))
            highs.append(quantile(values, .92))
        reference = {}
        for side, x in [("left", left-42), ("right", right+42)]:
            values = [round(.299*src[xx, y][0]+.587*src[xx, y][1]+.114*src[xx, y][2])
                      for xx in range(x-16, x+17) for y in range(23, 69)]
            reference[side] = [quantile(values, .18), quantile(values, .92)]
        for gain in [.75, 1.0, 1.25]:
            trial = corrected.copy()
            dst = trial.load()
            for x in range(left, right+1):
                mix = (x-left)/(right-left)
                lo, hi = [reference["left"][i]*(1-mix)+reference["right"][i]*mix for i in range(2)]
                black, white = lows[x-left+60], highs[x-left+60]
                weight = min(1, (x-left)/30, (right-x)/30)
                weight = weight*weight*(3-2*weight)
                for y in range(9, 80):
                    target = lo+(src[x, y][channel]-black)*(hi-lo)/max(1, white-black)*gain
                    dst[x, y] = round(dst[x, y]*(1-weight)+max(0, min(255, target))*weight)
            trial.crop((left-60, 0, right+60, strip.height)).save(output / f"{name}-local-{gain}.png")
            if gain == 1:
                corrected = trial
        measurements.append({"sector": name, "angles": angles, "channel": channel,
                             "referenceQuantiles": reference,
                             "sourceWhiteRange": [min(highs), max(highs)],
                             "sourceBlackRange": [min(lows), max(lows)]})
    corrected.save(output / "corrected-polar.png")
    (output / "tonal-measurements.json").write_text(json.dumps(measurements, indent=2)+"\n")
    print(f"retouch-assessment.ok withheld-rms={report['withheldRms']:.3f} max={report['withheldMaxAbs']:.3f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    assess(parser.parse_args().output)
