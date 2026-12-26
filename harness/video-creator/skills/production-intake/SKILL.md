---
name: production-intake
description: Scope or resume a film task, assign ownership and retain a coherent source snapshot before production begins. Use when a new film or production task starts, an agent resumes a film handover or a film source snapshot must be imported. Not for preparing a handover or context packet for later agents; use knowledge-upkeep.
---

# Production intake

Find the [world guide, shared assets and scene links](../film-framework/procedures/film-library.md) if present. Reuse the project's names. Read just what is relevant to the intended result. Leave a new project empty until there is something to keep.

New here? Start with the [first-session guide](../film-framework/first-session.md).

Use for a new film, a production job, a resumed handover or source import. Read the project's agent instructions, record contracts and active work item (its binding skill names the files). The film workspace is independent; another product's build gates do not qualify a film.

## Inputs

Owner request, prior handover, cited source files, current authorizations and intended delivery. Use [job](../film-framework/templates/job.md) and [intake](../film-framework/templates/intake.md).

## Procedure

For a new film, or a new version of its story, the first visual deliverable is [the first look](../film-framework/procedures/owner-viewing.md#the-first-look) at the whole story. The detailed rehearsal of any one scene comes after it.

For a new scene, make the first visual deliverable a [local rehearsal without AI](../film-framework/first-session.md#first-show-the-action). Check the existing brief and constraints first. Reuse an accurate rehearsal where available. Record the layout, timing and stopping point before considering stills, providers or generation. Keep existing edits and narrower requests in scope.

1. Run the project's status and search commands (with the task terms; its binding skill names both; without them, see [what a project brings itself](../film-framework/SKILL.md#what-a-project-brings-itself)) and the environment diagnostic, `node .archon/workflows/hornbook/film-tools.mjs`, which prints the version and path of each installed film program. Read the returned sources rather than treating a search excerpt as authority.
2. Separate canon, owner decisions, observed media and proposed work. Resolve conflicts with locators; route canon or creative changes to the owner with concrete choices.
3. Record acceptance criteria, owned paths, dependencies and an exact stopping point. Delegate nonoverlapping files and state that other agents' edits must be preserved.
   For a film or cut, [turn the request into a viewer goal](../film-framework/procedures/viewer-attention.md#set-a-useful-goal). Name the audience, what they know already, the benefit and the reason to stay. Propose a way to check both benefit and interest. Carry that sentence into assignments with any real runtime, screen and sound constraints. Use the existing brief. Reuse accepted goals when resuming.
4. Record current baseline: accepted asset IDs/hashes, source snapshot/version, planned versus performed timing, missing work and check failures. Import only coherent snapshots; do not ingest credential helpers or secret-bearing configuration.
5. Record any execution authorization with scope, tool, cost ceiling, expiry/remaining budget, terms evidence and allowed uploads. Unknown scope or price leaves the job in local preparation.
   Before declaring a provider unavailable or requiring a new service, inspect the retained actual executor, successful job and authorized route, then check current capabilities and access within the existing authority. An absent MCP tool or a null transport adapter in a provider profile does not establish that an existing HTTP route is unavailable. Refresh routine provider evidence without installing software; an old success proves neither current access nor permission to call. For example, where a hosted provider has already run the selected model over HTTP, verify that current route rather than substituting another provider such as fal. This check grants no credential use, upload, spending or generation authority.
6. Give each assigned role only the contract and relevant inputs. Keep owner-only decisions separate from routine engineering choices.

## Outputs and checks

An actionable job, intake receipt, assigned paths and dependency order. Run the project's integrity gate (`npm run verify`); if its tooling bootstrap is incomplete, record the exact unrun checks and hand back to the lead. Never substitute another project's verify gate.

## Exceptions and handover

Preserve a red baseline and open an incident for repairs. A source still being revised is not a coherent import; record the stable snapshot and pending revision separately. End with [handover](../film-framework/templates/handover.md), exact evidence, next owner and [harness-improvement](../harness-improvement/SKILL.md).
