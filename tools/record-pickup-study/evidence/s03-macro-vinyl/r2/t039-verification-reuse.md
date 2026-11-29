# T039 — verification reuse and remaining evidence

**2026-11-29 · evidence reuse assessment resolved.** The coordinator has joined and
checked T038's explicit [no-tuning-needed decision][feedback], satisfying the feedback
prerequisite. T039's verification is supported by evidence reuse; joined document
validation is recorded in the [current R2 handoff](README.md#t038t040-documentation-continuation--2026-11-29).
[T039's task text][tasks] expressly requires existing
passing results instead of a manufactured rerun when T038 changes nothing. Missing
phone records still prevent complete SC-005/QR-001 evidence and dependent phase/release
closure; completing this affected-verification task does not close those gates.

## Applicability and provenance

Read-only local Git checks at `a12a680ff07e0172b89672ed61c5a1340ce1d0e2` on `main`
confirmed parent `df86fe9` and a clean tracked checkout/index at entry. Allowlisted
path/count checks found:

- No working-tree/index changes across 69 tracked pickup runtime/asset/driver files,
  16 shared-material runtime/asset/driver files, or 54 application/test/toolchain files
  in the inspected scope; no missing tracked study files or non-document untracked
  files in those study/application scopes.
- The parent-to-HEAD pickup changes are `index.html`, `study.css`, `turntable.js`,
  `verify-pickup.mjs`, `verify-turntable-motion.mjs` and `verify-turntable.mjs`:
  the committed retirement/footer/retry-space repair and affected drivers described
  in [Photo1-r1][photo1]. Both canonical verification summaries are tracked at HEAD.
- Shared material, pickup assets and `prepare-turntable.py` have no changes from
  T035's base `828ef2a` to this HEAD. The application/test/toolchain scope has no
  parent-to-HEAD changes.

These checks establish no subsequent runtime revision to verify during this
documentation-only assessment. They do not retrospectively label any browser run
as an `a12a680` execution. Photo1-r1 retains **`df86fe9` plus then-uncommitted
retirement, footer correction, retry-space repair and drivers**. T035 retains
**`828ef2a` plus then-uncommitted owned-held-scroll repair and bounded drivers**.
Reassess reuse if the coordinator's final change set includes runtime, asset or
driver changes beyond that recorded baseline.

## Coverage carried forward

| Scope                                                           | Evidence and reuse boundary                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V1 / SC-001: source integrity, preparation and fidelity         | [Preparation exit][preparation] records reproducible R2 outputs, preserved originals, source-scale/full-turn evidence and accepted V3 defects. [Asset handoff][assets] records current paths and the later cleanup/reproduction checks. No source, crop, recipe or prepared pixels changed; retain accepted imperfections rather than assert defect-free fidelity.                                                                       |
| V2–V6 / SC-002–004: current Photo 1 scene and inherited journey | [Photo1-r1][photo1] passes **429/429 direct-file and 429/429 existing-server**, **48 captures per mode**: static 41, motion/continuity/entry 119, staged 145, inherited 124. Both modes record zero browser console findings and Photo 2 requests; **15 geometry comparisons per mode show 0px shift**, including combined loading/error/retry states. This covers the smaller sole-source controls layout and repaired retry footprint. |
| Deeper inherited handling/input and shared material             | [T035][t035] retains **561/561 per mode**, zero console findings and 87 unique captures per mode, including owned-scroll, swipe/quiet/input and full inherited regressions. Its pre-repair 48-capture paired matrix supports only unchanged composition/settled poses. Photo 2 comparisons remain historical. The unchanged material study's **149/149** remains historical reuse, not a fresh run.                                      |
| Required runtime gates                                          | Photo1-r1 records passing format/check, **329 tests in 14 files**, build, **13 syntax checks** and whitespace after the final browser groups. The existing `marker-fonts.js:91` `no-floating-promises` warning remains recorded. Those are prior runtime-gate outcomes; this documentation change needs its own document validation.                                                                                                     |
| V7 / SC-005 / QR-001                                            | [Canonical phone record][phone]: **owner-reported full intended-phone V7 execution pass**, including both orientations, reading/touch, zoom, reduced motion, rotation and actual background/resume. Required metadata and console evidence remain incomplete; Chromium measurements cannot fill them.                                                                                                                                    |
| V8 / SC-006                                                     | [T037 owner-review record][owner] joins accepted Photo 1 design, confirmed earlier normal-speed live review, seven-quality attribution and passing retirement checks. T037 is complete; there is no requested new source comparison, general reapproval or tuning.                                                                                                                                                                       |

Photo 1 is the sole live source. Photo 2 originals, prepared assets and historical
evidence remain preserved. Browser assertion totals are coverage records, not unique
requirement counts or physical-Safari results.

## Joined validation and remaining work

1. **Documented dependency and validation scope:** [T038's no-tuning decision][feedback]
   is joined and checked; the feedback prerequisite and evidence reuse assessment are
   resolved. The [current R2 handoff](README.md#t038t040-documentation-continuation--2026-11-29)
   records joined document validation and shared task links under the
   [documentation-only quality gate][constitution] and [quickstart reuse rule][quickstart].
   The no-tuning outcome triggers no application,
   browser, preparation or material rerun.
2. **Complete the phone record:** obtain actual installed iOS/build and identifiable
   Safari/WebKit version, layout/visual viewports in both orientations with visible
   controls, density/display/page zoom and ordinary/pinch scale, console access and
   findings, and exact tested revision/run date where recoverable. Preserve the
   confirmed grouped V7 pass; detailed observations remain unsupplied. Neither the
   selected target versions nor this checkout proves what was tested.
3. **Targeted new checks only where facts cannot be recovered:** missing measurements
   or an unperformed console inspection may need phone follow-up. Any scenario later
   established as unperformed needs its own result. If revision recovery establishes
   that the phone predates an affected runtime change, check that affected path on
   the current phone build. Do not infer this mismatch or require a blanket V7 rerun
   merely because the owner reported the pass.
4. **Later changes or findings:** actual requested tuning requires affected V1–V8,
   inherited and runtime gates, plus renewed owner/phone outcomes where affected.
   Shared-material changes trigger its regression; a documentation-only no-tuning
   outcome does not. Requested-but-unverified tuning must remain incomplete.

T040/phase-exit reconciliation must retain the phone evidence gap. Separate S02
material-phone verification, feature 002 real-scene T020/T021, production integration
and production-device/release acceptance retain their existing dispositions.

**Work performed here:** concise tracked-summary/contract review and read-only Git
structural checks. No application/browser/phone execution or raw JSON-log inspection;
the coordinator owns final document validation and shared task/index updates.

[tasks]: ../../../../../specs/003-macro-vinyl-background/tasks.md#phase-6-polish--cross-cutting-concerns
[feedback]: t038-feedback.md
[photo1]: photo1-r1/README.md
[t035]: t035-r1/README.md
[preparation]: ../r1/README.md#owner-acceptance-and-preparation-exit
[assets]: ../../../assets/README.md#selected-preparation-and-framing
[phone]: ../r1/phone.md
[owner]: ../r1/owner-review.md
[constitution]: ../../../../../.specify/memory/constitution.md#development-workflow-and-quality-gates
[quickstart]: ../../../../../specs/003-macro-vinyl-background/quickstart.md#automated-and-supplementary-commands
