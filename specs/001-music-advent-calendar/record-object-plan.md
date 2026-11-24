# Implementation plan: physical record opening

**Status:** Historical planning input for [feature 002](../002-physical-record-opening/spec.md),
not its canonical or approved implementation plan.
**Date:** 2026-11-24. This document authorizes no implementation.

This file remains beside the [historical interaction draft](record-object-spec.md) in `001`
to preserve the initial proposal. Its renderer suggestions, state design, sequencing, and
prototype approach are inputs to later planning, not accepted technical constraints.
After the canonical `002/spec.md` is clarified, `/speckit.plan` should create
`specs/002-physical-record-opening/plan.md`; subsequent planning edits belong there.
Do not maintain this file as a parallel plan. The body below records the original proposal.

## 1. Design review before implementation

Confirm the proposed cover-reveal/progress boundary and portrait gatefold composition.
Use the five keyframes below as the implementation reference. They define geometry and
spatial relationships; the prototype will determine final timing and material values.

| Keyframe  | Jacket geometry                                       | Box relationship                  | Control                   |
| --------- | ----------------------------------------------------- | --------------------------------- | ------------------------- |
| In box    | Partially occluded square front, small thickness      | Inside a dated slot               | Date / state              |
| Inspected | Same scale, modest rise, slight tilt                  | Divider fixed; neighbors stay put | Pick up / put back        |
| Held      | Larger frontal square, visible edge and cast shadow   | Empty slot remains behind         | Open sleeve / put back    |
| Open      | Front pivots left; inner surface reframed for reading | Box stays identifiable behind     | Listen / close / put back |
| Returning | Closed front reduces in scale and aligns to slot      | Contact shadow returns            | Interruption remains safe |

**Constitution check:** reuse domain/session rules, keep behavior deterministically tested,
provide touch-first small-screen reading, and measure performance impact. Prototype state
must never silently weaken date/progress rules. No constitutional exception is assumed.

## 2. Stage 1 — physical-interaction prototype

After specification approval, build a development-only scene in the live app with a small
synthetic collection: one unopened eligible record, one previously opened record, and one
locked record. Keep it explicitly identifiable as a design preview. It must not alter
the real date, authored content, or saved visitor progress, or ship in the production entry.

Implement in this order:

1. One convincing closed jacket: actual thickness, front/inner/back layers, spine, lighting,
   and material texture. Review its frontal pose at 320 CSS pixels before adding motion.
2. Its slot and surrounding dividers, then a small in-box lift without row expansion.
3. Continuous extraction to a held frontal pose, followed by a spatially coherent return.
4. A hinge opening with a readable inner panel and the inverse closing movement.
5. Interruptions, native scroll coexistence, reduced motion, and orientation changes.

Use synthetic artwork and short/long sample notes. Record the journey at SE-sized viewports
with normal-speed playback; still screenshots cannot prove continuity or weight.

### Owner review checkpoint

Ask for a reaction to the physical experience: does this look like an object leaving a box,
can its cover be comfortably inspected, and does the fold read as opening that same jacket?
Revise the scene before integrating production data. Approval should cover the movement
and composition, not exact easing constants or a library choice.

## 3. Stage 2 — integrate the approved scene

### Presentation architecture

- Give the collection and the held record a common scene coordinator. Retain a stable
  slot identity and current source bounds for each date.
- A record-object component owns front, spine/edge, back, inner notes, materials, and
  appearance. The held version is the same visual object at a new pose.
- Transition management owns measurement, layer handoff, pickup/hinge/return progress,
  cancellation, and resizing. It does not own date eligibility or persisted progress.
- Treat states explicitly: `browsing`, `inspecting`, `picking-up`, `held-closed`,
  `opening-sleeve`, `reading`, `closing-sleeve`, `returning`. A failed/locked transition
  settles into a usable collection state with appropriate feedback.
- Keep content readiness/authorization separate from decorative motion progress. Never
  delay rendering or progress validation until a timer/animation callback finishes.

### Renderer and animation choice

Start the prototype with DOM/CSS 3D layers and a cancellable timeline or Web Animations.
They keep real text and links crisp and usable on Safari 15.8, and allow explicit scene
geometry without requiring a canvas renderer. This is a starting choice, not a constraint
on fidelity: evaluate an animation dependency if it materially improves continuous
retargeting, interruption, or sequencing, with its size and browser support recorded.

Use a 3D rendering engine only if the material/geometry prototype demonstrates a concrete
need that cannot be met by layered surfaces. Before adopting one, measure startup cost and
performance on the SE support floor. Canvas must not become the only place where long
text or listening controls exist. Do not choose a renderer merely for the word “realistic.”

Avoid depending on View Transitions, scroll-driven CSS animations, or other APIs absent
from Safari 15.8. Animation fallbacks must retain the stable object and usable actions.

### Content, date, and progress integration

- Extend the guarded session with an intentional visit-local cover authorization for
  pickup, if proposed decision 1 is approved. Rendering must not manufacture authorization.
- Resolve actual artwork only after that authorization or retained valid opened progress.
  Ordinary inspection and future/unavailable presentation receive only generic-cover data.
- Unfolding requests the existing complete-readable-view path. Preserve its validation,
  failure boundary, hidden-document checks, generation cancellation, and best-effort save.
- Recheck the local date at pickup, sleeve-open intent, and visible resume. Revoke unsaved
  held access after rollback. Preserve previously opened access as required by the feature.
- Reuse the edition model and artwork resolver; no content migration is expected.

### Navigation and lifecycle

- Inspection stays within the calendar without a new history entry.
- Pickup is one navigable record visit. Opening and closing its sleeve are local states,
  avoiding extra history entries for each physical gesture.
- Cold unopened day links show a generic, explicitly actionable inspection state. They
  do not infer cover authorization from the URL. Retained opened day links can restore a
  held record with its current artwork.
- A pickup followed by browser Back returns to the collection; Forward reauthorizes
  against the current date. Owner **Put back** must not build a confusing stack of
  duplicate calendar/record history entries.
- Freeze background scroll only while held, keeping the source slot stable. Make notes
  independently scrollable through ordinary touch. Restore scroll and focus on return.
- Recompute geometry after rotation and viewport changes, including Safari controls.
  Prefer a stable readable pose over replaying an animation based on obsolete dimensions.
- Cancel observers, frames, timeline work, and scroll locks on unmount. A backgrounded
  or interrupted animation must be able to settle without receiving a completion event.

## 4. Stage 3 — verification and integration cleanup

### Automated behavior checks

Adapt existing tests to the approved journey and add meaningful coverage for:

- browse/inspect → no artwork request, no details, no progress;
- pickup → authorized cover, no progress until sleeve-open commit;
- held put-back → no persisted opening; revisit needs fresh intent when unsaved;
- retained opened covers and revisit without duplicate writes;
- locked/unavailable suppression, retry, artwork failures, and complete readable content;
- rollback between inspection/pickup/open, stale async work, and hidden/resumed documents;
- interruption and history invariants using controllable animation completion, not sleeps;
- closing and returning clean up scroll locks and keep the selected date reachable.

Preserve existing calendar, edition, catch-up, persistence, maintenance, and publication
coverage. Avoid tests that only mirror CSS values or easing constants.

### Visual/touch checks

At all four SE viewports, verify native scrolling and each storyboard stage, including
normal-speed recordings of pickup/open/return. Inspect contact shadows, slot occlusion,
single-object identity, cover aspect ratio, and the portrait inner-panel composition.
Check all interactive targets, long text, orientation changes during motion, rapid taps,
reduced motion, failed images, and console warnings.

Repeat the critical journey on the intended physical SE and oldest supported Safari with
browser controls visible. Record actual hardware/software/viewport and outcomes.

### Performance and project gates

- Use the exact `.nvmrc` version in each shell and the existing Vite+ toolchain/lockfile.
- Keep the owner-operated dev server; do not start or replace it automatically.
- Before/after: gzip startup JS, CSS and texture assets, image request timing, and
  main-thread tasks over 50 ms during scroll, pickup, unfold, and return.
- Animate transforms and opacity where practical; batch geometry reads, avoid per-frame
  React renders, and limit scene work to the selected/visible objects. Do not apply large
  real-time blur or material effects to the entire scrolling collection without measurement.
- Run `vp fmt --check`, `vp check`, `vp test run`, and `vp build`.
- Preserve required mobile performance and release gates; desktop recordings and
  headless results are supplementary evidence.

After approval and integration, reconcile the authoritative UI contract and feature
acceptance criteria with this specification. Replace superseded presentation components
only after their callers/tests are migrated and current local changes are understood.
Keep the previous record-box evidence labelled historical. Work directly on `main`.

## 5. Completion criteria

The work is complete when the owner approves the physical interaction in the live app,
the spec's scenarios pass, the full deterministic test/check/build suite passes, and
remaining physical-device/performance release gates are accurately recorded. A realistic
still image or passing test suite alone is not completion of the interaction design.
