# Feature refinement: handling a physical record

**Status:** Historical source draft, superseded as the working redesign specification by
[feature 002's canonical spec](../002-physical-record-opening/spec.md). Its proposals were
not approved by migration. Resolve decisions and make future requirements edits in `002`.
**Date:** 2026-11-24.
**Feature:** Daily Music Advent Calendar, presentation and reveal journey.
**Historical planning input:** [record-object-plan.md](record-object-plan.md).

This file remains in `001` to preserve the conversation-derived source material. It does
not describe the implemented record-box iteration, authorize the redesign, or supply
independent requirements. The body below records the original proposal; canonical `002`
requirements and later owner clarifications take precedence over it.

## 1. Goal

Make opening a discovery feel like taking a record out of a box, holding its closed
jacket, and unfolding it to read the inside. The visitor should perceive one continuous
physical object throughout the interaction.

The previous record-box implementation is a useful interaction study, but its expanding
rows and framed discovery modal do not establish this physical continuity. This is a
fresh design of the opening experience, with the existing calendar rules as its foundation.

### Confirmed owner choices

- First tap: lift the selected record slightly within the collection.
- Separate intentional pickup: remove it from the box and hold its cover facing the visitor.
- **Hold, then open:** give the cover its own resting state before unfolding the sleeve.
- Aim **close to a real object**: believable cardboard jacket, thickness, lighting, and
  record-box construction, rather than the previous flat illustrated treatment.
- Previously opened covers can be visible while browsing and inspecting the collection.
- Locked or unavailable records stay lower, with a smaller or different response to touch.
- Browsing, pickup, and opening are animated; the collection remains the spatial context.

### Proposed decisions requiring approval with this draft

1. **Pickup authorizes the cover; unfolding completes the opening.** The first intentional
   pickup may show actual artwork, including any text printed on it. Mark and save the
   date as opened only after **Open sleeve** produces the complete readable discovery.
   Putting a closed jacket back does not save progress. This deliberately changes the
   previous rule that image requests start only after the readable-content commit.
2. In portrait, the gatefold opens leftward and the view reframes onto the inside of the
   jacket. A hint of its hinge/front leaf stays visible. The readable inner panel uses
   nearly the full available width. Landscape can show more of the open jacket.
3. Use a **generic record-jacket interpretation** for every discovery type, including a
   song or live performance. Its actual cover image is artwork applied to the jacket;
   the object does not imply that every discovery was released on vinyl.

Approval and clarification now occur in the [canonical 002 specification](../002-physical-record-opening/spec.md),
not this historical draft. [record-box-ui.md](record-box-ui.md) describes the implemented
first iteration.

## 2. The physical scene

### The box

- The 24 dates remain in chronological order with taller, legible divider tabs.
- Sleeves occupy a consistent physical plane and scale. Front sleeves occlude the lower
  parts of those behind them. The box has an inner floor/side construction and a front lip.
- The selected slot remains identifiable while its record is held. Its divider and a
  dark gap remain in place; the neighboring records do not become a new layout.
- Opening a record preserves the collection's scroll position. The background can recede
  or darken slightly, while its position and identifiable dividers remain recognizable.

### The jacket

- A closed record is a square frontal cover with small but visible thickness. Artwork
  belongs to the surface, follows its perspective, and retains its proportions.
- It has a coherent spine, edge, and inner surface. A fold opens around the spine; the
  cover does not turn into a title card or dissolve into a sheet of text.
- Use restrained material detail: matte cardboard, subtle paper grain, a fine edge,
  contact shadows, and a soft cast shadow. No deliberate damage or fake handwriting is
  required. Realism comes first from construction, lighting, and motion.
- Light comes from one consistent direction throughout the scene. Shadows separate the
  record from its neighbors as it lifts, and disappear into the slot as it returns.
- Unrevealed covers use stable, content-independent artwork designed for this edition.
  They must not encode the artist, selection title, type, content presence, or listening
  service. The same date keeps its cover across renders and visits.
- Missing, non-square, or failed authored artwork must still produce a coherent jacket.
  Preserve the whole artwork with a complementary border when necessary; do not crop
  away meaningful artwork. Fallback covers never prevent reading or listening.

### Controls and typography

- Date tabs remain visibly labelled with date and availability, independent of color.
- Essential actions have quiet, readable labels and at least 44 × 44 CSS-pixel hit areas.
  A nearby label can describe an action on the object; physical affordances alone are
  insufficient. Keep utility controls outside the cover artwork.
- The pickup scene has no surrounding rounded panel, title bar, or card background.
  Its silhouette is the jacket. A modal interaction mechanism may still manage focus,
  background interaction, and scrolling internally.
- The inner notes use comfortable reading typography and clear sections for title,
  artist/creator, selection type, trivia, personal notes, and listening.

## 3. Interaction storyboard

### A. Browse the box

Native vertical scrolling feels like passing over successive sleeves. Near the viewing
position, the visible sleeves tilt/fan slightly and settle as the scrolling stops.
Do not require dragging individual records, scroll snapping, or a timed double tap.
Only visible/near-visible sleeves need animated updates.

**Outcome:** no content revelation, navigation, artwork request for unopened records,
or saved-progress change.

### B. Touch and inspect

Tap a dated sleeve. That jacket rises a modest distance above its neighbors, exposing
more of its front. Its divider remains fixed. The box does not expand by one full cover
height or scroll to a newly inserted action panel. The selected record may layer above
its neighbors while retaining the occlusion that makes it belong to its slot.

Only one record is inspected at a time. Tapping another puts the first back and lifts
the new one. Tapping the selected sleeve or **Put back** settles it into its slot.

- Eligible unopened: generic cover; **Pick up record** is available.
- Previously opened and supplied: current authored cover when available; same pickup
  gesture, without creating another opening.
- Locked: small resistance/settle movement and **Opens [date] at midnight**; no pickup.
- Released but unavailable, including opened-unavailable: small restrained movement,
  generic cover, brief unavailable feedback, and **Try again**; no pickup.

Place the action affordance beside the exposed sleeve or at a quiet edge of the viewing
area. Its space must not obstruct date tabs or rely on a precision target.

### C. Pick up and hold

Tap **Pick up record**. Recheck the date and supplied content immediately.

The selected jacket first rises out of the box, then moves toward the visitor and turns
to a frontal, nearly square pose. Its visible trajectory starts from its actual on-screen
position and proportions. Depth, scale, and shadows change together. The source sleeve
does not remain as a second copy beneath the moving one.

The jacket settles in a **held-closed** state. The visitor can study its cover for as long
as they like. Actual artwork may now appear under proposed decision 1. Its loading must
not make the jacket disappear, jump size, or delay **Open sleeve**.

Available actions: **Open sleeve** and **Put back**. No automatic opening, soundtrack,
playback, account action, or listening-service request occurs on pickup.

### D. Open the sleeve

Tap **Open sleeve**. Recheck authorization for a newly opened discovery.

The jacket's front leaf pivots about its spine, exposing its inside. A real inner surface
is present behind the moving cover. The scene follows/reframes the jacket to keep the
inside readable, instead of appending a separate article underneath a stationary cover.

- Portrait: devote the width to the readable inner panel; allow the front leaf to move
  mostly out of view while keeping its relationship to the hinge perceptible.
- Landscape: an open spread may show the front leaf and inner panel together if the
  reading width remains comfortable.
- All supplied text is available in full through ordinary vertical scrolling. Long notes
  extend the reading surface; do not squeeze a book's contents into a fixed square or
  shrink text to preserve literal physical dimensions.
- Decorative movement does not gate rendering, authorize saving, disable controls, or
  conceal required text while the visitor waits. Give the cover a non-occluding path.

Available actions: **Listen**, **Close sleeve**, and **Put back**. Listening uses the
existing explicit external link. An embedded music player is a separate product decision.

Under proposed decision 1, this complete readable view is the successful-opening boundary.
The record's identity and in-memory opened state remain governed by the existing session.

### E. Close and return

**Close sleeve** reverses the fold and returns to the held frontal cover. The visitor
can open it again without another reveal or progress write.

**Put back** works from the closed or open state. From open, the leaves gather; the jacket
then moves away, aligns with its original divider, and slides back into its slot. The
scene restores normal browsing at that position. Closing the overlay through browser
Back also returns safely to the collection; animate the return when context is available.

Returning must use the actual current slot bounds, including after orientation changes.
When a spatial return is impossible, use a short coherent settle/fade and locate the
selected divider. Never animate toward a stale off-screen rectangle or jump to the top.

## 4. State and content rules

| State                               | Cover                                 | Details                 | Progress         | Available intent                 |
| ----------------------------------- | ------------------------------------- | ----------------------- | ---------------- | -------------------------------- |
| Browsing unopened                   | Generic                               | Hidden                  | Unchanged        | Inspect                          |
| Inspecting eligible unopened        | Generic                               | Hidden                  | Unchanged        | Pick up / put back               |
| Inspecting locked or unavailable    | Generic                               | Hidden                  | Unchanged        | Put back; date or retry feedback |
| Holding authorized unopened         | Actual if supplied, otherwise generic | Hidden                  | Unchanged        | Open sleeve / put back           |
| Open and readable                   | Actual if supplied, otherwise generic | Full content            | Acknowledge once | Listen / close sleeve / put back |
| Browsing or holding retained opened | Current actual if supplied            | Shown on opening sleeve | Retained         | Inspect / pick up / open sleeve  |

Artwork authorization during an unsaved holding state is visit-local. A reload or cold
fragment for an unopened record requires fresh pickup intent; it cannot expose its artwork
or content just because the address identifies a day.

Existing rules remain: arbitrary-order catch-up, no daily limit, retained opened progress
after clock rollback, current deployed content, silent best-effort storage, and explicit
retry for eligible unavailable content. Empty dates never substitute another record.

An unopened held record whose date becomes locked again loses its visit-local authorization,
settles back with generic artwork, and shows the locked feedback. A successful retained
opening remains readable after rollback. Pending/failed/stale opening work cannot save.

## 5. Motion and interruption contract

- Object continuity is observable, regardless of whether rendering uses one element or
  a carefully synchronized transition duplicate. At most one copy looks present at once.
- Use distinct movement for in-box lift, pickup, hinge opening, and return. A shared
  generic slide/fade for all four does not satisfy the design.
- Motion suggests controlled weight: a clear departure, travel, deceleration, and settle.
  Avoid rubbery bounce, exaggerated overshoot, spinning, and a permanently wobbling cover.
- Initial tuning ranges, not fixed acceptance durations: inspection 180–280 ms, pickup
  400–600 ms, unfolding 350–550 ms, return 400–600 ms. Start feedback on the next frame;
  revise timings after reviewing the actual prototype.
- Repeated taps cannot duplicate pickup, launch another record, or save twice. A close or
  return request during motion is honored immediately and retargets the same object.
- Completion is not based on arbitrary delays or a fragile animation-end callback.
  Backgrounding, interrupted frames, rejected promises, unmount, or rotation must leave
  a valid stable state with usable controls.
- Respect reduced motion: preserve all states and explicit actions with instant placement
  or a restrained crossfade. No spatial movement is required to understand availability.

## 6. Acceptance scenarios

1. **Spatial identity:** from a scrolled box, inspect day 10, pick it up, hold, open, close,
   and return. A screen recording shows the same jacket leaving and re-entering its dated
   slot with consistent artwork and no duplicate, teleport, layout expansion, or modal shell.
2. **Intent:** scrolling and first-tap inspection expose no unopened artwork/details and
   write no progress. Pickup shows the cover but does not save; opening the sleeve commits
   only after complete readable content. Cancelled or failed openings never save.
3. **Cover study:** after pickup, the jacket stays closed until **Open sleeve**. It remains
   frontal enough to inspect, with reachable labelled open/return controls.
4. **Physical fold:** opening reveals an inner surface about a stable hinge. Metadata belongs
   to that surface. The title and actions are usable without waiting for the animation.
5. **Revisit:** an opened record shows its supplied cover in the collection and inspection,
   holds and opens consistently, and neither requires a new reveal nor saves duplicate progress.
6. **Unavailable:** future populated and future empty dates give the same restrained locked
   response. Released empty and opened-empty records show unavailable/retry with no pickup.
7. **Long content:** at all target viewports, long titles, credits, paragraphs, and unbroken
   text remain fully readable, with no horizontal page overflow or unreachable action.
8. **Interruption:** rapid select/return, close during pickup/unfold, browser Back/Forward,
   reload/deep links, rotation during motion, background/resume, and date rollback preserve
   correct content authorization and a single usable scene.
9. **Failed artwork:** unavailable image, non-square art, or delayed load does not distort the
   jacket or block its complete readable content. Returning still targets the correct slot.
10. **Reduced motion:** the same journey succeeds without spatial motion or timing dependence.

## 7. Device, quality, and review gates

The sole acceptance device is iPhone SE in Safari, support floor Safari 15.8+. Until the
generation is confirmed, check 320 × 568, 375 × 667 at 2× density, 568 × 320, and 667 × 375
CSS pixels. Include visible Safari controls, orientation changes, and ≥44 × 44 targets.
Record the intended physical phone, actual viewport, iOS, and Safari/WebKit versions.

Constitution 2.0.0 applies. Motion must not delay content access. Startup JavaScript stays
below 250 KiB gzipped; record before/after assets and inspect interaction tasks over 50 ms.
Mobile performance and real-device release evidence remain separate from desktop simulation.

**Visual approval gate:** the owner reviews a small live physical-interaction prototype
before the new opening journey is integrated throughout the calendar. Passing functional
tests alone does not approve its physical feel. Prior UI evidence is a baseline, not proof
of this redesign.
