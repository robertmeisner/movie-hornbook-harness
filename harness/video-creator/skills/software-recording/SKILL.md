---
name: software-recording
description: Capture real software in action with demo data and keep its output intact. Use when the shot plan calls for a recording of real software in a browser or terminal. Not for choosing the technique or tool; use shot-technique. Not for graphics drawn by code; use coded-graphics.
---

# Record the real action

[Name the viewer’s goal](../film-framework/procedures/viewer-attention.md#set-a-useful-goal) before framing the screen. What choice will a newcomer be able to make? Keep the evidence for that choice readable. For capture alone, preserve the requested action and pass the question to the editor.

In a demonstration plan, include two [first-watch checks](../film-framework/procedures/viewer-attention.md#test-a-first-watch). Can someone make the same choice in a new situation? Where did they want to skip ahead or slow down, and why? A correct answer can still come after a frustrating wait.

1. Start with an isolated demo profile, a clean workspace and demo data only. Keep personal accounts, history, notifications and unrelated windows out of the session. Start every recorded program [without the computer's own keys](#keep-real-keys-out-of-the-recorded-program). Frame just the software, never the owner's desktop.
2. Set the capture size in pixels and the frame rate explicitly. Drive the real browser or terminal with a saved capture script. A page recorded picture by picture needs [its clock moved with the film](#move-the-pages-clock-with-the-film). Show the version and pause on the result long enough to read it. For example, a browser script can navigate with [Playwright page.goto](https://playwright.dev/docs/api/class-page#page-goto) and operate a control with [locator.click](https://playwright.dev/docs/api/class-locator#locator-click) (primary docs read 2026-12-19). No particular tool is required.
3. Run real commands and keep the actual terminal output as a text file as well as video. Never retype or paste results, mock a window or substitute a screenshot. A reviewed and accepted recording may also appear inside a 3D shot whose camera [lands on its page](../coded-graphics/shots-in-3d.md#land-on-a-real-software-page). Keep the raw capture unchanged. Put any drawn explanation on a separate layer outside the software frame, clearly labelled as commentary, never styled as a control or response. A generated text file shown for what it says, not as output on a screen, is no recording: draw it as a labelled “File excerpt” by [following this example](../coded-graphics/explainer.md#show-a-setting-reaching-a-generated-file).
4. Before sharing or committing, check every distinct frame at full size, including transient pop-ups, and read the script and saved text for private names, addresses, paths, tokens and notifications. If anything leaks, stop, isolate the material, report the incident without copying the data and recapture in a clean session.

## Keep real keys out of the recorded program

A program inherits every environment variable of the shell that starts it, keys included. A separate home folder keeps no key out, and even a status command may use one on a real account. So start each recorded program with a list of variables written for the demo and nothing else. In a POSIX shell, Git Bash included, with `DEMO_HOME` set to the demo's home folder:

```sh
env -i PATH="$PATH" HOME="$DEMO_HOME" USERPROFILE="$DEMO_HOME" <program>
```

- A capture script passes the same kind of list as the environment of the program it starts. On Windows, name `USERPROFILE`, `USERNAME`, `HOMEDRIVE` and `HOMEPATH` in that list with the demo's values: Node otherwise fills in the computer's own.
- Before the first recording, print the names of the variables, never their values, from inside that environment. Remove any that can hold a key, a token or a password. A new terminal window is no substitute: it carries what is saved for the user.
- A program that needs an account for the demo gets only the variable that the owner has allowed for it.

## Move the page's clock with the film

A script that saves one picture for each film frame often needs longer for a picture than the picture lasts in the film. The page's own clock runs on meanwhile, so its counters and timers race although every picture is correct. Drive that clock from the script, for example with [Playwright page.clock](https://playwright.dev/docs/clock) (primary docs read 2026-12-22):

1. Before the page opens, take over its clock with `install`. The clock still runs in real time.
2. Let the page load and answer in real time, outside the recorded part.
3. Stop the clock with `pauseAt` at a time slightly later than the page's current time, for example one second later.
4. Take frame 0. Before each later picture, move the clock with `runFor` by this frame's time minus the previous frame's. Count each frame's time from its number: number × 1000 / frame rate, rounded to whole milliseconds. Adding one rounded step again and again drifts.

In Python the calls are `pause_at` and `run_for`; a plain number means seconds in `pause_at` and milliseconds in `run_for`.

Animations drawn with `requestAnimationFrame` follow this clock. CSS animations and transitions, animations started with `element.animate()` and video do not: they go on in real time. If one of these matters in the shot, or the clock cannot be driven, record the screen in real time instead.

## Hand off the attempt

Use `<attempt> = reports/production/<batch>/<clip>/attempt-02` for example. Follow [Prepare and submit an attempt](../film-framework/procedures/coded-and-recorded-output-review.md#prepare-and-submit-an-attempt) before staging or hashing the script and text (`-text`). Keep the clean original as `original.mp4`, `original.mov` or `original.webm` beside `<attempt>/run/request.json`. In that request a pin is `{path, sha256}` with a repository-relative file path and its SHA-256 as 64 lowercase hex digits.

- `kind`: set to `"recording"` explicitly.
- `brief`: describe the action, expected visible result and duration in words. For a page recorded picture by picture, also say that its clock was driven and which waits were left out.
- `software`: list at least one `{name, version}` pair, both strings, identifying the software actually shown.
- `script`: pin the capture script used for this take.
- `data`: name and describe the demo data set in words.
- `fps`: give the actual positive numeric capture rate.
- `size`: give the captured `{width, height}` in positive whole pixels.
- `text`: optional for browser-only shots; pin the saved output file for a terminal shot.

After the privacy check, commit the clean take, request and pinned files together. Give the coordinator the attempt folder for [film-output-review](../film-framework/procedures/coded-and-recorded-output-review.md#prepare-and-submit-an-attempt) as shown above.
