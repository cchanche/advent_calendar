# T020 · real record-scene preview

Development-only synthetic demonstration using the real `RecordScene` for feature 002.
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

## Verification · 2026-11-29

The integrating session reports **488 tests / 18 files passed** and **build passed
(43 modules)**. Final targeted browser verification passed **14 cases / 780 checks**
(`f6hzRf`): both target sizes at 2×, normal/reduced motion, staged pickup/return,
rotation, long/unbroken panels with native scrolling and single-contact interruption.
See the durable [browser results](evidence/browser-checks.json) for scope and attribution.

The earlier 50-case run (`OMrA4d`) supplies passing varied-artwork/readiness cases;
its historical incorrect scroll assertions remain preserved. It is not a full-matrix
pass or a final-revision rerun of all cases. Final formatting/check status belongs
in the shared [implementation evidence](../../specs/002-physical-record-opening/implementation-evidence.md).

**T021 live owner review remains pending**, including the actual intended iPhone
in both orientations, visible Safari controls, normal-speed recordings, installed
versions, actual viewports/zoom, console outcomes and real background/resume.
Separate S02 Safari verification and broad production integration remain pending.
Feature 003's completed standalone acceptance and waiver remain closed.

**T021 review topic:** immediately prepared inside content settles an obstructing
fold to a readable pose before O can be acknowledged. Readiness comes from usable
committed content/actions; animation completion is not a milestone gate. Review
that immediate-reading behavior alongside the normal-motion fold/spread cue.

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
   acceptance must record actual installed versions, viewports/zoom, console
   findings and real background/resume. Desktop checks alone cannot supply it.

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
