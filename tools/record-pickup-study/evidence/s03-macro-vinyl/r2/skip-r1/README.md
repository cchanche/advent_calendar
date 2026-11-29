# Animation-only controls removed — skip-r1

2026-11-29 · standalone pickup study · owner review pending.
Controls **`skip-r1`**, input **`tap-r1`**, accepted handling **`staged-r1`** and
background **`scroll-r2-v3-accepted`**. This supersedes the visible skip inventory
in close-r1; historical reports remain untouched.

## Owner request and scope

“I still see some buttons appearing during animations that suggest interrupting
them. also remove these. ex: "read right now", "read left now". Use subagent
exclusively, also for checks”. The narrow authorization includes all implementation,
documentation and checks by this subagent, then a stop for owner review.

Removed pickup `[data-read]` (Read left/right now), `[data-cover]` (See cover now),
their `.pose-controls` / `.pose-options` row, associated pickup-only CSS, and
“read now to skip” caption suffixes. No other dedicated animation-only action was
present. Close sleeve remains absent; no replacement skip/close gesture is added.

Ordinary new intent still wins immediately: fresh cover input interrupts paper and
opens left; either panel command makes opening readable; reading touch and repeated
panel commands settle panel travel. Outside return gathers and places, with repeated
return settlement and stale-work rejection. Motion, same-contact arbitration,
geometry, identity, wrapping, source gap, background configuration/freeze/rebase,
and progress boundaries are unchanged. No input lockout or animation wait was added.

Shared material change is limited to three optional-control guards: read-label
assignment plus read/cover click bindings. Every reference was inspected; its
standalone controls and accepted motion remain, verified by fresh material regression.

## Exact visible pickup UI

- Held-record actions: fresh object tap to unwrap/open; outside tap to return.
- Ordinary reading: **View left inside**, **View right inside**, **See both halves**,
  disabled **Listen · sample only**; native scroll and optional swipe.
- **Return geometry lab** and its two existing Lab controls; existing wrapping,
  photo, retry and manual-turn study controls remain.
- Guidance: **Wrapped · Tap record to unwrap**; **Sleeve closed · Tap cover to open**;
  **Unwrapping · Tap record to open now**; **Opening sleeve · left inside**;
  **Moving to left inside** / **Moving to right inside**;
  **Sleeve opened · left inside** / **Sleeve opened · right inside**;
  **Both halves · choose an inside to read**.
- **Tap outside to put back** and **Scroll the writing · tap panel labels or swipe
  sideways** remain. Held/route status retains its existing date/state messages.

Trace: 003 FR-018; 002 FR-007/008/014/015 and interaction §§1/7. The clarified
contract distinguishes removal of visible dedicated skips from ordinary command
interruption and internal settling; no semantic/progress transition is removed.

## Actual verification

Each directory contains `browser-checks.json`; captures are PNGs. Node 24.22.3,
existing Chromium 159.0.8154.6 through CDP. Target layouts 375 × 667 / 667 × 375,
2×, scale 1; settled-zoom and reduced-height proxies retain explicit attribution.
Existing owner Vite server was available; no server lifecycle action was taken.
Direct-file checks are also recorded. These are supplementary checks, not Safari.

The new `skip` group includes animation-state control/hint absence, ordinary immediate
input, same-object/stale/repeat-return checks plus updated close/tap groups. Inherited
coverage retains long text, native reading/swipe, holds with no automatic advances,
orientation/lifecycle/failure/reduced-motion cases. Staged/background groups preserve
ordered geometry, holder placement, freeze/rebase and overlapping suspensions.

**Test-first:** `red-baseline` fails its first check: during unwrap the dedicated
skip controls/hints still exist. The completed run records no console findings.
`input-direct` then passed 58 checks before the paper-completion assertion failed:
the old driver's generic settled predicate treats an empty unwrapping attribute as
false. The new no-auto-open assertions now explicitly await attribute absence rather
than invoke a removed button. This was a driver correction, not a runtime change.
All reports/captures are retained.

| Final report directory | Passed  | Captures |
| ---------------------- | ------- | -------- |
| `input-direct-v2`      | 99/99   | 16       |
| `input-server`         | 99/99   | 16       |
| `inherited-direct`     | 123/123 | 12       |
| `staged-direct`        | 123/123 | 8        |
| `motion-server`        | 86/86   | 5        |
| `material-direct`      | 149/149 | 4        |

Six passing groups: **679 checks, 61 captures**, zero browser warnings/errors/exceptions.
Counts describe complementary checks, not unique product requirements. Opening
portrait and panel-travel landscape captures were inspected: no dedicated interruption
row appears, ordinary panel/outside actions and full-size reading remain. Screenshots
are stills, not motion recordings. Repository/document gate results follow below.

## Repository, document and preservation checks

- `vp fmt --check`, `vp check`, `vp test run` (329/329, 14 files), `vp build`, six
  affected-script syntax checks and `git diff --check` pass on Node 24.22.3.
  App tests ran after all browser work finished, with unchanged default timeouts.
- The first lint checkpoint had an unused destructured helper in the new driver;
  it was removed. Final check retains only the existing protected
  `marker-fonts.js:91` floating-promise warning, 0 errors. A subsequent check briefly
  encountered the freshly written unformatted document report; formatting resolved it.
  Checkpoint results are retained in `repository-gates.json`; final formatting/lint
  and syntax results are in `final-checks.json`.
- `verify-documents.py` checks all **16 changed/new Markdown documents**, **454 local
  links including 248 Markdown anchors**, with no failures. One unchanged deployment
  link needs an external checkout and is excluded from local validation.
- **136 task checkboxes** (44/52/40 by feature) and **85 requirement IDs** (27/29/29)
  match the intake snapshot. Feature 003's T001–T034 checked / T035–T040 unchecked
  status is preserved; no requirements renamed/removed.
- Before/after local snapshot: **1,054 unrelated pre-existing files** unchanged,
  including **843 prior evidence files**, **75 protected files**, Git index and
  the separate separator/font README excerpt. New files are confined to the new
  driver and this evidence directory. Main / HEAD `da30630` retained.

Exact allowlisted results: `document-preservation.json`. Snapshot hashes stay in
`/tmp/opencode/skip-r1-preservation.json`; no confidential content or source copies
are emitted by the audit. Historical R2 entries stay attributed; the latest R2
section and current handoffs supersede earlier visible-skip inventories.

## Boundary and next step

Owner reviews the simplified UI one observation at a time. Background and staged
handling remain accepted/closed. New UI owner approval, full integrated/seven-quality,
002 T020/T021, S02 physical Safari, intended-phone/integration/release remain pending;
003 T001–T034 stay checked and T035–T040 unchecked. No staging/commit, phone result,
production/listening/progress or separator/marker-font integration is claimed.

Rerun with nvm-selected `.nvmrc`, existing `CHROME_BIN`, **fresh** `STUDY_OUTPUT`,
and `STUDY_GROUP=skip node tools/record-pickup-study/verify-pickup.mjs`. Other affected
groups: `inherited`, `staged`, `motion`; material uses its separate
`verify-panel-travel.mjs` driver. Set `STUDY_URL` only for an already-running server.
