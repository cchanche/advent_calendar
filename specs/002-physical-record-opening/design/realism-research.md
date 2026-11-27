# Physical realism investigation

**Current-scope note — 2026-11-27:** The owner accepts R3.C6's existing CSS material/
reading/unwrap/fold/handling as the baseline. Follow [later study briefs](study-follow-ups.md)
for panel travel, optional swipe and a separate pickup/return study. Device/performance
findings below retain their original research context; [current acceptance scope](../../acceptance-scope.md)
replaces the old Safari/device matrix and retires formal performance gates.

**Date:** 2026-11-24

**Status:** Research recommendation, not an approved rendering-stack change or implemented prototype.

**Continuation (2026-11-26):** The [geometry-first study brief](3d-study-brief.md)
records the local renderer prerequisite and owner choice to pause offline rendering.
The owner subsequently stated Blender cannot be installed and suggested HTML/CSS.
A standalone CSS comparison now includes live reading on the jacket faces and
supplementary Chromium evidence; the
[historical handoff](penpot.md#r3c2--reading-on-the-jacket-and-browser-captures) records the capture
boards, remaining motion limits and pending Safari/owner review. The recommendation below remains research, not a
replacement for the CSS technical plan or evidence that mesh rendering was completed.

**Review workflow (2026-11-27):** Continue from the
[live-study handoff](../../../tools/record-material-study/README.md#current-handoff),
now through R3.C6. The owner reviews it directly; routine Penpot synchronization
is retired. Earlier canvas observations below remain research history, with the
[native archive](../../../design/archive/README.md) available as optional reference.

## Conclusion

For the owner's requested contrast—an ordinary, quiet interface surrounding a
convincingly physical record jacket—the strongest candidate is **one small WebGL2
3D scene for the active object, combined with normal HTML reading and controls**.
Use actual thin geometry, a hinge, curved wrapping surfaces and light-responsive
materials. More photographs and fixed drop shadows alone will not close the gap.

The next useful design artifact is a **lit 3D material/pose study**, followed by a
limited live demonstration. Repeating the R2 flat-board treatment would not test
the quality the owner is asking for. Penpot can document the composition and hold
rendered study images; the available Penpot shape API does not itself supply a
mesh/material/light renderer.

This recommendation revisits [research R5–R6](../research.md), which previously
found no need for WebGL and selected CSS/native animation, and the
[plan](../plan.md), which specifies no new runtime dependency. The owner's new
realism feedback changes the rationale for evaluating 3D; it does not silently
replace those implementation decisions. The specification and D1–D3 remain
authoritative. No application code, dependency or existing canvas design was
changed during this investigation.

## What is making R2 look flat

Read-only inspection confirmed the same connected file and Page 1 recorded in
[the handoff](penpot.md). The closed-cover board contains rectangular raster
surfaces, all at zero in-plane rotation, and two fixed drop shadows on the base.
It has no rendered perspective geometry or physically responsive light.

1. **Silhouette:** the object is almost entirely a front-facing rectangle. A
   photographic cover gives it content, but does not establish its construction.
2. **Lighting:** shadows are attached to 2D layers rather than cast by a changing
   object. A lifted flap cannot shade the cover correctly, and the hinge cannot
   occlude light as it closes.
3. **Material:** the kraft photo contains captured wrinkles, highlights and shadows
   baked into its color. Those marks cannot react to the scene's light and may
   contradict it when the surface rotates.
4. **Wrapping:** flat flap polygons imply paper removal but have no curved volume,
   changing silhouette, underside lighting or self-shadowing.
5. **Hierarchy:** paper-colored rectangular reading panels look like interface
   cards. The object needs its own spatial lighting while the app remains visually
   still and restrained.

An artwork image is still appropriate **as the printed color layer of a material**.
The missing work is the geometry and lighting around that layer.

## Rendering options

| Approach                            | What it improves                                                                                                                         | Limit / cost                                                                                                                                                               | Fit here                                                                                                |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| CSS 3D faces + DOM                  | True perspective transforms, front/inside/back faces, thin edge strips, spine pivot; small dependency footprint and straightforward text | Paper curl and self-shadowing require hand-authored approximations; color photos still contain fixed lighting; many layers become fragile                                  | Credible fallback or lower-cost comparison; stronger than R2, but uncertain for the requested realism   |
| Offline-rendered 3D poses/animation | High-quality lighting, curved paper and shadows with modest runtime rendering                                                            | Baked viewpoints and artwork complicate responsive positioning, cancellation, arbitrary current covers and slot-to-object continuity; frame sequences consume image memory | Excellent look-development reference and matching fallback poses; weaker as the sole interaction engine |
| Real-time WebGL2 object             | Real silhouette, perspective, hinge, surface normals, light response and changing occlusion; artwork can change on the same model        | GPU/shader/texture cost, asset pipeline, loading/context-loss handling and dependency maintenance                                                                          | Best candidate for the physical jacket and wrapping                                                     |
| WebGL2 object + DOM reading/actions | Same visual depth, with crisp wrapping text, native scrolling, stable touch targets and renderer-independent controls                    | Alignment and the transition into a readable panel need careful design; must not look like an unrelated card appearing                                                     | **Recommended candidate for a limited demonstration**                                                   |

CSS 3D has useful precedent in [Codrops' 3D Book Showcase][css-book]. It proves
that modelling separate faces matters, but its hover interactions and book
construction are not this feature's behavior. The [interactive device showcase][device]
demonstrates the relevant spatial language—3D objects, lighting, contact shadows,
camera movement on a quiet background. Its plugin stack, hover behavior and
animation locking are not proposed dependencies or interaction patterns here.

## A concrete object and lighting recipe

These are proposed look-development choices, not additional acceptance criteria.

### Geometry and camera

- A thin front leaf and back leaf with **separate outward and inward surfaces**,
  subtly bevelled edges and a compressed spine. Avoid a chunky solid cube or
  hardcover book proportions. Inspect a real gatefold jacket to tune thickness.
- The front leaf's pivot lies on the physical hinge. Opening turns the artwork
  away and exposes the inner face; both inside halves stay attached while the
  reading view moves.
- Small edge irregularity and mild bowing can catch light. Normal maps cannot
  change the outline; important folds, lifted edges and paper curls need geometry.
- Match the collection's perspective and scale during extraction. Use a slight
  three-quarter angle in travel to reveal construction, then satisfy FR-004/005's
  **stable frontal held cover**. Do not replace that requirement with permanent
  tilt, idle wobble or a mandatory rotate/drag interaction.
- Render the detailed active jacket once. Collection slots can use a cheap
  matching representation; transfer visible ownership at a matched pose so there
  is never a second jacket or a flash between mismatched styles.

### Materials

- Start with a metallic-roughness material such as
  [Three.js `MeshStandardMaterial`][standard]. Paper and cardboard are nonmetallic.
  Tune roughness for broad, subdued highlights rather than plastic gloss.
- Separate **base color**, **roughness** and **normal/bump** information. Artwork
  belongs in the base-color layer; paper grain affects light at a much smaller
  scale. Use the proper color-space treatment for color versus data textures.
- Prefer a de-lit/scanned PBR paper set over using a strongly lit crumpled photo
  as every map. [ambientCG Paper001][paper] is a resource candidate to inspect;
  its files were not downloaded or selected for production in this investigation.
- Keep art proportions and meaningful edges intact. A non-square artwork can sit
  within a complementary printed border rather than being stretched or cropped.
- A physical clearcoat shader is optional for a specifically coated sleeve, not
  the default. [MeshPhysicalMaterial][physical] adds per-pixel cost, and the
  specification's default is matte paper/cardboard.

### Light, shadows and separation from the app

- A broad window-like key light, subdued environment fill, and a slightly darker
  opposing side should establish volume. Keep light direction consistent across
  the box, jacket, wrapping and return.
- Combine subtle baked occlusion for **fixed** construction creases with dynamic
  hinge/flap shadowing. A closed-position baked hinge shadow must not remain
  painted across an open surface.
- Distinguish contact shadow from cast shadow: contact is tight where surfaces
  meet; separation softens and displaces the shadow. The shadow's receiver must
  make spatial sense—paper on the jacket, jacket near the box—not an arbitrary
  black halo attached to the screen rectangle.
- Test one shadow-casting light with a tightly bounded shadow camera. A lit
  environment plus one practical shadow approximation can suggest a broad source;
  a soft environment light alone does not provide all dynamic contact shadows.
- Start without post-processing. A carefully modelled hinge, bevel and correctly
  lit matte surface may contribute more than expensive ambient-occlusion effects.
  [Shadow maps add rendering passes][shadows]; they are not a free decoration.
- Keep interface text and controls on their existing flat plane. The object alone
  carries material shading and depth. This creates the requested visual contrast.

### Wrapping that behaves like paper

- Model the enclosing paper and folded seams around the jacket. During unwrap,
  flaps bend outward with curved profiles, visible inner faces and changing shadows
  on the still-present cover. Avoid removing a rectangular texture with a wipe.
- Author the motion as a small deterministic rig or a few morph targets. If cloth
  simulation helps in Blender, convert the result to an appropriate exportable
  animation; do not expect a live cloth simulation to survive glTF export.
- [Blender's glTF documentation][gltf] supports object transforms, bones and shape
  keys/morph targets. General physics animation is not directly exported as a
  browser simulation. Verify the actual exported animation in the target renderer.
- No live physics engine is needed for this finite interaction. A deterministic
  path is easier to interrupt, reverse or settle after Put back, rotation or resume.
- Wrapped scenes use generic materials only. A hidden cover texture is still an
  artwork request: do not resolve/decode/upload authored cover media before the
  existing explicit unwrap permission boundary.

## How to keep the inside usable

This is the main integration risk, not a detail to defer until polish.

Use the 3D geometry for the book-like fold and connected paper surfaces, then
align the selected reading face with an ordinary HTML reading plane. Keep the
spine/edge lighting around that plane so it remains the same object. The other
panel must already be complete and reachable before a first opened milestone.

Full text is not a texture baked into a square model. It wraps and scrolls at
readable size, and actions remain unscaled outside moving surfaces. Decorative
motion can continue around the usable reading plane only if it does not obscure
text; an action can settle/supersede it immediately. A convincing implementation
must prove this without a visible swap to an unrelated modal/card.

The owner-selected **optional swipe plus subtle labelled taps** remains the
navigation direction. Vertical/ambiguous gestures preserve native scrolling;
Close/Put back can interrupt. Renderer completion, shader readiness and animation
callbacks never grant progress. WebGL failure/context loss must preserve the
current authorized state and a usable DOM/CSS presentation; recovery cannot
reveal, reopen or save abandoned work.

## Safari and performance findings

- [Safari 15 introduced WebGL2][safari15]. Current Three.js `WebGLRenderer` uses
  WebGL2 and [dropped WebGL1 in r163][renderer]. This makes it a plausible API
  match, **not proof that a current Three.js release and all selected shaders work
  on Safari 15.8**. Choose/pin a release only after testing its JavaScript output,
  extensions, materials and context recovery on the supported floor.
- [WebGPU arrived in Safari 26][webgpu]; it cannot be the required rendering path
  for this project. CSS 3D and WebGL2 are the relevant comparisons.
- CSS fallback also needs care: [`preserve-3d` can be flattened][css3d] by grouping
  properties such as ancestor opacity, filters and certain overflow values.
  Keep reading clips and fades outside the hinge's 3D chain. Do not assume newer
  overflow/viewport behavior just because current MDN lists it.
- Use one active renderer and render on changes or during movement, then stop
  while holding/reading. [On-demand rendering][demand] avoids continuous battery
  use. Backgrounding suspends decorative work; resume revalidates permissions.
- Limit texture sizes, material count, shadow passes and drawing-buffer size.
  A 2× drawing buffer shades roughly four times as many pixels as 1×. Keep HTML
  text sharp independently; evaluate any adaptive object resolution at the
  required 375 × 667 / 2× target rather than quietly lowering its acceptance scope.
- Compressed file size is not decoded texture memory: as a planning illustration,
  one uncompressed 1024² RGBA texture is 4 MiB, about 5.33 MiB with a full mip chain.
  Three such maps are about 16 MiB before environment maps, shadows and buffers.
  These are arithmetic estimates, **not measured project costs**.
- The existing entry budget remains **250 KiB gzip**, including eagerly requested
  startup chunks. Lazy loading helps only if the renderer is genuinely deferred;
  immediately preloading a split chunk does not evade the entry definition.
  Generic resources may be prepared when appropriate, but the feature cannot make
  content wait for renderer startup or unauthorized artwork fetching.
- No bundle, frame-time, GPU memory or oldest-device results were measured in this
  research. A renderer/model choice must demonstrate the existing LCP/CLS/TBT,
  long-task and SC-004 response-time limits; no new exception is implied.

## Recommended next experiment

1. **Neutral-material proof:** model only the two leaves, spine and several paper
   flaps under one coherent light. Test a brief turn, fold and return using blank
   material. If the silhouette and light do not read as cardboard/paper, adding
   artwork will not solve the problem.
2. **Material proof:** add properly separated artwork/paper maps. Capture wrapped,
   half-unwrapped, frontal held-closed, partially hinged and open views from the
   same scene. Use an offline renderer to establish the desired look if useful;
   compare the runtime version honestly rather than treating renders as a pass.
3. **Limited interactive proof:** one record with synthetic content, immediate DOM
   reading, optional swipe/tap, Close/Put back during movement, reduced motion,
   orientation/resume and unavailable-WebGL/context-loss settling.
4. **Owner/device evidence:** review the five SC-006 qualities at all four required
   viewports, then the intended iPhone/oldest supported Safari. Measure the actual
   renderer chunk and asset costs, startup/first-interaction delays, frame/long-task
   behavior and the already-defined SC-004 timings.

Prefer a small Three.js/WebGL2 material study as the first runtime candidate,
without adding another React scene abstraction or showcase framework by default.
Keep CSS 3D as the comparison/fallback. If the study succeeds, explicitly revise
the implementation plan's rendering/dependency decisions and maintenance/bundle
notes before broad integration. Application implementation was not requested by
this investigation.

## Requirement mapping

| Requirement     | Research implication                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| FR-004–FR-006   | Matched pickup geometry, stable frontal holding, real construction and light/material continuity                                    |
| FR-007–FR-009   | Spine-based fold, connected two-panel view, readable DOM plane, coherent close/return                                               |
| FR-010–FR-013   | Artwork permission precedes texture requests; usable-presentation milestones and silent persistence remain independent of rendering |
| FR-014–FR-015   | Interruptible deterministic motion, current-slot return, rotation/resume and reduced-motion/failure settling                        |
| FR-016          | One generic gift-jacket model for all types; no new vinyl-release claim or authoring fields                                         |
| QR-001–QR-003   | Four viewports, ≥44px labelled targets, Safari 15.8 and unchanged constitutional performance budgets                                |
| QR-005 / SC-006 | Live physical-feel review; static Penpot boards or offline renders cannot approve it                                                |

[css-book]: https://tympanus.net/codrops/2013/01/08/3d-book-showcase/
[device]: https://tympanus.net/codrops/2024/08/07/interactive-3d-device-showcase-with-threepipe/
[standard]: https://threejs.org/docs/pages/MeshStandardMaterial.html
[physical]: https://threejs.org/docs/pages/MeshPhysicalMaterial.html
[paper]: https://ambientcg.com/view?id=Paper001
[shadows]: https://threejs.org/manual/pages/shadows.html
[gltf]: https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html
[safari15]: https://webkit.org/blog/11989/new-webkit-features-in-safari-15/
[renderer]: https://threejs.org/docs/pages/WebGLRenderer.html
[webgpu]: https://webkit.org/blog/17333/webkit-features-in-safari-26-0/#webgpu
[css3d]: https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transform-style
[demand]: https://threejs.org/manual/pages/rendering-on-demand.html
