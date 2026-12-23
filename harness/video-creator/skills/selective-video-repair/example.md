# Change the paint on a moving van

Copy [repair.cpp](repair.cpp) into a fresh local scratch folder outside the movie repository. Read it before compiling. It accepts a tracked soft matte for each frame. It has no tracker, codec, network connection or audio processing. Try the synthetic crossing before adapting it.

[Check local tools](../film-framework/first-session.md#check-local-tools) first. If C++17 is unavailable, propose writing a Rust version of `trial` and `apply`. Only C++ source is included. Preserve the arguments below, packed RGB24 frames, one-byte grayscale masks, inclusive frame range and fresh output files. Replace only the build command once the Rust source exists. Require the same byte comparison and `film-repair-check` with zero changes outside the allowance. FFmpeg is optional for the viewing copy.

## Build and run

In a POSIX shell with an installed C++17 compiler, run the commands below. In an MSVC developer prompt build with `cl /nologo /EHsc /std:c++17 /O2 repair.cpp /Fe:repair.exe` and use `repair.exe` instead of `./repair`. In PowerShell use `.\repair.exe`.

```sh
g++ -std=c++17 -O2 repair.cpp -o repair
./repair trial van
./repair apply van-before.rgb van-matte.gray result.rgb 64 48 12 2 9 210 45 40 120 120
```

The trial writes `van-before.rgb`, `van-matte.gray`, `van-allowed.gray` and `van-after.rgb`. The separate apply command should reproduce the last one byte for byte. All outputs must be fresh. Discard a failed partial output only if you own it. The 12 frames at 24 fps deliberately include short unchanged handles. Frames 2–9 inclusive have the effect.

## See the boundaries

Put this in `repair.json` beside the files. From scratch run `node "/absolute/path/to/film-local/run.mjs" film-repair-check . comparison`. Locate the installed script under `.archon/workflows/hornbook/film-local/` or source under `harness/video-creator/workflows/film-local/`.

```json
{"width":64,"height":48,"fps":24,"frames":12,"first":2,"last":9,"before":{"path":"van-before.rgb"},"after":{"path":"van-after.rgb"},"allowed":{"path":"van-allowed.gray"}}
```

Open the PNG strips. Left is original, centre is the independently drawn **allowance**, right is the result. Inspect the feathered effect matte separately. Check the pole slicing through the moving van, the matching red shop light and the first untreated frame on either side. The report should show changes inside and zero outside. Substitute the original for the result to see the no-change failure in a new output folder.

To watch the actual matte between before and after, use FFmpeg and play the resulting file. This is a viewing copy.

```sh
ffmpeg -v error -n -f rawvideo -pixel_format rgb24 -video_size 64x48 -framerate 24 -i van-before.rgb -f rawvideo -pixel_format gray -video_size 64x48 -framerate 24 -i van-matte.gray -f rawvideo -pixel_format rgb24 -video_size 64x48 -framerate 24 -i van-after.rgb -filter_complex "hstack=inputs=3,scale=960:240:flags=neighbor" -c:v ffv1 compare.mkv
```

## Bring a tracked surface

`repair apply input.rgb matte.gray output.rgb WIDTH HEIGHT FRAMES FIRST LAST RED GREEN BLUE TOLERANCE HUE_DEGREES`

Supply packed RGB24 and a matching full-length grayscale matte (one byte per pixel, 0 excluded, 255 full, intermediate feather). Match time, orientation, dimensions and colour space. RGB identifies the **source** paint, each channel 0–255. Tolerance is 1–442 in RGB Euclidean distance. Hue rotation is −360 to 360 degrees in the example's luma/chroma plane. Change the angle first, then tune the tolerance against shadow and highlight samples. Inspect gamut clipping, fringes and temporal flicker. The trial's hard on/off interval tests boundaries. Animate matte strength if an abrupt change would read as a pop. Return to the [full review and sound handoff](SKILL.md) before calling a correction usable.
