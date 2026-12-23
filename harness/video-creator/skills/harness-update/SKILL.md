---
name: harness-update
description: Take a newer film harness or hb into a film project in the right order, record a change to the project's own components without moving other pins, and wait for a harness change until a published version holds it. Use when taking a newer harness or hb version, changing `extends`, recording a change to one of the project's own local components, or when a film task needs a harness change no installed version holds. Not for filing a harness bug or proposing a harness change; use harness-improvement.
---

# Harness update

The film project's agents follow these four rules; the project's own `AGENTS.md` need not restate them. They follow Hornbook's guide (the `hb-guide` skill, or `hb guide`) and name its sections instead of copying them: read the named section before running a command. `hb` below means the hb the project runs; for a clone of hb run by path that is `node <clone>/bin/hb.mjs`. Taking an update is the project coordinator's call, through a backlog task; it spends nothing, and its one publication is the project's own activation commit, which step 4 of "Procedure" pushes to the project's integration branch.

## Inputs

The project's `hornbook.json` (`extends`), `hornbook.lock.json`, the version of the hb the project runs, the harness README's "Updating" section of the version to take (its "Hornbook version" line names the hb that version was checked with), and, for rule 4, the issue that names the harness change.

## The four rules

1. **Real work extends a published version line.** A project that makes real work sets `extends` to a version line of the harness, such as `"git:robertmeisner/movie-hornbook-harness@0.3//profiles/movie"`; `hornbook.lock.json` records the exact commits it uses. Extending a harness checkout's `profiles/movie` by its path is only for developing the harness. A film project found extending a path moves to a version line through rule 2.
2. **hb first, then the harness.** Update the hb the project runs before taking a newer harness: an hb older than the release a lock asks for can stop on it. Then update the harness, with the commands under "Procedure".
3. **A change to one of the project's own local components is recorded with `hb update <component-id>`, never an unscoped `hb update`.** The scoped form records that component and leaves every `git:` base, the harness and Hornbook, at its pin; an unscoped `hb update` re-resolves every base and range pin, so it also moves the git pins. Activate the recorded change with `hb upgrade <component-id>`, which re-resolves only that component, or with `hb upgrade --locked` after the scoped `hb update`. A plain `hb upgrade` resolves the other pins again.
4. **A harness change reaches the project only through a published version it takes.** Never edit an installed harness file in the project. Until a published version holds the change, the film task waits or works around it in the project's own files (a skill, procedure or check of its own), and names the change it waits for: the issue's link, in the task's notes and in its improvement-loop entry ([harness improvement](../harness-improvement/SKILL.md), step 3). When a published version holds the change, take it by rule 2, remove the workaround and reconcile the entry (step 7 there).

## Procedure

**Before changing hb, the lock or `extends`**, record the active provider, model, effort, selected profile, account route and effective limits. Check project overrides, model mappings and rendered workflow settings. Read the active release's `release.json` and `archon/hornbook/.shared/limits.json`. Record no credentials. If the current settings are unclear, stop and resolve them before upgrading.

- Keep explicit project choices. In the update task, preserve inherited values that would change by filling only missing keys in the project's `archon` and `limits` before resolving the new version. Respect provider profiles and per-step mappings. Never replace them with a blanket model setting. Get owner approval for a different provider, account, model, effort or budget.
- For example, a 0.3.14 project with only `runUsd: 8` keeps 8. Add its previously inherited `stepUsd: 5` and `dayUsd: 25` before updating. An inherited step limit above 8 breaks the build. Use actual effective values for other projects. If the team uses `hb-archon`, keep it by enabling `components.authoring.enabled` in the project.
- After reviewing the proposed lock and before activation, run `hb build --json` in a disposable copy with the proposed manifest, lock and local components at their expected paths and no previous `.hornbook/build`. Compare the returned `dir` with the snapshot, including rendered film workflows and limits. Do not bump the real project version for this preview. Resolve unexpected differences before proceeding. Recheck after activation. Never use a paid run to test settings.

1. **See what is newer.** `hb outdated` lists, for the harness base, the newest stable tag inside the line `extends` names (what `hb update` takes) and the newest one outside it, which only an edit of `extends` takes. Guide: `guide/updating.md`, "Keeping the harness up to date" (paragraph "Checking for newer releases").
2. **Update hb.** Check the "Updating" section of the harness README, in the version to take, for the exact tag and commit. If a tag changed, stop unless that section names exactly this change and you can verify the replacement. Only then go on, and preserve the old checkout and lock. Clone the verified tag into a new folder and compare `git -C <new-folder> rev-parse HEAD` with that trusted commit. Use the verified replacement on all participating hosts. Skip the ordinary fetch below. Never force a tag or edit a generated lock by hand.

   For a normal update with unchanged tags, move the dedicated clone to the tag the new harness version was checked with, or a newer compatible one:

   ```bash
   git -C <clone> fetch --tags
   git -C <clone> checkout <tag>
   node <clone>/bin/hb.mjs --version
   ```

   Never install hb globally for this. Guide: `guide/getting-started.md`, "A clone of hb for one project", step 3; `guide/updating.md`, "Keeping the harness up to date" (paragraph "First hb compares versions"). On a private workflow remote, every clone that takes part moves first (the first paragraph of that section).
3. **Update the harness in a backlog task.** On the task's branch, edit `extends` when the version line changes, then run `hb update` as the preview. For a base migration use the full command without a component ID and check the movie and inherited Hornbook commits together. A component-only update can keep the earlier base. Review the pins that `hb update` writes to `hornbook.lock.json` and the `changes` line for each moved pin. Commit just `hornbook.json` and `hornbook.lock.json` together. Leave activation until after integration. Guide: `guide/customising.md`, "Building a domain harness", step 7; `guide/updating.md`, "A release task in a consumer project".
4. **Activate after the task lands, taking exactly the reviewed pins.** On the integration branch, level with origin, run `hb release --bump patch --as <host:name>`, which activates with `hb upgrade --locked`. On a private workflow remote, where `hb release` is refused, run `hb upgrade --locked --bump patch --as <host:name>`, commit the setup it stages as one `Activate <release id>` commit and push it with the `git push <alias> <branch>` command it prints, to the private branch only. The guide's short route, outside a release task, is `hb update`, review, then `hb upgrade --locked`, committing `hornbook.json` and `hornbook.lock.json` together. Never a plain `hb upgrade` after the preview: it resolves again and may take a tag published after it. Guide: `guide/updating.md`, "A release task in a consumer project"; `guide/customising.md`, "Building a domain harness", step 7.
5. **Re-orient and check.** Every agent session runs `hb start --as <host>:<name>` and reads the files it lists before its next write. Run the project's checks. When hb refuses or a check fails, `hb rollback` returns to the previous release; the harness README's "Updating" section says what to do when hb names a harness file the project changed. Guide: `guide/updating.md`, "Keeping the harness up to date" (paragraph "Then, after an update or a lost context, the agent re-orients", and the "Undo" note).

## Outputs and checks

A landed task holding the reviewed `hornbook.json` and `hornbook.lock.json`, the activated release named by `hb doctor`, the project's checks passing on it, and, for rule 4, the waiting film task with the issue's link. Do not claim the update done before activation and the checks.
