# ComfyUI: a request that can be repeated

Use when a film project has chosen ComfyUI for a still or clip and you prepare or keep the request for it. Not for choosing the tool or asking the owner for one; use [shot-technique](../../shot-technique/SKILL.md) instead.

Read 19 December 2026 from ComfyUI's own pages; recheck them before relying on a fact. Access, price and licence of ComfyUI itself are in the [tool examples note](../../shot-technique/references/tool-examples-20261219.md) and are not repeated here. Nothing was installed, downloaded or run for this note.

## The request record

In ComfyUI the request is the workflow. Keep these five parts beside the job, before the run, and refresh them when any of them changes:

1. **The workflow in API format**, exported with `File → Export Workflow (API)` and saved unchanged as JSON. API format keys nodes by numeric ID and keeps each node's inputs, including the sampler's `seed`; the ordinary save adds only layout ([Workflow API format](https://docs.comfy.org/development/api-development/workflow-api-format)). The same JSON is what the local server's `POST /prompt` accepts ([server routes](https://docs.comfy.org/development/comfyui-server/comms_routes)).
2. **Each model file** the workflow loads (checkpoint, LoRA, VAE, encoder and so on): its file name as the workflow names it, its SHA-256, the page it came from and its licence as read on that page, with the date read.
3. **Each custom node** the workflow uses: its repository and the commit or version installed. Custom nodes are installed with ComfyUI-Manager, a git clone or a ZIP ([installing custom nodes](https://docs.comfy.org/installation/install_custom_node)); a ZIP has no version control, so record the commit it was taken from.
4. **ComfyUI's own version**: the release or Git commit the machine runs.
5. **Every seed** in the workflow, as sent. A seed set to change after each run on the canvas is read from the exported request, not from a later view of the canvas.

A model or custom node that is not yet on the machine is a tool that is not easily available: installing or downloading it is the owner's call, through shot-technique's [owner question](../../shot-technique/SKILL.md#asking-the-owner). ComfyUI's own page warns that a custom node can carry harmful code, so it is installed only from a trusted source.

## When it costs money

Local nodes run on the owner's machine and cost nothing per call; ComfyUI "will always remain fully open-source and free for local users" ([Partner Nodes](https://docs.comfy.org/tutorials/partner-nodes/overview)). API (partner) nodes call hosted models, need a signed-in Comfy account and spend prepaid credits, and "do not support free usage" ([Partner Nodes FAQ](https://docs.comfy.org/tutorials/partner-nodes/faq)). Comfy Router is Comfy's pay-per-use API for hosted models ([docs.comfy.org](https://docs.comfy.org/development/comfy-router/quickstart)). A workflow with any API node, and every Comfy Router call, needs the [generation authorization](../../film-framework/templates/generation-authorization.md) record before it runs. A workflow meant to stay local is checked for API nodes before each run; ComfyUI's `--disable-partner-nodes` start option turns them off ([Comfy-Org/ComfyUI](https://github.com/Comfy-Org/ComfyUI)), which is the owner's setting to choose.

## After the run

Keep the returned files unchanged, each with its SHA-256, and the run's history entry from the local server (`GET /history/{prompt_id}`, with the `prompt_id` that `POST /prompt` returned). Qualify the result through [asset-production](../../asset-production/SKILL.md); a repeatable request does not prove a good result.
