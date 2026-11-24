---
description: Design in local Penpot from the active Spec Kit feature
---

Work on the requested design task using the project's local Penpot MCP server.

Requested task: $ARGUMENTS

1. Read `tools/penpot/README.md` for the integration and design workflow. Follow
   `AGENTS.md` and the applicable `.specify/memory/constitution.md` constraints.
   Identify the active feature from `.specify/feature.json`. Inspect only the
   relevant design requirements in its `spec.md` and referenced UI contracts.
   Apply the active provider's data-minimization rules before retrieving content;
   use sanitized design briefs and placeholders when source sensitivity is unclear.
2. Use the `penpot` MCP server. If unavailable, report the connection prerequisite
   from the README. Never read the local credential files or ask for a key in chat.
3. Identify the currently connected Penpot file and focused page before editing.
   For an ambiguous target or product decision, ask the owner. If the request is
   only to inspect or review, use read-only operations.
4. Build on existing design elements and the site's current visual conventions.
   Start with a compact state inventory and requirement-ID mapping. Distinguish
   required behavior from proposed visual choices and unresolved decisions.
   With no more specific task, create a focused first exploration of the active
   feature using synthetic content and clearly mark it as a proposal.
5. Apply the project's iPhone SE portrait/landscape viewport requirements,
   44 CSS-pixel touch targets, and Safari 15.8+ implementation constraints.
   For physical interactions, show before/during/after states and annotate trigger,
   interruption, completion, and fallback behavior where specified. Canvas frames
   document intent; browser/device checks validate the eventual implementation.
6. Work in small reversible batches, inspect the resulting frames, and reuse
   components, color styles, and spacing/typography tokens. Keep source requirements
   authoritative; record design suggestions without silently changing acceptance
   criteria or declaring them approved.
7. Summarize what changed, the requirement IDs covered, proposed choices, and open
   questions. Record a handoff in the active feature's `design/penpot.md` when
   useful, including the local file link, page/board references, and implementation
   notes. Preserve existing handoff content. Implement application code only when
   the owner's request includes implementation.
