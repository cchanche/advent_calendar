# Working on this project

Read `readme.md` for setup and product scope; its deployment status is outdated. The handoffs in `docs/` are historical.

Work directly on `main` as the single trunk; do not create feature branches.

## Toolchain and server

- Use Vite+ (`vp`) and the project's pinned toolchain. Check `.nvmrc` and select that Node version in each shell before running commands or installing dependencies; a new agent shell may start with a different Node version. Verify with `node --version` when in doubt. The owner uses nvm and the standalone global `vp`; do not switch their Node manager or global defaults.
- The owner prefers to run `vp dev` in their own visible terminal. If a live server is needed and none is running, ask them to start it. Do not start a background dev server or stop/restart their server without permission.
- Use the existing npm lockfile and `vp pm ci` for a clean install. For changes, run the relevant Vite+ checks, tests, and build listed in the README.

## Browser and device checks

- Follow constitution 4.0.0 and [current acceptance scope](specs/acceptance-scope.md). The target remains iPhone SE (2nd generation, A2275), iOS 27.2.1 and bundled Safari. **The owner permanently waived phone evidence on 2026-11-30: do not request phone observations, measurements, console inspection, recordings or lifecycle checks.** This includes feature 001/002, S02/S03, production/release and subsequent code iterations unless the owner explicitly restores that scope.
- Existing Spec Kit acceptance is closed by recorded evidence plus owner waivers. Preserve T051's administrative-not-technical status, T050's scoped acceptance and feature 003's full V7 owner report/waiver. Missing phone facts remain unknown, not passes or blockers. See [closure](specs/acceptance-closure.md).
- Check touch/responsive behavior with available browser tooling at 375 × 667 and 667 × 375 CSS pixels at 2×; identify the actual environment tested. Cover long text, orientation, reachable clearly labelled states, ≥44 × 44 targets and console findings as relevant. Essential actions must not depend on hover, physical keyboards or precision gestures. Emulation does not prove physical Safari behavior.
- Mandatory keyboard, assistive-technology, formal accessibility-conformance and other-device campaigns remain outside acceptance scope. Formal performance budgets and timing campaigns remain retired. Prefer bounded code iterations and concise evidence over reopening completed Spec Kit administration.
- When useful, inspect the live URL in a separate Chrome session. An agent does not automatically have access to the owner's Chrome tab or its console; don't claim it does. Ask for a screenshot or console output if an issue cannot be reproduced independently.
- VS Code's integrated browser can help with visual debugging, but this session did not have an OpenCode integration for it. Do not install an extension or configure an MCP server without asking. Neither Chromium emulation nor a desktop preview proves real iPhone Safari behavior. Home Screen installation checks apply only when installation is explicitly in feature scope; the music calendar specification does not include it.

## Deployment

The app is accessible on home Wi-Fi at `https://advent.home/`; that separate deployment remains manual via Ansible. See the [local homelab README](/Users/cchanche/Desktop/dev/debugged-cloud/README.md). The owner also authorized a public AWS custom-domain deployment: after AWS setup, successful pushes to `main` apply `infra/` and publish the CI build automatically. See the project README for bootstrap, secrets, and risks. Do not request or print access keys in chat.

## Scope

- Calendar features are intended for a later session. Confirm unspecified hosting and product decisions with the owner rather than inventing them.
- Keep the site frontend-only and statically hosted. Do not add a service worker, offline caching, backend, or deployment infrastructure unless the owner changes the scope.

## Design review workflow

- Review the live study first. Start at [tools/record-material-study/README.md](tools/record-material-study/README.md) for the current design handoff, review sequence, evidence and open questions; open its `index.html` directly or use the owner's existing dev server.
- Resolve the active feature through `.specify/feature.json`; keep its requirements and the constitution authoritative. Distinguish proposed visual choices from approved behavior and preserve existing spec edits.
- Keep concise decisions and actual verification results. R3.C6's material/reading/unwrap/fold/handling remains owner-accepted; see the [study briefs](specs/002-physical-record-opening/design/study-follow-ups.md). Preserve historical evidence. Existing design/Spec Kit gates are closed; phone evidence is waived under constitution 4.0.0. New product/design decisions can be clarified without reopening those gates.
- Routine design iterations do not require or automatically perform Penpot connection, screenshot uploads, board creation, canvas audits or exports. The owner reviews the live study directly. Production integration requires explicit authorization.
- The [native design archive](design/archive/README.md) and the active feature's historical `design/penpot.md` are optional references for earlier explorations, including states not covered by the study. They are not current design sources or synchronization targets.
- Leave private local connection data and the owner's separately managed Penpot stack/database alone. Never read or print `tools/penpot/.local/mcp-url` or an authenticated MCP URL into agent context.
