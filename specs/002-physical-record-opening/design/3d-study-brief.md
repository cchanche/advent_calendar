# Geometry-first record material study

**Started:** 2026-11-24. **Updated:** 2026-11-27 (review workflow).

**Status:** Proposed design exploration. Offline mesh rendering is paused. The
standalone R3.C6 HTML/CSS comparison now integrates visible handling tilt into
one-tap unwrapping and sleeve opening/closing, with same-jacket reading and
supplementary Chromium checks. Intended-iPhone Safari and
owner physical-feel review remain pending.

**Current review/handoff:** [Live-study README](../../../tools/record-material-study/README.md#current-handoff).
The owner reviews the study directly. Routine Penpot synchronization was retired
on 2026-11-27; keep concise decisions and evidence in the repository. The
[native archive](../../../design/archive/README.md) is an optional historical
reference, not a current source or synchronization target. The tool/canvas findings
below preserve earlier results and then-pending work, not current connection or
export requirements. The supplied export's exact coverage is unverified.

## Owner direction and Spec Kit authority

The owner found R1/R2 flat, requested geometry and lighting before textures, and
selected optional swipe plus subtle labelled taps. Following the tooling check,
the owner chose **Record the prerequisite** instead of downloading Blender. On
2026-11-26 the owner said Blender cannot be installed on this machine and suggested
pure HTML/CSS. The next comparison therefore uses CSS 3D surfaces and HTML reading.
This is an exploration direction, not physical-feel approval.

The active selector is [`.specify/feature.json`](../../../.specify/feature.json).
Spec Kit's `check-prerequisites.sh --json --paths-only` resolved feature 002 without
writing the selector; its specification, plan, research, data model, contracts,
quickstart and tasks were present. Sources:

- [Specification](../spec.md): D1–D3; FR-004–FR-016; QR-001–QR-005; SC-003/004/006.
- [Constitution 2.0.0](../../../.specify/memory/constitution.md).
- [Record interaction](../contracts/record-interaction.md), especially construction,
  two-panel readiness and motion; [navigation](../contracts/navigation.md), especially
  cancellation and return; [progress](../contracts/record-progress.md).
- [Realism research](realism-research.md), [historical Penpot record](penpot.md), and
  [verification protocol](../quickstart.md).

The [plan](../plan.md) retains CSS/native WAAPI and no new runtime dependency.
WebGL2 + HTML remains a research candidate, not a selected replacement. The CSS
comparison is compatible with that baseline, but does not approve its visual result.
At [T001](../tasks.md), reconcile the eventual selected approach with the plan;
T020's real-scene demonstration and T021's live owner review remain future work.
No implementation task is completed by this study.

## Tool inspection and prerequisite

Inspection on 2026-11-24 found:

| Tool / capability           | Result and consequence                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local Penpot MCP            | Connected to New File 1 / Page 1, Penpot 2.18.7; existing R1/R2 inspected. Three preparation boards created and PNG exports reviewed.                 |
| Penpot shape API            | Editable 2D shapes and raster presentation, not a mesh/material/light renderer.                                                                       |
| Blender / Python `bpy`      | Not found on PATH / importable; checked conventional Blender locations also absent.                                                                   |
| Assimp / glTF Transform     | Executables not found on PATH.                                                                                                                        |
| Python rendering stack      | `numpy`, `PIL`, `trimesh`, `pyrender`, `moderngl` not importable. Python itself available.                                                            |
| Local browser capture       | Chromium/Chrome executables not found; later probes also found no Firefox or standalone screenshot utility. No browser tool was exposed to the agent. |
| Portable renderer candidate | Official Blender 4.5 LTS Linux x64 archive approximately 378 MB; download was offered, then paused by owner choice.                                   |

The [official Blender release listing](https://download.blender.org/release/Blender4.5/)
was inspected; no archive was downloaded or executed. CPU headless rendering was a
proposed route, not a verified capability. A usable mesh renderer remains necessary
if the owner later wants genuine curved meshes and computed light/shadows. The
HTML/CSS study needs neither that tool nor a project dependency installation.

After the server restart, the 2026-11-26 MCP call reported no connected Penpot
browser instance. The owner subsequently reconnected; the same file/page and all
three preparation boards were verified before editing. P0–P2 now record the CSS
direction, and R3.C0 provides its review guide. Updated PNG exports were inspected;
file validation and four-board containment checks passed. See the handoff for IDs.
R3.C2 subsequently added actual Chromium capture boards; see the handoff for their
IDs. After the owner refocused Penpot on continuation, both boards and all seven
images were verified live. Both PNG exports were inspected; shape and painted-text
containment passed, with zero file-validation errors. Native checkpoint export
remains pending.

## Completed CSS comparison

Source: [`tools/record-material-study/index.html`](../../../tools/record-material-study/index.html),
[`study.css`](../../../tools/record-material-study/study.css), and
[usage notes](../../../tools/record-material-study/README.md).

- HTML/CSS with native labelled controls; a small local Web Animations controller
  drives continuous unwrapping and the interruptible spine fold. No network media.
- Synthetic printed artwork starts selected, with a clearly labelled option to hide
  artwork and wrapping pattern for construction review.
- Separate jacket faces, a thin spine, edge strips, perspective and a left hinge.
- Folded wrapping enclosure and nested, independently transformed flap segments.
- Wrapped, partly unwrapped, frontal closed, full-size left/right reading and small
  two-panel overview poses.
- R3.C6 clears the paper before the handling peak and shows fold tilt at near-cover
  size, following the owner's report that C5's tilt was obscured or imperceptible;
  each transition settles frontal or flat for reading. Fixed upper-left lighting, edge layers,
  local procedural paper grain and hinge/fold shadow cues.
- Synthetic CSS artwork and generic wrapping print; no authored calendar content.
- Live HTML on each inside face, full-size reading, vertical touch scrolling,
  long-content samples, left-first reopening and reduced motion.

**Limits:** CSS gradients and shadows are authored cues, not a lighting engine.
Segmented flaps approximate curvature. R3.C3 now plays continuous paper removal to
the held-closed jacket; paused paper is an explicitly labelled optional inspection.
The deterministic CSS-surface rig still needs live owner review of feel and pacing.
The miniature spread contains the same text, but is only an overview. Full-size
reading is on the selected jacket face, with the other face attached offscreen.
R3.C4 animates opening through a brief two-inside cue to left reading and closing
back to the unwrapped cover. Read-now and panel actions skip motion immediately;
reversal preserves the current fold pose. Animated panel travel remains unsolved. Swipe, Put back, real
listening, progress, permission, lifecycle and slot continuity are outside this
artifact. These limits preclude calling it the QR-005 live demonstration.

[R3.C6 evidence](../../../tools/record-material-study/evidence/r3-c6/README.md) records
the revised timing/scale and stronger single lean. Paper loses its independent
exit roll, leaving the exposed cover's settle visible. The near-full-size fold
pose precedes opening's pull-back and follows closing's approach.

[R3.C5 evidence](../../../tools/record-material-study/evidence/r3-c5/README.md) preserves
the earlier integrated handling pass. The owner liked the depth cue but found a dedicated
tilt interaction unnatural. The proposal uses a single small arc with the action,
without animated reflections, persistent wobble or added duration. No specification
change or broad physical-feel approval follows from that feedback.

[R3.C4 evidence](../../../tools/record-material-study/evidence/r3-c4/README.md) preserves
81 earlier supplementary Chromium checks and opening/closing sequence captures.

[R3.C3 evidence](../../../tools/record-material-study/evidence/r3-c3/README.md) records
unwrap cancellation/resize/reduced-motion checks and supplementary touch journeys
at all four target sizes. These local lifecycle handlers do not establish full app
interruption behavior. Earlier C2 pose evidence follows below.

[Browser evidence](../../../tools/record-material-study/evidence/README.md) preserves
the Chromium run and seven scene crops. Its 24 pose/viewport combinations reported
no horizontal overflow or undersized visible controls. Both reading faces scrolled
by emulated touch at 375 × 667; reopening, a rotation example and reduced motion
were checked. These are supplementary results, not Safari/device acceptance.

## Planned geometry and lighting evaluation

All dimensions/material values below are **proposals**, not new requirements.
If mesh tooling becomes available later, use this same capture matrix for a fair
comparison; do not present CSS screenshots as offline 3D renders.

1. Use a nominal 315 mm square gatefold reference; inspect/measure real construction
   before fixing thickness. Separate front/back leaves, inner/outer skins, a narrow
   compressed spine and physical hinge. Avoid hardcover-book thickness.
2. Start with plain matte stock. Geometry must show enclosure, thickness and fold
   without artwork. Offline candidate: narrow bevels, mild bowing and continuous
   curved flaps; CSS comparison: edge strips and articulated planar segments.
3. Keep camera and exposure fixed across comparisons. For actual rendering, use a
   broad key, subdued fill and a declared receiving surface; compare key-left and
   key-right with the object fixed. For CSS, label authored light/shadow states.
4. Separate printed base color from small-scale grain and roughness in a mesh
   material. Synthetic artwork first; no baked photographic lighting as a substitute
   for geometry. Keep paper nonmetallic and matte.
5. Use deterministic flap deformation, not runtime cloth physics. In a future glTF
   route, verify exported transforms/morphs, normals, collisions and materials in
   the actual renderer rather than assuming Blender appearance transfers.

| Capture                          | Required visual question                                                                 | Feature trace  |
| -------------------------------- | ---------------------------------------------------------------------------------------- | -------------- |
| Wrapped                          | Does paper enclose the jacket, with folded seams and concealed cover?                    | FR-005/006/010 |
| Partly unwrapped                 | Do lifted paper, underside and changing shadow read as the same closed object?           | FR-005/006/015 |
| Closed frontal + oblique detail  | Does a thin, studyable jacket remain convincing in the required stable frontal hold?     | FR-004–FR-006  |
| Intermediate hinge + open spread | Are inner/outer faces distinct, spine connected and outward artwork turned away?         | FR-007/008/015 |
| Plain stock + reversed light     | Does depth survive without artwork? Which cues respond to pose versus remain painted on? | FR-006; QR-005 |

## Reading, interaction and unchanged budgets

Reading and controls stay at normal HTML size. The eventual live feature must align
the readable plane with the same jacket, keep required text/actions immediately
available and preserve ordinary vertical scrolling. Optional swipe supplements
labelled taps; vertical/ambiguous motion stays scrolling. All essential targets
remain ≥44 × 44 CSS pixels outside moving surfaces. Both inside panels must be
complete and reachable before first opened progress; no decorative callback grants
progress. Close/Put back must supersede motion; reduced motion and rendering failure
must preserve authorized usable states.

Required environment remains Safari 15.8+ on the intended iPhone SE: 320 × 568,
375 × 667 including 2× density, 568 × 320 and 667 × 375. Check long text, visible
Safari controls, rotation, selected-panel retention, touch operation and console
warnings. Record actual generation, viewport, iOS and Safari/WebKit versions.
CSS `preserve-3d` must be checked for flattening, clipping and backface artifacts on
oldest Safari. The study avoids opacity/filter/overflow on its 3D ancestor chain;
that source choice does not prove correct WebKit painting.

The study is outside the production entry graph. Its source size is not a runtime
performance result. Before any integration, measure baseline/after impact against:

- Entry application JS ≤250 KiB gzip, including all eager startup chunks.
- Three cold mobile Lighthouse medians: LCP ≤2.5 s, CLS ≤0.1, TBT ≤200 ms.
- Inspect introduced main-thread tasks >50 ms; CSS layers/compositing also have cost.
- Applicable field p75: LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms; TBT is not INP.
- SC-004: calendar ≤2.5 s median; ≥19/20 Open sleeve attempts and ≥19/20 switches
  in each direction readable within 1 s; applicable first-use journey ≤30 s.

## Next evidence

1. Owner opens the revised standalone CSS study in Safari and compares readable
   jacket faces, flap silhouette, hinge and frontal cover. Record screenshots/outcomes
   at the four sizes, including touch, long text, rotation and visible Safari controls.
2. Record owner feedback, requirement references and any new checks alongside the
   live study; distinguish new results from the retained R3.C6 and earlier evidence.
   Optional historical reference is available in the native archive; no canvas
   synchronization or export is required.
3. Decide whether CSS construction is convincing enough. If not, record its specific
   limits; revisiting mesh rendering needs an available renderer, not more texture.
4. After separate authorization, carry same-jacket reading and left-first reset into
   the limited live proof; evaluate the proposed unwrap and resolve fold/spread/panel choreography,
   optional swipe and interruptible return.
5. Obtain QR-005/SC-006 owner review and performance/device evidence before broad
   integration. Offline renders or this study cannot pass those gates.
