---
name: shot-previsualization
description: Rehearse shots, timing and camera moves locally. Use when starting a new scene without AI, continuing an existing scene, building a 3D rehearsal, planning a moving animatic, making a rough version of a whole film, prototyping a shot in C++, making stills from a layout or comparing footage with a guide. Not for qualifying a finished coded graphic; use coded-graphics. Not for a localized fix to existing footage; use selective-video-repair.
---

# Rehearse the film before spending on footage

**Next scene in an existing film?** [Pick up where the last shot ends](space.md#pick-up-where-the-last-shot-ends). Before drawing, read `WORLD.md` or its equivalent, trace both scenes in the asset registry, open the relevant media and inspect the last displayed frame. Reuse the set and carry the pose, props and lighting through the cut. Replay the join.

**When depth matters, [build a full 3D scene](space.md#when-to-build-in-3d).** Put the actors, objects and camera in the same editable space. Use this for a moving viewpoint, hidden surfaces, reach around objects or a route through a building. Check the actual motion from more than one angle. Preserve limb lengths and test which surfaces hide others during a turn. A layout made of flat layers cannot prove a 3D crossing. The flat example below is useful for timing.

For a new scene, [check the script and whole board](../canon-and-script/story-check.md) before motion, then [show a local moving sketch without AI](../film-framework/first-session.md#first-show-the-action). Defer provider choices. Start with the decision that would cost most to change later. Can the audience see what caused the light to come on? Is the reveal worth a cut? Would a longer hold make the ending feel lonely or just slow? A rough moving version of the scene, or *previs*, lets you try those choices in source.

Read the [world, scene and asset links](../film-framework/procedures/film-library.md) and [test the layout](../film-framework/procedures/physical-plausibility.md#before-the-first-sketch) first. A local rehearsal can use estimated distances and simple shapes. State the assumptions. Check real sizes, architecture, access, body reach and contact in motion before handing it on.

**Quick start.** Try [the harbour rehearsal](example.md) locally without a model, account or media download. [Check local tools](../film-framework/first-session.md#check-local-tools) first. If C++17 is unavailable, propose a small Rust renderer with the same RGB24 frames, shot timing and review checks. The example is one option. Use an existing suitable 3D tool when the shot needs depth. Use a still board for a still-only brief, a requested stop or a fallback when motion is blocked. When the story is the open question, [start with a reel of stills](#3-show-the-cheapest-useful-version-first). Keep a working performance or accepted take unless there is a specific reason to replace it.

**Before drafting realistic stills**, check the rehearsal for the shot. Verify the view, reach, overlap and path. Build or open the layout first. Feed a clean frame into the image request and compare the result with it. Use qualified stills where needed for video. Keep local work within the requested stopping point. See [three layouts to three stills](example.md#from-three-layouts-to-three-stills).

## 1. Find the story in the brief

[Set a useful goal](../film-framework/procedures/viewer-attention.md#set-a-useful-goal) for the viewer. Rehearse the moment that could make or break it. For suspense, try what the audience can see just before the reveal. Report which clue is visible when and which audience reaction is still a guess.

The storyboard director owns the rehearsal in the assigned storyboard or shot-plan area. Work from the current job, accepted script, visual bible, last accepted boundary and available guide audio. With only a rough idea, work through [creative development](../creative-development/SKILL.md) and [canon and script](../canon-and-script/SKILL.md). Label new choices as proposals. Keep the owner's review holds and creative decisions visible.

| Starting point | First useful output |
|---|---|
| A sentence or an ad brief | State what changes for the viewer. Offer two ways to stage that change with different emphasis. Pick a working version inside the brief. |
| Existing boards | Keep their shot IDs and ordering. List the missing motion between the panels, especially touch, travel and reactions. |
| Timed beats or a recorded read | Map each cue to the actual voice or action. Mark immovable sync points and the holds available to shorten or extend. |
| Existing footage | Inspect the actual cut and its handles first. Rehearse the uncertain insert or transition with a little of each neighbour. |

For each shot, write what we see first, what changes, who or what causes it, where our eye should land and why we cut there. Separate the camera's movement from the subject's. Put both clocks in the existing [storyboard](../film-framework/templates/storyboard.md). Record the point of view, size in frame, screen direction, support and exit state. Check routes and contacts using [physical plausibility](../physical-plausibility/SKILL.md).

For a software explainer, [choose a question the picture can answer](../explainer-storytelling/SKILL.md#what-the-picture-shows). Which item is affected? What starts or stops the action? Where will we see the result? A cue, a diagram and a real screen answer different questions.

Rehearse [situational continuity](../situational-continuity/SKILL.md) with both neighbouring scenes. Try the join again when timing, dialogue or occlusion changes what an actor can see, hear or hold.

## 2. Block it in space and time

Choose the delivery aspect and rehearsal rate. Use integer frame boundaries and half-open time intervals. At 24 fps a shot covering frames 48 through 95 runs from 2 seconds up to 4 seconds. The final image starts at 95/24. For fractional rates keep the rational rate in the editorial record. Round cumulative boundaries once, then subtract adjacent boundaries. Keep measured guide audio at natural speed. A silent rehearsal leaves listening, performance and sync open.

A six-second study asks whether a viewer can connect an operator's hand to a distant lamp.

| Shot | Film frames at 24 fps | Camera and staging | Test at the cut |
|---|---|---|---|
| A · Where | 0–47 | Move along the pier. Place the operator and control against open sky with the dark tower beyond. | Can a first-time viewer locate both the switch and its consequence? |
| B · Why | 48–95 | Move close enough to separate hand, grip and pivot. Reach, touch, then pull. | Is force understandable without dialogue? Does the grip stay attached until release? |
| C · Result | 96–143 | Return to the same geography. Give the beam space to travel and time to register. | Is the source still legible? Does the audience have time to notice the change? |

Use the [technique and tool search](../shot-technique/SKILL.md). A small local C++ renderer is useful for many independent frames, editable geometry or a custom pixel operation. Reuse an existing Blender scene when it already solves rigging or depth. A local three.js scene can suit interactive camera tests. If the choice is open, [compare local renderers on one 3D edit](renderer-choice.md). Follow the tool procedure if a compiler, library or account is unavailable.

- **World.** Set a unit, ground plane, fixed landmarks, near and far distances, contact points and a plausible route. Give each prop a distinct temporary colour. Keep a legend so a proxy colour never becomes a costume lock. Use simple solids and silhouettes. Check occlusion from the actual lens.
- **Camera.** Define start and end position, aim, field of view and acceleration. A dolly changes near/far relationships. A zoom changes framing from the same centre. Move for a reason, such as revealing a hand from behind a post. Watch the foreground edge for accidental wipes. Check screen direction on both sides of the cut.
- **Animation.** Compute state at absolute frame n with a local shot clock for camera motion. Use one world clock across cuts. Attach the hand to the moving grip only after contact. Derive the reaction from the switch state. Keep editable controls for shot lengths, subject path, colour and camera separate. Fix seeds and load inputs before frame one. Test the same frame directly and as part of the range.
- **Iteration.** Change one thing per comparison. For a longer payoff, first try moving a cut or holding the final composition. On a fixed runtime, find the frames elsewhere and recheck speech, breath, actions, joins and score cues. Save the chosen version and why. Retain the prior version and invalidate dependent previews and extracts.

**Before making stills or handing off a moving reference**, [trace the line of sight](../film-framework/procedures/sightlines.md) for every story-critical look, point or reveal. On a top view mark the target, heading, eyes, obstructions and camera. Test the actual C++ positions, then scrub the rendered view and the next shot. Fix any contradiction in the sketch. Leave hidden evidence open. Carry the expected view and any forbidden view into the request.

## 3. Show the cheapest useful version first

1. **To judge the story and its order, start with a reel of stills.** For the owner's first draft, list one picture or line of text per shot with its length in seconds in `plan.json`. Use text only where a picture is still missing. Picture paths start at the plan's folder. Aim to show the owner the whole film within about 15 minutes of the first idea.

   ```json
   [
     {"seconds": 4, "title": "The harbour is dark. A boat is late."},
     {"seconds": 3, "picture": "boards/lever.png", "title": "The keeper pulls the lever", "draft": "Rough drawing, the lever is not final"},
     {"seconds": 5, "picture": "boards/beam.png", "draft": "Borrowed photo, not our harbour"}
   ]
   ```

   Run `node reel.mjs plan.json reel-1.mp4` with the path to this skill's [`reel.mjs`](reel.mjs). It needs only Node and FFmpeg. It makes one silent film and never replaces an earlier one, so give each draft the next number. Say in `draft` what is not real yet. Watch the reel, then show it through [owner viewing](../film-framework/procedures/owner-viewing.md).

   Replace every placeholder with a rough drawing. For the unmarked viewer reel use only `seconds` and `picture`. Before drawing motion, recording or adding sound, [show the whole board](../canon-and-script/story-check.md#show-the-whole-board) to fresh viewers and separately to the owner. Resolve material story gaps and proceed only with the shots that stay.
2. Let the viewer's decision [set the detail of the first rehearsal](guidance.md#choose-detail-for-the-first-rehearsal). Inspect one strong frame per shot at viewing size, with a second view when an overlap is ambiguous. A tiny thumbnail should still tell you where to look. If approval was requested before full motion, stop at the key frames. Use the existing [owner viewing](../film-framework/procedures/owner-viewing.md) route for creative decisions.
3. Before a long render, [let other work on the computer go first](../film-framework/procedures/long-jobs.md). Render the hardest moving interval, usually contact, a crossing, or the end of a camera move. Scrub before, through and after it. Check for skating, weightless starts, changing scale, a cut that hides a missing cause or a reveal that arrives too early.
4. Play the entire rough cut at speed, first silently for visual clarity, then with the retained guide sound where available. Record what you could actually see and hear. Watch the last shot flow into the next scene. Try a different cut length if the intended feeling is unclear.
5. Use the optional [film-previs command](example.md#inspect-the-shot-clock) to extract views and map frames. It measures the supplied sequence. A missing read, soundtrack or actual playback remains a gap. Apply the [full review procedure](../film-framework/procedures/video-output-review.md) to assembled review outputs. A planning sketch stays reference-only. A coded graphic intended for the film follows [coded-graphics](../coded-graphics/SKILL.md), including two renders.

For software, [replay the shot muted](../explainer-storytelling/SKILL.md#what-the-picture-shows). Ignore narration captions and flourishes while keeping meaningful labels, accessibility text and the real interface. If only the caption explains the decision, keep the timing result and flag the missing cause in the storyboard.

## 4. Turn a good rehearsal into a production request

[Choose visual detail and choreography independently](guidance.md). Visual detail selects a different [rehearsal file](input-passes.md) for Wireframe, Shaded or Rich. Choreography sets how precisely to direct the camera, action and timing. Try Shaded with Guided directions first. A sparse Wireframe can still require an exact cut. A Rich guide can leave gestures open. Keep required scene windows, identity, sound, contact and story facts fixed. Compare each result with its own inputs and check for copied drawing styles or frozen poses.

Follow [the production handoff](handoff.md). For requested stills show where the layout pixels enter image generation. Trace any selected stills into video generation. A motion study can use a guide alone if no still is required. Preserve the accepted predecessor for a continuous join. Leave uploads and generation to the project's separately authorized production route.

### Record the rehearsal

Keep a new scene in draft until you show and review a matching local rehearsal without AI or document an applicable exception. Honour script-only stops. Reuse a rehearsal only while it answers the same question for the current staging. Use 3D for spatial decisions.

Put one top-level `rehearsal` in the actual generated `request.json`, including when `kind` is omitted. Keep this review record out of the provider payload. Use a repository-relative path with forward slashes and replace the example digest with the file's lowercase SHA-256.

```json
{"rehearsal":{"path":"boards/gate.mp4","sha256":"0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef","question":"Can the driver see the gate?","result":"At 1.4 m eye height the wall hides it until the last 3 m.","reviewer":"board editor"}}
```

Use each JSON key only once per object. Saving or rechecking READY or RELEASE rejects repeated keys anywhere in the request, even when one spelling uses Unicode escapes.

For an exception use only these two fields inside `rehearsal`.

```json
{"rehearsal":{"exception":"no-scene","reason":"Standalone dialogue for the radio track. No picture or action is requested."}}
```

Give the specific reason. Use `repair` for a local fix preserving staging, `simple-insert` for an isolated detail with no new blocking, `flat-graphic` for flat artwork, `owner-waiver` with a citation to the recorded owner decision for this scene, or `no-scene` for work staging nothing, such as standalone dialogue or music. A label alone cannot waive a new scene. Unknown, mixed or conflicting records are incomplete.

Both reviewers must inspect the actual request and plan. Check the exception applies or view the rehearsal and compare height, distance, direction and visibility throughout the action. The save checks verify fields, pins and current bytes. They cannot judge applicability, authorship, geometry or what a viewer saw. Missing or contradictory staging needs CHANGES, unverifiable essential evidence needs BLOCKED. Both mean HOLD. Neither rehearsal nor waiver grants spending authority.

## 5. Compare the returned shot and decide

Watch the untouched original at speed. Then line up the guide and the take at the first pose, decisive contact, reveal and exit. Log planned frame, actual decoded frame and presentation time, observed difference and consequence. Match beats even when the lengths differ. Never retime the original just to make a comparison look good.

| Observation | Action |
|---|---|
| Gesture varies but the cause reads and the shot cuts well | Keep the performance. Note the tolerated difference. |
| Local blemish on an otherwise useful take | Save a short [repair comparison](../selective-video-repair/SKILL.md) before considering a new generation. |
| Hand misses, direction reverses, camera crosses the wrong side, or geography is impossible | Locate the first wrong state. Check the source, rehearsal and supplied inputs. Revise the blocking or reference before proposing another attempt. |
| Problem only appears in the edit | Compare each source at the join and repair the edit through [edit and conform](../edit-and-conform/SKILL.md). |

Hand off the shot IDs, editable source revision, exact inputs and versions, render settings, selected frames and hashes, timing changes, open uncertainties and the next responsible role. Use the existing job and evidence records. The film owner retains creative decisions, and an uninvolved reviewer checks the actual output.
