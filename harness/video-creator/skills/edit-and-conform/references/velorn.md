# Velorn: changing an edit only after approval

Use when a film project has chosen Velorn for its edit and an agent works on the project through Velorn's MCP server. Not for choosing the editor or asking the owner for one; use [shot-technique](../../shot-technique/SKILL.md) instead.

Read 19 December 2026 from Velorn's [README](https://github.com/VelornLabs/velorn) and its [MCP guide](https://github.com/VelornLabs/velorn/blob/main/docs/MCP.md); recheck them before relying on a fact. Access, price and licence of Velorn are in the [tool examples note](../../shot-technique/references/tool-examples-20261219.md) and are not repeated here. Nothing was installed, signed in to or called for this note.

Velorn's MCP server runs inside the open desktop app and listens only on the owner's machine (`http://127.0.0.1:19790/mcp`). Starting the app or connecting an agent to it is the owner's setup; a server that is not running is reported, not worked around.

## Inspect, preview, apply

1. **Inspect first.** Read the project before any change: `get_project`, `get_timeline`, `get_assets`, `find_timeline_items`, the `inspect_*` tools and `check_export_readiness`. Target a write by the exact IDs those tools return.
2. **Preview every write.** Call the write tool with `previewOnly: true` (many tools preview by default) and keep its planned operation and suggested apply call. Where a tool has no documented preview, state the tool, its arguments and the expected effect instead. Show the preview to the approver.
3. **Keep the project's version before applying.** Save the project with `save_project` (after its own preview) and keep a copy of the saved project file with its SHA-256. Velorn's checkpoints (`create_project_checkpoint`) live only in memory for the app session, and imports, exports and generated files are not undoable, so neither replaces the kept copy.
4. **Apply only after approval.** The approver is the one the project's binding skill names, or the owner where it names none. Velorn's guide asks the same for anything that writes files, queues generation, spends credits, changes settings or modifies the timeline. Apply with the same call and `previewOnly: false`, or the returned `suggestedApplyCall` unchanged; re-preview a stale plan. Take a change as made only when the result says it applied, and do not retry a refused write in a loop.

## Export: accepted, not finished

`export_timeline` and the other export tools return a job ID. Velorn's guide says a job ID "means **accepted**, not finished". Wait until `get_export_status` reports the job done and the exported file exists. Then hash, measure and review that file like any cut: [edit-and-conform](../SKILL.md#procedure) steps 5 and 6.

## Spending

The Visuals and Sound tabs make pictures, clips, voices and effects through Comfy Router and spend Comfy credits, and each `generate_create_media` apply asks for the person's own spending confirmation. Use them only with a [generation authorization](../../film-framework/templates/generation-authorization.md) record that covers the call. Local models go through the ComfyUI tab and a local ComfyUI server; keep that request as the [ComfyUI note](../../prompt-engineering/references/comfyui.md) says.
