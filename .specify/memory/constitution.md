<!--
Sync Impact Report — temporary amendment review material; remove before committing.
Version change: 1.0.0 → 2.0.0 (incompatible removal of accessibility and browser gates).
Maintainer approval: clarification answer A on 2026-11-18 explicitly approved updating
both the constitution and feature specification for the single intended iPhone SE user.
Modified principles:
- II. Behavior-Focused Testing: presentation-only evidence uses visual/touch checks.
- III. Consistent, Accessible User Experience → Consistent, Touch-First iPhone SE Experience.
Removed mandates: WCAG conformance, keyboard operation, focus management,
assistive-technology checks, 200% text-zoom checks, and other-device/browser checks.
Replacement requirements: readable small-screen layouts, clearly labelled touch controls,
44 × 44 CSS-pixel targets, defined feedback, and checks on the intended iPhone SE in Safari.
Rationale: the only intended visitor uses an iPhone SE; responsive touch use is the priority.
Impact and migration: align feature acceptance scenarios and release evidence with this
device-specific scope before planning or implementation; formal accessibility conformance
is no longer a release claim. Existing runtime behavior is not changed by this amendment.
Affected sections: Project Constraints; Development Workflow and Quality Gates.
Dependent feature: specs/001-music-advent-calendar/spec.md updated in the same clarification.
Dependent Spec Kit templates and commands consume this document at runtime; no source
template changes are required. Original ratification date is preserved.
-->

# Advent Calendar Constitution

## Core Principles

### I. Maintainable Code Quality

- Application code MUST use strict TypeScript and pass the repository's formatting,
  linting, type-checking, and production-build checks. An unsafe cast, explicit `any`,
  or disabled check MUST have a narrow scope and an inline explanation of necessity.
- Components and modules MUST have a single identifiable responsibility. Domain rules,
  browser persistence, and presentation MUST have explicit boundaries so that logic can
  be tested without rendering the entire application.
- Changes MUST reuse existing components, design tokens, and utilities when their contracts
  fit. New abstractions and dependencies MUST solve a current requirement and document their
  maintenance and bundle-size impact; speculative frameworks MUST NOT be introduced.
- External data and browser storage MUST be validated at their boundaries. Failures MUST
  produce a recoverable state or an explicit error rather than silently corrupting state.

Rationale: a small static application remains maintainable when its behavior is explicit,
its dependencies are justified, and automated checks enforce consistent code quality.

### II. Behavior-Focused Testing

- New or changed domain behavior MUST have deterministic automated tests for its acceptance
  criteria, relevant boundaries, and failure cases. Bug fixes MUST include a regression test
  that reproduces the defect before the fix and passes afterward.
- Tests MUST assert observable behavior rather than implementation details. Use unit tests
  for isolated rules, component or integration tests for interactions and browser adapters,
  and browser-level tests for the implemented critical user journey.
- When date-dependent rules or persisted progress exist, tests MUST control the clock and
  storage and cover relevant date/time-zone boundaries, reload behavior, invalid stored
  values, and unavailable storage. Tests MUST NOT depend on real dates, live services,
  execution order, or arbitrary sleeps.
- Before release, the critical journey MUST pass in a real browser against the production
  build. Relevant checks MUST run without skipped failing tests. Coverage MUST be reviewed
  against acceptance criteria and risk; a percentage alone is not evidence of correctness.
- Documentation-only changes and reversible, presentation-only changes without behavioral
  impact MAY use document validation or recorded visual/touch-interaction checks instead of new
  automated tests. The review MUST state why those checks are sufficient.

Rationale: tests protect user-visible behavior and difficult boundaries without turning
implementation details or low-value coverage targets into maintenance obligations.

### III. Consistent, Touch-First iPhone SE Experience

- Shared visual tokens and reusable UI components MUST define typography, spacing, color,
  and touch-interaction states. Equivalent actions MUST use consistent labels, placement,
  and feedback; deviations MUST have a documented user need.
- Implemented flows MUST be operable by touch on the intended user's iPhone SE. Controls
  MUST have clear visible labels and states, with touch targets at least 44 × 44 CSS pixels.
  Essential actions MUST NOT depend on hover, a physical keyboard, or precision gestures.
  Status MUST NOT rely on color alone, and animation MUST NOT delay access to content.
- Layouts MUST keep ordinary content and controls within the iPhone SE viewport without
  horizontal scrolling, clipped controls, or hidden text. Vertical scrolling is permitted.
  Feature specifications MUST record the target screen dimensions. Safari browser controls
  and orientation changes MUST NOT prevent reading content or reaching essential actions.
- Each asynchronous or fallible interaction MUST define its applicable loading, empty,
  success, disabled, and error states. Feedback MUST explain what happened and provide an
  actionable recovery path when recovery is possible.
- UI changes MUST be checked for touch operation and responsive readability at the specified
  iPhone SE dimensions, including long content and orientation changes. Release evidence
  MUST include the critical journey on the intended user's iPhone SE in Safari.

Rationale: the single intended visitor needs a predictable, readable, touch-first calendar
on a small iPhone SE screen. Keyboard, assistive-technology, formal WCAG conformance, and
other-device checks are outside the required acceptance scope.

### IV. Measurable Performance

- The production entry view MUST load no more than 250 KiB of gzip-compressed application
  JavaScript, including vendor chunks and any modules eagerly requested during startup.
  Nonessential code and media MUST be deferred until needed; images MUST have appropriate
  dimensions and reserved layout space.
- The production build MUST meet these mobile laboratory budgets: Largest Contentful Paint
  (LCP) at most 2.5 seconds, Cumulative Layout Shift (CLS) at most 0.1, and Total Blocking Time
  (TBT) at most 200 milliseconds. Measure the median of three cold-cache Lighthouse runs
  using its mobile preset, the same tool version, and a documented test environment.
- Changes affecting dependencies, assets, loading, or rendering MUST record before/after
  bundle measurements and representative performance results. A first implementation MUST
  establish the baseline. Every release MUST verify the budgets against its production build.
- Performance review MUST inspect critical interactions for main-thread tasks over 50
  milliseconds and document mitigation for any such tasks introduced by the change.
  Where representative field measurements exist, the 75th-percentile LCP MUST be at most
  2.5 seconds, CLS at most 0.1, and Interaction to Next Paint (INP) at most 200 milliseconds.
  Laboratory TBT MUST NOT be reported as measured INP.
- A budget failure MUST block release unless a time-limited exception is approved under
  Governance with measured impact and a concrete remediation plan.

Rationale: explicit budgets protect mobile responsiveness and keep decorative content or
dependencies from gradually making a small application expensive to load and use.

## Project Constraints

- The documented baseline is React with TypeScript, VitePlus tooling, and Tailwind CSS,
  producing static HTML, CSS, JavaScript, and assets. Runtime operation MUST NOT require an
  application backend or a Node.js server. Replacing this baseline requires an amendment.
- Contributors MUST use the repository's package scripts and lockfile-based installation
  with a supported Node.js version. Parallel formatting, linting, testing, or build toolchains
  MUST NOT be introduced without documenting why the existing tooling cannot meet the need.
- UI additions MUST follow the README's source-owned, reusable component approach. A library
  choice MUST NOT be treated as evidence that touch usability or responsive layout is complete.
- Browser-persisted values MUST be treated as untrusted and potentially unavailable. Any
  client-bundled content MUST be treated as inspectable; local state MUST NOT be presented as
  an access-control boundary.
- Home Screen installation and offline availability MUST be specified and verified separately.
  Offline caching MUST NOT become an implicit requirement or an unsupported product claim.
- The supported browser is Safari on the intended user's iPhone SE. Release evidence MUST
  identify the phone generation, CSS viewport dimensions, iOS/Safari version, and outcomes.
  Other devices and browsers are outside required acceptance coverage. Installation-specific
  checks apply only when that capability is explicitly included in the feature scope.
- `readme.md` supplies durable project context and setup facts. Historical AI handoffs in
  `docs/` are ephemeral context only: their suggestions and next-step lists MUST NOT be
  interpreted as feature requirements, acceptance criteria, or outstanding implementation work.
  New feature scope MUST come from an explicitly approved specification.

## Development Workflow and Quality Gates

1. Before implementation, each specification or plan MUST identify acceptance criteria,
   affected principles, behavioral test coverage, applicable UI states, and performance impact.
   Plans MUST assess compliance at design review and again before implementation begins.
2. Changes MUST remain focused and include the smallest meaningful verification for their
   risk. Runtime changes MUST pass the repository's format validation, `npm run check`,
   `npm run test`, and `npm run build` before merge. Formatting validation MUST detect drift;
   successful execution of a formatter alone is not a passing formatting check.
3. UI and performance-affecting changes MUST include the evidence required by Principles III
   and IV. A release MUST also include production-browser critical-journey results and the
   supported-browser checks. Manual results MUST name the scenario, environment, and outcome.
4. Missing tooling, an incomplete scaffold, or an unavailable check MUST be recorded as a
   blocker for the applicable gate, never reported as a pass. Documentation-only changes MUST
   validate content, links where changed, and constitution consistency without requiring an
   application build unrelated to the change.
5. Review MUST confirm scope, maintainability, behavior coverage, touch usability, performance,
   and any approved exceptions. Required failing checks MUST be resolved before merge or
   release unless Governance permits and records a time-limited exception.

## Governance

This constitution is the authoritative project governance document. Specifications, plans,
reviews, and development practices MUST comply with it. Conflicting project guidance MUST be
reconciled explicitly; historical session notes have no governing authority. MUST and MUST NOT
are mandatory requirements; MAY denotes a permitted option.

An amendment MUST describe the proposed rule changes, rationale, impact on existing work, and
any migration steps. The project maintainer MUST approve the amendment before adoption. The
amendment MUST update this document's version and last-amended date and include a temporary
Sync Impact Report for review. That report MUST be removed before committing the adopted
constitution. Dependent Spec Kit templates and commands consume this document at runtime;
amending the constitution MUST NOT rewrite their source templates.

Versions MUST follow semantic versioning: MAJOR for incompatible removals or redefinitions of
governance or principles; MINOR for new principles, sections, or materially expanded guidance;
PATCH for clarifications and non-semantic corrections. Version 1.0.0 is the initial ratification
of this previously unfilled scaffold. The original ratification date MUST remain unchanged on
future amendments; the last-amended date MUST reflect the latest substantive document update.

Compliance MUST be checked during specification/planning, change review, and release review.
Exceptions MUST identify the exact rule, reason, measured risk or impact, accountable owner,
maintainer approval, expiry date, and remediation task. An expired exception MUST block the
affected gate. Permanent departures require a constitution amendment rather than repeated
exceptions.

**Version**: 2.0.0 | **Ratified**: 2026-11-18 | **Last Amended**: 2026-11-18
