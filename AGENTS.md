# Working on this project

Read `readme.md` for setup and product scope; its deployment status is outdated. The handoffs in `docs/` are historical.

Work directly on `main` as the single trunk; do not create feature branches.

## Toolchain and server

- Use Vite+ (`vp`) and the project's pinned toolchain. Check `.nvmrc` and select that Node version in each shell before running commands or installing dependencies; a new agent shell may start with a different Node version. Verify with `node --version` when in doubt. The owner uses nvm and the standalone global `vp`; do not switch their Node manager or global defaults.
- The owner prefers to run `vp dev` in their own visible terminal. If a live server is needed and none is running, ask them to start it. Do not start a background dev server or stop/restart their server without permission.
- Use the existing npm lockfile and `vp pm ci` for a clean install. For changes, run the relevant Vite+ checks, tests, and build listed in the README.

## Browser and device checks

- Design for the iPhone SE viewport in the README: 375 × 667 CSS pixels, 2× pixel density and touch. Check responsive behavior, accessibility, and console warnings; don't assume all users have that size.
- When useful, inspect the live URL in a separate Chrome session. An agent does not automatically have access to the owner's Chrome tab or its console; don't claim it does. Ask for a screenshot or console output if an issue cannot be reproduced independently.
- VS Code's integrated browser can help with visual debugging, but this session did not have an OpenCode integration for it. Do not install an extension or configure an MCP server without asking. Neither Chromium emulation nor a desktop preview proves real iPhone Safari behavior; verify Home Screen installation on a real device when possible.

## Deployment

The app is accessible on home Wi-Fi at `https://advent.home/`. GitHub Actions produces the build artifact, and releases are deployed manually with Ansible. See the [local homelab README](/Users/cchanche/Desktop/dev/debugged-cloud/README.md) for deployment instructions.

## Scope

- Calendar features are intended for a later session. Confirm unspecified hosting and product decisions with the owner rather than inventing them.
- Keep the site frontend-only and statically hosted. Do not add a service worker, offline caching, backend, or deployment infrastructure unless the owner changes the scope.
