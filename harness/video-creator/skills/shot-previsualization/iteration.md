# Replay one change in context

Keep both cuts, the question and the decision in the existing rehearsal task. For the [keeper's second cut](example.md#make-a-second-cut), ask whether the glove drives the lever. On the original 24 fps clock try B edit frames [65, 92), with the reach from 54 and enough of C to read the beam. Check 47/48 and 95/96 too. After a recut, map these events again. All ranges here count from zero and exclude the end.

## Try a smaller switch

Use Node 22+ and an installed FFmpeg with libx264rgb. Its `showinfo` filter must report each frame's presentation timestamp and duration. The exercise rejects a draft if that timing evidence is missing. In a local scratch folder, copy [iteration.mjs](iteration.mjs) and run this once with a new folder name.

~~~sh
node iteration.mjs take-1
~~~

Open the two MP4s named by `comparison.json` under `before.file` and `after.file` in a player that supports RGB H.264, such as ffplay. Play at 1×. The gold tick advances every frame, with a tall mark each second. Align both players at the second tall mark. Keep the report and these notes away from a fresh viewer.

| Rehearsal record | Example |
|---|---|
| Task and question | Switch study R1. Can a viewer tell what turns on the lamp? |
| Shot and source | S, 160 × 90 at 8 fps. Same script, first the gap, then `fixed: true` over scene [16, 20). Save the script revision and both attempt IDs. |
| Context | Scene [8, 32) becomes edit [0, 24). The hand approaches from the left. At 16 it should touch the button, drive it inward to 18 and follow its return. The lamp lights at 18. The hand withdraws after 20 and the lamp stays on. |
| Review marks | Loop edit [8, 12) with eight frames before and twelve after. Step across scene 15/16 and 19/20. Does the first cut leave daylight between hand and button? Does the repair remove it without a jump? |
| Intended generation clips | None for this exercise. In a film, separately record route, verified maximum duration, grouped views and in/out times per intended clip. Keep short actions short. Hold planning if the actual ceiling is unknown. A review mark never creates a request. |

Read `drawn` as scene frames. The first draw needs 24. The revision draws 16–19 and reuses 20 frames. `clean` draws all 24 anew and must match throughout, including both joins. Each export decodes back to its original RGB bytes. The first draft stays current until the clean decode and comparison both succeed. Then `shared` shifts the camera and reuses zero.

Compare `before.elapsedMs` and `after.elapsedMs` for time from starting each draw to switching the player on this machine. The second time includes the clean draw, encode, decode and comparison. Do not add `clean.elapsedMs` again. Encoding the whole replay and checking it can outweigh the drawing saved.

The optional caption “Ready” runs at edit [0, 0.75) seconds and stays in the report. Add the trim start only for posing. At 8 fps the trim adds one second, so scene frames 8 through 13 show an open mouth and 14 closes it. No speech or captions play in this visual study.

## Adapt the exercise

1. Reuse an accurate draft as it stands. Otherwise select the smallest useful interval and enough surrounding action to see why it starts and where it settles. If the renderer must simulate or rebuild a whole shot, give the frame count and estimated cost or unknowns before starting.
2. In a scratch copy change the scene range in `edit.contact` (try [17, 19] to leave two bad poses). The fixture only repairs the four gap frames. For another renderer replace the drawing with its direct frame call, such as `previs out.rgb frame 65` for the keeper, and use that source's dimensions, rate and edit map. Compare with a clean draw at identical settings.
3. Reuse only verified matching frames. The exercise keeps frames in memory and compares the grip per frame and shared revision labels across the trim. For real work include actual input content, renderer and settings, camera, props, scene, timing and caption revisions. Rebuild wherever dependencies change, including later simulation state and neighbouring blends. If unsure, expand to the whole affected shot.
4. Give each attempt fresh output and a unique ID. Require successful exit and the renderer's own completion record for that ID after final writes. A wrapper returning zero or finding files proves too little. Decode the entire candidate without dropping or duplicating frames. Check format, rate, exact count and content before switching the player. Here the encoder writes a `.done` marker and a same-folder rename updates `current.json` only after verification. Use one writer. On interruption or failure read that pointer, never the newest file. Keep the old movie and failed evidence. A lossy renderer needs its own comparison method.

## Watch before explaining

Follow the [first watch procedure](../film-framework/procedures/viewer-attention.md#test-a-first-watch). Screen privately before sharing even a title. Give each new independent viewer only one neutral playback with normal context, speech and explanatory captions hidden and meaningful signs intact. Ask what happened and what remains unclear. Save the first account, confusion and missing evidence before explanation or replay. Without a fresh watch mark it pending. Keep the director's informed comparison separate.

Link the two local files, timing, marks, observations and decision to the same task. If a rehearsal viewer is installed, open the verified pair there with matching in/out points. Otherwise use the local player. Widen to both joins at speed, then step through contacts.

For a carry or support change across a cut use [physical plausibility](../physical-plausibility/SKILL.md) and [storyboard and continuity](../storyboard-and-continuity/SKILL.md) together. [Follow the load](../film-framework/procedures/physical-plausibility.md#follow-the-action-across-a-cut) from approach through grip transfer, level change, release and exit. Locate feet and both ends against landmarks. Two good endpoints can hide a missing climb. Record the views and times, visible support and inference. For a hidden transfer record unresolved (UNCERTAIN), request an uncropped side view and withhold a pass.

Finish the [whole shot](../film-framework/procedures/whole-shot-review.md) and [assembled cut review](../film-framework/procedures/assembled-cut-review.md) with intended sound and captions. Keep scratch movies, marks, proxy assets and reports out of production inputs. This exercise authorizes no generation, upload or spending.
