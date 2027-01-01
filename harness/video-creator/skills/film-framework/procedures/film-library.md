# A world and a library the next scene can use

Start with the scene. Read any existing world guide, scene record and matching assets before drawing. A one-off sketch can stay in scratch. Create nothing at installation. When something needs to survive the rehearsal, use the project's existing homes and formats first. Agree any path mapping with the assigned roles.

## What stays true

Use one [WORLD.md](../templates/WORLD.md) beside the film record, for example `films/harbour/WORLD.md`. For one shared setting across films, link to one common `WORLD.md` from each film record. Map its path and the lore steward's scope in the project binding. Never copy the guide per scene. A world section in an existing story guide works too.

The lore steward cites each rule, who accepted it and its scope. Keep the **world** separate from the visual design, the **scene** (what changes now) and the **evidence** (which file shows it). A look can change without moving a building. A sketch, a new take or a reference photo cannot establish canon. Flag contradictions with both sources for the named decision maker. Continue unaffected work.

> **Example proposal.** The bay lies west of the harbour. From the inbound boat the light is ahead, on the port side of the entrance. The keeper can reach the switch from the walkway around the lens. Estimated room dimensions await a plan. The storm in scene A affects visibility. It does not move the tower.

## Draw it before the dialogue

When lines depend on how a recurring prop or room works, draw it before you write them. Otherwise a character may say something that the object makes impossible.

1. Start from the approved references and the world guide. Note what they leave open and mark every size you had to guess as an estimate.
2. Draw the prop at the scale of the hand that uses it, or the room at the scale of a person in it. Draw each state the story needs from the same view, for example the lever up and pulled down.
3. Write the lines and check each one against the drawings. Can the hand reach the part, does the part move that way and is it in that state now? If not, revise the draft or propose a new drawing. For an approved line, [trace the conflict through the cut and every lookup](../../motion-reference-planning/references/cut-reference-audit.md). Keep the line intact until its owner approves a revision.

The drawing is a proposal. It settles no canon and does not replace the [moving rehearsal](../first-session.md#first-show-the-action), which still comes first for a new scene.

Skip the drawing for an object seen once, lines that do not depend on it, a small repair, accurate drawings that already exist, or a film led by evidence or sound.

## Where the files go

- Keep each reusable file once in `assets/`. For a new layout, put the material **and its references** together by stable ID, for example `assets/sources/lever/side.png` and `assets/sources/lever/handle.svg`. Keep source, candidate, audio and edit ownership as assigned. Use the existing audio path and [source record](sound-sources.md) for retained sound where required. Link shared files by ID. Leave private or restricted bytes in approved storage with an exact locator and hash. Never move originals, commit private media or upload to organise a library.
- Before the first take, sound or large picture is committed, choose which file types go to Git Large File Storage (LFS). Run `git lfs install` in the project, once on each computer. Without it Git stores the whole files and says nothing. If the project already has media in LFS, run `git lfs pull` next, or this copy keeps only the pointers. With a private workflow remote the media are only in the private repository. On another computer clone that one, `git clone -o hb-private <private repository URL>`, and then run `git remote add origin <public repository URL>`. Then add a line such as `*.mp4 filter=lfs diff=lfs merge=lfs -text` to `.gitattributes` for each type. Linux tells `.MP4` from `.mp4`, so add both if your files use both. Choose types and no whole folders, because a run gets only a pointer for each file in Git LFS, and most runs cannot read a request that is stored there. Moving a type there later means rewriting the project's history. Hornbook's guide page "Storing media" (`guide/media-storage.md` in the `hb-guide` skill) helps you choose.
- **A run gets small pointer files in place of the media**, because the film profile sets `"lfs": { "runs": "pointers" }`. The film workflows fill in the files that they need. If one of the project's own checks reads media, name the files in `checkSetup` in `hornbook.json`, for example `["git", "lfs", "checkout", "--", "clips/c1.mp4"]`. Without a path, `git lfs checkout` copies everything back. To give every run all media again, set `"lfs": { "runs": "content" }` there. Both settings start with the project's next release, so run `hb build --bump patch` and `hb apply`, then commit and push what they changed. If `hb doctor` says that the session hook leaves out one policy line, leave it so: that last line explains the pointers to the steps of a run, and they do get it. If it leaves out more, shorten the project's own rules.
- Give every original that must stay out of Git a named place: the project's approved store or, if the project has none, Hornbook's own store. A git-ignored original in a worktree is deleted with that worktree. To use Hornbook's store, run `hb store put <file>` and write the printed hash in a committed text record. Run `hb store verify <hash>...` on those hashes before you remove a worktree or close a batch. This store is one copy on one computer, so it is no backup. If the project's Hornbook has no `hb store` command, keep the original and its worktree until the project has named a place for it. Updating Hornbook adds the command.
- Give people, costumes, props, vehicles, structures, locations, surroundings and scenes stable names. Reuse an ID across camera angles. A scene can have its own layout reference as well as links to the people and setting it uses. Distinguish an entity from a real file. An idea for a ship is not footage. Record a missing view as missing.
- For each retained reference give its purpose, source, applicable view, time, scale or weather, what to ignore and permitted use. A portrait can establish clothing without granting likeness or voice rights. Resolve consent, rights and actual bytes through the [manifest](../templates/asset-manifest.json) and use the [reference plan](../templates/reference-plan.json) for production. Unknown permission blocks that use. Keep research citations in `knowledge/` linked to the file, with no second media copy.

## One current choice and one log

The asset maker records the actual source, hash, evidence and candidates. The knowledge steward updates `assets/registry.json` or the existing equivalent after review. Keep one current choice per purpose. Append one compact change for a retained addition, replacement, correction or retirement. Include date, responsible person or role, ID, previous and new evidence or decision, and why. Use `none` for the first entry and `retired` for withdrawal. Correct mistakes with another entry. Reuse an equivalent existing log. No log for every scratch frame.

Before drawing the next scene, [inspect the previous ending and reuse its references](../../shot-previsualization/space.md#pick-up-where-the-last-shot-ends). Before switching a choice, trace the scenes using it and recheck the affected views, timing and contact. Hand off unresolved checks. Keep the exact source locator and hash in each selected edit. Never retarget an accepted cut to whatever is current today. Preserve originals, permissions, approved inputs, rejected attempts and required review evidence in their existing stores. Keep experiments in scratch. Avoid numbered working copies, per-scene duplicates and automatic cleanup.

## Try two scenes

This fictional example shows a small index after a change. The IDs `side-A` and `side-B` stand for retained source records, each with its own immutable file locator and hash. The current paths make browsing easy. The example grants no rights and contains no production media. Use it only if the project has no equivalent. The log starts at the illustrated change.

```json
{
  "items": [
    {"id":"ignite","kind":"scene","uses":["keeper","lever","room","storm","layout"]},
    {"id":"reset","kind":"scene","uses":["keeper","lever","room"]},
    {"id":"keeper","kind":"person","uses":["coat"]},
    {"id":"lever","kind":"prop","uses":["side"]},
    {"id":"room","kind":"place","uses":["tower","plan"]},
    {"id":"tower","kind":"structure","uses":["plan"]},
    {"id":"storm","kind":"environment","uses":["squall"]},
    {"id":"side","kind":"reference","path":"assets/sources/lever/side.png","current":"side-B","for":"Pivot height only. Ignore colour."},
    {"id":"plan","kind":"reference","path":"assets/sources/tower/plan.svg","for":"Room, access and windows"},
    {"id":"coat","kind":"reference","path":"assets/sources/keeper/coat.png","for":"Sleeves only"},
    {"id":"squall","kind":"reference","path":"assets/sources/storm/bay.jpg","for":"Dusk visibility"},
    {"id":"layout","kind":"reference","path":"assets/sources/ignite/view.png","for":"Camera position for ignition"}
  ],
  "changes": [
    {"when":"2026-04-10","by":"knowledge-steward","id":"side","from":"side-A","to":"side-B","why":"A side view resolves the pivot height for future shots."}
  ]
}
```

For this format the optional [read-only lookup](../../asset-production/trace.mjs) needs only Node. From the project root, substitute the installed skills path if different.

```sh
node .agents/skills/asset-production/trace.mjs assets/registry.json ignite
node .agents/skills/asset-production/trace.mjs assets/registry.json side
node .agents/skills/asset-production/trace.mjs assets/registry.json ignite reset
```

The first lists the scene's connected items. The second finds both `ignite` and `reset` through the lever and shows the change. Inspect both. To reopen the accepted ignition cut, follow its pinned `side-A` record and verify those bytes. Test `side-B` on the next reset shot. If the pivot jumps between shots, hold the new shot for continuity review. The lookup checks links and logged choices only. It never writes, opens media, verifies rights or approves a change.

Give the lookup two scene IDs in playback order to see their shared items, what appears only in each scene and the linked changes. Open the previous scene’s ending even if it is listed only there. An absent link does not mean that an object left the room. These lists describe the current catalogue. Check the original edit for the exact versions in use at the cut.
