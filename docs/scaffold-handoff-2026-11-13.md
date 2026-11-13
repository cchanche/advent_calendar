# Scaffold continuation handoff — 2026-11-13

> **Historical checkpoint:** the starter foundation was implemented after this handoff. See the [README](../readme.md) for the current status and commands.

## Current scope and decisions

This was the development handoff at the checkpoint. The [earlier session notes](session-2026-11-13.md) preserve additional historical context; their installation pause was superseded when the owner explicitly asked to continue the partial scaffold.

The owner subsequently asked to save the work and push a checkpoint so implementation can continue later. This checkpoint is **not a runnable application**.

- Continue with the actual **Vite+ unified toolchain and React**, hosted as static files on the owner's home server and domain.
- **No service worker and no offline setup.** Do not add a PWA/Workbox plugin or cache-management infrastructure.
- Keep the **iPhone Safari Add to Home Screen** goal. A manifest, icons, and standalone display metadata are separate from offline support and remain to be implemented.
- Finish a minimal, responsive, accessible foundation before adding calendar features.
- Calendar entries, Spotify links, date unlocking, and device-local progress remain deferred.
- No deployment, server, DNS, global tooling, agent-tooling, or CI changes are part of this checkpoint.

## What already existed when continuation began

The following partial work was present locally before this continuation. It is preserved in the checkpoint, not newly implemented during it:

| File                | Existing purpose                                                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `package.json`      | React, TypeScript, Tailwind, and project-local Vite+ dependencies; development, formatting, checking, testing, build, and preview scripts.      |
| `package-lock.json` | npm lockfile for those dependencies.                                                                                                            |
| `.npmrc`            | Repository-local override to the public npm registry, without credentials.                                                                      |
| `vite.config.ts`    | React and Tailwind plugins, relative asset URLs, an `@` alias pointing to `src`, integrated type-aware lint/type checking, and jsdom for tests. |
| `.gitignore`        | Ignores `node_modules/` and machine-local tool permissions. Build output is not yet ignored.                                                    |

Installed `node_modules/` was also present locally. It is ignored and is not transferred through Git. Local tool permissions are likewise not shared.

There is no application source, `index.html`, TypeScript configuration, stylesheet, test, public asset directory, web app manifest, app icon, service worker, or production build.

## Work completed in this continuation

- Read the README, historical handoff, package configuration, and Vite configuration.
- Inspected the installed Vite+ documentation for project-local usage, integrated checks, tests, and dependency alignment.
- Confirmed that the current direct dependencies are installed with `npm ls --depth=0`.
- Confirmed the local runtime versions: Node `24.21.0` and npm `12.0.1`.
- Verified before the checkpoint that the package manifest and lockfile root agree and that resolved lockfile URLs use the public npm registry without credentials or query strings.
- Saved this updated handoff and corrected the README's obsolete planning-only status.

**No app implementation was completed during this continuation.** No dependencies were installed or upgraded, and the existing package files and Vite configuration were left unchanged.

## Existing toolchain configuration

The package manifest is authoritative; these observations explain the current setup rather than introducing new version policy:

- `vite-plus` is pinned to `1.6.0`.
- `vite` is aliased to `@voidzero-dev/vite-plus-core@1.6.0`, with an npm override using the direct dependency specification.
- The Vitest override is `5.1.0`, aligned with the installed Vite+ documentation. Tests should import their APIs from `vite-plus/test`; no separate test runner is needed.
- React is `19.3.1`, TypeScript is `6.0.3`, and Tailwind is `4.3.5` in the installed direct dependency inventory.
- Supported Node versions declared by the package are `^22.18.0 || ^24.11.0 || >=26.0.0`.
- `vp check` combines formatting, linting, and type checks when both `lint.options.typeAware` and `typeCheck` are enabled, as they already are here.
- npm scripts resolve the project-local `vp` binary. A global Vite+ installation is not required.

TypeScript and Tailwind are already in the partial scaffold. shadcn/ui remains a prior recommendation, not an installed or initialized component system. No primitive family was selected. Do not describe it as ready or generate an unused component catalog.

## Resume implementation

These are ordinary foundation requirements, not a record of attempted or completed edits:

1. Read this handoff, inspect the checkout, and retain the no-service-worker/no-offline decision.
2. On a new machine, use a supported Node version and run `npm ci` to install the locked dependencies. That clean-install command has **not** been verified in this continuation.
3. Add the minimal React entry point, HTML document, TypeScript configuration, and Tailwind stylesheet. Match the existing source alias in TypeScript configuration if it is retained.
4. Add one accessible, responsive starter page. Prefer native controls and existing dependencies; do not implement calendar or storage logic yet.
5. Add a static web app manifest, app icons including an Apple touch icon, and appropriate HTML metadata for Safari Home Screen use. Do not register a service worker. Check that icon, manifest, start, and scope URLs work with the intended deployment path.
6. Add one small rendering/interaction test using the already-installed React Testing Library and Vite+'s test runner. A separate test configuration or additional testing stack is unnecessary.
7. Ignore generated build output, then run formatting, integrated checks, tests, and a production build. Fix actual failures before calling the starter complete.
8. Document how to serve the static output over HTTPS. Confirm the server/proxy and root versus subpath before adding deployment-specific configuration. Relative asset URLs alone do not verify a deployment.
9. Check mobile layout, keyboard navigation, focus visibility, and Safari Add to Home Screen on an actual iPhone when available. Emulation is not real-device verification.

## Commands and verification status

| Command            | Purpose                                            | Status in this continuation                  |
| ------------------ | -------------------------------------------------- | -------------------------------------------- |
| `npm ls --depth=0` | Inspect installed direct dependencies              | Passed locally.                              |
| `npm ci`           | Install the locked dependencies on another machine | Not run.                                     |
| `npm run dev`      | Start Vite+ development server                     | Not run; app entry point is missing.         |
| `npm run fmt`      | Format through Vite+                               | Not run.                                     |
| `npm run check`    | Format, lint, and type checks                      | Not run; TypeScript/app setup is incomplete. |
| `npm test`         | Run tests once through Vite+                       | Not run; no tests exist yet.                 |
| `npm run build`    | Generate static production output                  | Not run; app entry point is missing.         |
| `npm run preview`  | Preview a production build locally                 | Not run; no build exists.                    |

No application test, browser verification, iPhone installation check, dependency audit, or deployment was performed. The successful dependency inventory and package metadata checks do not establish that the eventual app builds or runs.

## Checkpoint and continuation

Checkpoint branch: `scaffold/handoff-no-offline`.

After the branch is pushed, an existing clone can fetch and switch to it:

```sh
# Retrieve the saved partial scaffold and current development handoff.
git fetch origin
git switch scaffold/handoff-no-offline

# Install dependencies only when ready to resume implementation.
npm ci
```

Use a clean working tree or preserve local edits before switching branches. The terminal session's final report records whether the push actually succeeded.
