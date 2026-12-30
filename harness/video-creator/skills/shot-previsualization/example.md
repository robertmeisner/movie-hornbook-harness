# A keeper starts the beacon

Try this in a fresh local folder outside the movie checkout. Inspect and copy only [previs.cpp](previs.cpp) there. It draws a perspective study in metres, with simple projected shapes in far-to-near order. The blue-green hand is the important contact. Look at individual frames before investing in detail.

[Check local tools](../film-framework/first-session.md#check-local-tools) first. If C++17 is unavailable, propose writing a Rust version. Only C++ sources are included. Start with `previs keys.rgb keys`, then support `frame N` and `full`. For the boat scenes preserve both `harbour` modes. Keep the same filenames, packed 384×216 RGB24 frames, 24 fps clock, direct-frame comparison and `film-previs` checks. Replace only the build commands once the Rust source exists. Skip FFmpeg steps if unavailable.

## Show three pictures first

With a C++17 compiler and FFmpeg already available, run the following in a POSIX shell. For MSVC use a developer prompt and `cl /nologo /EHsc /std:c++17 /O2 previs.cpp /Fe:previs.exe`, then use `previs.exe` in place of `./previs`. In PowerShell, use `.\previs.exe`.

```sh
g++ -std=c++17 -O2 previs.cpp -o previs
./previs keys.rgb keys
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 384x216 -framerate 24 -i keys.rgb -vf tile=3x1 -frames:v 1 board.png
```

Open the board. Read the geography, the grip and the lit tower from left to right. These are edit frames 24, 72 and 120, each local frame 24. If asked to pause for approval, show this board and stop. A good board alone says nothing about the motion.

## Inspect the action

```sh
./previs contact.rgb frame 65
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 384x216 -i contact.rgb -frames:v 1 contact.png
./previs harbour.rgb full
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 384x216 -framerate 24 -i harbour.rgb -c:v libx264 -crf 15 -pix_fmt yuv420p harbour.mp4
```

The movie is silent. The working sequence contains 144 frames, 35,831,808 bytes. At 24 fps the cut points are 2 s and 4 s. In shot B the hand reaches from local frame 6, contacts at 17 (edit 65), pulls until 36 (84), and starts letting go at 43 (91). The beacon depends on the lever angle. Check both sides of each cut, the hand's attachment and the beam's travel in shot C. Scrub or step through the source as well as playing the encoded preview. A direct frame N should exactly match the 248,832 bytes starting at N × 248,832 in the full sequence from the same build.

## Inspect the shot clock

Save this text as `previs.json` beside `harbour.rgb`. From that folder run `node "/absolute/path/to/film-local/run.mjs" film-previs . views`. Use the actual installed script in `.archon/workflows/hornbook/film-local/` or the harness source under `harness/video-creator/workflows/film-local/`. Use a new output name each time.

```json
{"width":384,"height":216,"fps":24,"frames":144,"source":{"path":"harbour.rgb"},"shots":[{"id":"A","frames":48},{"id":"B","frames":48,"key":24},{"id":"C","frames":48}]}
```

Open `views/report.json` and the nine PNG files. Check frames 0, 24 and 47 for A, 48, 72 and 95 for B, and 96, 120 and 143 for C. Compare 47 with 48 and 95 with 96. Confirm the local key in B maps to edit frame 72. If a silhouette hides the grip, try another local key. Use the actual informative frames for the [production handoff](handoff.md).

Does the tower keep its place when the camera moves close to the lever and returns? Check the wide views and the camera positions in the source. When a close view leaves the tower outside the picture, its position in that view is unconfirmed. This switch study has no crew reaction. For a rescue, rehearse the point and the view ahead as well. Use the [C++ direction check](../film-framework/procedures/sightlines.md) and inspect the moving pictures between the saved frames.

## From three layouts to three stills

The six-second rehearsal above shows just the keeper's scene. For a short story around it, open with a red boat lost at sea and finish with the boat in shelter. A **layout** is a rough picture that says where the camera and objects go. Start with three still pictures. Once those work, animate the two boat scenes and insert the shot of the keeper.

Copy [harbour.cpp](harbour.cpp) into the same scratch folder as [previs.cpp](previs.cpp). With the previous compiler and FFmpeg, use fresh filenames. These steps run locally and stop before sending anything.

```sh
g++ -std=c++17 -O2 harbour.cpp -o harbour
./harbour outer.rgb
./previs switch.rgb frame 72
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 384x216 -framerate 24 -i outer.rgb -frames:v 2 outer-%d.png
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 384x216 -framerate 24 -i switch.rgb -frames:v 1 switch.png
```

Open the three PNGs in the order below. The outer drawings are frames 0 and 1 of a pair, not a timed sequence. The middle image is frame 72 of the rehearsal, one second into shot B. If you also ran `film-previs` above, compare it with the extracted B image. A hand on a lever in a still cannot show which way the lever moves.

| Scene and attached layout | What the image must preserve | What to check in motion |
|---|---|---|
| 1 · `outer-1.png` | Small red fishing boat facing right, alone against an empty horizon. | The boat rises and settles with the waves. Keep land and the lighthouse out of view. |
| 2 · `switch.png` | Keeper left, glove closed around the handle, fixed pivot below. | The grip stays attached as the lever rotates left. The light follows the pull. |
| 3 · `outer-2.png` | Later, inside the harbour. Lit tower left, boat right, line to the pier. | The line stays attached and the boat settles in sheltered water. |

Use the [handoff](handoff.md) before either generation step. For each authorized still, attach **only its own layout** for composition. Add any separately qualified appearance references in their own roles. For the middle image try “Keep this side view and the grip above the pivot. Replace the simple shapes with a keeper in rain gear on a wet pier at dusk. Keep the glove wrapped around the handle.” The words describe the change. Verify the actual image input too.

Put each result next to its layout. If the glove floats above the handle, hold the image and fix that problem before animating. If the boat changes shape between scenes, check both against the same approved boat reference. Record the layout, exact returned image, comparison and decision in the existing job. Keep unused attempts separate.

## Add motion to the three scenes

Use the same scratch folder. If you haven't made `harbour.rgb` yet, run `./previs harbour.rgb full` once. The command below joins 72 frames of rough water, the 48 frames of shot B from the keeper rehearsal and 72 frames inside the harbour. The two cuts land at 3 and 5 seconds at 24 frames per second. The last cut skips the journey into port. A continuous journey would need its own plan.

```sh
./harbour outer-motion.rgb motion
node -e "const fs=require('node:fs'),size=384*216*3,sea=fs.readFileSync('outer-motion.rgb'),pier=fs.readFileSync('harbour.rgb'),film=Buffer.concat([sea.subarray(0,72*size),pier.subarray(48*size,96*size),sea.subarray(72*size)]);if(film.length!==size*192)throw Error('length');fs.writeFileSync('rescue.rgb',film,{flag:'wx'})"
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 384x216 -framerate 24 -i rescue.rgb -vf scale=1152:648:flags=neighbor -c:v libx264 -threads 3 -crf 15 -pix_fmt yuv420p -movflags +faststart harbour-rehearsal.mp4
```

In the POSIX shell you can also use the short form below in place of the Node command. Both produce the same raw frames. Use a fresh folder so you never overwrite earlier work.

```sh
(set -C
  { dd if=outer-motion.rgb bs=248832 count=72
    dd if=harbour.rgb bs=248832 skip=48 count=48
    dd if=outer-motion.rgb bs=248832 skip=72 count=72
  } > rescue.rgb)
```

Play `harbour-rehearsal.mp4`. Check the moving boat, the moment the glove reaches the lever, the direction of the pull and the light after the cut. For a local timing check, use the [same command as above](#inspect-the-shot-clock) with a fresh output folder and this `previs.json` in a new input folder with `rescue.rgb`.

```json
{"width":384,"height":216,"fps":24,"frames":192,"source":{"path":"rescue.rgb"},"shots":[{"id":"approach","frames":72,"key":36},{"id":"switch","frames":48,"key":24},{"id":"safe","frames":72,"key":36}]}
```

Compare extracted frames 36, 96 and 156 against the three original layouts. The keeper's local frame 24 was frame 72 in the six-second study and is frame 96 here. The selected frame stays the same even though the cut moved.

## Send one coherent movie request

If the owner wants the moving rehearsal and all three realistic images in one generation, verify the chosen tool accepts that combination. Stop before sending anything if it cannot, if a reference is missing or if the cost falls outside the approved plan. A video input can change the price. Check permission for the recipient and any file hosting too.

| Actual input | What it directs | What to keep out |
|---|---|---|
| Video 1 · eight-second rehearsal | Length, camera side, two cuts, direction of travel and lever movement | Flat shapes, placeholder colours and simplified water |
| Image 1 · approach | Boat, weather, empty sea and first composition | Any sign of shore |
| Image 2 · switch | Keeper, glove, knob and pivot | A hand frozen in one pose |
| Image 3 · shelter | Lit tower, tied boat and calm water after the time cut | A light that comes on during the opening |

Use the tool's real reference fields. Keep the clean layout PNGs with the still requests. For the movie, map one motion reference and three image references to the exact approved media. Check the bytes or the returned asset IDs, roles and order in the final request. A filename in a prompt cannot supply a missing attachment. A temporary download link must deliver the intended file and remain available long enough. Keep private links and credentials out of the project.

Try this direction after matching the labels to the actual tool. This example keeps the music separate. If the owner explicitly requests music from the video model and the project permits it, replace the last instruction with the intended cue, keep the click audible and listen for both.

> Follow video 1 for movement and cuts. Use images 1, 2 and 3 for the look of the three shots in order. The boat pitches in rough water with no land or lighthouse in sight. Cut to the keeper reaching for the lever and pulling it left around the fixed pivot. Cut forward in time to the same boat tied up safely, with the lighthouse shining. Let the sound go from surf to the switch clicking to gentle water. NO BACKGROUND MUSIC.

Review the one returned file against the plan. Check before, during and after contact, both sides of each cut and the final hold. Listen separately. Note actual timing, any missing action and any change to the boat or tower. Preserve the original and the job receipt. A failed check leads to a decision about the cause and next step. It never grants another paid attempt.

## Make a second cut

[Replay one contact in context](iteration.md) to compare a change with the previous playable draft.

- Change only `cameraTravel` from 0.85 to 0.3 to reduce parallax in A. Keep the same timing. Compare the last frame of A and the cut into B. Changing `coat` instead tests contrast.
- For an extra half second on C at fixed runtime, set `intro=36` and `ending=60`. Leave `action=48`. Rebuild in another scratch directory. Update the JSON shot lengths to 36, 48, 60. The second cut moves to 3.5 s, contact to frame 53, and the new default keys are 18, 60 and 114. Recheck all dependent cues, stills, joins and reference pins.
- To restage the switch, change `pivotX` in small increments. Keep the grip within reach of two 0.32 m arm segments. The example uses a planar elbow solve, a level camera, painter's order and simplified collisions. Check reach, near-plane crossings and drawing order after every geometry change. Use a rigged scene for moving joints in depth.

Keep editable source and settings for the chosen version. Recreate raw previews locally and keep the selected evidence under the production's existing retention rules.
