#!/usr/bin/env python3
"""Download public Google Fonts digit subsets and their upstream licences locally."""

import json
import re
from pathlib import Path
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen

HERE = Path(__file__).resolve().parent
OUTPUT = HERE / "assets/marker-fonts"
CANDIDATES = [
    ("Permanent Marker", "permanent-marker", 400, "apache/permanentmarker"),
    ("Rock Salt", "rock-salt", 400, "apache/rocksalt"),
    ("Kalam", "kalam", 700, "ofl/kalam"),
    ("Caveat Brush", "caveat-brush", 400, "ofl/caveatbrush"),
    ("Knewave", "knewave", 400, "ofl/knewave"),
    ("Covered By Your Grace", "covered-by-your-grace", 400, "ofl/coveredbyyourgrace"),
]
USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


def download(url):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in {
        "fonts.googleapis.com", "fonts.gstatic.com", "raw.githubusercontent.com"
    }:
        raise ValueError("Unexpected font source")
    with urlopen(Request(url, headers={"User-Agent": USER_AGENT}), timeout=45) as response:
        return response.read()


def prepare():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    manifest = []
    for family, slug, weight, upstream in CANDIDATES:
        query = urlencode({"family": f"{family}:wght@{weight}", "text": "0123456789", "display": "swap"})
        css_url = f"https://fonts.googleapis.com/css2?{query}"
        css = download(css_url).decode("utf-8")
        urls = re.findall(r"url\((https://fonts\.gstatic\.com/[^)]+)\) format\('woff2'\)", css)
        if len(urls) != 1:
            raise ValueError("Expected one WOFF2 numeral subset")
        data = download(urls[0])
        if data[:4] != b"wOF2":
            raise ValueError("Unexpected font format")
        file = f"{slug}-{weight}-digits.woff2"
        (OUTPUT / file).write_bytes(data)
        license_name = "LICENSE.txt" if upstream.startswith("apache/") else "OFL.txt"
        upstream_url = f"https://raw.githubusercontent.com/google/fonts/main/{upstream}"
        (OUTPUT / f"{slug}-LICENSE.txt").write_bytes(download(f"{upstream_url}/{license_name}"))
        manifest.append({
            "family": family, "weight": weight, "file": file, "bytes": len(data),
            "characters": "0123456789", "request": css_url,
            "upstream": f"https://github.com/google/fonts/tree/main/{upstream}",
            "license": "Apache-2.0" if upstream.startswith("apache/") else "OFL-1.1",
            "licenseFile": f"{slug}-LICENSE.txt",
        })
        print(f"font.ok family={family} weight={weight} bytes={len(data)}")
    (OUTPUT / "sources.json").write_text(json.dumps(manifest, indent=2) + "\n")


if __name__ == "__main__":
    try:
        prepare()
    except Exception as error:
        raise SystemExit(f"font-preparation.failed category={type(error).__name__}") from None
