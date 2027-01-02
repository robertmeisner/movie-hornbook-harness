---
name: motion-reference-planning
description: Plan targeted image repairs and video action with drawings on photos or frames, blocking diagrams and storyboard guides, mapped to the controls the selected tool supports. Use when drawing arrows, boxes, trajectories or pose guidance on a photo or film frame, marking actors, props, supports and anchors for a video tool, or drawing guidance for a targeted image repair. Not for the prompt text; use prompt-engineering. Not for whether the movement is physically possible; use physical-plausibility.
---

# Motion reference planning

Before asking the director for a scene decision, [show the exact clip, numbered pictures and prompt together in chat](../local-film-review/scene-board.md). Keep this out of a blind first watch.

For a new scene, start with [a local rehearsal without AI](../film-framework/first-session.md#first-show-the-action). Compare the actual result with the intended shot.

For Seedance and other stateless video models, prepare a self-contained visual packet by default: the model has no project or chat context. Provide current source-bound character, set and important-prop references by aspect and a drawn plan of entry, cause, contact and exit. Reuse a guide only when its reviewed source, action and material states still match. The guide is planning evidence, not proof of missing geometry or production readiness. References reduce ambiguity but cannot guarantee correct output; independent review of actual motion remains required. Static-edit diagrams remain conditional as below. This skill prepares references; it does not authorize generation, uploads, paid calls, model downloads or replacement artwork. Continue an already authorized diagnostic with its frozen inputs unless that task explicitly includes a reference change. A new guide, request ID or image hash never resets a target's exhausted attempt cap.

Read the current task and [reference authority](../film-framework/procedures/reference-authority-and-transitions.md). For a static repair, use [annotated photo guides](references/annotated-photo-guides.md) below. When choosing a motion route, read its relevant row in [dated capabilities](references/capabilities-20261018.md). The evidence distinguishes documented modes from proposed experiments and current local/tool support. Refresh the selected surface's schema before execution. An API key or model name establishes neither compatible controls nor permission to use them.

Before requesting new views, [walk the current cut and check the replay](references/cut-reference-audit.md). Before drawing entry poses, [decide what crosses the cut](../film-framework/procedures/reference-authority-and-transitions.md#decide-what-crosses-the-cut).

Before inserting a previous frame, [check the entire exit and rebuild the ordered preview](../asset-production/prop-state.md).

Choose a body view at the planned angle alongside the face. Before using a returned wide still for motion, [check the figure and floor placement](references/wide-still.md) against those sources and the plan.

When simplifying a rehearsal, [keep one layout through the take](references/layout-check.md).

## Optional offline cut exercise

A keeper grips a lever. Try four edits before reading the answers. Continue the pull, widen to the room, cut to the next harbour, then flash back to last winter. For each, name the timeline neighbour and story predecessor, what travels and whether to send the exit image. Assume no upload or production binding.

| Edit | Worked decision |
|---|---|
| Continue | A → B, both predecessors A. Check the accepted grip and motion. A sharp exit can supplement clean sources for hand position without fixing B's first frame. |
| Widen | B → C, both B. Carry grip, direction and fixed mount. Keep the close view local if it would copy the crop. Use qualified room geometry for the wider angle. |
| Travel | C → D, both C. Establish departure, passage and arrival. Carry the keeper and evidenced luggage. Withhold the room and its fixed lever. |
| Flash back | D → E on screen. Resume winter take W in story time. Verify the scripted time change and W's state. Withhold D's present-day clothes and set. |

Try breaking A → B. Blur or an obscured hand leaves the grip unresolved. If A is missing, wait for the accepted take. If rejected, retain it as failure evidence only. If a required fixed start would disable speech, hold for a supported combination. None of these permits substituting a board or dropping a requirement.

For the timing part, run `node cut-exercise.mjs` beside [this script](cut-exercise.mjs) with Node 22+, FFmpeg and ffprobe on PATH. It creates and removes a six-frame pattern, extracts two RGB24 frames and compares their hashes and times with a fresh full decode. Predict the exit for source frames [1, 4) before looking at the output.

Frame 3 exits at PTS 2750 in a 1/1000 time base, 0.75 seconds after frame zero at PTS 2000. Frame 5 at PTS 3250 is real but outside the trim. Compare the printed handoff with the file tail and check that actual bindings are empty. This pair checks selection only. To establish movement or contact, inspect the surrounding action on both sides of the cut.

## Draw guidance on the actual photo or frame

For video, prepare the baseline drawn action plan required above; use annotations over an actual clean frame when placement or contact needs that context. For static edits, prepare a separate guide when the owner requests annotations or exact actor/platform, object-anchor or contact placement remains ambiguous; an unambiguous static edit need not acquire a diagram. Mark the source-backed platforms, actors, important objects/supports and intended local change; distinguish observations, proposals and uncertainty. Retain the original unchanged. A small crop and a few clear marks are often enough.

Follow [the photo-guide procedure](references/annotated-photo-guides.md) for transforms, raster inspection, clean/guide input roles and actual-result review. Supply only qualified aspects: a later full-frame reference can leak a future pose, prop or fixture even when prose excludes it. Cropped feet or a hidden end of a rope are not automatically defects, and an advisory drawing cannot prove an unseen station or contact. Extra motion-control techniques below remain conditional on the actual need and supported route; the baseline video plan remains required.

## Choose the reference type

| Type | Purpose | Execution distinction |
|---|---|---|
| Motion card / standalone boxes and arrows | Explain who moves, in which direction, what remains fixed, and contact order | Always usable by the planning agent; feeding it to a multimodal video model is conditional and may fail |
| Annotated duplicate of a frame | Explain a local region, path, support or contact relative to accepted art | Retain a clean original separately; marks are advisory instructions, never new costume/props |
| Storyboard panels / rough animatic / clay render | Convey a few key poses, cuts, blocking or camera intent | A reference mode may interpret them; first/last-frame or keyframe-guide modes can instead force their drawn pixels/composition |
| Trajectory / pose / depth / edge control | Supply a signal to a specifically trained motion or structural control route | Requires the matching model/adapter/nodes and encoding, not a generic image-reference socket |

A still arrow communicates direction but does not contain a temporal trajectory. A box is not a pose skeleton, and a sketch with arrows is not a depth map. A video containing animated boxes may be useful as a semantic animatic; it does not become a supported pose/depth control video merely by being a video.

## Prepare the smallest useful card

Start from the selected successful footage when the owner asks to retain its look or delegates that selection. Pin the original video, the selection rationale and exact frame lineage; reuse its character, material and set appearance instead of mixing idealized older boards. Add a separate source only for a genuinely missing subject and limit its role. Record any owner-directed appearance exception precisely, retaining the superseded description. Incidental pixel detail must not block an authorized prototype after that choice; material identity, prop state/support/count, story and causal continuity remain binding. This does not qualify the parent video's motion or unseen geometry.

Define the shot's uncertainty first. The receiving model has no unstated project or chat knowledge: supply enough qualified actual references for important actors, set, objects and entry/cause/contact/exit cues, supplementing missing material aspects. Selected images and sparse visual cues are primary for material appearance and contact, paired with concise high-level text; avoid unnecessary constraints. Keep complete state/continuity and editorial clocks in the internal ledger, not copied wholesale into the prompt. Name stable character/prop IDs, entry state, contact/transfer and exit state in planning. Before compiling, check actor, intended cause and reaction in order: a passive prop's material movement requires a readable source-supported cause, including actor contact, wind or gravity; ambiguity remains unresolved. For example, bad: “the lever moves down”; good: “the keeper pulls the lever down.” Use a few ordered beats such as approach → contact → response → separation. Preserve essential order without directing every second. Allow natural head angle, gaze, blink and weight variation. Retain the owner's camera choice; an object-motion arrow must not silently become a camera move.

Use either a sparse diagram, a separate transparent overlay on a duplicate, or two/three clearly ordered panels when they make the action easier to read. Use a small legend: entity ID, approximate occupied region, movement arrow, contact point and fixed support. Label the coordinate frame (screen or world), view/camera and panel order. Depict one object once per panel; distinguish ghost positions explicitly so they do not suggest duplicates. Keep annotation away from faces, hands, knots and structural anchors when possible. Do not alter the clean source to make a proposed action appear already accepted.

For contact, show the actual interacting feature and separate support: the fingers on the lever's knob versus the sleeve beside it, a mooring loop versus the loose end of the rope, the base of a lamp versus its handle. Draw the allowed displacement and its cause. Do not attach a prop to the wrong body part, move a fixed anchor, invent an open route or infer removal from occlusion. Use [physical plausibility](../film-framework/procedures/physical-plausibility.md). For a camera/location cut, preserve world anchors and travelling-object state rather than copying screen coordinates or the prior background.

Where one object goes into or under another, such as a logbook under the keeper's coat, show both source-based objects separately at contact and after placement, each with its own material and approximate size. Describe a transfer, never one object that turns into the other. A proposed composite illustrates the intended state; it is not a photograph of that state or proof of hidden geometry or actual motion. Preserve the source order of the transfer and any following contacts without turning it into per-second choreography.

Retain clean source path/hash, crop/resize/overlay transform if used, diagram path/hash, IDs, authority by aspect, excluded aspects and actual input-role mapping. Resolve conflicts before submission: approved references govern their qualified identity/material/geography aspects; the source and continuity ledger govern physical state; the diagram governs proposed action/blocking only. Unknown geometry stays unknown. A diagram is advisory by default, not a `start_frame`, `end_frame`, timeline, pose or depth control.

## Map to the actual route

Plan each video slot against [decoded input limits](references/video-input-check.md). Try the offline exercise before choosing a guide size.

- **Semantic reference route:** supply the clean appearance/geometry image separately from the diagram only when the authorized surface accepts distinct references and safe roles. Assign the diagram's limited purpose and exclusions in concise prose. For a node with documented reference labels and a full-reference format (for example a native local MiniMax H3 reference node), use them only when that is the actual node; do not copy those tags into unrelated APIs. If a safe semantic guide input is unsupported, retain the drawing locally, compile its essential reviewed beats into text and record the omission; preserve approved voice references and unresolved coverage. Do not sacrifice the clean image or insert a collage by default.
- **Dense/sparse control route:** use the documented track editor/preprocessor, expected resolution/frame grid and matching control checkpoint. Inspect the rendered guide before inference. Separate the guide from the clean first frame and from identity references. A human-pose extractor is not established as valid for a gull, a sail or a boat; select a suitable verified signal or leave that route unqualified. Do not invent `motion_path`, `annotation_role`, mask or strength fields absent from the actual schema.
- **Endpoint/keyframe route:** use only when exact visual anchoring is explicitly required, reviewed and supported. Never feed a planning diagram as the visual endpoint merely to make a reference slot accept it. Keyframe anchoring and semantic action reference are different contracts.

For an eligible semantic route, a concise assignment can be: “Image A supplies the accepted keeper, coat, lever and set geometry. Image B is a planning diagram only: follow the order in which the hand reaches the lever, grips it and lets go; its boxes, arrows, labels, lines and flat drawing style are not visible content. Preserve the camera and the lever's fixed mount. Allow natural performance variation.” This is a testable direction, not a guarantee that marks will disappear.

The drawing does not preserve an exact voice. Retain the saved audio hash, exact dialogue and intended reuse separately. Native sound or timbre reference is not proof of the same performance or lip-sync. A motion-only diagnostic remains motion-only; do not call it a completed speaking scene. Film-specific video requests keep `NO BACKGROUND MUSIC.` and separate music production.

## Local dry run and bounded pilot

Prepare without submitting: selected model/version and surface; dated source/schema; exact actual ports/settings; clean/annotated input roles and hashes; camera/place/epoch; causal beats; saved speech; expected output and rejection conditions; execution authority, resource/cost cap and retry stop. Mark unavailable controls and unsupplied inputs explicitly. A local node can call a paid service: inspect the expanded graph, installed dependencies and backend before claiming native local execution. Missing weights/nodes do not authorize downloads or a provider switch.

Check that the card is legible at the actual reference resolution; all relevant anchors are inside the crop; arrow start/end cannot mean a camera move; contact is anatomically and physically possible; panel order and unchanged objects are clear; no diagram/endpoint/appearance conflict exists. Preserve accepted inventory and source bytes. A valid SVG or JSON proves packaging only.

When already authorized, run the smallest supported shot that tests the uncertainty. Change only the reference method under test, retaining clean art, camera, settings and speech where comparable. Do not automatically run A/B pairs or retry. Save exact request before the call and retain unchanged returned originals, actual settings, hashes and selection state immediately afterward. Stop at the agreed limit or failed pilot.

Inspect actual motion before/during/after contact and occlusion and on both sides of cuts. Identify the object from actual frames and source before judging continuity; compare fixed camera/world anchors and distinguish parallax from an uncaused prop jump. Name similar objects distinctly: the small lamp in the keeper's hand is distinct from the great lamp of the lighthouse, so name each explicitly rather than using one word such as “lamp” for both. A review may find that an object jumps or deforms around a contact while the exact contact stays uncertain; report the one without claiming the other. Reject annotation leakage, box-shaped actors, copied sketch style, duplicates, identity/geography drift, a contact by the wrong part of the body, unsupported load, premature reaction, teleportation or forced still convergence. Check camera behavior and natural acting; review exact speech/lip movement separately when in scope. Have the uninvolved reviewer assess the actual result. Matching endpoints, a readable card and official demos do not qualify motion. Retain failures and narrow the next hypothesis instead of regenerating the storyboard.
