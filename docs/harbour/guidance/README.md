# One boat, three ways to direct the same five seconds

[![Three moving sketches of a boat above their film versions, from a grey breaking wave to a red sunset](preview.webp)](three-ways.mp4)

**[Open the interactive comparison](index.html)** in your local copy of this repository. Open `index.html` in a browser with the media files in place. GitHub shows the HTML source. Try the timeline and frame buttons, then choose a visual style, direct the movement and set a cut. The page labels new combinations as unsent drafts. It works offline.

**[Play all three together](three-ways.mp4)**. Read each column from top to bottom. The upper picture shows the rehearsal. The lower picture shows what the AI model Seedance 2.6 made. AI also made the stills of the boat and the keeper, and all the sound. The same three takes play three times. Watch the boat first, then the hand, then the light.

**Visual detail** controls what you show the model. **Choreography** controls how precisely you describe the camera, movement and timing. Here each column pairs one choice of each.

A small red fishing boat is lost in open water. Cut to the keeper. The turquoise glove has to reach the amber handle, grip it and pull. Only then should the lighthouse beam sweep through the mist. Those facts stay in all three prompts.

| Detail + choreography | What the model saw | What we asked it to do | Original with its own sound |
|---|---|---|---|
| Wireframe + Loose | [Seven held line drawings](loose-guide.mp4) and no stills | “Invent the camera positions and spacing.” [Full prompt](loose.txt) | [Play Loose](loose.mp4) |
| Shaded + Guided | [Moving shaded shapes](guided-guide.mp4) and no stills | “Let a wave lift the bow and let it drop back.” [Full prompt](guided.txt) | [Play Guided](guided.mp4) |
| Rich + Close | [Colour rehearsal](../../harbour-rehearsal.mp4) plus stills of the [boat](../../harbour-approach.webp) and [keeper](../../harbour-switch.webp) | “Cut at three seconds.” Keep the hand on the knob through one arc. [Full prompt](close.txt) | [Play Close](close.mp4) |

## What changed on screen?

- **Wireframe** puts a wall of spray between us and the boat. For a moment it almost disappears. The camera shows the keeper from the hood down to the rail.
- **Shaded** gives the boat a gold sky and a dark hull. You can see the keeper reach, pause and pull in a wider view than Rich.
- **Rich** leaves more sea around the boat and brings us right up to the glove. The sunset and scarf resemble the stills. Look carefully at the end. The beam starts while the handle is still moving.

**The pictures changed more than the timing.** Wireframe and Shaded both switch to the keeper at 3.00 seconds. Rich switches one frame earlier at 2.96 seconds. If the light must wait for the lever to stop, check that moment frame by frame before accepting a take.

In our first test all three prompts used the same colour rehearsal and two stills. The pictures looked very similar and the cuts were within one frame. For this comparison we kept that Rich take and made new Wireframe and Shaded takes with different rehearsals and words. The two shorter guides run for five seconds. Rich received the full eight seconds with instructions to use only the first five and leave out the port. No boat or keeper identity had to match an earlier scene in this exercise.

These are individual examples. We changed several things together and had no control over the model's random seed. We cannot tell which change made the biggest difference or promise another run will behave the same way.

## What you hear

The comparison uses one **local sound mix** made from the [earlier harbour film](../harbour.mp4). Listen to the separate originals to judge the model's sound. The first Guided and Close takes shared the same colour guide and had an underwater bubbling sound. The new Shaded take still has a squeak by the lever. We kept each original intact.

All three results came back at 1280 × 720, with 121 pictures at 24 frames per second. Each plays at its original size and speed inside the comparison. The top row shows 120 rehearsal frames and holds the last one for a single extra frame. We added labels and encoded the comparison separately. The original files above have no added graphics, edits or replacement audio. Each still holds the signed record of the services BytePlus and ElevenLabs. It says that AI made the clip, and it names Eleven Labs Inc. as the author.

## Try the choice offline

From the repository root with Node.js 22 or later, run any of these commands. They read the [shot instructions](shot.json) and [list of files](inputs.json), verify the files against their recorded fingerprints and print the selected video, ordered stills and prompt. Nothing is sent or billed.

```sh
node harness/video-creator/skills/shot-previsualization/previs-guide.mjs docs/harbour/guidance/shot.json --inputs docs/harbour/guidance/inputs.json --detail wireframe --choreography loose
node harness/video-creator/skills/shot-previsualization/previs-guide.mjs docs/harbour/guidance/shot.json --inputs docs/harbour/guidance/inputs.json --detail shaded --choreography guided
node harness/video-creator/skills/shot-previsualization/previs-guide.mjs docs/harbour/guidance/shot.json --inputs docs/harbour/guidance/inputs.json --detail rich --choreography close
```

Try changing only `--choreography close` to `--choreography loose` in the last command. Rich keeps both stills while the model gets more freedom. You can also add `--camera loose --motion close` to the middle command. The wording changes and the shaded rehearsal stays selected. Check that the selected file actually shows the movement you want. The assistant must still review every attachment and its role before sending it.

To [change when the scenes happen](../../../harness/video-creator/skills/shot-previsualization/guidance.md#set-required-scene-times), copy the shot instructions into a scratch folder and add the following field inside the JSON object. Use the copy as the first argument with the same list of inputs. This unsent example asks for a cut at 2.5 seconds while keeping the original reference interval.

```json
"scenes": [
  {"end": 2.5, "action": "The red boat pitches alone in open water."},
  {"end": 5, "action": "The keeper grips and pulls the lever. Only then does the beam appear."}
]
```

The harbour films, their pictures and their sound are not under the MIT License. [The licence section](../../../README.md#license) says what you may do with them.

[Make the rehearsals](../../../harness/video-creator/skills/shot-previsualization/input-passes.md) · [Choose guidance for your own scene](../../../harness/video-creator/skills/shot-previsualization/guidance.md) · [Back to the movie harness](../../../README.md)
