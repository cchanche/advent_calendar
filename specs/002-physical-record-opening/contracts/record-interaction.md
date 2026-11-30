# Contract: Physical Record Interaction

**Status**: Phase 1 visitor/UI contract. Source authority is [feature 002](../spec.md),
with inherited calendar behavior except for explicitly approved D1–D3 changes. All music
types use the same construction; this is a gift metaphor, not a vinyl-release claim.

**Current standalone design acceptance — 2026-11-29:** the owner explicitly clarified
**“Accept all three designs”**: current quiet/swipe UI, collection presentation and
the full standalone inherited journey are accepted, with no adjustment requested.
[Three-area acceptance](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#three-area-owner-design-acceptance--2026-11-29).
This supersedes their pending owner design review without new environment/device/check
outcomes or further execution authorization. Real-scene T020/T021, S02 physical Safari,
feature 003 T035–T040 and production/release gates, including their formal verification,
remain pending. Historical delivery checkpoints below retain their attribution.
The owner later authorizes feature 003 T035 and its narrow pickup scroll-ownership
repair. [Current verification](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-task-by-task-execution--2026-11-29)
preserves this contract: actual scrolling/dragging cannot activate a record, while
owned unchanged-position bookkeeping alone does not invalidate a fresh stationary
contact. This is clarification of the existing gesture/command distinction, not
production integration or a new owner design decision.
T035 is now [complete](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#t035-completion--2026-11-29);
feature 003's [T037 review record and Photo 1-only source decision](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#photo-1-only-review-and-retirement--2026-11-29)
are complete. T036 preserves the actual [owner-reported full V7 pass](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r1/phone.md).
**2026-11-29 OWNER WAIVER:** remaining feature 003 T036 / QR-001 / SC-005 phone
evidence is durably waived; its acceptance is COMPLETE and phases 4/5 are closed.
Unknown facts remain unrecorded, with no further feature 003 phone follow-up.
[Current closure](../../003-macro-vinyl-background/tasks.md#owner-waiver-and-current-continuation--2026-11-29)
retains no tuning/evidence reuse; feature 002 real-component T020/T021, separate S02
Safari and production/release gates remain pending, with no feature 002 checkbox changes.

## 1. Stable visitor states and actions

| State                              | Visible content / labelled actions                                                                                                     | Successful action result                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Collection                         | Viewport-filling box, 25 chronological date tabs, edition/year/schedule, Help; safe wrapping/covers and distinct availability feedback | Native page scroll browses and automatically lifts a nearby sleeve; one eligible sleeve tap picks up directly |
| Automatically inspected eligible   | Modest lift in fixed slot, no click-selected outline or separate pickup control                                                        | Sleeve tap extracts the same object to held-wrapped or held-closed; further browsing settles the prior lift   |
| Inspected future never-unwrapped   | Restrained/lower wrapped response; opening date/midnight, return                                                                       | No pickup; no difference for supplied versus empty                                                            |
| Inspected unavailable              | Restrained/lower response; unavailable, applicable opened/unwrapped label, Try again, return                                           | Same-date retry; no pickup or artwork                                                                         |
| Held-wrapped                       | Christmas gift concealing cover/details; no routine action/state caption                                                               | Fresh record tap prepares usable closed cover/fallback; return stays wrapped if U not earned                  |
| Held-closed                        | Square current cover/fallback; no routine action/state caption                                                                         | Fresh eligible cover tap opens left; return retains unwrapped state                                           |
| Held-closed before release, U only | Cover remains; Open sleeve disabled with opening date/midnight; Put back                                                               | Return usable; no first inside disclosure                                                                     |
| Inside left                        | Full title/creator/type; horizontal swipe, Listen, outside-tap Put back                                                                | Swipe left to right inside, listen explicitly, or gather and return                                           |
| Inside right                       | All trivia/notes; horizontal swipe, Listen, outside-tap Put back                                                                       | Swipe right to left inside, listen explicitly, or gather and return                                           |

Held states persist indefinitely without input. Tests observe at least ten seconds; this
is not a time limit. Unwrapping never opens automatically; left never advances automatically
to right. Opening after return and fresh pickup always starts left. Actions must remain reachable
while scrolling, including on short landscape screens.

One automatically lifted sleeve at a time, driven by browsing position rather than a
prerequisite tap. Any visible eligible sleeve can be picked up with one tap, lifted or not.
Inspection adds no route/progress and no full-cover-height row. Previously unwrapped supplied
covers are permitted; never-unwrapped covers/details are not.

**Unwrap gift** and **Open sleeve** name semantic commands, not dedicated buttons.
Per the [2026-11-29 owner direction](../spec.md#session-2026-11-29--direct-record-taps-for-unwrap-and-open),
a fresh tap/click on the held wrapped record unwraps it; a separate fresh tap/click
on the unwrapped closed cover opens it. The visible object is an ample ≥44 × 44 target,
without routine instructional/state captions under the later quiet-UI direction.
An unavailable opening retains clear locked/unavailable feedback on this target.

One contact performs at most one command. Consume the pickup/unwrap contact and its
synthesized click so it cannot also unwrap/open as the state changes. A new deliberate
contact may use the current authorized held destination immediately, settling decorative
pickup/paper motion as necessary; no mandatory animation wait or timed double tap.
Scrolling, selection, dragging, pinch, control input and cancelled contacts cannot
become object activation. During return, late object taps cannot reveal or reopen.
The accepted paper removal, fold and left-first reading remain the same.
Input `tap-r1` implements this direction in the standalone pickup study with affected
checks and is included in the subsequent scoped simplified UI acceptance. Broader
integrated and physical-phone acceptance remain pending. [Acceptance and scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#simplified-ui-owner-acceptance--2026-11-29).

**Put back** names the return command throughout this contract, not a dedicated button.
Tap the surrounding outside area to invoke it; omit the routine return hint and preserve
an ample ≥44 × 44 area even with visible browser controls, while scrolling and during motion.
The visual light veil appears with centering; the same return target remains usable
during page positioning/unveiled extraction and after the veil fades on return.
A repeated outside tap can settle return immediately. Jacket/control taps, text selection,
scrolling, pinch and drags do not invoke return. This owner decision (2026-11-28) supersedes
the earlier two-step inspection and dedicated pickup/return controls.

**Close-and-hold removed, 2026-11-29:** the owner confirmed removing Close sleeve
without adding another close gesture. Outside return gathers closed and puts the
record back; a later pickup presents the retained closed cover for fresh opening.
Internal gathering and cancellation remain; the standalone material lab can retain
its independent close demonstration. The pickup study implements this as `close-r1`
with affected checks and scoped owner acceptance as part of the simplified UI above.
[Decision and delivery](../spec.md#session-2026-11-29--outside-return-replaces-close-and-hold).

## 2. Permission and disclosure

**Latest swipe-only direction, 2026-11-29:** remove pickup's left/right and overview
buttons; swipes are its sole user-facing panel switch. This explicitly supersedes
the previous labelled alternatives/optional-swipe contract for pickup, not the independent
material demo. Direction is approved; `swipe-r1` has passing affected/inherited/material
browser, repository and document checks, with owner review pending at delivery;
the later three-area acceptance above supplies current standalone design status.
[Delivery and attribution](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#swipe-only-delivery-and-verification--2026-11-29).
Earlier quiet/skip inventories below describe their pre-swipe revisions.

**Later quiet-UI direction, 2026-11-29:** routine pickup/held banners, pose/current-side
labels, object-action/gesture instructions and the backdrop-return hint are removed
in `quiet-r1`, with passing affected browser checks; repository/document gates and
renewed scoped owner review were pending at that delivery checkpoint. Keep actual
album/artist/credit/note content, labelled panel/overview/disabled sample Listen and study
controls, actual permission/loading/error feedback and ≥44 × 44 targets. Outside return
remains reachable independently of veil opacity, with no replacement instruction/gesture
or animation wait. [Attribution and scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#quiet-ui-intake-and-authorization--2026-11-29).
Earlier simplified UI acceptance applies to the pre-quiet baseline.

**Animation-only controls removed, 2026-11-29:** pickup does not expose See cover
now or Read left/right now, or a replacement special skip gesture. This is a visible
UI decision, not removal of semantic commands or immediate interruption. Fresh
object intent, ordinary panel actions (including repeated selection), existing
reading-touch settling during panel travel and outside return remain usable during
motion. No animation lockout is permitted; cancellation/recovery/reduced motion and
milestone rules remain unchanged. The independent material lab retains its controls.
[Latest delivery](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#animation-skip-removal--2026-11-29).
The later "the simplified ui is good enough" accepts the combined `tap-r1` / `close-r1`
/ `skip-r1` UI as reviewed; T020/T021, S02 physical Safari and broader integrated/phone
gates remain pending. No new environment or verification outcome is inferred.

Use the full [capability matrix](../data-model.md#3-derived-capabilities-and-presentation),
not a single status-string check. Recheck current content/date/progress before pickup,
first unwrap, first opening, and their committed acknowledgements. Current visibility and
candidate currency also matter.

- Wrapped browsing, inspection and pickup show stable edition/date Christmas paper only.
  They must not resolve/mount/request authored artwork, expose separate discovery details,
  open listening destinations or create either milestone.
- Active eligible explicit unwrap intent permits the first cover/fallback presentation.
  Separate title/creator/type/trivia/note/listening details wait for Open sleeve. Text printed
  on a cover becomes visible with that intentionally disclosed cover.
- Retained U permits supplied current artwork/cover and pickup after rollback; it does not
  authorize first inside reading before release. Retained O permits full supplied access.
- Unavailable content suppresses artwork/pickup while retaining U/O and applicable markings.
  Never-unwrapped future empty and populated entries remain indistinguishable.
- A date address grants no new reveal intent. [Navigation rules](navigation.md) define safe
  restored poses, including direct current readable access for retained opened dates.

Future bundled content remains inspectable; these are ordinary-use experience rules,
not an access-control or secrecy claim.

## 3. Physical identity and construction

The collection fills the browsing viewport; vertical browsing uses the page, not a nested scrollable
section. All slots share a coherent plane/scale with overlap, dated dividers and recognizable
source relationships. The owner's 2026-11-28 music-direction revision retires literal illustrated
box floor/sides/front lip; floating sleeves over a subdued music-space photograph are permitted.
Jackets nearly fill their dividers, independent of cover typography. Date-only labels occupy
deliberately designed tabs; availability feedback is distinct and
does not repeat wrapping state on those tabs. Native vertical browsing automatically lifts
a nearby sleeve modestly and settles the prior one; locked/unavailable response is restrained.
Neighboring slots retain their relative positions through inspection/pickup/return;
deliberate page positioning may move the collection together. Scrolling never invokes pickup.

Normal pickup first accurately positions the page so the selected dated holder and
extraction path are fully visible. From its current measured on-screen proportions,
orientation and position, visibly draw the same jacket out while the collection stays
unveiled. Only then center it to a frontal hold while introducing the white/cream veil.
Here “jacket” is the foreground wrapped/unwrapped object; “holder” is its dated slot/divider.
Source slot remains a gap with divider/context, not a second visible record.
Held silhouette is the wrapped gift or free-standing jacket; utility controls
are outside paper/artwork rather than a surrounding framed title-bar card. Direct
unwrap/open activation uses the object surface itself, without drawing a utility
button over the wrapping or cover or adding routine explanatory captions.

The jacket has a square frontal cover, visible cardboard thickness/spine/edges, matte
paper surfaces, coherent lighting/contact/cast shadows, and an inner face on the hinged
front leaf. Christmas paper visibly encloses the same object and is removed without
replacing it. Artwork follows the surface without distortion. Open sleeve turns the front
cover left around its spine, hiding outward artwork and showing connected content-bearing
inside panels. The normal-motion brief spread cue then centers left. Panel switching moves
the view across that open jacket, without closing it or turning another leaf.

Put back first gathers open leaves closed through the accepted fold,
then accurately positions the current selected holder for visible reinsertion. Fade the
veil while moving the same jacket toward that holder, then visibly slide it in, preserving
wrapping/progress. Resume browsing at the final selected-holder position. This deliberate
positioning supersedes the prior unconditional unchanged-scroll route; do not restore an
obsolete departure offset. Measure current usable viewport/holder/path and document range,
including after owned page movement or viewport changes. A partly visible divider alone
does not establish a visible path. Exact placement, extraction geometry, timing/easing and
short-landscape/document-end fitting remain design details, with no approved numeric settings
or successful fallback claim. Lost geometry uses a short coherent settle/fade and
selected-divider restoration. No duplicates, unexplained teleports,
wrong-slot returns, spontaneous rewrapping or neighboring-slot rearrangement are acceptable.

Exact textures, lighting, easing and durations are proposed visual details to review live.
They are not hardcoded authorization or timing requirements. One common construction and
fallback serves song, album, live-performance and custom-labelled other selections.

R3.C6's existing material/reading/unwrap/fold/handling is owner-accepted on 2026-11-27.
Keep paper exit and opening pacing. [S01–S03](../design/study-follow-ups.md) specify
later animated panel travel, optional swipe and a separate pickup/return study. The current
standalone journey is accepted above; T020/T021's integrated real-scene review remains pending.

The 2026-11-29 owner-confirmed staged sequence above reconciles FR-001/004/009/014/015
and [S03](../design/study-follow-ups.md#s03--separate-pickup-and-return-study).
It is implemented in S03.4 `staged-r1` with affected evidence and scoped owner design
acceptance on 2026-11-29; the broader integrated owner/phone gates remain pending.
[Acceptance and remaining scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).

## 4. Two-panel content and complete presentation

Allocate existing authored fields without adding authoring requirements:

- **Left inside:** complete title, credited creator, authored type label.
- **Right inside:** every trivia item and complete note under separate headings when supplied.
- **Either panel:** date context, horizontal swipe access to the other panel,
  Listen and outside-tap Put back. Remaining controls/object/return targets are ≥44 × 44;
  switching never depends on seeing the opening cue, precision dragging or a keyboard.

Each panel uses normal vertical scrolling; text must not shrink to fit a physical square.
Long/unbroken titles, credits and prose wrap fully. Both panels contain discovery content
for valid note-only/trivia-only discoveries. The selected panel is a reading position,
not another discovery or an additional saved milestone.

**Approved bounded correction, 2026-11-29:** content may move with the brief
fold/spread. A fresh reading gesture makes full-size reading immediately available;
swipe and outside return interrupt immediately without waiting for animation.
The small/moving spread does not itself establish usable presentation or progress.
This [owner approval](../spec.md#session-2026-11-29--approved-content-bearing-fold-correction)
authorizes the correction; subsequent [implementation verification](../implementation-evidence.md#content-bearing-correction-automated-verification--2026-11-29)
records delivery and sampled transition acceptance without a new owner-runtime observation.

Provide horizontal swipe through the existing panel commands (FR-017): leftward
from left to right, rightward back. No pickup left/right/overview buttons. Recognize
deliberate horizontal intent without a precision drag or minimum flick speed; preserve
vertical/ambiguous scrolling, controls/links, selection, pinch and Safari edge navigation.
Short/cancelled or outward-at-boundary gestures do not switch. Retain visit-local panel
scroll offsets on switching, reset on fresh open and clamp after resize. Latest intent,
return precedence, reduced motion and failure settling remain required.

Preserve motion-independent reading after button removal: a fresh reading contact
during the opening fold settles immediately left, consuming that contact rather than
also switching panels; a subsequent fresh swipe switches. Reading wheel input also
settles opening. The existing reading-touch settling during panel travel remains.
This is ordinary-input preservation, not a new special gesture or forced wait. Return
gathering must never reopen. The narrow pickup opt-in shared-controller accommodation
has passing affected checks, a fresh independent material regression and repository
gates and document validation. The current standalone design is included in the
three-area owner acceptance above; real-scene and physical-phone gates remain pending.

Before a first opening can establish O, the left is successfully committed/readable and
all right content has successfully prepared/rendered and is reachable through its working
action without another fallible loading step. An intentionally inactive right panel may
be concealed as a whole; missing text, render failure, pending content or hidden descendants
cannot masquerade as complete readiness. Both panels share the current discovery snapshot
and render-error boundary. A data-only ready flag, brief preview or motion event is insufficient.

Natural settling may produce that actual usable DOM presentation without an extra
gesture. An independent presentation-readiness probe may then establish O for the
current candidate; animation completion alone never establishes success. Return
before the usable-presentation boundary cancels the candidate without new O.

Use an injectable renderer/readiness seam to exercise failure/incomplete-content cases.
Real-browser checks must verify actual visibility/layout; DOM tests cannot certify painted
readability. Missing, obscured or illegibly scaled initial left text is not success.

## 5. Progress acknowledgements

The session accepts a new U only from a current explicit eligible unwrap candidate whose
closed jacket with cover/fallback and actions is successfully presented. It accepts a new
O only from a current explicit eligible open candidate meeting both-panel readiness above.

Artwork loading, paper removal/fold completion, right visitation, scrolling every passage
and reading completion are irrelevant to these boundaries. Return alone saves nothing.
Repeated actions and Strict Mode replay must create no duplicate event. Failed/stale work
before a boundary creates no milestone; later failure retains already earned milestones.
See [storage contract](record-progress.md) for silent persistence, legacy import and retention.

## 6. Loading, empty, disabled and failed states

| Condition                                         | Required response / recovery                                                                                                |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Calendar loading                                  | Experience-focused loading feedback                                                                                         |
| Calendar load failure                             | Calendar unavailable and Try again                                                                                          |
| Unknown/invalid date                              | Brief unavailable feedback and Back to calendar only                                                                        |
| Future never-unwrapped date                       | Wrapped locked feedback with opening date/midnight; no pickup/content-presence leak                                         |
| Unwrapped-only rollback                           | Keep supplied cover/pickup; disabled first Open sleeve and opening-date/midnight label                                      |
| Known applicable unavailable discovery            | Unavailable, Try again and return; no art/pickup; preserve earned markings                                                  |
| Unwrap/open preparing                             | Clear loading state; suppress duplicate initiating action; keep Put back reachable                                          |
| Either-panel incomplete/failed preparation/render | No new O; loading or brief unavailable/retry feedback as applicable; Put back or Back to calendar remain usable; preserve U |
| Unwrap failed before closed success               | No new U/O; safe wrapped/unavailable state with applicable retry/return                                                     |
| Optional artwork absent/delayed/failed            | Generic unwrapped cover fallback with reserved shape; no content/action/progress wait                                       |
| Storage read/write unavailable                    | Silent best-effort fallback; successful visit-local milestones retained                                                     |
| Listening action failure visible to app           | Brief retry feedback; keep current readable content and return usable                                                       |
| Decorative animation failure/cancellation         | Settle to current authorized semantic pose; actions remain usable                                                           |

If eligibility disappears before successful unwrapping, cancel new disclosure and settle
the wrapped gift safely with locked feedback. After successful U but before O, retain
the cover and disable first Open sleeve until release. Existing O retains supplied reading.
Content loss retains history but prevents new artwork/detail disclosure and never substitutes
another record. Retry behavior follows the navigation contract and fresh permissions.

## 7. Motion, responsiveness and interruptions

Normal motion differentiates in-box lift, positioning → unveiled extraction → centering/veil,
paper removal, spine fold/spread cue, left/right movement and reverse return
(gather if open → position → approach/veil fade → insertion), with
departure/travel/deceleration/settle. Decoration must coexist with immediately
available reading and usable actions. Under the bounded correction above, content
may temporarily move or reduce with the brief opening fold/spread; fresh reading
contact immediately settles full-size left reading, consuming that contact, and a
subsequent fresh swipe switches panels. Swipe interruption and outside return do not
wait for the fold to end. This immediate settling access satisfies FR-008/QR-003 and
SC-004; the temporary spread alone does not satisfy the progress-readiness boundary.

Reduced motion preserves all stable states, explicit unwrap/open actions, left-first reading,
persistent right discovery and return destination through instant placement or restrained
fades, including immediate page positioning without required animated extraction/insertion.
Mid-journey preference changes settle coherently. No animation promise/callback can
grant permission, save progress, reopen a date or strand the scene.

Put back works from either panel and during panel travel/opening, throughout
handling, including positioning, unveiled extraction, insertion and pending operations.
The outside target does not depend on veil opacity or a visible hint. Return intent immediately
supersedes pickup/open/panel work, cancels gesture candidates and gathers first if open;
a repeated outside tap may settle return immediately. Late actions or callbacks cannot
reopen the departing jacket, restart positioning or restore stale page coordinates.
Jacket/control touches, text selection, scrolling, pinch and cancelled/non-tap contacts
never become outside return. Rapid repeated actions settle on one
usable destination. Back/Forward, hidden/resume and rotation cancel stale motion/work as
specified in [navigation.md](navigation.md); a continuing readable jacket keeps its selected
panel and usable scrolling position. Return remeasures current geometry after page
positioning and viewport/layout changes; obsolete paths settle or recover coherently.
For S03 under feature 003, background freeze starts before handling-owned page movement
and persists through final placement/recovery and layout restoration; rebase at the
final page position without catch-up rotation, following
[003's integration contract](../../003-macro-vinyl-background/contracts/turntable-study.md#4-foreground-integration-ordering).

## 8. Artwork and external listening

Separate cover permission from image readiness. After permission, reuse local artwork,
reserved square shape and intrinsic dimensions. `contain`/complementary borders preserve
meaningful non-square artwork edges. Failed image URLs use a stable generic fallback;
new current artwork can be retried on a later loaded snapshot. A fallback is not rewrapping.
Deferring permitted offscreen collection artwork improves performance; it never substitutes
for gating unauthorized image URLs.

Listen is the existing explicit external link and remains available on either readable
panel. No autoplay, music-service preconnect/prefetch/player or service request results from
calendar entry, pickup, unwrap, open or switching. External service failure/login/region
restrictions do not prevent reading the calendar. Production destination confirmation
remains the owner's inherited publication responsibility.

## 9. Acceptance requirements

Required layouts: 375 × 667 and 667 × 375 CSS pixels at 2× on A2275. Record actual
layout/visual viewports and zoom. Check visible Safari controls, long text, ordinary vertical
scrolling, rotation, ≥44 × 44 targets even during movement, and console warnings. Keep
utility controls unscaled outside moving cover surfaces and reachable on short landscape
screens. Direct unwrap/open object targets must retain ≥44 × 44 usable areas and actual
permission/loading/error feedback. Verify one-command-per-contact behavior with real taps/clicks, including
synthesized clicks, non-tap rejection, immediate actions during decoration and return precedence.

Live owner review must approve SC-006's five physical qualities before broad integration.
Release requires the confirmed iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled
Safari verification, recording installed versions and actual background/resume outcomes.
The [quickstart](../quickstart.md) defines behavioral scenarios, normal-speed recordings
and SC-004 motion-independent usability. Formal benchmark/timing gates and the old Safari
floor are retired under [current acceptance scope](../../acceptance-scope.md).
