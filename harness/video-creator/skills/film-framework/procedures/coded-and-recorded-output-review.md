# Coded and recorded output review

Apply this procedure, beside the [video output review](video-output-review.md), to an attempt whose `request.json` has `kind: "render"` (animation drawn by code, such as a three.js or WebGL scene in a browser or a scripted Blender scene) or `kind: "recording"` (a recording of real software in a browser or terminal). The `film-output-review` workflow checks the record's fields when it loads the request and writes `frames.json` in its frames step; the reviewer reads it and looks at the frames. A generated output needs neither. List only images from the run in `framesViewed`. Cite comparisons with matched sources separately by their `load.json` pointers in criteria evidence.

## Prepare and submit an attempt

Use a new repository folder such as `reports/production/<batch>/<clip>/attempt-02` (replace the placeholders; no spaces). Keep `run/request.json` and one `run/original.<ext>` inside it. Pin files by repository-relative path and SHA-256 of the actual bytes.

Before staging or hashing, protect pinned text from Git line-ending conversion. For example, put this in the film repository's root `.gitattributes` for a batch called `demo`:

```gitattributes
reports/production/demo/**/attempt-*/run/** -text
```

Cover any pinned text elsewhere with its own path and `-text` too. Commit the rules with the first files they protect. Check that a fresh checkout supplies the original and every pin with matching bytes, not just LFS pointers. The request has no pin for the original, so compare it with your working copy.

- **Render:** commit source and inputs first. Render twice from that revision, then commit the request naming that revision, original and both frame lists together.
- **Recording:** before staging or sharing, inspect every distinct frame at full size, the script and saved text for private data. Isolate leaks and recapture. Commit the clean raw original, capture script, terminal output when applicable and request together. No `source.commit` is needed. For a film about a product, the request's `brief` also says who does each recorded step in normal use, where (chat, app, terminal or file) and in which passage of the product's guide, copied from the storyboard.

Give the coordinator the committed revision and attempt path. From that revision the coordinator sends the **attempt folder** as the message, not `run/` or a file. For example (use the project's coordinator ID):

```sh
hb run film-output-review reports/production/demo/title/attempt-02 --as claude:coordinator
```

If using frozen criteria, append their repository-relative path as the second word of the message.

## Checking pinned evidence

Before opening a request input, find its exact pointer in `load.json` under `pinned`. Open only the recorded path with state `match`. Never follow links. If the entry is absent or has any other state, leave the file unopened. Record the pointer and evidence gap in `findings` and `unwatched`, return `BLOCKED` and recommend `reject`. Continue checking the safe frames.

For portrait delivery, try the [phone check](../../edit-and-conform/phone-check.md) for a title or gesture hidden between samples.

## Render

1. **Brief.** Judge the original against the request's `brief`: what it shows, in what order and for how long. Matching frame hashes do not judge the content.
2. **Type at native size.** The grid's sheet tiles are too small to read type. Open native samples under `grid/samples/` at full size and check that every caption, label and number is readable, spelled right and not cut off. For a file excerpt, check that each gap is marked. Compare every drawn line with the source only if the corresponding `/inputs/<index>` pin matches.
3. **Timing on the grid.** Check on the 0.5-second grid that each beat appears when the brief says, holds long enough to read and does not jump.
4. **Reproduced.** Only `reproduced: true` in `frames.json` allows a PASS; otherwise the verdict is at most PASS_WITH_DISCLOSURES. With no rerender the value is `null`; a failed comparison gives `false` with reasons and any differing list indices. For `true`, both pins must match files at different paths, both lists must have the inclusive frame count and identical hashes in order, and the renderer strings must match exactly.
5. **A real software page in a 3D shot.** Review a camera move that [lands on a real software page](../../coded-graphics/shots-in-3d.md#land-on-a-real-software-page) as a render, not as a recording. Compare the page with the pinned recording at full size. Reject the shot for any of these faults: no recording is pinned, or the `brief` names no accepted review of it; the page differs from the recording; the page is soft; the page is still at an angle or moving while it must be read; a still stands in for an action.

Use the renderer's own ID when available. For Canvas 2D without one, describe each launch separately, e.g. `Canvas 2D; Chromium <observed build>; backend unknown`. Check the running browser's full version each time; if it changes, restart both passes on one pinned build. Neither a user agent nor matching labels and hashes establish GPU versus CPU. The check compares submitted records; it does not run the scene, verify independent launches or link the encoded movie to those hashes.

## Recording

1. **Private data on every distinct frame.** Open every image `frames.json` lists under `distinct`, each the first frame of a distinct frame hash, and list each in `framesViewed`. Look for names, e-mail addresses, keys or tokens, private paths, and notifications or pop-ups. For a terminal shot, check the saved output for the same risks only when the `/text` pin matches. Missing terminal output is an evidence gap. Browser-only shots need no text file. Any such item is a blocker. The data set named in `data` should be demo data.
2. **Software version.** Check that the version the software shows on screen (an about box, a title bar, a `--version` line) matches the `software` entry of the record. Where the screen shows none, say so under unwatched.
3. **Real, not retyped or mocked.** Check that what is shown is the software working: no output pasted or retyped into a terminal, no mock-up of a window, no edited screenshot standing in for a step. Compare the frames with the capture script only when the `/script` pin matches. Compare who does each step on screen, and where, with the `brief`. A mismatch is a major finding, such as a real command typed by someone who would not type it. If the `brief` does not say who does a step, or the picture does not settle it, note that under unwatched.
4. **Time on the page.** Where the page shows elapsed time (a counter, a timer, "3 s ago"), compare how far it moves between two frames with the film's time between the same two frames. A difference that the request does not explain is a finding, such as "3 s ago" turning into "9 s ago" within half a second.

Above 120 distinct frames the frames step stops: split the recording into shorter attempts, each reviewed on its own, or record at the delivered frame rate. Never drop frames from the check.

This procedure does not name a required renderer, recorder or browser, and it does not grant generation, spending or publication authority.
