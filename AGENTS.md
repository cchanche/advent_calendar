# Working on this project

Read `readme.md` for setup and product scope; its deployment status is outdated. The handoffs in `docs/` are historical.

Work directly on `main` as the single trunk; do not create feature branches.

## Toolchain and server

- Use Vite+ (`vp`) and the project's pinned toolchain. Check `.nvmrc` and select that Node version in each shell before running commands or installing dependencies; a new agent shell may start with a different Node version. Verify with `node --version` when in doubt. The owner uses nvm and the standalone global `vp`; do not switch their Node manager or global defaults.
- The owner prefers to run `vp dev` in their own visible terminal. If a live server is needed and none is running, ask them to start it. Do not start a background dev server or stop/restart their server without permission.
- Use the existing npm lockfile and `vp pm ci` for a clean install. For changes, run the relevant Vite+ checks, tests, and build listed in the README.

## Browser and device checks

- Follow constitution 2.0.0 and the approved feature specification for acceptance scope: the sole intended visitor uses an iPhone SE in Safari, with a Safari 15.8+ support floor. This supersedes broader accessibility and other-device/browser acceptance guidance, including older README advice.
- Until the intended iPhone SE generation is confirmed, check touch operation and responsive readability at 320 × 568 and 375 × 667 CSS pixels and their landscape orientations (568 × 320 and 667 × 375), including the 375 × 667 target at 2× pixel density. Check long text, orientation changes, visible Safari controls, clearly labelled states, touch targets of at least 44 × 44 CSS pixels, and console warnings. Essential actions must not depend on hover, a physical keyboard, or precision gestures.
- Mandatory keyboard, assistive-technology, formal accessibility-conformance, and other-device/browser checks are outside required acceptance coverage. Before release, verify the critical journey on the intended iPhone and compatibility with the oldest supported Safari; record the phone generation, actual CSS viewport, iOS and Safari/WebKit versions, and outcomes.
- When useful, inspect the live URL in a separate Chrome session. An agent does not automatically have access to the owner's Chrome tab or its console; don't claim it does. Ask for a screenshot or console output if an issue cannot be reproduced independently.
- VS Code's integrated browser can help with visual debugging, but this session did not have an OpenCode integration for it. Do not install an extension or configure an MCP server without asking. Neither Chromium emulation nor a desktop preview proves real iPhone Safari behavior. Home Screen installation checks apply only when installation is explicitly in feature scope; the music calendar specification does not include it.

## Deployment

The app is accessible on home Wi-Fi at `https://advent.home/`. GitHub Actions produces the build artifact, and releases are deployed manually with Ansible. See the [local homelab README](/Users/cchanche/Desktop/dev/debugged-cloud/README.md) for deployment instructions.

## Scope

- Calendar features are intended for a later session. Confirm unspecified hosting and product decisions with the owner rather than inventing them.
- Keep the site frontend-only and statically hosted. Do not add a service worker, offline caching, backend, or deployment infrastructure unless the owner changes the scope.

## Penpot design workflow

- For visual design tasks, follow `tools/penpot/README.md` and use the project-scoped `penpot` MCP server. `/penpot.design` provides the Spec Kit-to-canvas workflow.
- Resolve the active feature through `.specify/feature.json`; keep its requirements and the constitution authoritative. Distinguish proposed visual choices from approved behavior and preserve existing spec edits.
- The owner manages the Penpot Docker Compose stack separately in `~/work/penpot`. The project's integration uses its built-in MCP service at `http://localhost:9001/mcp/stream`.
- Follow the manual connection instructions in `tools/penpot/README.md`: save Penpot's copied MCP server URL in `tools/penpot/.local/mcp-url`, which OpenCode loads through its native `{file:...}` configuration substitution. Never read or print that private file or an authenticated MCP URL into agent context.
