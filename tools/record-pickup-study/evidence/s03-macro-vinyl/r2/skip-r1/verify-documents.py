"""Local-only document/preservation audit; snapshot stores hashes, never source copies."""
import hashlib
import json
import pathlib
import re
import subprocess
import unicodedata
import urllib.parse

ROOT = pathlib.Path.cwd()
SNAPSHOT = pathlib.Path("/tmp/opencode/skip-r1-preservation.json")
OUT = pathlib.Path("tools/record-pickup-study/evidence/s03-macro-vinyl/r2/skip-r1")
before = json.loads(SNAPSHOT.read_text())
docs = [
    "readme.md",
    "specs/002-physical-record-opening/contracts/record-interaction.md",
    "specs/002-physical-record-opening/data-model.md",
    "specs/002-physical-record-opening/design/study-follow-ups.md",
    "specs/002-physical-record-opening/quickstart.md",
    "specs/002-physical-record-opening/spec.md",
    "specs/002-physical-record-opening/tasks.md",
    "specs/003-macro-vinyl-background/contracts/turntable-study.md",
    "specs/003-macro-vinyl-background/plan.md",
    "specs/003-macro-vinyl-background/quickstart.md",
    "specs/003-macro-vinyl-background/spec.md",
    "specs/003-macro-vinyl-background/tasks.md",
    "tools/record-material-study/README.md",
    "tools/record-pickup-study/README.md",
    "tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md",
    str(OUT / "README.md"),
]
runtime = [
    "tools/record-material-study/study.js",
    "tools/record-pickup-study/index.html",
    "tools/record-pickup-study/study.css",
    "tools/record-pickup-study/study.js",
    "tools/record-pickup-study/verify-pickup.mjs",
    "tools/record-pickup-study/verify-record-tap.mjs",
    "tools/record-pickup-study/verify-outside-return.mjs",
]


def matches(path, digest):
    return pathlib.Path(path).is_file() and hashlib.sha256(pathlib.Path(path).read_bytes()).hexdigest() == digest


def slug(text):
    text = re.sub(r"<[^>]+>", "", text).lower()
    return "".join(c for c in text if c in "-_ " or unicodedata.category(c)[0] in "LN").replace(" ", "-")


def anchors(path):
    text = path.read_text()
    result = set(re.findall(r"<(?:a|[a-z]+)[^>]+(?:id|name)=[\"']([^\"']+)", text))
    seen = {}
    for line in text.splitlines():
        match = re.match(r"^#{1,6}\s+(.+?)\s*#*$", line)
        if match:
            key = slug(match[1])
            number = seen.get(key, 0)
            seen[key] = number + 1
            result.add(key + (f"-{number}" if number else ""))
    return result


links = anchor_count = external = 0
failures = []
for source in docs:
    for href in re.findall(r'\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)', pathlib.Path(source).read_text()):
        if re.match(r"^[a-zA-Z][\w+.-]*:", href):
            continue
        path, _, anchor = urllib.parse.unquote(href).partition("#")
        path = path.split("?")[0]
        target = ((ROOT / source).parent / path if path else ROOT / source).resolve()
        if not target.is_relative_to(ROOT):
            external += 1
            continue
        links += 1
        if not target.exists():
            failures.append({"source": source, "category": "missing-path"})
        elif anchor and target.suffix == ".md":
            anchor_count += 1
            if anchor not in anchors(target):
                failures.append({"source": source, "category": "missing-anchor", "anchor": anchor})

allowed = set(docs + runtime)
unrelated = {p: h for p, h in before["files"].items() if p not in allowed}
unexpected = [p for p, h in unrelated.items() if not matches(p, h)]
paths = subprocess.check_output(["git", "ls-files", "--cached", "--others", "--exclude-standard"], text=True).splitlines()
new = [p for p in paths if p not in before["files"]]
new_ok = all(p.startswith(str(OUT) + "/") or p == "tools/record-pickup-study/verify-skip-controls.mjs" for p in new)
task_results = {}
for path, old in before["tasks"].items():
    current = [list(x) for x in re.findall(r"^- \[([ x])\] (T\d+)\b", pathlib.Path(path).read_text(), re.M)]
    task_results[path] = {"count": len(current), "unchanged": current == old}
id_results = {}
for path, old in before["ids"].items():
    current = sorted(set(re.findall(r"\b(?:FR|QR|SC)-\d+\b", pathlib.Path(path).read_text())))
    id_results[path] = {"count": len(current), "unchanged": current == old}

prior_evidence = {p: h for p, h in unrelated.items() if "/evidence/" in p}
protected = {p: h for p, h in before["files"].items() if any(x in p for x in ["marker-font", "separators", "/assets/", "/checklists/"])}
# Preserve the owner's separate-study handoff block byte-for-byte against git base:
# none of the authorized sessions changed it, unlike other sections of this README.
text = pathlib.Path("tools/record-pickup-study/README.md").read_text()
base = subprocess.check_output(["git", "show", "HEAD:tools/record-pickup-study/README.md"], text=True)
start, end = "**Photographic sleeve templates", "Open `index.html` directly"
excerpt_ok = text[text.index(start):text.index(end)] == base[base.index(start):base.index(end)]
report = {
    "documents": len(docs), "localLinks": links, "markdownAnchors": anchor_count,
    "unchangedExternalCheckoutLinks": external, "linkFailures": failures,
    "tasks": task_results, "requirementIds": id_results,
    "unrelatedFiles": len(unrelated), "unexpectedChanges": unexpected,
    "priorEvidenceFiles": len(prior_evidence), "priorEvidenceUnchanged": all(matches(p, h) for p, h in prior_evidence.items()),
    "protectedFiles": len(protected), "protectedUnchanged": all(matches(p, h) for p, h in protected.items()),
    "protectedReadmeExcerptUnchanged": excerpt_ok,
    "newFilesWithinScope": new_ok,
    "indexUnchanged": matches(".git/index", before["files"][".git/index"]),
    "branch": subprocess.check_output(["git", "branch", "--show-current"], text=True).strip(),
    "head": subprocess.check_output(["git", "rev-parse", "--short", "HEAD"], text=True).strip(),
}
report["passed"] = not failures and not unexpected and new_ok and excerpt_ok and all(x["unchanged"] for x in task_results.values()) and all(x["unchanged"] for x in id_results.values())
(OUT / "document-preservation.json").write_text(json.dumps(report, indent=2) + "\n")
print(json.dumps(report, indent=2))
raise SystemExit(0 if report["passed"] else 1)
