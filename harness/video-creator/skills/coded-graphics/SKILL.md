---
name: coded-graphics
description: Make a repeatable film graphic from numbered frames. Use when the shot plan calls for graphics drawn by code, animated titles or typography over footage. For choosing a tool see shot-technique. For recording real software see software-recording.
---

# Draw the shot from frame numbers

Start a new scene with [a local rehearsal without AI](../film-framework/first-session.md#first-show-the-action). Retain the editable sketch as a reference.

Give the shot one idea. For narration, mark the word that cues each change in the voice track, convert its time to a frame and leave a hold for reading. Set type against a clear background and check the smallest label at delivered size. If you draw software, label it “Diagram” and use schematic blocks and arrows, not imitation controls or terminal output. To quote a text file that software wrote, draw a labelled “File excerpt” as in [this worked example](explainer.md#show-a-setting-reaching-a-generated-file).

For a film title, a showcase or a short on-screen direction, [plan and test the lettering over footage](titles.md). The optional local HyperFrames route keeps type separate from the picture. A viewing copy alone cannot qualify a coded shot.

For a whole film, [cut a narrated explainer to the words](explainer.md).

Only for a shot built in 3D, in a tool such as three.js or Blender, [plan the camera, joins and surfaces](shots-in-3d.md). If the renderer is undecided, [try the same 3D edit in each candidate](../shot-previsualization/renderer-choice.md).

## Combine tools when a film needs both graphics and real software

Before choosing a framework, [check installed tools](../film-framework/first-session.md#check-local-tools) within the project's constraints. For native frames, compile, link and run a C++17 probe. If it fails, check Rust and its linker, or use another permitted local tool. Test the encoder separately. Ask the owner only about an unresolved trade-off, permission or missing tool.

For example, first [rehearse without AI](../film-framework/first-session.md#first-show-the-action) using shapes and a labelled placeholder for the recording. Keep that placeholder out of the evidence. For production, use two shots on one 24 fps edit clock.

| Shot | Source and clock | What goes to the editor |
|---|---|---|
| A, frames 0–47 | A native program draws an arrow travelling between two shapes. Pin source revision, compiler, inputs and seed. Draw frames 0–47 twice from the same clock. | Compare the lossless frame hashes. Pass the matching numbered sequence, its hashes and the reviewed `render` record. |
| B, frames 48–119 | A local script drives a real browser with approved demo data. Pin script revision, software version, capture dimensions and input state. Keep the original timestamps. | Follow [software recording](../software-recording/SKILL.md). Check every distinct frame for private information. Pass the unchanged capture, its hash, the selected three seconds and the reviewed `recording` record. |

Keep both sources and their rights and independent reviews separate. With FFmpeg, join the two approved ranges into a new five-second viewing copy. Map source timestamps to edit frames, documenting any repeats or drops. Check the join at 47/48, last frame 119 and playback. Save the command, tool version and output hash. Never present a drawn screen as proof that the software worked.

Two shots stay the usual way to show both; the other way is a single 3D shot that [lands on a real software page](shots-in-3d.md#land-on-a-real-software-page).

## Build two independent passes

1. Follow [Prepare and submit an attempt](../film-framework/procedures/coded-and-recorded-output-review.md#prepare-and-submit-an-attempt) for the attempt path and `-text` rules before staging or hashing. Commit the scene and render script. Pin exact tool versions, fonts and other inputs. If using three.js, the project must supply the pinned local file beforehand; fetching it is not a render step. Load everything before frame one and stop if a font or asset is missing.
2. Compute every frame from its number, not the previous frame. For frame `n` use `t = (n - first) / fps` in seconds. Set each position directly from `t`; derive any variation from the fixed seed and `n`. No clock, no unseeded randomness, no loading during rendering.
3. [Let other work on the computer go first](../film-framework/procedures/long-jobs.md). Wait with the two full passes until the corrections to this shot are settled, and show it small and quick until then. For the whole film, [the three questions](../film-framework/procedures/light-copy.md#three-questions-before-a-delivery-render) say when to render at delivery quality. Then render the full range as numbered lossless frames before encoding. Restart from the committed source on the same machine and renderer and render again into a separate empty directory. Keep both frame lists and the source. Encode the first sequence at the planned rate as `original.mp4` beside the request.

Use the planned tools; none is required. Examples (primary documentation read 2026-12-19):

- [three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) uses WebGL 2. Set the scene and camera for `n` before drawing.
- For [Blender](https://docs.blender.org/manual/en/latest/advanced/command_line/render.html), `"$(node .archon/workflows/hornbook/film-tools.mjs blender)" -b file.blend -f 10` renders frame 10; set lossless output in the scene. In PowerShell put `& ` in front. If Windows PowerShell 5.1 garbles a letter such as ü in the path, run `[Console]::OutputEncoding = [Text.Encoding]::UTF8` first. The inner command prints the path of Blender, which its installer does not put on `PATH`. If it says `not found`, report that: Blender is missing, lies in an unusual folder or comes from the Microsoft Store, which gives it only the name `blender-launcher`.

A workflow step can start the programs of the computer that it runs on, but it has no MCP server for them, unless the project's own workflow gives it one. So start the program itself.

## Silent canvas trial: two seconds at 24 fps

Take the cues from the brief instead of speech. For “show the origin, then add the destination at one second”, draw and hold “Port” on 000–023; add “→ Island” at 024 and hold both through 047. Use an opaque 1920×1080 sRGB [HTML canvas](https://html.spec.whatwg.org/multipage/canvas.html#dom-canvas-todataurl).

Before pinning, copy a font permitted for this use and repository storage and its licence into the repository. Pin both in `inputs` and include them in the source commit with the page, driver and tool versions. Load the local face explicitly, await its successful load and select it on the 2D context; never continue with a fallback.

For each pass launch the installed browser afresh and read its actual build (e.g. Playwright's `browser.version()`; a trial launch gives the build to pin). If Canvas 2D reports no renderer ID, form each label independently: `Canvas 2D; Chromium <observed build>; backend unknown` for Chromium, and the same with its Chromium build for Edge (there `browser.version()` gives the Edge build; read the `Chromium` entry of `(await navigator.userAgentData.getHighEntropyValues(['fullVersionList'])).fullVersionList` in the page). Compare with the pinned version before drawing. After an update, stop, restore or repin the build and start both passes again. Neither the user agent nor equal labels and frame hashes tell you GPU versus CPU.

For example, with an existing Node/Playwright driver, open the committed page with one canvas and a function `window.draw(n)` that clears and fully redraws it. In the host, set `dir` to an empty scratch directory (`pass1`, then `pass2`) and run:

```js
import { writeFile } from 'node:fs/promises';
for (let n = 0; n < 48; n++) {
  const url = await page.evaluate(async frame => {
    await window.draw(frame);
    return document.querySelector('canvas').toDataURL('image/png');
  }, n);
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  await writeFile(dir + '/' + String(n).padStart(3, '0') + '.png', bytes);
}
```

From the scratch parent, with `run` set to the absolute path of the attempt's empty `run/` folder, hash each lossless sequence and encode only the first. This example converts full-range sRGB to limited-range YUV with a BT.709 matrix and signals the original sRGB transfer and BT.709 primaries ([FFmpeg image sequences](https://ffmpeg.org/ffmpeg-formats.html#image2-1) and [framemd5](https://ffmpeg.org/ffmpeg-formats.html#framemd5)).

```sh
ffmpeg -framerate 24 -i pass1/%03d.png -f framemd5 "$run/first.md5"
ffmpeg -framerate 24 -i pass2/%03d.png -f framemd5 "$run/second.md5"
ffmpeg -framerate 24 -i pass1/%03d.png -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,setparams=color_primaries=bt709:color_trc=iec61966-2-1 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p -color_range tv -colorspace bt709 \
  -color_primaries bt709 -color_trc iec61966-2-1 "$run/original.mp4"
ffprobe -v error -show_entries stream=color_transfer,color_primaries "$run/original.mp4" # neither may read unknown
```

## Hand off the attempt

Write `<attempt>/run/request.json`. A pin is `{path, sha256}` with a repository-relative file path and its SHA-256 as 64 lowercase hex digits.

- `kind`: set to `"render"` explicitly.
- `brief`: describe the idea, ordered beats and duration in words.
- `source.commit`: put the full 40-hex source revision in `commit` inside `source`.
- `tools`: list at least one `{name, version}` pair, both strings, covering the actual tools.
- `renderer`: use the first pass's reported ID or the canvas label above.
- `inputs`: list pins for fonts, textures and other input files; use `[]` if none.
- `seed`: give the numeric seed or `null` if nothing is random.
- `fps`: give the positive numeric frame rate.
- `size`: give `{width, height}` in positive whole pixels.
- `frameRange`: give inclusive whole frame numbers `{first, last}`, starting at zero or above, last at least first.
- `framemd5`: pin the first lossless sequence's frame list, not the encoded movie.
- `rerender`: optional in the format; include `{framemd5, renderer}` for a PASS, pinning the separate second list and using the second pass's own ID or label.

For `<attempt> = reports/production/demo/title/attempt-02`, commit `run/request.json`, `run/original.mp4`, `run/first.md5` (`framemd5`) and `run/second.md5` (`rerender.framemd5`) under that folder in a separate commit after the source. Prefix each list path with `<attempt>/` in its own pin. Leave `000.png` through `047.png` from both passes in scratch. Give the coordinator the committed attempt folder as the [film-output-review](../film-framework/procedures/coded-and-recorded-output-review.md#prepare-and-submit-an-attempt) message per the shared procedure.
