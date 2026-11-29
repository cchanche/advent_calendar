"""Reproduce the capture-only adapter from its attributed committed harness.

Run from the repository root with a fresh /tmp/opencode directory argument.
This writes verification sources only, never runtime or historical evidence.
"""

import json
import pathlib
import re
import shutil
import subprocess
import sys

BASE = "828ef2ad2088af3640b6b0d1e452957d51cb8e8d"
root = pathlib.Path.cwd()
output = pathlib.Path(sys.argv[1]).resolve()
if not output.is_relative_to(pathlib.Path("/tmp/opencode")):
    raise SystemExit("Output must be under /tmp/opencode")
output.mkdir(parents=True, exist_ok=True)
if (output / "matrix-driver.mjs").exists() or (output / "matrix.mjs").exists():
    raise SystemExit("Use a fresh output directory")
source = subprocess.check_output(
    ["git", "show", BASE + ":tools/record-pickup-study/verify-pickup.mjs"], text=True
)
source = re.sub(
    r'from "(\./[^\"]+)"',
    lambda m: 'from "'
    + (root / "tools/record-pickup-study" / m[1]).resolve().as_uri()
    + '"',
    source,
)
source = source.replace(
    'const directory = fileURLToPath(new URL(".", import.meta.url));',
    "const directory = " + json.dumps(str(root / "tools/record-pickup-study")) + ";",
)
source = source.replace('    "all",', '    "matrix",\n    "all",', 1)
source = 'import { verifyMatrix } from "./matrix.mjs";\n' + source
needle = '  if (["all", "scroll", "motion"].includes(group))'
assert needle in source
source = source.replace(
    needle,
    '  if (group === "matrix") await verifyMatrix(motionHarness, studyURL);\n' + needle,
    1,
)
source = source.replace('      "inherited",', '      "matrix",\n      "inherited",', 1)
needle = "    report.captures.push({"
assert needle in source
source = source.replace(
    needle,
    '    const matchingState = group === "matrix" ? await evaluate(`matrixPose()`) : undefined;\n'
    + needle
    + "\n      matchingState,",
    1,
)
shutil.copy2(pathlib.Path(__file__).with_name("matrix.mjs"), output / "matrix.mjs")
(output / "matrix-driver.mjs").write_text(source)
print("matrix_driver=" + str(output / "matrix-driver.mjs"))
