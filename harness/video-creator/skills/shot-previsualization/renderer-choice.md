# Can we reveal the signal without moving the camera?

Keep a working camera, rig and continuity across cuts. After the first local rehearsal, try only alternatives that could solve a remaining problem on this machine.

- For interactive scouting around an obstruction, try a real-time scene such as three.js. Check that you can save the chosen view and render it again.
- For precise control over simple geometry, try a small scratch C++ renderer, or Rust if C++ is unavailable.
- For a detailed short shot or still where rigging, light or surfaces matter, try Blender. If you already have a suitable local build, the Blood language with Bloodshot is another option to test.

## Check the workspace first

Get permission before staging third-party sources or running untrusted work. [Check local tools](../film-framework/first-session.md#check-local-tools) and the exact build and version. Confirm the working directory, inputs, writable scratch cache and separate output folders before launching. Use synthetic files only. Check for a regular manifest file and real package directories only where that build requires them. Standalone C++ needs no package.

If setup fails, mark the route **unmeasured** and record the next check. For example, if Bloodshot cannot resolve a package on Windows, check that version's layout rules. With permission, try a full real checkout with the synthetic example inside and no linked package directories. Keep private film files outside it.

## Make one change

Use the same scene in each tool. Face down −Z from (0, 0, 6), Y up. Centre an orthographic view 8 units wide by 4.5 high at the origin. Render 320 × 180 square pixels against grey with flat colours and no shadows.

1. **Initial.** Put a red unit cube at (0, 0, 0). In front, centre a blue post of width 1, height 3 and depth 1 at (0.5, 0, 2). The post hides the right half of the cube.
2. **Edit.** Slide only the post to X = 1.25. Expect the whole cube and a 10-pixel gap. The post moves 30 pixels right. Check the unchanged left edge of the cube, post height and background.

Give each attempt a unique ID and an empty output folder. Record the tool version, settings, cache state, machine load and hands-on work. Fill one row per attempt in seconds.

| Tool and attempt | Queue wait | Build | Launch | Render | Conversion | Verified result |
|---|---|---|---|---|---|---|
| Initial | | | | | | |
| Edit | | | | | | |

Use process and renderer events to separate phases. If launch and render share a single timer, record the combined span alongside the row and mark both phases unknown. Mark skipped steps inapplicable. Never count a span twice.

Check the actual renderer exit and its own completion evidence for this attempt when available. Require success through conversion, fresh files at the expected paths and a full decode at 320 × 180. Compare both pictures with the predictions above. This scene has no shadows, so a moving guide also needs the [contact check on its actual export](clean-motion-guide.md).

**Try a false success.** Leave the valid initial PNG in place. Give the edit a missing input so the renderer fails, then let a wrapper report success after listing the old PNG. Reject the edit even if that PNG decodes. Save the failing exit and missing fresh output as evidence. Keep the last verified view.

One pair cannot rank speed. Mark trials with different shading, projection or load incomparable for timing. Choose the least total effort that preserves continuity and makes the required edit repeatable, including setup, revisions, conversion and checks. For example, if the existing rig exposes the post position and another route needs a camera rebuild, keep the rig. [Replay the change in context](iteration.md#adapt-the-exercise) before committing to the shot.
