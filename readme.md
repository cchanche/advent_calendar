# Advent calendar

A planned frontend-only website that can be added to an iPhone Home Screen from Safari, hosted on a home server under the owner's domain.

**Status: partial scaffold, not yet runnable.** Package files and a Vite+ configuration are present, but app source, HTML entry point, TypeScript configuration, tests, manifest, and icons are still missing. The owner authorized continuation, chose **no service worker and no offline setup**, then requested a saved checkpoint to resume later. Start with the [current development handoff](docs/scaffold-handoff-2026-11-13.md).

## Confirmed direction

- **Vite+**, specifically the unified toolchain, not just Vite with extra packages. Use its recommended ecosystem for development, builds, formatting, linting, testing, and related checks rather than assembling duplicate tools.
- **React** for the frontend.
- **Static hosting on the owner's home server and domain.** No application backend, database, accounts, or managed backend service is planned.
- **iPhone Home Screen installation** through Safari's Add to Home Screen flow.
- **A minimal foundation first.** Business features belong to a later session.
- **Smooth design iteration with AI agents.** Prefer a consistent, community-supported component system over agents repeatedly inventing styles and interactions.

## Design stack: recommendation, not a final decision

The researched recommendation was **shadcn/ui + Tailwind CSS**, with TypeScript for the app. TypeScript and Tailwind are already included in the partial scaffold; shadcn/ui is not installed or initialized.

- shadcn/ui supplies customizable component source that lives in the project, with reusable interaction patterns and accessibility primitives.
- Tailwind supports consistent styling through shared design tokens; it does not replace the need for coherent typography, spacing, colors, and layout.
- shadcn/ui publishes agent guidance and optional MCP tooling. Neither has been installed or configured here.
- Future agents should reuse components and tokens, add components only when needed, and check mobile layout, keyboard access, and focus behavior. A component library does not guarantee accessible UX on its own.

**Alternatives considered:** Mantine for a more packaged component-and-theme solution; Material UI for a more opinionated Material Design baseline. Plain CSS is the simplest dependency-wise, but the owner wants a smoother design workflow. shadcn/ui and a component primitive family remain undecided; do not add unused components by default.

## Hosting and installation

The intended production artifact is a directory of static HTML, CSS, JavaScript, and icons. Build it on a development machine or build runner, then serve the output from the home server. Node.js is not required to serve those static files.

Plan for HTTPS, a web app manifest, app icons, and standalone display mode. The domain, web server/reverse proxy, root path versus subpath, and deployment process have not been specified. No server or DNS changes have been made.

**Home Screen installation, offline caching, and saved progress are separate concerns.** A service worker is not required just to add the website to the iPhone Home Screen. The owner has decided against a service worker and offline setup; retain installation metadata without adding offline caching.

## Product context — deferred

The eventual app is a daily advent calendar revealing a Spotify song and a corresponding phrase. The entries will be hardcoded in the frontend, and each device should remember which entries have been opened.

The proposed simplest approach is browser `localStorage` for progress and ordinary Spotify links. Neither is implemented or finalized. Local progress is not a backup or cross-device sync mechanism, and frontend-only future entries cannot be kept secret from someone inspecting the app.

## Continue on another machine

Read [the current development handoff](docs/scaffold-handoff-2026-11-13.md) for the saved files, verified checks, remaining work, and setup commands. The checkpoint branch is `scaffold/handoff-no-offline`.

Use a supported Node version from `package.json`, then `npm ci` to install the locked dependencies when resuming. The development, check, test, and build scripts exist but were not run; the app must still be implemented before it can start. The [original session handoff](docs/session-2026-11-13.md) preserves historical research and rollback details, not current installation instructions.

## Primary references

- [Vite+](https://viteplus.dev/guide/)
- [shadcn/ui](https://ui.shadcn.com/docs), [Vite setup](https://ui.shadcn.com/docs/installation/vite), and [agent guidance](https://ui.shadcn.com/docs/skills)
- [Mantine](https://mantine.dev/getting-started/)
- [Material UI](https://mui.com/material-ui/getting-started/)
- [PWA installation](https://web.dev/learn/pwa/installation)
