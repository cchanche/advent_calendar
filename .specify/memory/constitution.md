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
  maintenance impact; speculative frameworks MUST NOT be introduced.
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
- Implemented flows MUST be operable by touch on the intended user's iPhone SE
  (2nd generation, A2275), running iOS 27.2.1 and its bundled Safari. Controls
  MUST have clear visible labels and states, with touch targets at least 44 × 44 CSS pixels.
  Essential actions MUST NOT depend on hover, a physical keyboard, or precision gestures.
  Status MUST NOT rely on color alone, and animation MUST NOT delay access to content.
- Layouts MUST keep ordinary content and controls within the iPhone SE viewport without
  horizontal scrolling, clipped controls, or hidden text. Vertical scrolling is permitted.
  The standard target layouts are 375 × 667 portrait and 667 × 375 landscape CSS pixels
  at 2× density; browser verification MUST identify its actual test environment. Safari browser controls
  and orientation changes MUST NOT prevent reading content or reaching essential actions.
- Each asynchronous or fallible interaction MUST define its applicable loading, empty,
  success, disabled, and error states. Feedback MUST explain what happened and provide an
  actionable recovery path when recovery is possible.
- UI changes MUST be checked for touch operation and responsive readability at the specified
  iPhone SE dimensions, including long content and orientation changes. Physical-phone
  evidence is optional under the owner-approved retirement below; do not request it.

Rationale: the single intended visitor needs a predictable, readable, touch-first calendar
on a small iPhone SE screen. Keyboard, assistive-technology, formal WCAG conformance, and
other-device checks are outside the required acceptance scope.

### Performance scope — retired principle IV

The owner retired formal performance acceptance on 2026-11-27. Bundle budgets,
Lighthouse/Web Vitals thresholds, long-task traces and calibrated action/first-use timing
are not mandatory gates. Historical evidence is preserved without creating new measurement
obligations. Principle III's usable touch interaction and motion-independent content/actions
remain mandatory. See [current acceptance scope](../../specs/acceptance-scope.md).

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
- The supported browser is the Safari bundled with iOS 27.2.1 on the intended user's
  iPhone SE (2nd generation, A2275). Browser evidence MUST identify the environment actually
  tested; missing physical-phone measurements/versions remain unknown, not blockers. The former
  Safari 15.8+ floor and first-generation-SE layout checks are no longer required.
  Other devices and browsers are outside required acceptance coverage. Installation-specific
  checks apply only when that capability is explicitly included in the feature scope.
- `readme.md` supplies durable project context and setup facts. Historical AI handoffs in
  `docs/` are ephemeral context only: their suggestions and next-step lists MUST NOT be
  interpreted as feature requirements, acceptance criteria, or outstanding implementation work.
  New feature scope MUST come from an explicitly approved specification.

## Development Workflow and Quality Gates

1. Before implementation, each specification or plan MUST identify acceptance criteria,
   affected principles, behavioral test coverage, and applicable UI states.
   Plans MUST assess compliance at design review and again before implementation begins.
2. Changes MUST remain focused and include the smallest meaningful verification for their
   risk. Runtime changes MUST pass the repository's format validation, `npm run check`,
   `npm run test`, and `npm run build` before merge. Formatting validation MUST detect drift;
   successful execution of a formatter alone is not a passing formatting check.
3. UI changes MUST include the evidence required by Principle III.
   A release MUST also include production-browser critical-journey results and the
   available browser checks. Physical-phone/Safari evidence is optional under the retirement
   below. Manual results MUST name the scenario, environment, and outcome.
4. Missing tooling, an incomplete scaffold, or an unavailable check MUST be recorded as a
   blocker for the applicable gate, never reported as a pass. Documentation-only changes MUST
   validate content, links where changed, and constitution consistency without requiring an
   application build unrelated to the change.
5. Review MUST confirm scope, maintainability, behavior coverage, touch usability,
   and any approved exceptions. Required failing checks MUST be resolved before merge or
   release unless Governance permits and records a time-limited exception.

## Feature 003 standalone-study phone-record exception

**Owner-approved amendment — 2026-11-29.** For the existing feature 003 standalone
study closure only, the outstanding T036/V7 phone-documentation requirement is
permanently retired. Phases 4–5 are accepted by explicit owner waiver. The existing
owner-reported execution pass stands; missing versions, layout/visual viewports,
density/zoom, console findings and tested revision remain unrecorded. No further
evidence collection is required for that closure, and no missing technical check
is declared passed.

**Rule and scope:** this named exception qualifies Principle III's actual-viewport
and UI-evidence obligations and Workflow §§3–4 solely for the outstanding study
record: feature 003 QR-001–002, SC-005, V7, study contract §7 and QR-004/SC-007's
phase 4–5 dependencies. It is a durable requirement retirement, not a time-limited
exception under Governance.

**Rationale and impact:** the owner explicitly requested closing the study without
further phone documentation to move on. Acceptance retains incomplete device
documentation rather than creating verification evidence. Other feature
requirements, feature 002, S02, functional responsiveness, implementation authority
and all production/release requirements remain unchanged.

**Migration:** align the [acceptance scope](../../specs/acceptance-scope.md), current
feature 003 requirements/status and canonical phone/phase-exit records with this
waiver. Preserve prior evidence, unrecorded facts and historical constitution
references; distinguish accepted study closure from technical verification.

## Governance

### Owner-approved phone-evidence retirement — 2026-11-30

The maintainer explicitly requests: **“Make sure i won't be asked for any phone evidence
and mark those as waived. I just want to conclude all the speckit stuff and go on with
actual code iterations”**. This permanently retires mandatory physical-phone execution
and record collection for the existing foundation, physical-record feature, S02/S03,
production/release acceptance and subsequent code iterations. It supersedes Principle III,
Project Constraints and Workflow requirements for such evidence. **Do not ask the owner
for phone evidence or reopen these gates**, unless the owner explicitly restores that scope.

Rationale: conclude acceptance administration and prioritize code iteration. Impact:
the owner accepts residual uncertainty about actual Safari behavior, exact installed
versions, measured viewports/density/zoom, console findings, normal-mode restoration/date
behavior, external Listen return and interrupted-stage lifecycle. These are waived
obligations, not verified outcomes. Existing observations, failed attempts and unknown facts
remain intact. T051's original administrative closure remains historical and technically
incomplete; this later amendment removes its remaining release blockers. Feature 003's
permanent closure and T050's earlier exceptions remain valid.

Functional touch/readability, date/storage correctness, explicit listening, recoverable
failures and motion-independent usability remain requirements. Automated code/test/build
gates and proportionate available-browser checks remain. This is permanent governance,
not an expiring exception; no phone remediation task is required. Migration updates the
current acceptance scope, task dispositions, project instructions and release summaries;
historical records are not rewritten as passes. No deployment is authorized by acceptance.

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

**Version**: 4.0.0 | **Ratified**: 2026-11-18 | **Last Amended**: 2026-11-30
