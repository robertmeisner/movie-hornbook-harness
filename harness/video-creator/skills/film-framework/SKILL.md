---
name: film-framework
description: Shared film-production framework for the video-creator skills; holds the role cards, prompt library, record templates, operating procedures, workflow plans and skills registry. Use when starting a film, rehearsing a new scene, choosing workflow agents or following a film skill that points to shared material.
---

# Film framework

For creative work, [set a useful goal](procedures/viewer-attention.md#set-a-useful-goal) from the brief. Say who watches, what they know already, what they gain and why they stay. Use that goal to pick a shot and to check what the cut delivers. Before the first line of a script, [decide what the viewer has to know](procedures/viewer-attention.md#decide-what-the-viewer-has-to-know) and when they get it. When feedback arrives, [follow the concern through the cut](procedures/viewer-findings.md).

For a new film, or a new version of its story, send the owner [the first look](procedures/owner-viewing.md#the-first-look) at the whole story. It comes before the detailed rehearsal of any one scene.

For a second scene, [open the previous ending, world guide and references](../shot-previsualization/space.md#pick-up-where-the-last-shot-ends). [Build in 3D](../shot-previsualization/space.md#when-to-build-in-3d) when the shot depends on depth or a changing viewpoint.

For a new scene, [show a local rehearsal without AI first](first-session.md#first-show-the-action). For an existing film, [resume at the last decision](first-session.md#start-with-one-decision). Before an AI workflow, [check the project’s agent choices](first-session.md#before-the-first-ai-workflow).

Before a long render, encode or picture check, [let other work on the computer go first](procedures/long-jobs.md).

For a teaching film or investigation, use [explainer-storytelling](../explainer-storytelling/SKILL.md) to choose the question the rehearsal should test.

This folder holds the shared material the video-creator production skills cite. It adds no procedure of its own: each production skill (`../<id>/SKILL.md`) states its method and links here for the role card, prompt template, record template or operating procedure it uses.

For a worked production route, see [a narrated explainer from script to final cut](../coded-graphics/explainer.md).

## What the framework holds

| Part | What it is |
|---|---|
| [Role cards](roles/registry.json) (`roles/`) | One card per film-production specialist: owned paths, skills used, method, hand-offs and what the role cannot do. `roles/registry.json` lists each role's `id`, `file`, `owns`, `skills` and `canApproveOwnWork` (false for every role). |
| [Prompt library](prompts/README.md) (`prompts/`) | Reusable templates in `prompts/library/` that interpolate `{{variable}}` values only. `prompts/registry.json` gives each template's stable ID, path, category, variables and required inputs. |
| Record templates (`templates/`) | Scaffolds for jobs, treatments, screenplays, ledgers, manifests, reviews, releases, handovers, decisions and lessons. A template is not a real asset or an accepted knowledge record. |
| [Operating procedures](procedures/README.md) (`procedures/`) | Generic procedures, including running or resuming production, owner viewing, knowledge and continuity, reference authority, provider preflight, physical plausibility and video output review. Its README holds the dispatch and template-selection tables. |
| [Workflow plans](workflows/README.md) (`workflows/`) | Typed dependency graphs in `workflows/registry.json`: steps with an owning role, `needs`, `outputs` and `checks`. The registry never executes its checks. |
| [Skills registry](skills-registry.json) | The production skills with their triggers, outputs and checks. Each entry's triggers copy, word for word, conditions from the "Use when" sentence of that skill's description, which is the source. A new skill needs a "Use when" sentence in its description and one entry here; the harness repository's test `test/skill-descriptions.test.mjs` checks both for the shipped skills. |

The `file` and `path` fields in the three JSON registries resolve from this folder: `roles/<id>.md`, `prompts/library/<id>.md` and `../<id>/SKILL.md`.

Each registry check names a generic project operation, such as the project integrity gate (`npm run verify`), the project test suite (`npm test`), the asset audit or the film plan check for the current film. The project's binding skill maps each operation to its exact command and names the current film. Where a project has no such npm script, the integrity gate and the test suite are its checks `verify` and `test` as hb installed them in `.archon/workflows/hornbook/.shared/checks.json`: the harness ships `verify`, and a project without tests records the test step as not applicable. The tool-availability check comes with the harness too: `node .archon/workflows/hornbook/film-tools.mjs`. An agent runs a check explicitly and records the actual result.

Owned paths on the role cards follow the movie-project layout convention: `films/<film-id>/` (production record, continuity ledger, storyboard), `assets/`, `knowledge/` (append-only records and pinned sources) and `reports/` (dated run, review and owner records). Work items live in the hb backlog. Where a card says the project's binding skill places or maps a path, that skill names it.

## What a project brings itself

Many pages name something that the package does not contain, such as a status command, a prompt renderer, an asset audit, a film plan check, a continuity validator, a knowledge index or a release check. A project may bring these, and its binding skill then names the commands. A new project has neither them nor a binding skill. Do not search for the program, make up a command or its output, or report as passed what nobody checked. Instead:

- **Do a check by hand** from the page that asks for it. Write down what you compared, what you found and that no program ran. The missing program is no reason to stop, but a finding can be: where the page calls it a gap, a blocker or a failure, do what the page says about that. Where no page says, it stops only the work that depends on it.
- **An asset audit** compares the project's list of pictures, clips and sounds with the files. Every listed file is there and has its recorded SHA-256. Every file in use has its source, permission and state on record.
- **A film plan check** compares the shot plan with the script, the ledger and the prompts. The shot times add up to the length of the clip and of the film, every spoken line has enough time, every object starts a shot as the ledger says, and every prompt is complete and within the service's limit.
- **A status command or a knowledge index** is no check. Read the last [handover](templates/handover.md), the tasks in hb and the notes under `knowledge/`. If there are none yet, start from the brief.
- **Someone who was not involved** can be another agent. Start one, give it the page and the files but not your own opinion, and keep its answer. If you cannot start one, ask the person you work with. Never write that review yourself.

Where a page waits for a person's decision, money or permission, wait there too.

## Briefing a subagent with a role card

Start each assignment and recheck with the outcome the viewer needs to understand, the shot or task, and the evidence that will settle it. Include the relevant [world and asset links](procedures/film-library.md), what must stay fixed and the limits of the rehearsal. Ask the reviewer to judge the result independently.

hb's own delivery skills govern bounded assignments, reviewers and recording: `hb-delivery`, `hb-coordinator` and `hb-review`, which hb installs under `.agents/skills/` for Codex and inside the `hb-delivery` plugin (`.claude/skills/hb-delivery/skills/`) for Claude. A role card supplies the specialist persona, its method, hand-offs, limits and owned paths; the dispatch table in [the procedures README](procedures/README.md) maps each need to its responsible role, main skill and hand-off.

## How a skill links into the framework

Every relative link resolves inside the installed skills tree:

- From a skill: `../film-framework/procedures/<file>`, `../film-framework/templates/<file>`, and `../<other-skill>/SKILL.md` for another skill.
- From a procedure: `<file>` in the same folder, `../templates/<file>`, and `../../<skill>/SKILL.md`.

A link to project evidence or a project-only file is not part of a generic copy; the copy keeps the lesson in plain text or says that the project's binding skill names it.
