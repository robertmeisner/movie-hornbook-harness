# Give the model a different rehearsal

Use this exercise when a detailed reference keeps producing the same framing even after you loosen the prompt. Make the action readable first. Then decide which decisions the model can make for itself.

Here a fishing boat rides a swell. At three seconds we cut to a keeper reaching for a lever. The hand closes before the lever turns. The beam appears at the end. Three rehearsals describe this same story.

Choose **visual detail** for the video and **choreography** for the directions separately. Pair Wireframe with Close to specify the lever pull, or Rich with Loose to leave camera placement open. See [how to choose both](guidance.md).

| Visual detail | What you send | What to check in the result |
|---|---|---|
| Wireframe | A line drawing of the boat in three positions, then four held poses of the keeper. | Ask for continuous live action. Watch for frozen poses and drawn lines. |
| Shaded | Simple shaded shapes moving at 24 frames per second. | Check the boat against the waves and the fingers against the handle. |
| Rich | The full-colour moving sketch and any approved still pictures that define the look. | Check the starting pose. A still of a hand already gripping is a middle pose unless the shot should start there. |

Use fewer references only where that preserves the required identities and setting. If a face must match but the framing should be free, choose a permitted identity reference that does not also dictate the entire composition. Hold if you cannot separate those requirements. Check for early light, new cuts, copied artwork and unnatural sound in every version.

## Make the first two videos

Work outside the movie checkout. Copy [passes.cpp](passes.cpp) into an empty working folder. The C++17 example draws the poses and the moving scene separately. It writes five seconds of RGB colour values, 1152 × 648 pixels at 24 frames per second. Each temporary file needs about 256 MiB. The example refuses to replace an existing raw file.

```sh
g++ -std=c++17 -O2 passes.cpp -o passes
./passes wireframe wireframe.rgb
./passes shaded shaded.rgb
ffmpeg -n -f rawvideo -pixel_format rgb24 -video_size 1152x648 -framerate 24 -i wireframe.rgb -an -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p -movflags +faststart wireframe.mp4
ffmpeg -n -f rawvideo -pixel_format rgb24 -video_size 1152x648 -framerate 24 -i shaded.rgb -an -c:v libx264 -crf 12 -preset fast -pix_fmt yuv420p -movflags +faststart shaded.mp4
```

Older commands still accept `loose` for `wireframe` and `guided` for `shaded`. These aliases only choose which pictures the program draws.

On Windows use a Visual Studio developer prompt, `cl /nologo /EHsc /std:c++17 /O2 passes.cpp` and `passes.exe` in place of `./passes`. If C++ is unavailable, propose a small Rust version with the same frame and output rules. A missing encoder needs a separate solution.

## Make the colour video and check all three

Use the [eight-second colour rehearsal](example.md#from-three-layouts-to-three-stills) for Rich. In your working folder, copy `harbour-rehearsal.mp4` to a fresh `rich.mp4` for the [input manifest](guidance.md#select-real-files-offline). Its first five seconds cover the same events. For this two-scene exercise, choose the interval from 0 to 5 seconds and explicitly exclude the harbour ending. If the service cannot respect the requested interval, prepare a trimmed copy in scratch and review the new file before using it.

Play each video and compare the cut, the grip, the lever's pivot and the appearance of the beam. A held pose is intentional only in the line drawing. Run `ffprobe -hide_banner wireframe.mp4` to inspect the dimensions, frame rate and any audio streams. To count decoded video frames, run `ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames wireframe.mp4`. Repeat both checks for `shaded.mp4` and `rich.mp4`. Expect 120 frames for each short guide and 192 for the full colour video.

[Select the files offline](guidance.md#select-real-files-offline) with a fresh hash for every file you made. Encoding the same scene twice can change its hash without changing the instructions it conveys. Keep the approved images in their intended order and make the exclusion sentence match what is really attached. Compare the selected files and words with the actual provider request before submitting. If the service ignores video, do not claim you tested moving guidance.
