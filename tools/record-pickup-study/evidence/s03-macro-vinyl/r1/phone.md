# T036 / V7 — Owner-reported intended-phone execution

**Statement date: 2026-11-29. Execution: OWNER-REPORTED V7 PASS. Required evidence:
incomplete.** The statement date is not an independently established test date.

## Owner report and clarification

Initial instruction: “i did the phone thing and it's alright. Makr t036 as ok.”

Asked: “Was your check the full T036/V7 sequence on intended iPhone SE—both
orientations, reading/touch, zoom, reduced motion, rotation and actual
background/resume? Please add installed iOS/Safari versions, viewport/zoom
measurements and console status if recorded; otherwise mark unsupplied.”

The owner selected exactly **“Full V7; details unrecorded”**, confirming that the
full phone journey passed. This is an actual owner-reported execution outcome,
superseding the earlier phone-unavailable/no-execution disposition. The agent did
not operate or observe the phone.

## Scope and attribution

- **Reported environment:** the intended iPhone SE (2nd generation, A2275), using
  Safari. iOS 27.2.1 / bundled Safari 27.2 release line is the selected target;
  the actual installed OS/build and identifiable Safari/WebKit version are unsupplied.
- **Grouped result:** the full [V7 sequence](../../../../../specs/003-macro-vinyl-background/quickstart.md#v7--intended-phone-usability-and-console-record)
  passed according to the owner, including both orientations, reading/touch, zoom,
  reduced motion, rotation and actual background/resume across the critical V2–V6
  journeys. This records the owner's aggregate result, without reconstructing
  individual measurements or itemized scenario observations.
- **Tested revision and exact run date:** unsupplied. The current checkout's
  Photo 1-only revision is context, not proof of the particular revision tested.

## Required record still missing

| Evidence                                                                               | Disposition                                                                         |
| -------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Actual installed iOS version/build and identifiable Safari/WebKit version              | Unsupplied; target versions are not verified installed versions.                    |
| Actual layout/visual viewports in both orientations, including visible Safari controls | Unrecorded; nominal 375 × 667 / 667 × 375 targets are not measured phone viewports. |
| Actual density, display/page zoom and ordinary/pinch scale                             | Unrecorded; no measured values inferred from the target.                            |
| Console access/inspection status and findings                                          | Unrecorded; neither a clean console nor unavailable access is established.          |
| Detailed scenario record beyond the confirmed full-V7 grouped pass                     | Unsupplied; no itemized observations or measurements invented.                      |

## Task disposition and remaining boundaries

T036's execution is accepted as **OWNER-REPORTED V7 EXECUTION PASS**, following the
explicit owner instruction and clarification. This does not establish complete
T036 documentation or waive its evidence requirements. Complete SC-005 / QR-001
evidence, dependent phase closure and release closure remain blocked by the missing
record under [current acceptance scope](../../../../../specs/acceptance-scope.md).

Supply the missing facts from the actual run where possible; no blanket phone rerun
is required merely because the result is owner-reported. Any checks subsequently
identified as unperformed remain pending and need their own outcomes. Missing
measurements or console inspection may require targeted follow-up.

This report covers the feature 003 standalone study. Separate S02 material-study
phone verification, feature 002 real-scene T020/T021, production integration and
production-browser/device/release acceptance are not completed by this report.
