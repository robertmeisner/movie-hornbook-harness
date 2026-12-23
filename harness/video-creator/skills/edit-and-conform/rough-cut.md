# Make a first cut from local footage

**First task.** Pick two moments that tell a short story. Show why the second follows the first. Replace just one take. [Compare the cuts](../film-framework/procedures/viewer-attention.md#choose-between-cuts) against what the viewer should take away, what keeps them watching and what each version loses. Keep both plans so the editor can go back.

## Find the useful moments

Open the approved local originals read-only. Confirm the job, source revision, permitted use, review holds and any fixed dialogue or action. Watch each take at normal speed with its own sound before trimming. If you cannot hear it, flag listening as pending and leave speech decisions open.

Log **selects**, the useful stretches, in the existing edit notes. Give each a source and take ID, frame range, speaker and exact words if any, visible action or reaction, and one reason to keep or question it. Note a little usable material on both sides for later trimming. Skip a full transcript unless needed.

For example, a note might read “Kitchen, take 3, frames 80–143 inclusive. Mina says ‘I already have the key.’ Sam looks at the empty hook during the pause. Keep through the glance. Take 2 cuts away before we see what he noticed.” In the plan that range ends at 144.

- **Compare the same beat.** Line up retakes on a spoken word, contact or glance. Which one makes the cause visible before the effect? Does the listener register the news before moving? Check what the next shot needs from the last frame.
- **Listen through the pause.** Try the cut before and after the reaction. Keep a breath that changes the meaning or gives the viewer time to understand. Trim dead time only after checking both sides. A shorter take can lose the answer in a face.
- **Protect the line.** Mark the whole utterance including the first consonant, last syllable and overlapping reply. Keep the approved wording, speaker, order and meaning. Never splice fragments into a new claim. If a reaction should appear under a continuing line, record the intended sound overlap for conform. This helper cuts pictures only.

## Check the files

Use Node.js 22 or later, ffprobe and FFmpeg 6 or later with libx264. Run locally in fresh scratch space. Use only trusted media and keep files stable throughout. Check for the installed tools before starting. The [helper](rough-cut.mjs) makes straight cuts at the original size and rate. It does not fetch files, repair footage or mix sound.

Use short local MP4 files with one progressive H.264 video stream, yuv420p, zero start, no rotation and square or unspecified pixels. Within a plan match dimensions, time base and constant frame rate. Supported rates are 24, 25, 30, 50, 60, 24000/1001, 30000/1001 and 60000/1001 frames per second. Decoded frame metadata must fit in 32 MiB per clip. If a clip fails or a cut needs a dissolve, speed change or sound edit, hold that step and use the project's approved editing route. Never overwrite or silently convert a source.

## Try two shots

For the optional harbour exercise, copy the three original takes `loose.mp4`, `guided.mp4` and `close.mp4` from the demonstration's `docs/harbour/guidance` into scratch. Demo media are separate from the installed skill. With your own footage substitute real paths, hashes, ranges and observations. No project folder layout is required.

Save this as `first.json` beside the clips. Count from frame zero. Include `in` and stop just before `out`. The boat uses frames 0 through 71. The keeper uses 72 through 119 from a different take.

```json
{
  "cuts": [
    {
      "id": "boat",
      "file": "loose.mp4",
      "sha256": "5ba0c27459fcb1a27d0f5da3dd936b9578238a61bf252ae133869e0fd263d0bf",
      "in": 0,
      "out": 72,
      "why": "The spray nearly hides the boat. Show why the light matters."
    },
    {
      "id": "keeper",
      "file": "guided.mp4",
      "sha256": "06abb1f3b8370880d875ac010ea051e9daaaaa3c904e7b1ae102d300aaa136b4",
      "in": 72,
      "out": 120,
      "why": "Give the viewer room to see the reach and pause before the pull."
    }
  ]
}
```

Keep these fields only. Use a unique case-sensitive ID for each cut with characters from `A–Z`, `a–z`, `0–9`, hyphens or underscores. Keep that ID when changing takes. Give each choice a one-line reason. Use whole frame numbers. Point to regular local files without symbolic links. Write media paths relative to their own plan with forward slashes even on Windows, including `../` for a neighbouring folder. Use the full SHA-256 of each original. For example, run this from scratch and check the result against the approved record.

```sh
node -e "const h=require('node:crypto').createHash('sha256'); require('node:fs').createReadStream(process.argv[1]).on('data',b=>h.update(b)).on('end',()=>console.log(h.digest('hex')))" loose.mp4
```

Replace the script path below with the path to the helper beside this guide. Run the first command to check the plan and print the source map. Request a preview only after inspecting that map.

```sh
node "/path/to/rough-cut.mjs" first.json
node "/path/to/rough-cut.mjs" first.json --preview review-a
```

Each output folder must be new, under an existing parent. Relative output paths start at the working directory. On error, read the failure, check the exact files and leave partial results out of review. Use a fresh name after correcting the cause. Never update a hash just to pass a check.

## Change one thing

Copy `first.json` to `closer.json`. Replace only the second object with this one. The closer view starts one source frame earlier. Both versions give the keeper 48 frames.

```json
{
  "id": "keeper",
  "file": "close.mp4",
  "sha256": "ba669c185d158f602b2fbacad765503d7cea7dc7c31acf46ff31177ca8b744bb",
  "in": 71,
  "out": 119,
  "why": "Try a closer grip. Check whether the beam starts too early."
}
```

```sh
node "/path/to/rough-cut.mjs" closer.json --compare first.json --preview review-b
```

Read the printed JSON or `review.json` in the preview folder. Keep both plans and their sources available. Use the same frame rate in both plans so each frame number refers to the same point in time. Follow each cut from source `in` and `out` to timeline `start` and `end`, again with exclusive ends. Look for added, removed and changed cuts. A reordered cut changes position among retained IDs. A shifted cut starts at a different timeline frame, even when only an earlier shot was trimmed. Here only `keeper` should change. Both pictures should run 120 frames at 24 fps with the join at frame 72.

## Watch and hand back a decision

Play both **silent** `preview.mp4` files at speed. Step across frames 71 and 72, then scrub through grip, pull and light. The cut changes location. Check that the story connects the two views and that the weather and light fit. For continuous action check direction, position, holder, contact and momentum. Revise if an action repeats, an object jumps, a response arrives before its cause or the cut loses a meaningful pause.

Explain the trade-off with a frame or time. For example, if the closer shot reveals the grip but lights the beam during the pull, prefer the wider view **only if** it preserves the required order. If neither works, report the missing beat. Keep the original plans and change only the affected choice in a new revision. Recheck both joins and anything moved downstream.

Return the preferred plan, source map, preview, comparison, unresolved issues and rollback choice in the existing job. Keep approval with the assigned decision maker. A silent preview cannot establish dialogue, sync or sound continuity. Listen to the originals, carry good native sound forward and transfer source ranges, sound overlaps and planned cues to the [edit decision list](../film-framework/templates/edit-decision-list.csv). Follow [Edit and conform](SKILL.md) for rights, qualified sources, the sound-source check, final assembly, full playback and independent review. Keep the preview out of final delivery.
