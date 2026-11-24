# Local Penpot + OpenCode

Penpot is a local design workspace for this existing React/Vite+ project.
Spec Kit remains the source of product requirements. Penpot holds visual
explorations, components, and interaction storyboards.

## Existing Penpot stack

The owner manages Docker Compose separately in `~/work/penpot/docker-compose.yaml`.
At integration time it uses Penpot **2.18**, includes `penpotapp/mcp:2.18`, and
enables MCP on the frontend and backend. Its configured public URI is
`http://localhost:9001`.

- **Penpot:** <http://localhost:9001>
- **Local email inbox:** <http://localhost:8025>
- **MCP:** served by Penpot at `/mcp/stream` on the same local origin.

Once that stack is ready, create your account in the Penpot browser UI. The
integration uses the stack's built-in MCP service and OpenCode's native configuration.

## How the connection works

```text
OpenCode → http://localhost:9001/mcp/stream → Penpot MCP container
                                                ↕
                                     connected Penpot browser page
```

- **Penpot** generates a personal MCP key and includes it in the server URL's
  `userToken` query parameter. Copying the full URL preserves its encoding.
- **OpenCode** connects directly to that URL using MCP over Streamable HTTP.
  There is no intermediary helper process.
- **The browser integration** lets the MCP service operate on the focused design
  page. Both the OpenCode connection and the browser's connection must be active.
- **The private file** keeps the authenticated URL outside version-controlled
  configuration. OpenCode reads it using its built-in `{file:...}` substitution.

### Native OpenCode configuration

The project already has this entry in `.opencode/opencode.jsonc`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "servers": {
      "penpot": {
        "type": "remote",
        "url": "{file:../tools/penpot/.local/mcp-url}",
        "oauth": false,
      },
    },
  },
}
```

- `mcp.servers` is the OpenCode V2 configuration structure.
- `type: "remote"` means an HTTP connection to an independently running server;
  the server can still be on localhost.
- The file path resolves relative to `.opencode/opencode.jsonc`, so `../tools/...`
  points to this project's private URL file.
- `oauth: false` selects this server's key-based authentication instead of an
  OpenCode browser sign-in flow.

## Manual connection steps

1. Open <http://localhost:9001>, sign in, and go to
   **Your account → Integrations → MCP Server**. Enable MCP and generate a key.
2. Use **Copy** to copy the complete MCP server URL, including `userToken`.
   Its shape is `http://localhost:9001/mcp/stream?userToken=<REDACTED_TOKEN>`.
   Use the URL Penpot supplies, not the placeholder in this document.
3. In your own terminal, prepare the private file and open it in a text editor:

   ```sh
   cd ~/perso/advent_calendar
   mkdir -p tools/penpot/.local
   chmod 700 tools/penpot/.local
   touch tools/penpot/.local/mcp-url
   chmod 600 tools/penpot/.local/mcp-url
   nano tools/penpot/.local/mcp-url
   ```

   You can use another local editor instead of `nano`. Replace the file contents
   with the copied URL on a single line, without quotes or a JSON wrapper, and
   save. A bare unauthenticated endpoint is not sufficient. The `.local/`
   directory is Git-ignored and must be prepared on each checkout. Paste the authenticated URL
   into the file, not into chat or a shell command.

4. Open or create a Penpot design file and choose
   **File → MCP Server → Connect**. Keep that browser tab active while designing.
5. Open OpenCode in this repository. Run **`/reload`**, then **`/mcps`** and confirm
   `penpot` is connected. Configuration files hot-reload, but an explicit reload
   refreshes the contents substituted from the private URL file.
6. Ask: **“Using Penpot, give me a structural overview of the connected page.”**
   A successful canvas read verifies the full connection, including the browser.

To rotate the key, regenerate it in Penpot, replace the private file with the
new copied URL, and repeat the reload/connection steps. On a fresh checkout,
repeat these manual steps to create the private file.

The built-in integration uses Penpot's browser page as its editing context.
Changing the focused page changes what the agent operates on. Integrated MCP
has no access to host project files; OpenCode reads/edits project code separately.

## Work from the existing Spec Kit design

The active feature is selected by `.specify/feature.json`. At setup time it is
`specs/002-physical-record-opening/spec.md`. There is also earlier design context in:

- `specs/001-music-advent-calendar/record-object-spec.md`
- `specs/001-music-advent-calendar/record-object-plan.md`
- `specs/001-music-advent-calendar/record-box-ui.md`
- `specs/001-music-advent-calendar/contracts/calendar-ui.md`

Use earlier material where it remains consistent with the active specification.
Use `.specify/memory/constitution.md` and `AGENTS.md` for acceptance constraints.
Select only relevant portions of these sources rather than loading all specs at
once. Use synthetic artwork, track names, and personal-message placeholders in
initial explorations.

### Suggested canvas organization

- **Foundations:** existing color styles, typography, spacing, touch-target scale.
- **Current UI:** reference frames for the current implemented experience.
- **Feature exploration:** proposed states and alternatives for the active feature.
- **Interaction storyboard:** annotated transitions and specified fallback states.
- **Handoff:** selected boards and requirement references for implementation.

Start with the existing record/sleeve interaction rather than a generic new homepage.
Use portrait frames at **320 × 568** and **375 × 667** CSS pixels, with landscape
checks at **568 × 320** and **667 × 375**. Keep essential touch targets at least
**44 × 44** CSS pixels. Include long-content and visible-Safari-controls considerations.
Rendering and gesture behavior still need validation on the intended iPhone and
Safari 15.8+; static boards are design evidence, not device-test results.

### Project command

```text
/penpot.design Explore the active feature's record-opening states using placeholders.
```

Or focus a later pass:

```text
/penpot.design Review the selected boards against the active spec and list gaps.
```

The command discovers the active feature and uses the connected Penpot page. It
can capture a lightweight handoff in `<active-feature>/design/penpot.md`:

```md
# Penpot design handoff

## Source

- Feature/spec revision:
- Local Penpot file URL (without authentication parameters):
- Page and board references:

## Traceability

| Requirement ID | Board/state | Design status | Implementation notes |
| -------------- | ----------- | ------------- | -------------------- |

## Decisions

- Confirmed choices:
- Proposed choices:
- Open questions:

## Validation

- Viewports reviewed:
- Interaction states reviewed:
- Device/browser checks still needed:
```

There is no automatic two-way synchronization between specs, Penpot, and code.
After choosing a design, explicitly ask OpenCode to implement the selected boards
using existing components and the approved requirements. It should follow the
project's Vite+ checks and owner-managed development-server workflow.

## Keep the editable design in Git

Penpot stores the live working design in its database and asset storage. It does
not open a repository file for continuous editing or automatically synchronize
canvas edits to Git. Use a native `.penpot` export as the repository's editable
design checkpoint. OpenCode's MCP changes affect the live design; export again
after those changes to update the repository copy.

Suggested layout for one design file covering the website:

```text
design/
  advent-calendar.penpot
  previews/                  # Optional PNG/SVG views for reviewing changes
specs/<active-feature>/design/
  penpot.md                  # Requirement mapping and design decisions
```

### Save a checkpoint

1. Finish the design edits and let Penpot save them.
2. In the workspace's main menu, choose the file **Download** option. You can
   also download from the design file's card menu in the dashboard. Download the
   complete native file, rather than exporting selected layers as PNG or SVG.
3. If the design uses shared libraries, choose **Include shared library assets
   in file libraries** for a self-contained file. Choose **Export shared libraries**
   instead when preserving separate linked libraries, and commit those exports too.
4. Create `design/` in the repository and save or move the download to
   `design/advent-calendar.penpot`. Replace that same file for later checkpoints;
   Git records previous versions, so dated filenames are unnecessary.
5. Update the active feature's handoff with the changes, requirement references,
   Penpot version used to export, and current file/page/board references. Optional
   previews help review visual changes without importing the design.
6. Stage the export and relevant handoff/previews, then commit them normally.

Modern `.penpot` files are ZIP archives containing structured JSON and assets.
They retain editable design data, but Git normally treats the archive as binary:
expect whole-file history rather than readable line diffs or automatic merges.
Use ordinary Git initially; Git LFS can be considered if repeated large exports
make repository history too large.

### Restore or continue on another machine

1. Obtain the desired `.penpot` checkpoint from Git.
2. In the Penpot dashboard's project menu, choose **Import files** and select it.
3. Open the imported file and check its pages, components, and assets. Reconnect
   its MCP integration and update the handoff references if they have changed.

Import is an explicit operation, not an automatic Git checkout-to-canvas sync.
Likewise, reverting the repository file does not revert a currently open design.
Keep the native export for editability and the Markdown handoff for reviewable
decisions; previews alone do not preserve the design source.

## Operations

Run stack-management commands from your external stack folder:

```sh
cd ~/work/penpot

# Container status
docker compose -f docker-compose.yaml ps

# Stop or resume while preserving data
docker compose -f docker-compose.yaml stop
docker compose -f docker-compose.yaml up -d --wait
```

For portable design checkpoints, export Penpot files from the UI. For a complete
backup, follow the official Docker backup guidance for the external stack's
database, assets, and configuration. Keep Penpot and its MCP image versions aligned.

## Troubleshooting

- **Penpot does not load:** open <http://localhost:9001> and check the external
  stack with `docker compose -f docker-compose.yaml ps` from `~/work/penpot`.
- **OpenCode reports an invalid URL or authentication failure:** in your local
  editor, check that the private file contains the complete URL from Penpot's
  Integrations page, including `userToken`. Then run `/reload` and check `/mcps`.
  A bare endpoint without the copied authentication parameter cannot authenticate.
- **MCP is connected but canvas operations fail:** open the intended Penpot file,
  focus its tab, and use **File → MCP Server → Connect**. OpenCode's connection
  status alone does not prove a browser page is attached.
- **The agent uses the wrong page:** focus the intended page in Penpot. Changing
  the focused page changes the MCP editing context.
- **OpenCode runs on another machine:** localhost refers to the machine running
  each component. An SSH/remote browser workflow needs port forwarding.

## References

- [Penpot Docker installation](https://help.penpot.app/technical-guide/getting-started/docker/)
- [Penpot MCP integration](https://help.penpot.app/mcp/)
- [Export and import native Penpot files](https://help.penpot.app/user-guide/export-import/export-import-files/)
- [OpenCode MCP configuration](https://opencode.ai/docs/mcp-servers)
