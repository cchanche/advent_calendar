#!/usr/bin/env python3
"""Preparation-interface regressions using tiny synthetic local photographs."""

import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from PIL import Image

SPEC = importlib.util.spec_from_file_location("prepare", Path(__file__).with_name("prepare-turntable.py"))
PREP = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PREP)


class PreparationContract(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix="preparation-test-", dir="/tmp/opencode")
        self.root = Path(self.temp.name)
        self.root_patch = patch.object(PREP, "ROOT", self.root)
        self.root_patch.start()
        sources = []
        for sid, name in PREP.ORIGINALS.items():
            path = self.root / name
            Image.new("RGB", (16,16), (70,90,110)).save(path)
            with Image.open(path) as image:
                sources.append({"id": sid, "path": name, "width": 16, "height": 16, "format": image.format,
                                "integrity": {"algorithm": "sha256", "value": PREP.digest(path)}})
        self.recipe = {"revision": "synthetic", "sources": sources, "preparations": [{
            "revision": "synthetic", "sourceId": "photo-1", "purpose": "record",
            "fit": {"kind": "identity", "direction": "output-to-source", "matrix": [1,0,0,0,1,0,0,0,1]},
            "crop": {"pivot": [8,8], "radius": 7, "edgeFeatherPx": 1},
            "export": {"width": 16, "height": 16, "format": "PNG"},
            "outputs": [{"path": "record.png", "width": 16, "height": 16}],
        }]}

    def tearDown(self):
        self.root_patch.stop()
        self.temp.cleanup()

    def run_recipe(self, recipe=None, output="out"):
        file = self.root / "recipe.json"
        file.write_text(json.dumps(recipe or self.recipe))
        PREP.run(file, self.root / output)

    def rejects(self, category, change):
        recipe = copy.deepcopy(self.recipe)
        change(recipe)
        with self.assertRaisesRegex(PREP.PreparationError, category):
            self.run_recipe(recipe)
        self.assertFalse((self.root / "out").exists())

    def test_geometry_rejections(self):
        for matrix, category in [([float("nan")]+[0]*8, "geometry.nonfinite"),
                                 ([0]*9, "geometry.singular"),
                                 ([1,0,0,0,1,0,1,0,-8], "geometry.denominator")]:
            with self.subTest(category=category):
                self.rejects(category, lambda r: r["preparations"][0]["fit"].update(matrix=matrix))
        self.rejects("geometry.unknown", lambda r: r["preparations"][0]["fit"].update(kind="unknown"))

    def test_missing_and_changed_source(self):
        original = self.root / PREP.ORIGINALS["photo-1"]
        original.unlink()
        self.rejects("source.missing", lambda r: None)
        Image.new("RGB", (16,16), "red").save(original)
        self.rejects("source.integrity", lambda r: None)

    def test_destinations(self):
        for name in ["../escape.png", "record_2.png"]:
            self.rejects("destination.unsafe", lambda r: r["preparations"][0]["outputs"][0].update(path=name))
        (self.root / "out").symlink_to(self.root, target_is_directory=True)
        with self.assertRaisesRegex(PREP.PreparationError, "destination.unsafe"):
            self.run_recipe()

    def test_export_failure_publishes_nothing(self):
        with patch.object(PREP, "prepare", side_effect=OSError("synthetic")):
            with self.assertRaisesRegex(PREP.PreparationError, "export.failed"):
                self.run_recipe()
        self.assertFalse((self.root / "out").exists())
        self.assertEqual(list(self.root.glob(".turntable-stage-*")), [])

    def test_repeatability_and_nonfresh_output(self):
        originals = {n: (self.root/n).read_bytes() for n in PREP.ORIGINALS.values()}
        self.run_recipe(output="first")
        self.run_recipe(output="second")
        self.assertEqual((self.root/"first/record.png").read_bytes(), (self.root/"second/record.png").read_bytes())
        self.assertEqual(originals, {n: (self.root/n).read_bytes() for n in originals})
        with self.assertRaisesRegex(PREP.PreparationError, "destination.not-fresh"):
            self.run_recipe(output="first")

    def test_invalid_row_tone(self):
        self.rejects("neutralization.rows", lambda r: r["preparations"][0].update(neutralization={
            "kind": "rim-polar-rows", "innerRadius": 6, "polarWidth": 4050, "polarInner": 565,
            "polarHeight": 95, "rows": []}))


if __name__ == "__main__":
    unittest.main()
