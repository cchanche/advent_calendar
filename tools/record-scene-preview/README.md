# T020 · real record-scene preview

**Final acceptance closure — 2026-11-30:** existing Spec Kit gates are closed;
remaining phone evidence is waived, not passed. [Closure](../../specs/acceptance-closure.md)
supersedes earlier blockers below. Do not request phone evidence in future iterations.

Development-only synthetic demonstration using the real `RecordScene` for feature 002.
The live preview now uses platform `sources`. Historical T027–T050 artifact scripts,
saved editions and evidence predate the source-only schema and same-context icon links;
their `listeningUrl` fixtures are not valid current authoring inputs. Current regression
checks are the Vite+ test suite; source-icon browser verification is recorded in
[listening sources](../../docs/listening-sources.md#implementation-verification--2026-11-30).
Open `http://localhost:5173/tools/record-scene-preview/` on the owner's existing
visible Vite server. This entry needs Vite; opening its HTML as a local file
does not compile TSX.

Harness mount selector: `#record-scene-preview[data-preview-ready="true"]`,
then its real `.record-scene` descendant. Root data attributes expose the selected
synthetic scenario and acknowledged U/O counts; mounted does not mean verified.

Design handoff: [material study](../record-material-study/README.md), then the
accepted [pickup journey](../record-pickup-study/README.md). The authoritative
[interaction contract](../../specs/002-physical-record-opening/contracts/record-interaction.md)
governs the real-component review. The accepted standalone study and feature 003
closure do not supply T021 approval.

## Current T054–T055 reconciliation · 2026-11-30

Publication reconciliation and the acceptance matrix are complete, with current content,
intentional empty dates and destinations owner-approved. **Release remains blocked** on
phone records, normal-mode date/restoration and external Listen return. T050 stays complete;
T051 stays administratively closed with technical verification incomplete. The inherited
first-use observation alone is waived, not passed. [Current matrix and evidence attribution](../../specs/002-physical-record-opening/implementation-evidence.md#t054t055-reconciliation-checkpoint--2026-11-30).
No new preview/browser campaign; same-agent document review only. Stop without commit/push.

## Historical T051 administrative closure · 2026-11-30

**T051 is administratively closed by explicit owner direction; technical verification
remains incomplete and missing phone evidence remains release-blocking.** The owner
authorizes the documentation commit, not push/deployment or a constitution waiver.
[Decision and retained blockers](../../specs/002-physical-record-opening/implementation-evidence.md#t051-administrative-closure--owner-direction-2026-11-30).

## Historical T051 checkpoint · 2026-11-30

T051 is **opened and incomplete**. Existing preview/artifact passes retain their
original scope; fresh phone evidence is owner-reported production test-mode lifecycle
and reload-reset observations. Missing exact versions, numeric measurements, console
inspection and normal-mode date/restoration facts remain explicit. The owner leaves
measurements blocked and skips independent review for now. [Canonical evidence and
bounded continuation](../../specs/002-physical-record-opening/implementation-evidence.md#t051-bounded-phone-checkpoint--incomplete-2026-11-30).
No new preview server or browser campaign ran; T050 remains complete.

## Historical T050 production review · 2026-11-30

**T050 is complete; T051 is unopened.** The owner confirms production `?mode=test`
on deployed `8f01a1c`, intended A2275 phone with iOS 27.2.1 and bundled Safari, both orientations with visible Safari
controls, and all remaining T050 touch/reading/return/motion checks. The owner accepts
this review with explicit T050-only recording and numeric viewport/density/zoom
evidence waivers. Measurements are unrecorded, not passes; T051 records remain required.
[Completion attribution](../../specs/002-physical-record-opening/implementation-evidence.md#t050-completion--owner-phone-review-and-measurement-waiver-2026-11-30).
No new commit, push, deployment or later task is authorized.

The following continuation and first-batch statuses are historical pre-phone records.

**Current continuation:** another **380 checks / five cases / five successful
commands** pass on unchanged runtime, all root/portrait/reduced motion. One artwork
probe failure is retained; independent fixture/code and evidence reviews pass. JSON
now retains **24 attempts / 13 successful / 11 failed**, with **2188 passing checks /
23 cases across 13 successful focused commands in two batches**. Its top-level pass
is only the latest **edition** command. Preserve the prior 1808/18/eight attribution.

Owner Chrome **158.0.8127.37** live review passes both reduced-motion orientations,
mid-motion preference change, listed current-holder/interruption/rotation paths,
selection, pinch (mechanism unspecified), and actual right-panel synthetic-tab return.
Console was explicitly inspected with no warnings/errors. New numeric viewports/zoom
remain unrecorded. Latest recording status is **none**; the explicit
[T050-only recording waiver](../../specs/acceptance-scope.md#feature-002-t050-production-recording-waiver--2026-11-30)
accepts documented live visual review instead. Phone visible-controls/physical
requirements remain blocked: **T050 incomplete, T051 unopened**. The temporary owner
preview is cleaned; the owner's development server remains untouched.

**Historical first-batch checkpoint:** the following retains its original results
and then-unknown/blocked facts, superseded where stated above.

**T050 remains incomplete; T051 is unopened.** The synthetic production campaign on
`973de182` plus frozen, uncommitted study-aligned runtime passes **1808 checks / 18
cases across eight successful focused commands**. Ten failed attempts are retained;
[touch-artifact-checks.json](evidence/touch-artifact-checks.json)'s top-level pass is
only the latest history-motion run. Independent artifact review passes without scope
blockers. Node **24.22.3**, Chrome **159.0.8154.6**; configured target layouts/DPR 2
and 667 × 300 short-viewport coverage remain supplementary Chromium evidence.

The owner explicitly accepts all five production design qualities on revised preview
4176, including study-paced opening and both-panel closing in both orientations, plus
the listed reading/type, gesture/rotation, interrupted-return and both-panel synthetic
Listen checks. Initial “everything else fine” was study-only; later production
baseline approval is separately recorded. Initial portrait measurements/local recording
belong to the rejected original artifact; revised landscape size is reported only
and revised-recording status is unknown. All temporary review servers were cleaned.

[T050 outcomes, provenance and remaining requirements](../../specs/002-physical-record-opening/implementation-evidence.md#t050-production-touchreadability--in-progress-2026-11-30)
retain failed attempts, historical reuse and exact owner attribution. Actual phone
visible-controls, live reduced-motion and native pinch/selection/Safari-edge coverage
are unavailable; remaining recording/scenario evidence is not waived. No commit,
push, deployment or later task is authorized.

### Focused T050 harness usage

[verify-touch-artifact.mjs](verify-touch-artifact.mjs) builds isolated synthetic
artifacts through [artifact-fixtures.mjs](artifact-fixtures.mjs). Use only with an
authorized temporary loopback server, the exclusive serial browser/application-test
slot, and frozen runtime. Select the pinned Node in each shell. Example affected case:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
node tools/record-scene-preview/verify-touch-artifact.mjs --serial-slot --runtime-frozen --only=history-motion --orientation=portrait --motion=normal --mount=root
```

This command is usage guidance, not an additional execution. The dedicated
[serve-touch-review.mjs](serve-touch-review.mjs) supports authorized live synthetic
artifact review; the former review ports are closed. Reuse historical checks only
within their original runtime/scope, and schedule any continuation as bounded T050
work. Five automated Listen checks cover the left panel with intercepted unavailable
documents; owner both-panel outcomes are separate from real service verification.

## Historical T049 synthetic artifact verification · 2026-11-29

Runtime remains at `0ea53d7590ae369c73c31f6318d813f46754eeb4`, tested with uncommitted
T049 harness/docs. [verify-artifact.mjs](verify-artifact.mjs) and
[artifact-fixtures.mjs](artifact-fixtures.mjs) verify complete synthetic production
builds at root and trailing-slash subdirectory URLs, without development source-module
interception. The owner-authorized separate temporary loopback server preserved the
development server. **558 checks / eight case entries pass across five successful
focused commands**; three failed probe attempts are retained in
[artifact-checks.json](evidence/artifact-checks.json). Its top-level pass covers the
latest replacement run only. Node **24.22.3**, Chrome **159.0.8154.6**; configured
**375 × 667 / DPR 2** is supplementary Chromium coverage.

[T049 outcomes and provenance](../../specs/002-physical-record-opening/implementation-evidence.md#t049-production-artifact-verification--2026-11-29)
record journey, fragments, assets, retry, actual tab/process closure, states and
network/console checks. **T049 is complete; global static/link checks pass and final
independent completion-claims review has no blockers.** Synthetic verification does not approve
release content or establish phone/visual-touch acceptance. Stop after T049; T050 is
the next proposal only. S02 and publication gates remain separate. Earlier results
below retain their historical attribution; committing did not rerun them.

## Historical US3 verification · 2026-11-29

**T034–T045 are complete.** Independent final T045 review passes with no blocker
within the owner's scope (read-only inspection, no additional browser run). Fresh
post-CSS `vp test run` passes **700 tests / 25 files**, **20.43 s**, exit **0**;
`vp build` passes **46 modules**, **381 ms**, exit **0**, under Node **24.22.3**.
Final global checks pass under Node **24.22.3**: `vp fmt --check` **384 files**;
`vp check` **82 linted files, 1 inherited warning / 0 errors**, both exit **0**.
The warning is `no-floating-promises` at `tools/record-pickup-study/marker-fonts.js:91:3`.
The coordinator confirmed clean `main` at `30e6e79` before resumed work, Node
24.22.3, one worktree, feature 002 and both local routes returning HTTP 200.
[Current US3 evidence, exact run counts and attribution](../../specs/002-physical-record-opening/implementation-evidence.md#resumed-us3-verification-and-evidence-reconciliation--2026-11-29).

`verify-us3.mjs` reports **674 passing checks / 21 scenario executions across focused
runs**: **488 / 19 reused pre-CSS results** and **186 / 2 fresh affected long-reading
results** after the short-landscape layout correction in `calendar.css`. This is not
one combined campaign. The browser writer confirms the reused counts and zero external
attempts from actual run outputs; older JSON summaries omit counts/network diagnostics,
so those results are agent-reported rather than independently reconstructed from JSON.
The [US3 record](evidence/us3-checks.json) preserves failed attempts; top-level `pass`
applies only to the latest focused run: **2 scenarios / 186 passed / 0 failed**,
**Chrome 159.0.8154.6**, with **43 prior summaries**. Future summaries retain counts/allowlisted
diagnostics, leaving unknown historical values null.

Fresh long-reading verification covers native-touch final-passage reachability,
distinct retained offsets, actual native clamp after both maxima shrink, fresh-open
reset, 667 × 300 containment and controls at least 44 × 44 CSS pixels. Both-panel
Listen/failure recovery reports four interceptions/four sandbox documents, zero
external attempts and zero diagnostic errors, unexpected blocks or console
warnings/errors/exceptions. Reused focused runs cover same-URL artwork retry after a
new snapshot and distant permitted-artwork byte deferral at both sizes. Popup setup
failure now closes immediately; that failure path was statically reviewed, not
failure-injection tested.

Independent review accepts same-URL artwork recovery in the writer-reported reused
`type-art-failed` run (**47 checks**): initial failure, identical-URL new snapshot,
additional request, successful decode and continued reading. Its retained successful
summary does not independently reconstruct all 47 checks; this is accepted attributed
evidence, not an unverified gap.

The earlier precommit tests/checks retain their historical `10f0283` plus then-uncommitted
US2/US3 attribution; the later commit did not rerun them. Intended-phone verification
is deferred to production/pre-release, not a US3 batch blocker. Completed US1/US2,
feature 003 closure and separate S02/release obligations retain their scope. Stop at
T045; T046 onward is not authorized.

### US2 inspection and date behavior

T028–T033 synthetic root-development verification uses `verify-us2.mjs` against the
owner's existing Vite server at `http://localhost:5173/`. Select the pinned Node in
each shell, then run serially with runtime writers stopped:

```bash
export NVM_DIR="$HOME/.nvm"
. "$NVM_DIR/nvm.sh"
nvm use "$(cat .nvmrc)" || exit 1
node --version
test "$(node --version)" = "v$(cat .nvmrc)" || exit 1
node tools/record-scene-preview/verify-us2.mjs
```

[US2 evidence](evidence/us2-checks.json): **19 scenarios / 289 checks passed across
attributed runs** — independent inspection-only **2 / 108**, supporting action/date/
lifecycle/retry cases **17 / 181**. Chrome 159.0.8154.6, Node 24.22.3; both target
orientations at 2×. The final run verifies portrait only (54 checks); passing landscape
and supporting results are reused, not reported as one final combined rerun.
Startup-allowlist and Retry edge-probe failures remain recorded, with no resulting
application fix. **T028–T033 are complete:** fresh full-suite checks pass 620 tests /
21 files, post-cleanup lifecycle/reveal passes 58 / 2, build passes 46 modules and
`vp check` passes with one inherited warning. The historical US2 stop and proposed
T034–T045 continuation are superseded by the current authorization above. No commit or
push occurred during that delivery.
[Current implementation and verification](../../specs/002-physical-record-opening/implementation-evidence.md#us2-delivery-and-verification-checkpoint--2026-11-29).

Requests are intercepted before delivery; edition/artwork and failure inputs are
synthetic, with exact progress-membership and hidden-content checks. Reduced-motion
Chromium and synthetic lifecycle signals supplement existing US1 evidence; they do
not verify a production artifact, normal-speed continuity or physical iPhone Safari.
The harness writes the linked evidence record and retains prior attempt summaries.

### Historical US1 integration

The following records the earlier US1 checkpoint; the US2 completion above supersedes
its execution stop and proposed-next status while preserving its evidence attribution.

**Completed US1 integration:** [integration-checks.json](evidence/integration-checks.json)
records **T022–T027/F1–F4 complete; authorized stop at US1**. Independent lossless
PNG transition review verifies content attached to both panels in the brief spread,
visible zoom-out/gather and the final corrected cover handoff from either panel in
both orientations. The coordinator corroborated sampled sheets; this is sampled
static evidence, not continuous playback or an owner-observed/physical-phone pass.
The owner's approved direction and actual implementation verification support closure.

Checks: **594 tests / 21 files passed before the cover-only CSS fix**, with unaffected
coverage reused; **117 / 3 targeted tests passed after CSS**, final `vp check` passed
(one inherited marker warning), build passed (46 modules), **240 / 2** post-CSS
root-development synthetic application checks. Pre-CSS **394 / 12** and **942 / 14**
development synthetic preview checks are reused for unaffected behavior. These browser
campaigns are not production-artifact verification. Progress follows actual usable
presentation, never animation timing. [Current checks and visual findings](../../specs/002-physical-record-opening/implementation-evidence.md#content-bearing-correction-automated-verification--2026-11-29).

The structured historical stationary-layer section preserves **574 / 21**, **212**
root-development synthetic application checks (then labelled production), **100**
failed-right preview checks, the F2 visual failure and old JPEG limitations. Those
results are distinct from the correction's new runs and lossless PNG review. The
pre-cover-fix **232 / 2** campaign and its subsequently observed cover scale/crop jump
also remain historical; the post-CSS 240-check campaign and new handoff sheets verify
that correction. At that historical checkpoint, T028–T033 were proposed next and
had not been executed or marked complete; their subsequent completion is recorded above.

The automated/browser results below retain their pre-pull/pre-rebase implementation
attribution; they are not reruns for the newly authorized T022–T027 batch.

The integrating session reports **488 tests / 18 files passed** and **build passed
(43 modules)**. Final targeted browser verification passed **14 cases / 780 checks**
(`f6hzRf`): both target sizes at 2×, normal/reduced motion, staged pickup/return,
rotation, long/unbroken panels with native scrolling and single-contact interruption.
See the durable [browser results](evidence/browser-checks.json) for scope and attribution.

The earlier 50-case run (`OMrA4d`) supplies passing varied-artwork/readiness cases;
its historical incorrect scroll assertions remain preserved. It is not a full-matrix
pass or a final-revision rerun of all cases. Final formatting/check status belongs
in the shared [implementation evidence](../../specs/002-physical-record-opening/implementation-evidence.md).

**T021 complete by scoped owner review — 2026-11-29.** At checkpoint `f9edb5b`,
the owner reports all asked checks passing in VS Code integrated-browser device
emulation in both requested orientations at 2×, with the exceptions below. The
owner explicitly defers physical-phone review to production/pre-release so it does
not block progress. Engine/version, actual viewports/zoom, recordings and the exact
loaded revision are unrecorded; this is owner report, not agent visual proof.

**Keep the simpler unwrap**, which the owner prefers. Deferred revisions:
**T021-F1** return from left parks right of the slot then teleports;
**T021-F2** opening jumps straight left instead of showing the fold/spread cue;
**T021-F3** closing lacks the earlier zoom-out and may happen offscreen;
**T021-F4** unnecessary per-record state explanations should be removed (their
possible effect on animation is unverified). That prose belongs to shared
`RecordScene`, separate from the preview guide/counters; retain necessary
locked/unavailable feedback and retry. F1–F4 are now verified complete in the current
delivery above. Desired continuous handling remains
required; faulty opening/fold/return is not approved. Readiness still comes from
usable committed content/actions, independently of animation completion.
[Decision and task allocations](../../specs/002-physical-record-opening/implementation-evidence.md#t021-scoped-owner-review-and-deferred-revisions--2026-11-29).

The owner's subsequent “proceed” authorizes T022–T027 including T021-F1–F4,
stopping at the US1 MVP checkpoint without a new commit or push. Current completion
and verification are recorded above. Separate S02 Safari and
production/pre-release phone verification remain required; feature 003 stays closed.

## Review route

1. Browse with native page scroll. Check fixed dated slots and their relative
   positions, automatic inspection and a single active jacket after pickup.
2. Use 01 for wrapped pickup → held pause → fresh unwrap → closed pause → fresh
   open → left reading → swipe right → outside return. Repeat with fresh input
   during extraction, paper removal, fold, panel travel and return. Hold stable
   poses for at least ten seconds. Pick up again and check retained unwrapping.
3. Use 02/03 for seeded unwrapped/opened history; 04 for intentional empty
   feedback; 05/06 for note-only/trivia-only; 07/08 for long/unbroken text; 09–12
   for all four music types including a custom label; 13–16 for artwork cases.
4. Repeat at 375 × 667 and 667 × 375 CSS pixels at 2×, including short visible-controls
   viewports, scrolling, rotation, return during motion and reduced motion. Phone
   acceptance is deferred to production/pre-release and must record actual installed
   versions, viewports/zoom, console findings and real background/resume. Desktop
   checks alone cannot supply it; it no longer blocks T021.

The fixture is `tests/fixtures/record-opening.ts`; date/progress overrides are
visit-local demo inputs. Reset starts a new synthetic visit. Review instructions
live in the lab header, keeping the scene's held surfaces quiet. This entry imports
no authored edition, production storage or routing. Image samples are synthetic;
Listen is an explicit example.com link. No photo, font or separator assets are added.

## Failure and interruption review

Open **Review-only scenarios** above the scene. Scenario changes reset the visit;
date and reduced-motion changes retain current progress. The initial U set is
02/03 and O is 03. Progress counts report actual scene acknowledgements, merged
canonically in memory. **Browse selected date** scrolls without pickup or disclosure.

- **Fail closed-cover preparation:** use 01; failed unwrap must add neither U nor O.
- **Fail inside preparation:** use 02; failed opening must retain U without new O.
- **Delay preparation:** use 01 for unwrap or 02 for opening, return outside while
  pending, then return to the header and **Complete queued preparations**. These
  promises deliberately finish after cancellation; stale completion must neither
  acknowledge progress nor reopen the jacket. Duplicate development-effect work
  is completed together by the same control.
- **Incomplete right panel / right-panel render error:** use 02 and open. The
  former omits the right face; the latter throws inside the real render boundary.
  Neither may earn O. A deliberately thrown synthetic render error can produce
  expected development-console error output; distinguish it from unrelated findings.
- Return to **Normal journey** to clear injections and reset seeded progress.
  For ordinary motion interruption, use fresh object/reading/outside input during
  the real scene's transitions. Real background/resume remains a separate check.

Artwork 13 is absent; 14 requests the local `synthetic-pending.svg` geometric asset
(the browser harness can intercept that URL to delay its response; ordinary review
loads it normally); 15 uses invalid in-memory image data
to invoke the real image-error path; 16 is an in-memory 3:2 geometric SVG whose
border makes cropping visible. No image request goes to an external host.
