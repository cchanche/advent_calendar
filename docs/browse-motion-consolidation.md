# Browse motion consolidation — 2026-11-30

The owner authorized the behavior-preserving first consolidation after reviewing
native scroll/view timelines as the longer-term direction.

## Implementation

- `src/browser/page-motion.ts` shares one passive page-scroll listener and one
  event-scheduled animation frame between inspection and turntable rotation.
- Inspection caches document-space slot geometry. ResizeObserver watches the
  collection, slots, surrounding collection elements and document sizing; viewport
  changes and page restoration also invalidate geometry. Ordinary scroll frames
  select from cached positions without measuring every slot.
- React receives inspection changes only when the nearest date changes. The
  existing CSS transform transition still owns the sleeve lift.
- Turntable rotation retains accumulated distance, reduced-motion handling and
  freeze/rebase behavior through handling, zoom and lifecycle interruptions.
- Removed the unused `useRecordMotion` hook and its obsolete CSS variable inputs.

A plain CSS scroll timeline cannot preserve excluded handling-owned scroll distance
and the accumulated rotation angle without an additional freeze/rebase adapter.
The current consolidation keeps that bookkeeping in the shared frame path. Native
timelines remain suitable for future purely position-driven decoration. Native
smooth pickup/return positioning would also change the authored pacing and is a
separate choreography decision.

## Verification

Behavior coverage includes coalesced scroll events, cached geometry, layout
invalidation with unchanged page height, subscription cleanup, Strict Mode,
one-sleeve inspection with no progress/navigation, and turntable freeze/rebase.

Pinned Node 24.22.3: formatting validation, type/lint checks, all **759 tests in
29 files**, and production build passed. The existing floating-promise lint
warning in `tools/record-pickup-study/marker-fonts.js` remains.

Browser: headless Chromium **159.0.8154.6**, separate Playwright session on the
owner's existing development server, synthetic real-component preview. Touch/mobile
emulation at **375 × 667** and **667 × 375**, DPR **2**: nearest-slot selection after
scrolling, pickup/unwrap/open, native long-text scrolling, orientation change,
return to collection, reduced-motion browsing and no horizontal overflow passed.
No console errors or page exceptions were observed. Return was invoked
programmatically; pickup/unwrap/open used emulated taps. This is supplementary
Chromium evidence, not physical Safari evidence.

The first browser attempts timed out because the harness targeted the center of an
overlapping sleeve; targeting its exposed upper area passed. No runtime change was
needed for that harness correction.
