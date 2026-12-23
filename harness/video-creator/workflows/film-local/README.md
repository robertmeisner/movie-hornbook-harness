# Two optional local film checks

Use these when raw frames already exist. Neither command compiles code, launches an AI step, fetches media, listens to sound or chooses a take. Keep normal development and independent review in the project's existing Hornbook workflows.

## Shortest route

From a **fresh external scratch folder** containing the request and frames, run the matching command. Set the script path to the installed `.archon/workflows/hornbook/film-local/run.mjs` in the movie checkout, or this directory's [run.mjs](run.mjs) in the harness source. Use Node 22 or later. Give each run a new output directory with an existing trusted parent.

```sh
node "/absolute/path/to/film-local/run.mjs" film-previs . shot-views
node "/absolute/path/to/film-local/run.mjs" film-repair-check . repair-views
```

The current directory is the input root. The second argument after the script is a relative packet folder, here `.`. Resolve every media path **inside that folder**. Avoid links, junctions, absolute paths and parent segments. Use a stable local folder with ordinary files. Keep concurrent writers out during a run. Output is a separate directory chosen by the operator. Existing directories are refused, including incomplete earlier attempts.

## Rehearse a cut

The `shot-previsualization` skill's harbour example produces the RGB file. Save this as `previs.json`.

```json
{"width":384,"height":216,"fps":24,"frames":144,"source":{"path":"harbour.rgb"},"shots":[{"id":"A","frames":48},{"id":"B","frames":48,"key":24},{"id":"C","frames":48}]}
```

Give each shot a unique ID and a positive frame count. Choose the most informative zero-based **local** key frame or omit it for the middle frame (round down half the length). The total must equal `frames`.

Open `report.json` and the PNGs in timeline order. Each shot contributes its first, key and last frames. A frame that serves more than one role appears once. In this example B runs from 2 seconds up to the cut at 4 seconds. Its local key 24 maps to frame 72. Inspect frames 47 and 48 across the first cut, then 95 and 96 across the second. Rebuild the previews after changing a cut.

Use the installed `film-framework/procedures/sightlines.md` to review where people look or point. Check the actual visible target against the direction of their eyes or hand on both sides of each cut. Play through the middle of the shot and the surrounding action. Look for a turn, a moving target or a change of viewpoint that the samples miss. If the view leaves the target unclear, inspect more frames and a wider view before deciding. The report leaves review pending. It cannot establish where people and objects are in the scene.

## Bound a repair

The `selective-video-repair` skill's van trial produces the following files. Save this as `repair.json`.

```json
{"width":64,"height":48,"fps":24,"frames":12,"first":2,"last":9,"before":{"path":"van-before.rgb"},"after":{"path":"van-after.rgb"},"allowed":{"path":"van-allowed.gray"}}
```

`first` and `last` are inclusive zero-based frame numbers. Supply matched before and after frames plus an independently drawn grayscale allowance, one byte per pixel for the entire sequence. Use only 255 for permitted changes and 0 everywhere else, including all frames outside the interval. Keep the editor's feathered effect matte separate.

PNG strips show original, allowance and result at both ends, the middle, available adjacent frames and the first spill. The report counts changed pixels across **all** frames and locates the first spill with zero-based frame, x and y from top left. Any outside change or no inside change fails the command. Correct the actual problem before trying again. Bounded change still needs an eye check.

In `report.json`, `perFrame` has one row per input frame, including the frames outside the repair. For each zero-based `frame`, `allowed` counts the white pixels in the allowance and `changedInside` counts how many of those pixels changed in at least one colour channel.

Look for sudden drops, even when some pixels still change. If a glove passes behind a post, zero changes might be right while it is hidden. Check the first frame where it returns. Counts alone cannot tell whether the glove was visible, kept the right colour or lost a fingertip in glare. Follow the installed `film-framework/procedures/whole-shot-review.md` to inspect every frame, protected neighbours and the delivered version. Review stays pending even if all the counts look steady.

## Run inside Hornbook when the inputs already belong there

Only use this route if the clean, authorized run checkout really has the request and raw media. Scratch files left in your working folder do not travel with a task. Frames in Git LFS may arrive there as pointers. The workflow then fills in the request and the files that it names, from the LFS store of this computer. It downloads nothing, so run `git lfs pull` in the project checkout first if they are missing there. Avoid committing raw frames solely for a diagnostic. In a separate request revision, copy each verified `{path, sha256}` entry from the successful local report's `inputs` to the corresponding top-level input field. Check the digests against the intended source independently. All workflow hashes are mandatory lowercase SHA-256. Test the pinned request locally by appending `--workflow` to the standalone command and using a fresh output directory.

From the project checkout, substitute the actual actor and repository-relative folder. Follow the project's configured hb invocation.

```sh
hb run film-previs trials/harbour --as <host>:<name>
hb run film-repair-check trials/paint --as <host>:<name>
```

Each workflow verifies the active release, records provenance, runs the same command and checks that the project stayed clean. Inspect the run artifacts under the workflow name. Only use results of a completed, successful run. A failed operation may leave partial PNGs or a diagnostic report with an error. If a run fails, read the file that `hb run` printed as `log`. It holds the message of the failed step, for example that a file is still a Git LFS pointer. Review is always pending. Bind retained results, input hashes, clock and transforms to the exact edit and export in the review record.

## Format and limits

Use contiguous top-to-bottom RGB24 bytes, no header, stride padding or alpha. Each RGB file has exactly `3 × width × height × frames` bytes. Each mask has one third that size. The request fits in 64 KiB. Use 1–120 shots for a rehearsal, 1–36,000 frames, dimensions 1–4096, at most 4096 × 2160 pixels in total per frame and 8 GiB per RGB file. Split larger work into documented intervals with handles. Space for previews is extra. FPS is a supplied numeric rate from 1 to 240. Keep actual timestamps and any variable-rate mapping separately. No container, colour metadata or audio is inferred. Preserve the authoritative high-precision source.
