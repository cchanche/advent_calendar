# Contract: Physical Record Interaction

**Status**: Phase 1 visitor/UI contract. Source authority is [feature 002](../spec.md),
with inherited calendar behavior except for explicitly approved D1–D3 changes. All music
types use the same construction; this is a gift metaphor, not a vinyl-release claim.

## 1. Stable visitor states and actions

| State                              | Visible content / labelled actions                                                                                                     | Successful action result                                                                                      |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Collection                         | Viewport-filling box, 24 chronological date tabs, edition/year/schedule, Help; safe wrapping/covers and distinct availability feedback | Native page scroll browses and automatically lifts a nearby sleeve; one eligible sleeve tap picks up directly |
| Automatically inspected eligible   | Modest lift in fixed slot, no click-selected outline or separate pickup control                                                        | Sleeve tap extracts the same object to held-wrapped or held-closed; further browsing settles the prior lift   |
| Inspected future never-unwrapped   | Restrained/lower wrapped response; opening date/midnight, return                                                                       | No pickup; no difference for supplied versus empty                                                            |
| Inspected unavailable              | Restrained/lower response; unavailable, applicable opened/unwrapped label, Try again, return                                           | Same-date retry; no pickup or artwork                                                                         |
| Held-wrapped                       | Christmas gift concealing cover/details; Unwrap gift, Put back                                                                         | Explicit unwrap prepares usable closed cover/fallback; return stays wrapped if U not earned                   |
| Held-closed                        | Square current cover/fallback, Open sleeve, Put back                                                                                   | Explicit eligible open starts left; return retains unwrapped state                                            |
| Held-closed before release, U only | Cover remains; Open sleeve disabled with opening date/midnight; Put back                                                               | Return usable; no first inside disclosure                                                                     |
| Inside left                        | Full title/creator/type; View right inside, Listen, Close sleeve, Put back                                                             | Switch to right, listen explicitly, close to cover, or return                                                 |
| Inside right                       | All trivia/notes; View left inside, Listen, Close sleeve, Put back                                                                     | Switch to left, listen explicitly, close to cover, or return                                                  |

Held states persist indefinitely without input. Tests observe at least ten seconds; this
is not a time limit. Unwrapping never opens automatically; left never advances automatically
to right. Reopening after Close sleeve always starts left. Actions must remain reachable
while scrolling, including on short landscape screens.

One automatically lifted sleeve at a time, driven by browsing position rather than a
prerequisite tap. Any visible eligible sleeve can be picked up with one tap, lifted or not.
Inspection adds no route/progress and no full-cover-height row. Previously unwrapped supplied
covers are permitted; never-unwrapped covers/details are not.

**Put back** names the return command throughout this contract, not a dedicated button.
Tap the surrounding outside area to invoke it; show “Tap outside to put back” and preserve
an ample ≥44 × 44 area even with visible browser controls, while scrolling and during motion.
The visual light veil appears with centering; the same return target remains usable
during page positioning/unveiled extraction and after the veil fades on return.
A repeated outside tap can settle return immediately. Jacket/control taps, text selection,
scrolling, pinch and drags do not invoke return. This owner decision (2026-11-28) supersedes
the earlier two-step inspection and dedicated pickup/return controls.

## 2. Permission and disclosure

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
are outside paper/artwork rather than a surrounding framed title-bar card.

The jacket has a square frontal cover, visible cardboard thickness/spine/edges, matte
paper surfaces, coherent lighting/contact/cast shadows, and an inner face on the hinged
front leaf. Christmas paper visibly encloses the same object and is removed without
replacing it. Artwork follows the surface without distortion. Open sleeve turns the front
cover left around its spine, hiding outward artwork and showing connected content-bearing
inside panels. The normal-motion brief spread cue then centers left. Panel switching moves
the view across that open jacket, without closing it or turning another leaf.

Close sleeve folds to the same held cover. Put back first gathers open leaves closed,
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
later animated panel travel, optional swipe and a separate pickup/return study; complete
integrated-journey review remains pending.

The 2026-11-29 owner-confirmed staged sequence above reconciles FR-001/004/009/014/015
and [S03](../design/study-follow-ups.md#s03--separate-pickup-and-return-study).
It is implemented in S03.4 `staged-r1` with affected evidence and scoped owner design
acceptance on 2026-11-29; the broader integrated owner/phone gates remain pending.
[Acceptance and remaining scope](../../../tools/record-pickup-study/evidence/s03-macro-vinyl/r2/README.md#staged-handling-owner-acceptance-and-fresh-session-handoff--2026-11-29).

## 4. Two-panel content and complete presentation

Allocate existing authored fields without adding authoring requirements:

- **Left inside:** complete title, credited creator, authored type label.
- **Right inside:** every trivia item and complete note under separate headings when supplied.
- **Either panel:** date/panel context, a persistent labelled route to the other panel,
  Listen, Close sleeve and Put back. Panel switching is an explicit ≥44 × 44 touch action,
  never dependent on seeing the opening cue, dragging, swiping or a physical keyboard.

Each panel uses normal vertical scrolling; text must not shrink to fit a physical square.
Long/unbroken titles, credits and prose wrap fully. Both panels contain discovery content
for valid note-only/trivia-only discoveries. The selected panel is a reading position,
not another discovery or an additional saved milestone.

Provide optional horizontal swipe through the same panel commands (FR-017): leftward
from left to right, rightward back. Persistent labelled taps remain sufficient. Recognize
deliberate horizontal intent without a precision drag or minimum flick speed; preserve
vertical/ambiguous scrolling, controls/links, selection, pinch and Safari edge navigation.
Short/cancelled or outward-at-boundary gestures do not switch. Retain visit-local panel
scroll offsets on switching, reset on fresh open and clamp after resize. Latest intent,
close/return precedence, reduced motion and failure settling apply equally to taps/swipes.

Before a first opening can establish O, the left is successfully committed/readable and
all right content has successfully prepared/rendered and is reachable through its working
action without another fallible loading step. An intentionally inactive right panel may
be concealed as a whole; missing text, render failure, pending content or hidden descendants
cannot masquerade as complete readiness. Both panels share the current discovery snapshot
and render-error boundary. A data-only ready flag, brief preview or motion event is insufficient.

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

| Condition                                         | Required response / recovery                                                                                                      |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Calendar loading                                  | Experience-focused loading feedback                                                                                               |
| Calendar load failure                             | Calendar unavailable and Try again                                                                                                |
| Unknown/invalid date                              | Brief unavailable feedback and Back to calendar only                                                                              |
| Future never-unwrapped date                       | Wrapped locked feedback with opening date/midnight; no pickup/content-presence leak                                               |
| Unwrapped-only rollback                           | Keep supplied cover/pickup; disabled first Open sleeve and opening-date/midnight label                                            |
| Known applicable unavailable discovery            | Unavailable, Try again and return; no art/pickup; preserve earned markings                                                        |
| Unwrap/open preparing                             | Clear loading state; suppress duplicate initiating action; keep Put back reachable                                                |
| Either-panel incomplete/failed preparation/render | No new O; loading or brief unavailable/retry feedback as applicable; Close/Put back or Back to calendar remain usable; preserve U |
| Unwrap failed before closed success               | No new U/O; safe wrapped/unavailable state with applicable retry/return                                                           |
| Optional artwork absent/delayed/failed            | Generic unwrapped cover fallback with reserved shape; no content/action/progress wait                                             |
| Storage read/write unavailable                    | Silent best-effort fallback; successful visit-local milestones retained                                                           |
| Listening action failure visible to app           | Brief retry feedback; keep current readable content and return usable                                                             |
| Decorative animation failure/cancellation         | Settle to current authorized semantic pose; actions remain usable                                                                 |

If eligibility disappears before successful unwrapping, cancel new disclosure and settle
the wrapped gift safely with locked feedback. After successful U but before O, retain
the cover and disable first Open sleeve until release. Existing O retains supplied reading.
Content loss retains history but prevents new artwork/detail disclosure and never substitutes
another record. Retry behavior follows the navigation contract and fresh permissions.

## 7. Motion, responsiveness and interruptions

Normal motion differentiates in-box lift, positioning → unveiled extraction → centering/veil,
paper removal, spine fold/spread cue, left/right movement and reverse return
(gather if open → position → approach/veil fade → insertion), with
departure/travel/deceleration/settle. Decoration
must coexist with immediately readable content and usable actions. Input may supersede or
settle the decorative movement immediately; required text/actions cannot wait for its end.

Reduced motion preserves all stable states, explicit unwrap/open actions, left-first reading,
persistent right discovery and return destination through instant placement or restrained
fades, including immediate page positioning without required animated extraction/insertion.
Mid-journey preference changes settle coherently. No animation promise/callback can
grant permission, save progress, reopen a date or strand the scene.

Close works from either panel and during panel travel/opening. Put back works throughout
handling, including positioning, unveiled extraction, insertion and pending operations.
The outside target and visible hint do not depend on veil opacity. Return intent immediately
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
controls unscaled outside moving cover surfaces and reachable on short landscape screens.

Live owner review must approve SC-006's five physical qualities before broad integration.
Release requires the confirmed iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled
Safari verification, recording installed versions and actual background/resume outcomes.
The [quickstart](../quickstart.md) defines behavioral scenarios, normal-speed recordings
and SC-004 motion-independent usability. Formal benchmark/timing gates and the old Safari
floor are retired under [current acceptance scope](../../acceptance-scope.md).
