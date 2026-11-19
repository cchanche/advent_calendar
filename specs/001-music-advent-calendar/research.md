# Research: Daily Music Advent Calendar

**Date**: 2026-11-19 | **Specification**: [spec.md](spec.md)

## Research scope and evidence

The user's priority is to reuse the existing stack and automation and keep edition authoring simple. Repository evidence: `package.json`, `package-lock.json`, `vite.config.ts`, durable sections of `readme.md`, and constitution 2.0.0. The repository contains tooling configuration but no `index.html`, `src/`, `tsconfig.json`, or application tests. Historical handoffs are not requirements.

Initial research questions from the plan:

1. What edition representation and validation/loading boundary fit 24 editable discoveries?
2. How should successful reveals and partially valid persistent progress be reconciled?
3. Which existing commands validate formatting, types, tests, and builds, and how should production-browser evidence be obtained?
4. How should local-midnight, resume, time-zone changes, and backward clock changes work?

Parallel research covers tooling/verification and calendar/persistence boundaries. The main planning work covers static content, public/UI contracts, and acceptance coverage.

## R1. One JSON document per edition

**Decision**: Author the active edition in `src/content/edition.json`: a version, stable edition ID, name, fixed year, and an explicit array of exactly 24 dated doors. Each door has `discovery: null` or one complete discovery object. Keep prose as plain text and artwork as optional asset references. Keep visitor progress in a separate versioned record.

**Rationale**: One small seasonal collection needs neither relational queries nor a content service. Explicit empty doors make deleting content distinct from deleting a required scheduled door. An array permits useful duplicate-date diagnostics. Stable edition/date identity survives every content revision. Use a single source of truth; do not duplicate an editable schedule in another manifest.

**Alternatives considered**: A database/CMS adds runtime infrastructure and an unnecessary authoring interface. One file per day multiplies files without a present need. A TypeScript content object offers author-time typing but is less portable than JSON and still requires runtime validation. JSON Schema with a validation dependency adds maintenance and duplicate rules for this small model; a narrow, pure TypeScript validator plus behavioral tests is sufficient. Revisit file splitting only if actual edition size or authoring needs justify it.

## R2. Validate once per boundary; publish a build-pinned snapshot

**Decision**: Share a browser-independent edition validator between a small Vite build plugin, tests, and the browser loader. Reject malformed supplied discoveries and invalid schedules before `npm run build` can succeed. Report each affected date/field and reason to the owner; null discoveries are valid. Also validate fetched JSON as `unknown` before using it in the app. The loader fetches the active JSON as a Vite-managed, non-inlined URL asset (`?url&no-inline`) and retains one validated snapshot for the visit.

**Rationale**: The standard build becomes the publication-readiness gate, and the browser handles missing/corrupt deployment assets gracefully. A hashed asset keeps one running build internally consistent and avoids putting the entire text collection into entry JavaScript. At only 24 doors, one fetch and one validation pass are simpler than per-door requests. Knowing content presence is needed to label empty released doors accurately. Loading data does not expose unrevealed details in the rendered interface.

**Deployment/retry semantics**: Deploy the complete `dist/` atomically or retain older hashed assets during replacement. Serve the entry document with revalidation; hashed assets may be cached immutably. Retrying a failed initial fetch may fetch the same build asset again. Retrying an empty/failed discovery reloads the document to pick up the current deployment, retaining its date fragment and saved progress. After reload, previously opened content is readable immediately; an unopened eligible door still requires an intentional reveal. A still-empty door remains unavailable. No background content synchronization is required.

**Artwork**: Use optional paths beneath `src/content/artwork/`, resolved by a small Vite asset manifest. Validate referenced file presence at build time, load image bytes only after reveal, and reserve their authored width/height. Missing image responses never invalidate an otherwise readable discovery. All asset URLs must work with existing `base: './'`.

**Alternatives considered**: Directly importing the full JSON object is viable at this scale but couples content to entry JavaScript and lacks a natural recoverable asset-loading boundary. A mutable public JSON URL risks mixing build and content versions and requires extra cache policy. Per-day splitting/API calls complicate state and failure handling. Lazy importing a failed JavaScript module can retain the failure in module caches; a JSON fetch has a straightforward retry path.

**Evidence**: [Vite asset imports, explicit URLs, and non-inlining](https://vite.dev/guide/assets.html). Public documentation informs the design; implementation must verify the behavior against the locked Vite+ version.

## R3. Publication-readiness checks match the owner's workflow

**Decision**: Validate all 24 December dates in the edition year, uniqueness, required nonblank strings, supported selection types, trivia/note presence, and complete HTTP(S) listening URLs. Parse URLs with the native `URL` constructor without a base and explicitly restrict protocols. Include owner confirmation of each changed listening destination in release evidence, rather than adding a checkbox field that quickly becomes stale.

**Rationale**: Syntax validation cannot prove a music link identifies the intended selection. Automated structural validation and the owner's actual link check together meet FR-014. Link availability after release is not guaranteed. Plain text rendered by React avoids adding a rich-text parser and preserves all supplied notes.

**Alternatives considered**: Automated external-link probes introduce live-service test dependencies and cannot verify musical identity. A stored `confirmed: true` value gives false assurance after edits. Permitting arbitrary URI schemes exceeds the specified complete-web-link contract.

**Evidence**: [MDN URL constructor](https://developer.mozilla.org/en-US/docs/Web/API/URL/URL).

## R4. Keep the existing UI stack small

**Decision**: Use strict TypeScript, React state/reducers, native browser APIs, and source-owned Tailwind components/tokens. The initial shared primitives are a labelled touch button/link, door, status message, and content surface. Use native document fragments for calendar/day navigation; no router or state library is needed. Reveal is an intentional interaction, with complete text available as soon as the successful view commits. Do not gate content behind an animation or artwork download.

**Rationale**: This feature has two views and 24 doors. The README recommends a reusable source-owned UI approach; it does not finalize shadcn/ui or a primitive dependency. Small local components satisfy the current need and leave future component adoption possible with measured justification. The approved specification and constitution define the touch-first device scope and supersede older README suggestions about broader acceptance checks and installation work.

**Alternatives considered**: Installing a component suite, router, animation framework, date library, or state manager adds weight before any present requirement demonstrates a need. A modal-only discovery view complicates long text on a small screen; a vertically scrolling detail view is simpler.

## R5. Local-date rules and browser lifecycle

**Decision**: Build comparable calendar date keys from local `Date` components, retaining the edition's complete fixed year. Poll the clock every 30 seconds while visible, and refresh immediately on `visibilitychange` to visible, `pageshow`, window focus, navigation, and every reveal authorization/commit. Do not add a second midnight scheduler: polling is within the 60-second acceptance window and handles clock/time-zone changes without stale scheduled deadlines.

**Rationale**: Native local calendar components avoid UTC parsing errors. Comparing the full date keeps earlier releases available in later years. Only successfully opened dates override a backward clock change; observing a later day never opens anything. Background timers are throttled, so resume events and fresh authorization checks are necessary. A frozen browser cannot execute timers; on return the first interaction must recheck immediately.

**Alternatives considered**: A date library is unnecessary for a fixed December schedule. Elapsed 24-hour timers, UTC ISO slicing, a maximum-date-seen watermark, and resetting the edition each year violate the approved rules. A midnight timer plus a watchdog is viable but duplicates machinery without a stricter product deadline.

**Evidence**: [MDN Date](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date), [Page Visibility](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), [pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event).

## R6. Successful display is the progress boundary

**Decision**: Treat edition loading, selecting a date, previewing, revealing, committing readable content, and recording progress as separate events. A readable-content component acknowledges a successful committed, active, visible view containing all required text and the listening action. Recheck fresh eligibility in a narrow layout effect before the first candidate paint and record success idempotently outside render/reducers. Use request/navigation generation tokens to reject stale results; hidden/cancelled/error results cannot acknowledge success. Optional image loading does not delay commitment.

**Rationale**: Saving on click or request completion can incorrectly mark failed or obsolete reveals opened. A commit originating from the actual readable view supplies the necessary success signal. The definition is a committed readable view, not proof of human perception or external music playback. A date rollback during a pending reveal must be checked again before display. Once acknowledged, progress itself keeps the content readable across a later rollback.

**Persistence decision**: Use one versioned localStorage envelope per edition and a runtime set of date identities. Filter compatible arrays entry by entry, preserve valid empty/future opened dates, merge observed valid progress before writes, and never erase memory on failure. Unknown versions and unreadable data silently start without restored progress; no migration is needed for this first schema. Do not eagerly rewrite storage on initialization. Current-visit successful openings remain usable when any storage operation throws.

**Alternatives considered**: Content snapshots/hashes would invalidate the edit/delete/restore requirement. Session storage does not survive browser closure. IndexedDB and per-date append-only keys are unnecessary without a strict concurrent-tab durability requirement. A double animation-frame acknowledgement adds timing machinery without improving the chosen committed-view contract. Store nothing in a React render or reducer; effect replay and repeated taps must be harmless.

**Retry tradeoff**: Research also evaluated revalidating a mutable JSON URL. The build-pinned snapshot in R2 is retained for consistent deployment semantics and simpler versioning. Document reload on explicit retry can lose memory-only progress when storage is unavailable, which the specification explicitly permits after reload. It must not imply that a retry itself successfully opened a door.

**Evidence**: [React useLayoutEffect](https://react.dev/reference/react/useLayoutEffect), [React useEffect](https://react.dev/reference/react/useEffect), [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).

## R7. Keep Vite+ as the automation entry point

**Decision**: Use `npm ci`, `npm run fmt -- --check`, `npm run check -- --continue-on-error`, `npm run test`, and `npm run build`. The installed CLI help confirms these non-mutating check flags. Existing `vp check` covers formatting, lint, and configured type checking; a separate `tsc`, lint suite, or formatter is unnecessary. Tests use `vite-plus/test`, React Testing Library, and the existing jsdom environment. Add strict TypeScript project coverage for app, tests, Vite config, and build-validation tooling, with the existing `@` alias reflected through relative `paths` mappings rather than unsupported `baseUrl`.

**Version evidence**: Lockfile versions are React/React DOM 19.3.1, TypeScript 6.0.3, Vite+ 1.6.0, Tailwind 4.3.5, React Testing Library 16.3.3, jsdom 31.0.1. Installed tooling research reports Vitest 5.1.0 and Vite+'s Oxlint/type-aware Go checker. Current online Vite+ docs can describe newer internals; the installed version is authoritative. Node 24.21.0 is available and compatible. Use Node 24.15.0+ within the supported 24.x line at minimum because jsdom's engine floor is stricter than the project's initial declaration; 24.21.0 is the planning reference environment.

**Build integration**: A local plugin uses `apply: 'build'` and an awaited `buildStart` to read and validate the one active edition and referenced artwork. Use `this.error` for publication failure. Pure shape/domain validation is shared with the browser; Node file access stays in the build module. This protects direct `vp build` as well as the npm script. The plugin must not run merely because another tool imports the configuration.

**Browser/performance decision**: Run deterministic unit/DOM integration checks in the existing runner, and record manual production-build browser tests on the intended iPhone SE. Chrome DevTools Lighthouse supplies the separately required mobile laboratory measurements; no new package is necessary. Tests must not claim that jsdom establishes layout or Safari correctness. There is no existing CI workflow to extend; document and execute the current scripts rather than introducing a parallel automation platform.

**Alternatives considered**: An npm prebuild command can be bypassed by direct `vp build`. Validation at config-import time runs during unrelated tools. Playwright would add useful repeatable browser automation later but is not needed to satisfy the initial recorded real-browser checks and cannot substitute for the intended phone. A separate Lighthouse package is unnecessary when the DevTools panel provides the required repeatable reports.

**Evidence**: Locally installed CLI help/package documentation; [Vite plugin API](https://vite.dev/guide/api-plugin.html), [Lighthouse overview](https://developer.chrome.com/docs/lighthouse/overview), [Lighthouse measurement variability](https://developer.chrome.com/docs/lighthouse/performance/performance-scoring).

## R8. Support the user's revised older-Safari floor

**Final user decision**: Support Safari 15.8+, including the first-generation iPhone SE's iOS 15.8 line. The user explicitly reversed an earlier Safari 16.4+ answer; that earlier answer is not the target. Retain all four viewport sizes from the specification and record actual OS and browser-engine versions at release.

**Compatibility finding**: Installed Tailwind 4 requires Safari 16.4+, and the installed Vite default build target also starts at Safari/iOS 16.4. Changing a JavaScript compilation target alone cannot make Tailwind 4's modern CSS features work in legacy WebKit. The compatible implementation must retain the React/TypeScript/Vite+/Tailwind baseline while adjusting the Tailwind version and its CSS build integration.

**Selected implementation**: Use Tailwind **3.4.19**, PostCSS **8.5.33**, and Autoprefixer **10.6.2** as development dependencies, removing `@tailwindcss/vite`. Registry metadata reviewed during research confirms these releases and compatible Node/PostCSS requirements. Configure `tailwindcss(tailwindConfig)` and `autoprefixer()` through inline `css.postcss.plugins` in the existing `vite.config.ts`, with a source-owned `tailwind.config.ts` and v3 `@tailwind` directives. No separate CSS-generation script or PostCSS config file is needed. Reuse the same npm commands and update `package-lock.json` during implementation.

**Targets**: Set Vite `build.target` to `['safari15.6', 'ios15.6']`. Keep CSS targeting aligned with that value through Vite's default `build.cssTarget` behavior. Configure Autoprefixer's Browserslist targets separately as `safari >= 15.6` and `ios_saf >= 15.6`; Vite's target does not configure Autoprefixer. Safari/iOS target syntax is supported by the installed transformer declarations; execution must be verified during implementation. The 15.6 capability floor deliberately covers the browser family grouped as iOS Safari 15.6–15.8 rather than treating the OS security-update number as a distinct Safari feature release.

**Runtime/layout approach**: Retain React 19.3.1; there is no claimed upstream numeric Safari certification, so the production device journey must verify it. The APIs needed here (`Date`, URL, fetch, storage, basic collections, visibility/history events) fit the selected floor. Avoid unguarded newer APIs such as `toSorted`, `Object.groupBy`, or View Transitions. Use compatible Tailwind utilities, plain scrolling, and viewport fallbacks; Tailwind 3.4 can expose optional newer CSS utilities too. No legacy JavaScript bundle or `@vitejs/plugin-legacy` is needed for this native-module browser.

**Rationale and cost**: Older-Safari support is now an explicit user requirement, so this focused dependency adjustment is necessary. The incomplete scaffold contains no existing UI styles to migrate. PostCSS/Autoprefixer add only development-time maintenance; generated CSS prefixes and any transformed syntax must be measured in the first production baseline. There is no new browser runtime dependency or duplicate framework. Keep targets explicit and recheck legacy Safari after dependency changes. This is consistent with the constitution's Tailwind baseline and requires no amendment.

**Alternatives considered**: Keeping Tailwind 4 and lowering only `build.target` does not resolve CSS incompatibility. Adding runtime CSS polyfills increases cost and complexity. Replacing Tailwind with an unrelated framework discards the existing stack unnecessarily. Limiting support to Safari 16.4 contradicts the user's revised instruction.

**Verification delta**: Build output must contain the actual application utilities and relevant prefixes. Check cold entry, intentional reveal, touch/listen/return, long text/scroll/orientation, browser controls, reload and saved progress on a first-generation SE running iOS 15.8.x or an equivalent oldest-supported real Safari environment, as well as the intended phone. Lowering the production target is not a claim about the Vite development server's legacy-browser support. Add behavior tests only for actual compatibility fallbacks.

**Evidence**: [Tailwind upgrade guidance recommending v3.4 for older browsers](https://tailwindcss.com/docs/upgrade-guide#browser-requirements), [Tailwind v3 Vite guide](https://v3.tailwindcss.com/docs/guides/vite), [Vite inline PostCSS configuration](https://vite.dev/config/shared-options#css-postcss), [Oxc browser targets](https://oxc.rs/docs/guide/usage/transformer/lowering.html#target), [Browserslist iOS Safari grouping](https://github.com/browserslist/browserslist/issues/829), installed tooling declarations, registry package metadata, and the user's final planning clarification on 2026-11-19.

## Research completion

All four initial research questions are resolved by R1–R8. Phase 0 is complete, with no unresolved clarification or constitutional exception. The incomplete source scaffold and uncollected runtime/device/performance results are explicit implementation/release prerequisites, not passing checks. No runtime or release measurements are claimed by this research document.
