# Advent calendar

A frontend-only advent calendar intended to be hosted on the owner's home server and added to an iPhone Home Screen from Safari.

**Status: starter foundation.** The responsive page and Home Screen metadata are in place, but the calendar, Spotify links, date unlocking, and saved progress are not implemented. There is no service worker or offline support.

## Development

The project pins Node.js 24.22.3 in `.nvmrc`. With [nvm](https://github.com/nvm-sh/nvm) and the [global Vite+ CLI](https://viteplus.dev/guide/global-cli) installed, run:

```sh
nvm install  # Install the pinned Node version if needed
nvm use      # Select it in this terminal
vp pm ci    # Install the locked dependencies with npm
vp dev
```

Run `nvm use` in each new terminal before using the project: the pin alone does not switch nvm automatically. `node --version` and `vp env current node` show the active version. npm's engine check rejects installs with the wrong version; it does not prevent `vp dev` from running with another Node version. The pin is an exact version, so update `.nvmrc`, `package.json`, and the lockfile together when upgrading Node.

The project uses React, TypeScript, Tailwind CSS, and a project-local Vite+ toolchain. The standalone global `vp` is independent of the active Node version and delegates development commands to the pinned local toolchain. This machine retains nvm for Node management rather than using Vite+'s Node shims. The npm configuration uses the public npm registry.

```sh
vp fmt        # Format files
vp check      # Check formatting, lint, and types
vp test run   # Run tests once
vp build      # Build static files in dist/
vp preview    # Preview the build locally
```

shadcn/ui was recommended but has not been selected or initialized; no component primitive family has been chosen. Add components only when needed.

## CI and deployment artifact

GitHub Actions runs the clean install, checks, tests, and build on pull requests and pushes to `main`. Only a successful `main` push uploads `advent-calendar-dist`, containing the contents of `dist/` at the archive root. The artifact is retained for 30 days; a rerun can replace it with a new artifact ID. Select a successful workflow run ID for deployment, not an arbitrary latest artifact. Update the Vite+ version in `.github/workflows/ci.yml` when updating the project pin.

The [homelab repository](https://github.com/cchanche/debugged-cloud) has a separate [deployment plan](../debugged-cloud/docs/advent-calendar-deployment-plan.md) in the adjacent local checkout. Deployment is not yet implemented or verified, and the plan link requires that checkout.

## Mobile preview

The primary design target is the **iPhone SE viewport: 375 × 667 CSS pixels**, 2× pixel density, with touch. In Chrome, open DevTools with **⌘ Option I**, toggle device emulation with **⌘ Shift M**, and choose **iPhone SE**. Keep the layout usable on other screen sizes as well.

The starter has been inspected in Chrome at that size, without horizontal overflow or console warnings. Chrome emulation uses Chromium, not iPhone Safari; it cannot verify Safari-specific behavior or the actual Add to Home Screen flow. Those still require a real iPhone.

## Hosting and installation

Build the app and serve the contents of `dist/` as static files over HTTPS on the home server. No application server or Node runtime is required for serving the build. Configure the server to serve HTML, JavaScript, CSS, PNG, and the web app manifest with appropriate content types. For a subpath, serve the app at a directory URL ending in `/` (redirect the path without the trailing slash). Assets and manifest URLs are relative to that directory. The plan is to serve `https://advent.home/` on the home network via Caddy, using a manually selected GitHub Actions artifact; this has not been implemented or tested. `vp preview` is for local preview, not production hosting.

On an iPhone, open the HTTPS site in Safari, tap Share, and choose Add to Home Screen. The page has a manifest and an Apple touch icon, but the installation flow has not been verified on a real device. Home Screen installation does not make the app available offline, and there is no offline Spotify playback.

Deployment is the intended next area of work. The separate homelab plan covers infrastructure and verification; local static URL checks do not prove the actual deployment works.

## Product context

The eventual app is a daily advent calendar revealing a Spotify song and a corresponding phrase, with hardcoded content and per-device opened-entry progress. Product features are intended for a session after deployment; calendar year, timezone, unlocking and missed-day behavior, and playback UX remain undecided.

The proposed simplest approach is browser `localStorage` and ordinary Spotify links; neither is implemented or finalized. Browser storage is not a backup or cross-device sync mechanism, and Safari and the Home Screen app may not share progress. Frontend-only future entries are inspectable, and a device-clock-based unlock can be bypassed.

The [scaffold handoff](docs/scaffold-handoff-2026-11-13.md) and [original session notes](docs/session-2026-11-13.md) preserve prior decisions and research; their implementation status is historical.
