# Change the glove yourself

AI made the film that this scene comes from, with its sound. You can turn the keeper’s glove red without AI. Give an assistant this request.

> Work in a new temporary folder. Use the supplied clip and program to turn the keeper's glove red. Keep the handle amber. Show the two versions together. Check the whole shot frame by frame, especially the fingertips as the light changes. Keep this on my computer.

[Watch the original three seconds](switch.mp4) · [See the change](switch.gif) · [Watch the rescue](harbour.mp4)

The clip contains 72 pictures, called frames. Each lasts 1/24 of a second. Frame 0 of this clip is frame 128 of the film, counting from zero. The last is frame 199. The next frame is already in the cabin. Cutting here keeps the sailor's turquoise glove out of the edit.

## How it works

First we follow the hand and select the turquoise fabric near it. As the hand stops and the beam sweeps past, some of the fabric loses its colour. A soft outline around the grip keeps those folds red while letting bright reflections shine through.

The picture stores brightness separately from colour. The edit changes only the colour values, keeping the original creases and shadows. The outline fits **this shot**. For another one, [plan a new selection and check what must stay unchanged](../../harness/video-creator/skills/selective-video-repair/SKILL.md).

## Run the small example

Copy [glove.cpp](glove.cpp) and [switch.mp4](switch.mp4) into a fresh folder with about 100 MB free. Use a C++17 compiler and FFmpeg with H.264 support. If C++ is unavailable, [check for Rust and propose a small equivalent](../../harness/video-creator/skills/film-framework/first-session.md#check-local-tools). Only C++ source is included.

1. Unpack the frames from the video.

```sh
ffmpeg -v error -n -i switch.mp4 -pix_fmt yuv420p -f rawvideo before.yuv
```

2. Build the program and run it. On macOS or Linux use the following commands with an installed compiler.

```sh
g++ -std=c++17 -O2 glove.cpp -o glove
./glove
```

On Windows use Visual Studio Developer PowerShell instead.

```powershell
cl /nologo /EHsc /O2 /std:c++17 glove.cpp
.\glove.exe
```

The program prints the frame number and the number of small colour blocks it selected. Stop on any error. It expects exactly 72 frames and refuses to replace an existing `after.yuv`.

3. Put the original and the edited pictures side by side in a silent video.

```sh
ffmpeg -v error -n -i switch.mp4 -f rawvideo -video_size 854x480 -pixel_format yuv420p -framerate 24 -colorspace bt709 -color_range tv -i after.yuv -filter_complex "[0:v][1:v]hstack=inputs=2:shortest=1" -an -c:v libx264 -crf 16 -movflags +faststart compare.mp4
```

Open `compare.mp4`. Look for a steady red glove as it reaches, grips and pulls. Watch the water, the dark sleeve and the rim of the knob for stray red. A thin dark edge or bright reflection can remain. Step through every frame of the exported comparison from 0 to 71. Follow the moving fingertips, the curve of the thumb and the shadow under the palm. In our first attempt the thumb had already lost some red by frame 40. By frame 60 the lower finger was almost its original colour. The palm still looked red.

If that happens, adjust the selection. Export a fresh copy, [check the entire shot again](../../harness/video-creator/skills/film-framework/procedures/whole-shot-review.md) and watch the cut into the next scene in any film that uses it. The sailor’s glove in the cabin should still be turquoise.

## How the full film differs

The example uses a smaller 854 × 480 copy. The full edit used the original 1920 × 1080 frames with 10 bits per colour sample. The same source supports that exact shot with the `FULL_HD` build flag (`-DFULL_HD` or `/DFULL_HD`) and `yuv420p10le` input and output on a little-endian machine. The program scales the hand marks to those dimensions. Upscaling the sample wouldn't recover the original detail.

We put the edited frames back at their original times. We checked the full-resolution copy against the original for all 649 other frames and compared the 72 edited frames with the program's output. We also checked that the sound was copied unchanged. The smaller viewing files here use video compression, so individual colour values can differ slightly.

The harbour films, their pictures and their sound are not under the MIT License. [The licence section](../../README.md#license) says what you may do with them.

[Return to the walkthrough](../../README.md#see-how-it-works)
