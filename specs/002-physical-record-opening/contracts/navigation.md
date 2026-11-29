# Contract: Record Navigation and Interruption

**Status**: Phase 1 design. Preserve the existing static-host fragment interface while
distinguishing deliberate pickup from restored navigation.

## Public addresses

| Address                                   | Meaning                                                       |
| ----------------------------------------- | ------------------------------------------------------------- |
| Empty fragment or `#calendar`             | Calendar collection                                           |
| `#day/YYYY-MM-DD`                         | Date address, validated against the loaded edition's 24 doors |
| Malformed / unknown / out-of-edition date | Brief unavailable feedback and Back to calendar only          |

No pose, panel, wrapping flag or reveal intent is encoded in a URL. A syntactically valid
date outside the loaded edition is still unknown. Fragment routing continues to work under
root and trailing-slash subdirectory static deployment without server route rewrites.

## Live action versus route restoration

Live **Pick up record**, invoked by one direct eligible-sleeve tap (owner revision
2026-11-28), is a guarded session command: recheck current capability, then enter
the date route with a held-wrapped or held-closed destination. It must not call the old
pickup-immediately-reveals path. The live command context applies only to that action;
do not save it in history for later replay.

“Inspection” below is safe browsing/date location, not a prerequisite click-selected UI.
Browsing lifts a nearby sleeve automatically without changing the fragment. **Put back**
uses an outside-veil tap per the interaction contract; these input changes do not alter
the route restoration, permission or history rules below.

Cold links, reload and Back/Forward derive their presentation from current content/date
and restored progress, not from a prior animation or pending candidate:

| Current known-date state                       | Restored route presentation                                                                                                  |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Supplied, retained opened (including legacy)   | Open jacket, readable left plus complete reachable right; no new milestone                                                   |
| Supplied, unwrapped but unopened               | Date inspection with cover/fallback and explicit pickup; held closed after pickup; Open sleeve still needs a separate action |
| Supplied, unwrapped-only, before release       | Same cover/pickup permission; opening-date/midnight label and disabled first Open sleeve                                     |
| Supplied, wrapped, released                    | Wrapped date inspection; explicit pickup, unwrap, then open required                                                         |
| Wrapped, future, supplied or empty             | Identical locked wrapped feedback, opening date/midnight, no pickup/artwork/details                                          |
| Known unavailable and released or retained U/O | Unavailable/retry/return; no artwork or pickup; preserve wrapping/milestone labels                                           |

Thus explicit pickup of an opened record ends held closed, while a restored opened date
link provides inherited direct readable access. Both use the same jacket construction.
Cold entry has no preceding departure geometry; locate the dated divider behind the scene
and use restrained placement rather than inventing a source-flight recording.

## History behavior

- Inspection/change of inspection does not change the fragment.
- Pickup pushes `#day/<date>` when it differs from the current route. Pickup from that
  date's cold inspection changes pose without a duplicate history entry.
- Unwrap, open, left/right panel selection and internal gathering do not add history entries.
- Put back and Back to calendar push `#calendar` when not already there, preserving the
  existing navigation convention. They immediately revoke pending work and restore browsing.
- Back/Forward cancels the departed operation and resolves the target via the table above.
  Back after Put back can revisit the date; this is fresh safe route resolution, not a
  resumed abandoned candidate. Never blindly call `history.back()` from a cold link.
- Deduplicate `popstate`/`hashchange` notifications and repeated same-destination calls.
  Intentional same-date reentry after leaving has a new operation generation.
- Help remains a collection utility, not a reveal address or permission.

## Retry

An initial missing/failed calendar offers Try again against its current build-pinned edition
load. A known eligible/retained-permission unavailable discovery offers Try again and return;
retry replaces/retains its date fragment and reloads the document to obtain the current
deployment. A corrected deployment still follows restored progress/date rules: wrapped or
unwrapped-only content needs deliberate actions, retained opened content is directly readable.
An invalid/unknown date offers return only. Never substitute another discovery.

## Exit, lifecycle and stale work

The session owns a generation-bound candidate for each first unwrap/open. Invalidate it
synchronously on navigation, outside-tap Put back (including its internal gathering), unmount, replacement or
permission loss. After each asynchronous preparation and before disclosure/acknowledgement,
verify current edition/date/snapshot/operation/stage/generation. Cancelled same-date work
must remain stale even if the visitor later returns to that date.

Motion has a separate revision/animation handle set. Repeated actions replace/settle motion
without queuing mandatory waits. Outside-tap Put back works during extraction, paper removal,
hinge or panel travel, gathering open leaves before return; there is no separate visitor
close-and-hold action. Repeated return may settle immediately. Cancelled animation promises cannot produce unhandled
warnings or trigger saved progress. Render failure preserves return/retry and already earned
history; no animation callback can reopen or save an abandoned object.

On hidden/background state, suspend decorative work and prohibit milestone acknowledgement.
On visible focus/pageshow/resume refresh current date/permission immediately; retain the
existing visible clock polling interval (30 seconds) so midnight updates within 60 seconds.
Pending authorized work can continue only after that refresh. A valid already-readable jacket
retains its selected panel. Rotation/Safari viewport or motion-preference changes settle/rebase
the current semantic pose rather than restarting unwrapping/opening.

## Return destination and scene ownership

Preserve source date and collection position independently of the pose. Keep the calendar
mounted and its slot/divider footprint stable. One owner coordinates scroll locking,
restoration and motion so an old modal cleanup cannot overwrite a new position.

On return, use the current slot pose/visual viewport, not only the departure rectangle.
The 2026-11-29 [staged-handling clarification](../spec.md#session-2026-11-29--staged-pickup-and-reverse-return)
permits deliberate page positioning for fully visible extraction and reinsertion.
Keep an already suitable browsing offset; otherwise move the collection together,
preserving relative slot positions. Resume at the final selected-holder position
rather than restoring an obsolete pre-pickup offset. This supersedes unconditional
prior-offset restoration even when layout is otherwise unchanged. Remeasure after
owned positioning. After layout change or cold entry, locate the selected divider
using current geometry at a readable browsing position. Old cleanup/scroll callbacks
must not overwrite that final position or restart a superseded route.
If continuous geometry is impossible, use the specified short coherent settle/fade and
locate the selected date, without jumping to the top or rearranging adjacent slots.

At most one visible jacket belongs to the active date. Slot-to-scene and scene-to-slot
rendering ownership changes happen together; a gap may persist through return decoration,
but a new semantic command can settle it immediately. Navigation never needs to wait for
that decoration before providing a usable scene.

## Contract verification

Use controlled history/navigation adapters and real-browser production checks for cold
wrapped/unwrapped/opened routes, malformed/unknown dates, same-date pickup, rapid history
traversal, late async completions after same-date reentry, retry at changed deployments,
rollback between dispatch/commit, and return after rotation. Include root/subdirectory URLs,
visible Safari controls and background/resume from the external listening destination.
