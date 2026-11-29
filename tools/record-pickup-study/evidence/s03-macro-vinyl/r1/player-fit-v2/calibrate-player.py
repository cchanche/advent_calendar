#!/usr/bin/env python3
"""Offline player fit assessment; write a fresh evidence directory, never originals."""

import argparse
import json
import math
from pathlib import Path
import statistics

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[6]


def solve(rows, values):
    size = len(rows[0])
    a = [[sum(row[i] * row[j] for row in rows) for j in range(size)]
         + [sum(row[i] * value for row, value in zip(rows, values))]
         for i in range(size)]
    for i in range(size):
        pivot = max(range(i, size), key=lambda k: abs(a[k][i]))
        a[i], a[pivot] = a[pivot], a[i]
        scale = a[i][i]
        if abs(scale) < 1e-12:
            raise ValueError("singular fit")
        a[i] = [v / scale for v in a[i]]
        for j in range(size):
            if j != i:
                factor = a[j][i]
                a[j] = [v - factor * p for v, p in zip(a[j], a[i])]
    return [row[-1] for row in a]


def multiply(a, b):
    return [sum(a[r * 3 + k] * b[k * 3 + c] for k in range(3))
            for r in range(3) for c in range(3)]


def inverse(m):
    a, b, c, d, e, f, g, h, i = m
    cofactors = [e*i-f*h, c*h-b*i, b*f-c*e, f*g-d*i, a*i-c*g,
                 c*d-a*f, d*h-e*g, b*g-a*h, a*e-b*d]
    det = a*cofactors[0] + b*cofactors[3] + c*cofactors[6]
    result = [v / det for v in cofactors]
    return [v / result[8] for v in result]


def point(m, x, y):
    den = m[6]*x + m[7]*y + m[8]
    return ((m[0]*x + m[1]*y + m[2])/den,
            (m[3]*x + m[4]*y + m[5])/den)


def fit(points, spindle):
    # Conic in spindle-relative coordinates, scaled for conditioning. The
    # projective denominator keeps that independently measured spindle fixed.
    rows = []
    for x, y in points:
        x, y = (x-spindle[0])/640, (y-spindle[1])/640
        rows.append([x*x, x*y, y*y, x, y])
    a, b, c, d, e = solve(rows, [1]*len(rows))
    g, h = -d/2, -e/2
    aa, bb, cc = a+g*g, b/2+g*h, c+h*h
    determinant = math.sqrt(aa*cc-bb*bb)
    divisor = math.sqrt(aa+cc+2*determinant)
    l00, l01, l11 = (aa+determinant)/divisor, bb/divisor, (cc+determinant)/divisor
    centered = [l00, l01, 0, l01, l11, 0, g/640, h/640, 1]
    return multiply([1, 0, 650, 0, 1, 650, 0, 0, 1],
                    multiply(centered, [1, 0, -spindle[0], 0, 1, -spindle[1], 0, 0, 1]))


def residuals(matrix, points):
    return [math.hypot(x-650, y-650)-640 for x, y in
            (point(matrix, *p) for p in points)]


def main(output):
    output.mkdir(parents=True, exist_ok=False)
    landmarks = json.loads((ROOT / "tools/record-pickup-study/assets/turntable/landmarks-r1.json").read_text())
    player = landmarks["player"]
    points = [p["point"] for p in player["outerRail"]]
    training = points[::2]
    rejected = []
    for _ in range(4):
        forward = fit(training, player["spindle"])
        residual = residuals(forward, training)
        center = statistics.median(residual)
        mad = statistics.median(abs(r-center) for r in residual)
        kept = [p for p, r in zip(training, residual) if abs(r-center) <= max(1.5, 3*1.4826*mad)]
        if len(kept) == len(training):
            break
        rejected.extend(p for p in training if p not in kept)
        training = kept
    forward = fit(training, player["spindle"])
    backward = inverse(forward)
    checks = residuals(forward, points[1::2])
    report = {"forwardSourceToPlane": forward, "inversePlaneToSource": backward,
              "trainingCount": len(training), "rejectedTrainingPoints": rejected,
              "withheld": [{"point": p, "radialError": r} for p, r in zip(points[1::2], checks)],
              "withheldRms": math.sqrt(statistics.mean(r*r for r in checks)),
              "method": "Spindle-constrained conic, even samples fit with 3-MAD rejection; all odd samples withheld, including suspected rail misidentifications."}
    (output / "fit.json").write_text(json.dumps(report, indent=2)+"\n")
    source = Image.open(ROOT / "tools/record-pickup-study/assets/turntable/player-source.webp").convert("RGBA")
    plane = source.convert("RGBa").transform((1300, 1300), Image.Transform.PERSPECTIVE,
        backward[:8], Image.Resampling.BICUBIC).convert("RGBA")
    plane.save(output / "plane.png")
    annotated = source.copy()
    draw = ImageDraw.Draw(annotated)
    rail = [point(backward, 650+640*math.cos(math.radians(t)), 650+640*math.sin(math.radians(t))) for t in range(361)]
    draw.line(rail, fill=(0, 255, 180, 255), width=1)
    for p in rejected:
        draw.ellipse((p[0]-5, p[1]-5, p[0]+5, p[1]+5), outline="red", width=2)
    annotated.save(output / "fit-overlay.png")
    # Polar strip retains approximately one source pixel per angular sample.
    strip = Image.new("RGBA", (4050, 110))
    src, dst = plane.load(), strip.load()
    for x in range(strip.width):
        t = x/strip.width*2*math.pi
        for y in range(strip.height):
            r = 550+y
            px, py = round(650+r*math.cos(t)), round(650+r*math.sin(t))
            dst[x, y] = src[px, py] if 0 <= px < 1300 and 0 <= py < 1300 else (0, 0, 0, 0)
    strip.save(output / "rim-source-scale.png")
    print(f"player-fit.ok retained={len(training)} rejected={len(rejected)} withheld-rms={report['withheldRms']:.3f}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    main(args.output)
