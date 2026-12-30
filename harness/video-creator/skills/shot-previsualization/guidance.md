# What should the model see and how closely should it follow the plan?

Choose **visual detail** for the files and **choreography** for the directions. Start with **Shaded + Guided** unless the project or shot says otherwise. Any pairing works if the guide supports the action. Neither control guarantees frame matches.

The rule for the first rehearsal serves the person who watches it. Wireframe, Shaded and Rich choose files for a video model.

## Choose detail for the first rehearsal

The decision the viewer has to make settles the detail. Before drawing, name that decision, the visible details it needs and the playback size.

1. **Start with a quick blocking pass.** A cut asked for only to judge timing or staging, even a full cut, may stay in plain blocks. “Does the light come on too long after the pull?” needs a hand, a lever and a lamp that turns from dark to lit.
2. **Show what a look depends on.** When the viewer must judge a look, a mood or a reveal, the first cut shown for that decision shows the deciding detail at playback size, or says that the look is still undecided. “Does the cracked lamp glass come as a surprise?” needs a crack you can recognise in the whole frame at that size. Detail only the shots that decision needs.
3. **Say which parts are still placeholders.** Keep the rehearsal local, editable and without AI generation.

## Choose visual detail

| Detail | What to show | What to watch for |
|---|---|---|
| Wireframe | Hold a few key poses. Strip scenic detail, textures and optional marks. | Copied lines, frozen poses or jumps |
| Shaded | Move simplified shaded shapes through the action. | Proxy colours or unreadable contact |
| Rich | Show detailed colour motion. Add qualified appearance stills as needed. | Copied illustration style or a still forcing the wrong pose |

Change the actual video when changing detail. Review each still afresh. A strong still can defeat a spare guide. A motion study can use just the guide at any detail if no still is required. Keep all required identity, visual and voice coverage. Hold if a necessary replacement is missing.

## Choose choreography

- **Loose** leaves optional gestures, framing and rhythm to the model.
- **Guided** gives one broad cue each for the camera, action and timing.
- **Close** adds specific directions from the rehearsal such as the arc of a handle or when the camera settles.

For example, use Wireframe + Close to direct a precise lever pull without prescribing the look of the room. Use Rich + Loose to show the harbour in colour while leaving the camera free. Even with Loose directions, a detailed video can strongly influence the take. For exact frames or measured paths, use a controlled render or local edit and verify it directly.

## Select real files offline

Use Node 22 or later. [Prepare three passes](input-passes.md) of the same action. Watch each file and check duration, frame rate, aspect, interval, sound and causal order. A re-encode can change a hash without changing the picture. Reject lookalike copies. For [lever.json](lever.json), each guide must show the keeper from 3 to 5 seconds. Adjust the shot range in a scratch copy if your sources use a different clock.

In scratch, save this example as `INPUTS.json`. Replace each placeholder with the full SHA-256 of the inspected file, for example from `Get-FileHash -Algorithm SHA256 wireframe.mp4` or `sha256sum wireframe.mp4`. File paths are relative to the manifest and may use `../`. Use trusted local files only. List stills in binding order. Empty image lists here assume no mandatory stills for those passes.

```json
{
  "wireframe": {
    "video": {"file":"wireframe.mp4","sha256":"WIREFRAME_HASH"},
    "images": [],
    "exclude": "Ignore wire lines, pose holds and guide sound.",
    "looseExclude": "Ignore wire lines, pose holds and guide sound. Invent natural movement between poses."
  },
  "shaded": {
    "video": {"file":"shaded.mp4","sha256":"SHADED_HASH"},
    "images": [],
    "exclude": "Ignore simplified shading, proxy colours and guide sound."
  },
  "rich": {
    "video": {"file":"rich.mp4","sha256":"RICH_HASH"},
    "images": [{"file":"keeper.png","sha256":"KEEPER_HASH"}],
    "exclude": "Ignore the drawing style and guide sound. Use Image 1 for the keeper's appearance."
  }
}
```

From this skill folder substitute the actual manifest path. The first two commands keep the same guide and change the choreography. The third keeps Close directions and changes the files. The fourth frees just the camera.

```sh
node previs-guide.mjs lever.json --inputs /scratch/INPUTS.json --detail wireframe --choreography loose
node previs-guide.mjs lever.json --inputs /scratch/INPUTS.json --detail wireframe --choreography close
node previs-guide.mjs lever.json --inputs /scratch/INPUTS.json --detail rich --choreography close
node previs-guide.mjs lever.json --inputs /scratch/INPUTS.json --detail rich --choreography close --camera loose
```

Check the resolved `detail`, `video`, ordered `images`, `choreography`, per-axis `levels` and `prompt`. Keep each input's `exclude` neutral about choreography. It replaces the shot's entire `exclude`. Optional `looseExclude` replaces it only when camera, motion and timing are all Loose and there are no scenes. Repeat mandatory exclusions in both. Check the actual reference labels.

All three videos must exist and have distinct verified hashes. Hold on missing files, duplicate guides, invalid data or a hash mismatch. Check each listed image too. Never silently substitute the last take's inputs. The selector checks files locally. It cannot judge content, qualify references, trim, upload or approve them. Use the [handoff](handoff.md) before generation.

## Set required scene times

In a scratch copy of [lever.json](lever.json), add this optional `scenes` field alongside `range`. This example uses seconds 3 to 5 of the guide for a two-second result.

```json
[
  {"end": 0.8, "action": "Show the glove closing around the knob. Keep the lamp dark."},
  {"end": 2, "action": "Pull the lever around its fixed lower pivot. Only then let the lamp light."}
]
```

Set `scenes` to the array above. Each action takes one line. The output starts at zero. The first scene runs to 0.8 seconds and the next from 0.8 to 2. Each end must increase. Check the final end against the requested output duration and audio. Changing the source `range` never moves these boundaries. Required actions and boundaries take precedence over softer directions even on Loose. Keep the shot's timing cue and detail fields. With scenes, the tool uses the scene windows and directs rhythm within them instead of printing those optional timing cues. Check the actual cut and action in the returned file.

## Save choices or reuse an older draft

For a motion change, [check frame reuse and replay the joins](iteration.md) before choosing a guide.

Set `detail` and `choreography` on the shot to save them. Explicit detail requires `--inputs`. The older `--level` option or shot `level` sets a starting pair. Loose means Wireframe + Loose, Guided means Shaded + Guided and Close means Rich + Close. The command's `--level` wins over saved `level`. Independent shot choices then replace their halves of that pair, followed by `--detail` and `--choreography`. Older manifests can use all three keys `loose`, `guided`, `close` together in place of the three detail names. Do not mix naming schemes.

Use `--camera`, `--motion` or `--timing` to override one direction without changing files. A saved `"overrides": {"motion": "close"}` keeps motion Close across choreography changes. A command option wins over the saved axis. Use `--motion inherit` to follow the current choreography for this preview. Remove the saved override to persist that choice.

## Compare the wording before spending

Without `--inputs`, the older commands below remain useful for comparing words. Run them from this folder with Node 22 or later. They read no media and supply no selection for generation.

```sh
node previs-guide.mjs lever.json --level loose
node previs-guide.mjs lever.json --level guided
node previs-guide.mjs lever.json --level close
node previs-guide.mjs lever.json --camera loose --motion close
```

All four drafts keep the same rule. The glove grips the knob before the lever turns on its fixed lower pivot. The light comes on only after the pull. The motion sentence changes.

| Level | Motion direction |
|---|---|
| Loose | Let the performers find their own gestures and paths. |
| Guided | Follow the broad idea. The keeper reaches out and pulls the knob towards their coat. |
| Close | Follow the rehearsal closely. The keeper reaches out and pulls the knob towards their coat. Follow the knob in a single arc from screen right to left with the hand wrapped around it. |

The mixed command keeps the close motion sentence, leaves the camera free and asks for a brief pause before the pull. If a direction such as “screen right to left” requires a particular side of the action, the free camera must still respect it. Remove a conflicting optional detail or choose a compatible view before use.

## Apply it to a real shot

1. **Separate requirements from preferences.** In the existing [reference plan](../film-framework/templates/reference-plan.json) identify the exact moving guide, revision, hash and interval. Keep approved dialogue, identities, safety, contact, continuity and any essential timing or camera constraints fixed. Exclude proxy graphics, markings, defects, temporary voices and unapproved appearance. If the guide contradicts a required fact, fix the guide or hold for a decision. A stronger prompt cannot reconcile contradictory inputs.
2. **Record both choices.** Keep the resolved detail, choreography, exceptions and any required windows beside the shot in the existing job. Keep the prior version for comparison. No new project file is required.
3. **Draft locally.** Follow the table by hand or copy [lever.json](lever.json) to scratch. Replace the shot name, the planned reference label and the start and end in seconds on the source video. The interval describes the reference, not the output length. Write the non-negotiable facts in `keep` and unwanted influences in `exclude`. For each aspect give a broad `cue` and a compatible extra `detail`. Each text field takes one line. The tool checks the structure, not the meaning, source length, rights or binding.
4. **Compile the selection.** Use the selected files and `prompt` together. Keep draft headings out of the model prompt. Fold the camera direction into `camera` and movement and timing into `actionAndPhysics` in the [scene-video plan](../film-framework/prompts/README.md). Preserve exact speech and sound rules. Carry the current guide label, interval, requirements and exclusions once. Remove stale labels and check the whole request for contradictions.
5. **Check the actual inputs.** Follow [the handoff](handoff.md). A label in a preview does not attach a file or trim it. Verify the approved clip, interval, actual slot, stills, limits and supported combination. If the motion input is essential and cannot be supplied, hold. If it is optional and omitted, remove the video label, range and every instruction to copy an absent reference. Write the essential action directly and record the omission. Never invent a strength parameter. Check any real provider control independently. Recheck the changed request and permissions before upload, spend or retry.
6. **Compare and decide.** Keep the original result. Compare the chosen features, actual sound and the joins on both sides against the [shot review](SKILL.md#5-compare-the-returned-shot-and-decide). If a face looks frozen but the lever moves correctly, relax only the unwanted performance direction. If a path drifts, tighten the motion cue. If the action itself is wrong, diagnose the source and binding first. A change of direction never excuses lost contact, wrong dialogue or a broken cut.

For several shots in one request, draft each against its own source interval and combine them in story order. Keep shared requirements once and check that each instruction applies only to its intended shot.
