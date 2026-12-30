---
name: harness-update
description: Check Movie Harness and Hornbook without changing the film, or take an approved update safely. Use when checking for updates, taking a newer harness or hb version, changing `extends`, recording a change to one of the project's own local components, or when a film task needs a harness change no installed version holds. Not for filing a harness bug or proposing a harness change; use harness-improvement.
---

# Harness update

The film project's agents follow these four rules; the project's own `AGENTS.md` need not restate them. They follow Hornbook's guide (the `hb-guide` skill, or `hb guide`) and name its sections instead of copying them: read the named section before running a command. `hb` below means the hb the project runs; for a clone of hb run by path that is `node <clone>/bin/hb.mjs`. Taking an update is the project coordinator's call, through a backlog task; it spends nothing, and its one publication is the project's own activation commit, which step 4 of "Procedure" pushes to the project's integration branch.

## Check without updating

For a status request, stop at a report. Respect pauses and show any requested first rehearsal first. On takeover and weekly during active work, the coordinator looks in the existing handoff or backlog. Reuse a successful check less than seven days old only if both locked base pins and the running hb CLI version still match. Cite the check date. If anything changed or you cannot verify a match, check again when allowed or report the gap. Make no network requests offline, under restrictions or with `HB_NO_UPDATE_CHECK` set.

A CLI mismatch warning compares local versions. Setup’s “Updates on GitHub” can show a newer release or newer source for the hb source checkout alone. For all three rows, read `guide/updating.md`, “Checking for newer releases”. With permission for upstream lookups, run `hb outdated` explicitly in the unchanged project. This read-only check uses cached snapshots and queries upstream tags. It leaves the lock and active release alone.

- Report the Movie Harness and inherited Hornbook **base** rows separately. For each give the locked version and commit from `hornbook.lock.json`, newest stable version in range, state and upstream link. Report the **hb CLI** row separately with its running version, newest published version and source.
- If a row is missing, suppressed or unavailable, say what was not checked and why. A missing cached base needs a complete trusted store. Never infer that the project is current. List any `outside` version separately for review of the version line. Never jump to it automatically.
- Note the date, versions and advice in the existing handoff or task. For a confirmed newer version, explain the benefit and propose a separate update task once per version combination. Stop there. Changing pins and activating require the project's own authorization and the procedure below.

## Inputs

The project's `hornbook.json` (`extends`), `hornbook.lock.json`, root `workflow-models.yaml` when used, the version of the hb the project runs, the harness README's "Updating" section of the version to take (its "Hornbook version" line names the hb that version was checked with), and, for rule 4, the issue that names the harness change.

## The four rules

Take a newer film harness or hb into a film project in the right order, record a change to the project's own components without moving other pins, and wait for a harness change until a published version holds it.

1. **Real work extends a published version line.** A project that makes real work sets `extends` to a version line of the harness, such as `"git:robertmeisner/movie-hornbook-harness@0.3//profiles/movie"`; `hornbook.lock.json` records the exact commits it uses. Extending a harness checkout's `profiles/movie` by its path is only for developing the harness. A film project found extending a path moves to a version line through rule 2.
2. **hb first, then the harness.** Update the hb the project runs before taking a newer harness: an hb older than the release a lock asks for can stop on it. Then update the harness, with the commands under "Procedure".
3. **A change to one of the project's own local components is recorded with `hb update <component-id>`, never an unscoped `hb update`.** The scoped form records that component and leaves every `git:` base, the harness and Hornbook, at its pin; an unscoped `hb update` re-resolves every base and range pin, so it also moves the git pins. Activate the recorded change with `hb upgrade <component-id>`, which re-resolves only that component, or with `hb upgrade --locked` after the scoped `hb update`. A plain `hb upgrade` resolves the other pins again.
4. **A harness change reaches the project only through a published version it takes.** Never edit an installed harness file in the project. Until a published version holds the change, the film task waits or works around it in the project's own files (a skill, procedure or check of its own), and names the change it waits for: the issue's link, in the task's notes and in its improvement-loop entry ([harness improvement](../harness-improvement/SKILL.md), step 3). When a published version holds the change, take it by rule 2, remove the workaround and reconcile the entry (step 7 there).

## Procedure

Settle active, stopped and interrupted runs before switching releases. Preserve work and follow project rules for resuming or giving up a run. An upgrade can prevent resumption.

**Before changing hb, the lock or `extends`**, save the healthy active release ID from `hb doctor` and confirm it against `.hornbook/active.json` (use the project's actual state folder). Read `releases/<id>` under that folder without writing there. Adding even a note can invalidate the rollback payload. Keep the comparison sheet in a separate private scratch folder outside the project, state and build directories. Record the active build, then repeat for the proposed build and after activation. See `guide/models.md`, "Choosing the model for each step" and "Spend limits".

- Record the `models:` source and check `release.json` under `archon` for `modelSource`, defaults and `models`. Check the project's inputs too. A root `workflow-models.yaml` beside `hornbook.json` takes precedence over an inherited or local `modelSet`. It is never inherited from a base. If the active release or project expects the file and it is missing or unreadable, stop and recover the reviewed source before preview. A film that never used it can proceed with its named set or, without either, the manifest defaults. Confirm that fallback before treating absent mapping metadata as normal.
- For each ordinary workflow, including film workflows and `hornbook-task`, read `archon/hornbook/<workflow>/<workflow>.yaml`. Record provider, model and effort per AI step, taking the workflow values wherever the step inherits them. Check against the ordinary mapping. Record task effort overrides separately from build settings.
- Independently record the allowed profile order, selection, failover and account routes by role only. For each allowed profile, compare its own mapping and effective bindings in `provider-profiles.json` with `provider-profiles/<profile>/<workflow>.yaml` the same way. A matching profile cannot clear an ordinary difference. Record effective limits from `archon/hornbook/.shared/limits.json` and any step caps. Stop on unclear state, missing expected outputs or unexplained differences, including added or lost steps.

- Keep explicit project choices. In the update task, preserve inherited values that would change by filling only missing keys in the project's `archon` and `limits` before resolving the new version. Respect provider profiles and per-step mappings. Never replace them with a blanket model setting. Get owner approval for a different provider, account, model, effort or budget.
- For example, a 0.3.14 project with only `runUsd: 8` keeps 8. Add its previously inherited `stepUsd: 5` and `dayUsd: 25` before updating. An inherited step limit above 8 breaks the build. Use actual effective values for other projects. If the team uses `hb-archon`, keep it by enabling `components.authoring.enabled` in the project.
- Rehearse steps 1–3 with a separate trusted builder checkout and disposable project copies outside the real repository. For a private route, run `git init` in **each** empty copy, including the final build copy. Keep `workflowRemote` unchanged in the root manifest and run hb from that Git root. Never copy `.git`, credentials, account folders, installed state or media. Copy only reviewed inputs, starting with the unchanged manifest and lock, local components at their expected paths and the exact root `workflow-models.yaml` when used. Keep account references only.
- After reviewing the proposed lock in step 3, check the mapping file against the original again and run `hb build --json` in a fresh copy with those proposed inputs and no previous `.hornbook/build`. Compare the returned `dir` with the snapshot above. Stop before activation on any unexplained change, even if the build succeeded. Do not bump, install, run a workflow or change the real project during preview. Only after comparison transfer the reviewed changes through the task and follow the activation steps.

1. **See what is newer.** Run `hb outdated` in the unchanged disposable copy with the existing hb store that holds complete snapshots of all locked Git bases. It checks upstream tags but cannot fetch missing bases. If a snapshot is missing, stop and use a populated store before continuing. It lists the newest stable tag inside the line `extends` names (what `hb update` takes) and the newest one outside it, which only an edit of `extends` takes. See `guide/updating.md`, "Checking for newer releases".

   After discovery, open a separate shell for steps 2 and 3. Make any edits to preserve inherited settings only in the disposable project at this point. Set `HB_HOME` and `ARCHON_HOME` to fresh scratch directories outside the project copies (the layout in `guide/rehearse-upgrade.md`). Use the same scratch homes through the proposed build, then close that shell before returning to the real project.
2. **Update hb.** Check the "Updating" section of the harness README, in the version to take, for the exact tag and commit. If a tag changed, stop unless that section names exactly this change and you can verify the replacement. Only then go on, and preserve the old checkout and lock. Clone the verified tag into a new folder and compare `git -C <new-folder> rev-parse HEAD` with that trusted commit. Use the verified replacement on all participating hosts. Skip the ordinary fetch below. Never force a tag or edit a generated lock by hand.

   For a normal update with unchanged tags, move the dedicated clone to the tag the new harness version was checked with, or a newer compatible one:

   ```bash
   git -C <clone> fetch --tags
   git -C <clone> checkout <tag>
   node <clone>/bin/hb.mjs --version
   ```

   Never install hb globally for this. Guide: `guide/getting-started.md`, "A clone of hb for one project", step 3; `guide/updating.md`, "Keeping the harness up to date" (paragraph "First hb compares versions"). On a private workflow remote, every clone that takes part moves first (the first paragraph of that section).
3. **Update the harness in a backlog task.** In the disposable project, edit `extends` when the version line changes, then run `hb update` as the preview. For a base migration use the full command without a component ID and check the movie and inherited Hornbook commits together. A component-only update can keep the earlier base. Review the pins that `hb update` writes to `hornbook.lock.json` and the `changes` line for each moved pin. After the comparison passes, commit just the reviewed hornbook.json and hornbook.lock.json together on the task's branch. Leave activation until after integration. Guide: `guide/customising.md`, "Building a domain harness", step 7; `guide/updating.md`, "A release task in a consumer project".
4. **Activate after the task lands, taking exactly the reviewed pins.** Reconfirm the recorded baseline and reviewed inputs first. On the integration branch level with origin, run `hb release --bump patch --as <host:name>`, which activates with `hb upgrade --locked`. On a private workflow remote, use its integration branch and `hb upgrade --locked --bump patch --as <host:name>` instead. It stages setup but runs no release checks, after commands or branch refresh. After step 5 passes, commit that setup as one `Activate <release id>` commit and use the printed `git push <alias> <branch>` on the private branch only. Never use a plain `hb upgrade` after preview. It resolves again and may take a later tag. See `guide/updating.md`, "A release task in a consumer project".
5. **Re-orient and check.** After a switch every agent session runs `hb start --as <host>:<name>` and reads the files it lists before its next write. Verify the active ID with `hb doctor`, repeat the comparison against the reviewed preview and run the project's checks. On failure follow the decision below before proceeding.

## If an update stops

Read the command report and `guide/updating.md`, "Keeping the harness up to date", especially "When `hb release` fails" and "Undo". Pause further work. If shutdown is unresolved, verify the command and its children have stopped before changing files, retrying or recovering. Then inspect `hb doctor`, the active ID, `git status`, `git diff`, `git diff --cached` and the latest commit against the saved baseline and reported candidate. If the state is unknown, stop. For a pending activation follow the doctor's interrupted-activation instructions and inspect again.

- **Refused before switching.** Leave the healthy baseline in place. Resolve the cause and repeat preview. For an edited installed file consult the harness README's "Updating" section.
- **Restored automatically.** A pre-commit release failure can restore the old release and records. Verify the saved ID, settings and tree. Do not roll back again. Follow the report's version guidance before retrying.
- **Commit made, push failed.** Keep the commit and active release. Resolve divergence and finish the reported push on the correct route, then address any skipped after commands and refreshes. Never push private setup to origin or repeat activation to fix a push.
- **New release still active and unhealthy.** This includes failed checks after a private upgrade or a blocked pre-commit rollback. Confirm shutdown, clear any hold and verify the failed candidate is still active. Only then, if recovery is needed and the saved release is compatible, have the coordinator run `hb rollback --to <saved-release>` with the recorded pre-update ID. If the payload is absent follow "Restoring a missing rollback payload" first. Roll forward if the old release cannot read the ledger.

After manual recovery repeat step 5 for the saved baseline, inspect staged and unstaged changes and reconcile the manifest, mapping and lock separately. They can still select the failed version. Follow the printed "Setup files to save" instructions and review the index before committing and pushing the restored setup on the project's route. Stop on failed recovery and preserve the report.

## Outputs and checks

For a check alone, return only the version report and any proposal. For an update, expect a landed task holding the reviewed `hornbook.json` and `hornbook.lock.json`, the activated release named by `hb doctor`, the project's checks passing on it, and, for rule 4, the waiting film task with the issue's link. Do not claim the update done before activation and the checks.

## Offline comparison exercise

Use the isolated homes above, an empty disposable folder and the trusted hb builder (tested with 0.12.841). This build-only fixture replaces external components with local inputs or omits them. Never activate it. Copy the harness source folder `harness/video-creator/workflows` as `film` and create `skills/ponytail/SKILL.md` with YAML front matter between `---` lines containing `name: ponytail` and `description: Use when rehearsing a build.` on separate lines, then the body `Preview only.`. Use this synthetic `hornbook.json` and leave the dummy account folder absent.

```json
{
  "name": "preview", "version": "0.1.0", "extends": "hb:default", "checks": "none",
  "archon": { "provider": "codex", "model": "example", "effort": "high" },
  "providerProfiles": {
    "allowed": ["sample"],
    "profiles": { "sample": {
      "mapping": { "default": "codex/example high" },
      "accounts": { "codex": { "codexHome": "~/unused-preview-home" } }
    } }
  },
  "components": {
    "rtk": null, "ponytail": null, "egm": null, "archon": null, "pi": null,
    "workflows": { "shared": {} },
    "sample": { "kind": "skills", "source": { "type": "local", "path": "skills" } },
    "film": { "source": { "type": "local", "path": "film" }, "kind": "workflows" }
  }
}
```

Run `hb update` there once. Make two fresh copies of the inputs with that same lock. Only in the first, add this root `workflow-models.yaml`.

```yaml
default: codex/example high
hornbook-task.implement: codex/example medium
```

Run `hb build --json` in each copy. Expect no lock changes. Read both returned directories as above.

| Input | Ordinary source | Ordinary implement | sample implement |
| --- | --- | --- | --- |
| With file | workflow-models.yaml | codex/example medium | codex/example high |
| Without file | manifest defaults | codex/example high | codex/example high |

Check the workflow-level effort in both task renders. The ordinary step can inherit all three settings when the file is absent. The second build is valid for a film that never used the file. As a rehearsal for the first film it fails the source check before building, even though forcing the comparison here shows a matching profile.
