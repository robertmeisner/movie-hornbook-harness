# Change the keeper, keep the wave

A wave swallows the boat. We wait until the boat reappears, then cut to the keeper. Which view makes it easier to understand what turns on the light?

[First cut](first.json) and [closer view](closer.json) are two small lists of editing decisions. Both use the same three seconds of the [boat](../guidance/loose.mp4). The first adds two seconds of the [keeper reaching](../guidance/guided.mp4). The revision uses the [closer view of the glove](../guidance/close.mp4) for those same two seconds. Each list gives a reason for every choice.

## Ask an assistant

> Cut from the boat to the keeper. Let me see the boat come back out of the spray. Then give me a second version with a better view of the hand. Keep the wave and total length exactly the same. Work locally and show me the join before adding sound.

## Try it yourself

Use Node.js 22 or later, FFmpeg with libx264 and ffprobe. Start at the root of a downloaded copy of this repository. Choose two new folders outside the checkout. The commands below put them beside it. They read local files and make **silent picture previews**. No account or model is involved.

```sh
node harness/video-creator/skills/edit-and-conform/rough-cut.mjs docs/harbour/edit/first.json --preview ../lighthouse-first
node harness/video-creator/skills/edit-and-conform/rough-cut.mjs docs/harbour/edit/closer.json --compare docs/harbour/edit/first.json --preview ../lighthouse-closer
```

Open `preview.mp4` in each folder. Open its `review.json` to see which part of each source made it into the cut. For a report without creating a movie, leave out `--preview` and the folder after it. Use fresh output names for another run.

| What to check | First cut | Closer view |
|---|---|---|
| Output frames 0 through 71 | Boat from frame 0 | Same boat and timing |
| Output frames 72 through 119 | Keeper from frame 72 | Keeper from frame 71 |
| Overall length | 120 frames, five seconds | 120 frames, five seconds |

The closer camera starts on the keeper one frame earlier in its source file. Using frame 72 for both would lose the start of the second performance. The `out` number is the first frame left out, so `71` through `118` is written as `"in": 71, "out": 119`.

## Make the choice

Pause on either side of the three-second cut. The wide view keeps the grey weather. The close view makes the fingers easy to read, but the sky jumps to sunset and the light starts before the lever settles. Keep the wide view if the weather and cause of the light matter more. A clean file check cannot decide that for you.

For your own film, ask the assistant to show the two strongest moments and explain the trade-off before cutting. Keep the original audio. Check speech, music, effects and rights separately before finishing the edit. The [first-cut guide](../../../harness/video-creator/skills/edit-and-conform/rough-cut.md) explains how to work from your own files and hand off to the [full edit and sound review](../../../harness/video-creator/skills/edit-and-conform/SKILL.md).

AI made the clips of this exercise. The harbour films, their pictures and their sound are not under the MIT License. [The licence section](../../../README.md#license) says what you may do with them.
