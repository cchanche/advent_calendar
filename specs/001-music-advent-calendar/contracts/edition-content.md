# Contract: Edition Content and Static Delivery

**Consumer**: Owner/developer, build gate, and browser loader. **Version**: 1.

## Authoring surface

`src/content/edition.json` is the only active edition document. Its normative fields, relationships, normalization, and state-independent validation rules are in [data-model.md](../data-model.md). Every date has an explicit door and `discovery` value. Content deletion means changing the value to `null`, not deleting its door or changing its identity.

Synthetic shape example below is valid JSON but intentionally only contains two doors; it is not publication-ready until all December 1–25 doors are present:

```json
{
  "schemaVersion": 1,
  "id": "example-music-2026",
  "name": "An Example Music December",
  "year": 2026,
  "doors": [
    {
      "date": "2026-12-01",
      "discovery": {
        "title": "Example Song",
        "creator": "Example Artist",
        "type": "song",
        "listeningUrl": "https://example.com/listen/selection",
        "trivia": ["An example piece of musical trivia."],
        "note": "An example personal note."
      }
    },
    {
      "date": "2026-12-02",
      "discovery": null
    }
  ]
}
```

## Validation result

The shared validator takes an unknown value and yields either the complete normalized edition or a list of issues. Never return a partially valid edition as publishable. Issues carry:

| Field     | Meaning                                                                                                                                                                    |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `code`    | Stable category, such as `missing-door`, `duplicate-date`, `out-of-schedule`, `invalid-field`, `invalid-listening-url`, `missing-accompanying-text`, `unsupported-version` |
| `path`    | Field path, such as `doors[4].discovery.title`                                                                                                                             |
| `date`    | Affected expected/supplied canonical date when available; absent for edition-level issues                                                                                  |
| `message` | Concise owner-facing description without echoing the full supplied value                                                                                                   |

Malformed dates use their index/path when a canonical date cannot be identified. Missing doors get a diagnostic naming the expected date. Report multiple affected dates together. No live listening-service request is part of automated validation.

## Planned content validation in existing automation

- The existing `vp test run` (`npm run test`) will exercise the new shared validator with complete, empty, malformed, duplicate, and missing-date fixtures. Current `src/App.test.tsx` covers the starter disclosure; it is not content-validation coverage.
- The existing `vp build` (`npm run build`) will invoke a new small local Vite plugin before output publication. The plugin reads the active JSON, runs the shared validator, and checks artwork file references. Any error fails the build with actionable date/field diagnostics. Native JSON parse failures identify the edition file and parse location if available. Existing CI already calls this build; extend its coverage rather than creating another pipeline.
- Select the exact `.nvmrc` Node version in every shell before these commands, as specified in [quickstart](../quickstart.md#1-install-and-run).
- The owner follows each new/changed listening URL and records that it identifies the intended selection. Automated success alone is not confirmation of musical identity.
- No extra content CLI, database, schema service, or runtime server is exposed.

## Static loading interface

The browser obtains a build-generated URL for the active JSON using Vite's explicit non-inlined URL-asset handling. Request it with GET as a same-origin asset; require a successful response and valid JSON. Validate the decoded `unknown` object before use. A successful load returns one immutable edition snapshot. The loading/error result never includes an unvalidated discovery for display.

| Outcome                                                               | Application behavior                                          |
| --------------------------------------------------------------------- | ------------------------------------------------------------- |
| Valid edition, including null days                                    | Show 25 doors using the current clock and valid progress      |
| Missing asset, unsuccessful response, decode failure, invalid edition | Calendar unavailable, brief experience-focused message, retry |
| Valid edition with requested date absent/invalid in navigation        | Unavailable; Back to calendar only; no retry or substitution  |
| Optional image fails after reveal                                     | Keep complete discovery text and listening action readable    |

Owner-facing diagnostics belong in build/check output. Visitor copy follows [calendar-ui.md](calendar-ui.md); it does not expose paths, HTTP errors, validation details, or storage explanations.

A known released or previously opened door with empty or undisplayable discovery content offers **Try again** and **Back to calendar**, preserving any opened marking. An unopened future door stays locked. These content failures differ from an invalid/unknown date link, which offers return only; an invalid edition asset follows the calendar-unavailable retry flow.

## Deployment and freshness

Serve the complete `dist/` from any static host, including a subdirectory supported by the existing relative Vite base. Keep all application asset and image URLs base-aware. Use ordinary HTTP document revalidation plus hashed assets. Publish the build as a complete unit, or preserve the previous hashed assets while replacing it.

Edition edits apply when the visitor loads that deployment. Retry after an empty discovery reloads the document at the same date fragment, allowing the new build to load; it never automatically reveals a previously unopened entry. A previously opened date remains directly readable when restored. Saved progress must not include a build hash or content version in its namespace. There is no service worker, offline promise, or installed-app contract in this feature.

# Current source-link amendment — 2026-11-30

The owner now authorizes `sources` with YouTube, Spotify, or both, replacing the
single generic Listen action with platform icons. See the current
[source authoring contract](../../../docs/listening-sources.md) and
[feature 002 specification](../../002-physical-record-opening/spec.md#confirmed-choices).
The owner's follow-up removes `listeningUrl` support entirely; `sources` is required
on every nonempty discovery. This supersedes the single-URL field in the historical
schema and example below. Other requirements below retain their scope.
