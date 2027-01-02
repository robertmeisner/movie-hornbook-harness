# Show the scene before asking for a change

Use this for an informed director review. Check [access and first-watch restrictions](../film-framework/procedures/assembled-cut-review.md#before-staging-anything) before revealing even a title. Keep a blind screening separate.

1. **Start from the actual request.** For each scene say **Proposed** for a local plan, **Sent** only with the matching recorded submission, or **Returned** for a matched result. Show the return separately beside what went in. Keep originals, rejected versions and the exact sent packet and receipt. Give edits a new proposed revision.
2. **Lay out the resolved files.** Decode a revealing frame from the actual motion input. Give its time, the full rehearsal duration, source in and exclusive out, and actual playback duration. After crops, conversions and insertions, thumbnail every resolved picture in request order, including repeats. Number from one and map each number to the actual field, reference label and purpose. Show each speaker’s short private sample and distinguish bound audio from listening aids. Quote the exact prompt with movement and timed dialogue separate. Keep the board, captions and review marks out of model inputs.
3. **Check the join.** [Decide what crosses the cut](../film-framework/procedures/reference-authority-and-transitions.md#decide-what-crosses-the-cut). Mark an incoming picture **Tentative** until the preceding take is selected. Check the actual trimmed exit and motion on both sides. A rejected or unknown exit cannot supply continuity. Rebuild downstream previews when the take, outgoing frame or its use changes.
4. **Recheck before showing or relying on it.** Compare fresh hashes of the resolved media and board with the reviewed copy, including order, labels, roles, exact text, voice bindings, trim, settings and handoff identity and bytes. Reopen the links and compare the visible pixels and heard words against the slots. Even a same-name replacement counts. On a difference, missing file or unresolved match, hold the decision. Resolve it, rebuild, check again and show the new version. A local match cannot establish appearance, transfer or what the client displayed. Keep the [binding checks](../shot-previsualization/handoff.md) and [generation readiness review](../film-framework/templates/generation-readiness-checklist.md).
5. **Try the actual chat client.** Check private inline image, playback and audio support separately using permitted local media. Never upload to make a preview work. Embed the readable board and exact playable clip together wherever supported. Check the small view too. Enlarge or split crowded rows without changing numbers. For unsupported media give descriptive direct local links and a text description, and confirm the director can open them. A folder listing or viewer link alone misses the comparison. If the director cannot inspect a required input, wait.
6. State the [visual detail and choreography](../shot-previsualization/guidance.md) separately. Keep Wireframe, Shaded or Rich independent of Loose, Guided or Close. Start with Shaded and Guided unless directed otherwise. Explain which cues can vary. Ask one creative question. No answer here authorizes spending or submission.

## Worked chat message

These invented local links illustrate a speaking scene. Substitute verified private links and use the client’s own inline player for the MP4.

```text
Proposed · Ferry bell · scene 4, revision 2 · nothing sent
![At 1.5 s Jo's glove touches the hanging bell rope. Below are all five pictures in order.](bell-r2.png)
[Play @Video1 — Jo reaches, grips and pulls, 3 s, silent guide](pull-r2.mp4)
[Full rehearsal, 6 s](deck.mp4) · using 2 to 5 s only.

Images in request order, number → slot → role
1 → @Image1 → Jo in a yellow coat, actor
2 → @Image2 → ferry deck, set with bell on right
3 → @Image3 → rope hanging slack, initial prop state
4 → @Image4 → selected scene 3 take B exit, glove raised, continuity
5 → @Image5 → same file as 1, cuff detail

[Jo, 2 s voice sample, @Audio1](jo.wav)
[Kit, 2 s voice sample, @Audio2](kit.wav)

Shaded + Guided. Fixed staging, grip and cuts. Free expression and fabric finish.
Exact prompt
Movement: Follow @Video1 in one locked shot from 0 to 3 s. Start on @Image4. Jo @Image1 stands left on @Image2. Match cuff @Image5. Grip slack rope @Image3 on the right at 1.5 s, then pull it taut. Cut at 3 s.
Dialogue: 0.2–1.0 s Kit @Audio2 off camera “Ready?” 1.8–2.6 s Jo @Audio1 “Now.”

Should Jo glance toward Kit before gripping the rope?
Creative feedback only. No paid action or upload.
```

## Try the silent version offline

Use Node 22+ and FFmpeg with lavfi, ass, xstack and libx264 on PATH. The ass filter needs a local font such as DejaVu Sans. Each board has a matching `.ass` caption file for review only. If any labels are missing, hold the decision and check the font. Create an empty private scratch directory outside the installation. From the film root run **one** command for [the exercise](scene-board.mjs), replacing the last argument with that directory. Use a fresh directory for each run.

```sh
# Codex
node .agents/skills/local-film-review/scene-board.mjs ../board-codex
# Claude Code
node .claude/skills/local-film-review/scene-board.mjs ../board-claude
```

Open each PNG beside its MP4. Read the matching JSON for the exact proposed request and the terminal for the prompt and comparison. All roles are silent. No voice files are needed. The yellow robot slides right across the blue dock and touches the fixed red stop at 1.5 s. The top left tile shows that contact.

| Board | Motion slot | Images 1 and 2 | Against original |
|---|---|---|---|
| `original.png` | `rehearsal.mp4` 0–3 s | Robot, Dock | Current |
| `swap.png` | `rehearsal.mp4` 0–3 s | Dock, Robot | Stale |
| `trim.png` | `short.mp4` 0–2 s | Robot, Dock | Stale |
| `both.png` | `short.mp4` 0–2 s | Dock, Robot | Stale |

Read across each row. Numbers map directly to @Image1 through @Image5. Slot 3 shows the upright stop, 4 the incoming pose (the first rehearsal frame stands in for take A’s exit), and 5 repeats the robot for its eye. Check the changed prompt references and the shorter hold after contact. Each rebuilt pair must match itself.

For a local recheck in code, import `current` from the script. Pass the scratch directory, saved preview from the JSON, freshly resolved request and current handoff, in that order. Treat false or an error as a hold. Use trusted exercise files only. This compares snapshots within this example and makes no provider request.
