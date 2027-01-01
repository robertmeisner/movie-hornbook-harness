---
name: shot-technique
description: Choose how each film shot is made (a recording of real software, graphics drawn by code, a generated clip, a still or the edit), find a tool the owner has or can use for free, and prepare one owner question only when the right tool is not easily available. Use when planning film shots or a shot whose technique or tool is not yet chosen. Not for writing the provider request; use prompt-engineering. Not for making or qualifying the asset; use asset-production.
---

# Shot technique and tool

Choose [2D or a full 3D rehearsal](../shot-previsualization/space.md#when-to-build-in-3d) before choosing software. If the camera travels past obstacles or the action depends on clearance, build the set, action and moving camera together. Reuse an existing model or rig. A timing sketch alone leaves the spatial question open.

For a new scene, [show a local rehearsal without AI first](../film-framework/first-session.md#first-show-the-action). Use the result to choose how to make the final shot. If several local tools fit, [compare them on one 3D edit](../shot-previsualization/renderer-choice.md).

For a narrated film, [plan the explainer around spoken cues](../coded-graphics/explainer.md).

## Inputs

The accepted script and storyboard, the project's binding skill (its tool list and its accounts), the decision records [knowledge-upkeep](../knowledge-upkeep/SKILL.md) finds for earlier tool questions, and the dated [tool examples](references/tool-examples-20261219.md).

The harness requires no listed tool. The film project's binding skill lists the tools its owner has; the tool examples note only shows what such tools serve and how they are reached, as of the date it was read.

## Techniques

Choose one kind of picture per shot. When a shot mixes two, split it into two shots. One mix is allowed as a single shot: a camera move through a 3D scene that [lands on a real software page](../coded-graphics/shots-in-3d.md#land-on-a-real-software-page).

| Kind of picture | Fits | Does not fit | Hand-off |
|---|---|---|---|
| Recording of real software (screen or terminal) | Showing what the software really does: a command and its output, a real interface | Anything the software cannot really do; invented action | Use [software-recording](../software-recording/SKILL.md), keep the raw recording and send it to `film-output-review` with `kind: "recording"` ([review procedure](../film-framework/procedures/coded-and-recorded-output-review.md)). |
| Graphics drawn by code (C++, Rust, HTML, three.js, WebGL or Blender) | Diagrams, type, charts, explained ideas, exact repeatable motion | People, real places, organic action that must look filmed | Use [coded-graphics](../coded-graphics/SKILL.md), keep the source code or `.blend` file and send the render to `film-output-review` with `kind: "render"` ([review procedure](../film-framework/procedures/coded-and-recorded-output-review.md)). |
| Generated clip, by a hosted model or a local ComfyUI workflow | Invented people, places and action | A real, identifiable place, person, product or event the viewer takes as fact; that needs filmed or licensed footage, which the harness does not make, so the shot takes the owner question below | [prompt-engineering](../prompt-engineering/SKILL.md), [asset-production](../asset-production/SKILL.md) and the `film-request-preflight` workflow |
| Still (a drawn, rendered or generated picture held on screen) | A held moment, a title card, a reference the viewer studies | Action that must move | [asset-production](../asset-production/SKILL.md) |
| The edit that joins them | Cuts, holds, transitions and the order of the shots above | Making a picture that does not exist yet | [edit-and-conform](../edit-and-conform/SKILL.md) |

Send software recordings and graphics drawn by code to `film-output-review` with `kind: "recording"` for a recording and `kind: "render"` for a coded graphic.

## Finding the tool

For coded shots, respect tool exclusions and [run the native build, link and playback checks](../film-framework/first-session.md#check-local-tools) before asking about a framework. A native renderer, a browser script and FFmpeg can [share one edit clock](../coded-graphics/SKILL.md#combine-tools-when-a-film-needs-both-graphics-and-real-software). Use separate evidence for each shot.

Look in this order and stop at the first tool that does the job.

1. The tool list in the project's binding skill.
2. Tools already installed on the machine.
3. Free tools that run locally with what is already there, such as a web page with three.js opened in the installed browser.
4. Services the project's accounts already cover.
5. Research: the tool's own documentation and licence or terms page, with the date read. A reseller's page or a review is not a primary source.

A tool is not easily available when it must be bought, installed, signed in to, or is used by hand. Then, and only then, the shot takes the owner question below. A free tool that needs installing is not easily available either: ask, with its cost as zero, and do not install it.

## Asking the owner

Before asking, read the decision records through [knowledge-upkeep](../knowledge-upkeep/SKILL.md): a question already answered is not asked again.

The storyboard-director prepares one question for the shot; the project-manager or the coordinating session puts it to the owner, once. It follows "A decision request" in the [owner viewing](../film-framework/procedures/owner-viewing.md) procedure and holds, in plain words:

1. What the shot needs and why it matters now.
2. Option 1: the best tool and why, what the owner would have to do (buy, install, sign in, or work by hand), its estimated cost and whether it can be reversed.
3. Option 2: the best result without that tool, its cost and whether it can be reversed.
4. A recommendation.
5. What work continues while waiting.

Several shots that wait on the same tool share one question. The answer is kept as a [decision](../film-framework/templates/decision.json) record through [knowledge-upkeep](../knowledge-upkeep/SKILL.md), so later agents find it.

A paid call or an upload with a tool the project already has is not this question: it needs the [generation authorization](../film-framework/templates/generation-authorization.md) record. Access to a service is not permission to spend. Keys and passwords are never asked for or pasted in chat.

## Recording the choice

Write each shot's technique, tool and a one-line reason in the `Technique, tool and reason` column of the [storyboard](../film-framework/templates/storyboard.md). A shot that waits on the owner says so there and names its question.

## Outputs and checks

The technique and tool per shot in the storyboard, and at most one prepared owner question per missing tool. No tool is installed, signed in to or paid for, and no provider call or upload is made by this skill. Run the project integrity gate (`npm run verify`).
