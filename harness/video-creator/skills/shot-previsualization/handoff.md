# From the rehearsal to the take

For a returning location, [compare the two sides of the cut](space.md#pick-up-where-the-last-shot-ends). Preserve the pinned references, editable scene, camera and object paths. For a [3D shot](space.md#build-and-check-the-moving-shot), keep the actual moving view and a second view of the critical instant. Recheck the resulting footage for a reset or impossible movement.

For a new scene, [show the local rehearsal without AI first](../film-framework/first-session.md#first-show-the-action). If only a board was possible, state which motion remains untested and resolve that gap before relying on it.

[Choose visual detail and choreography](guidance.md) before writing the video prompt. Hand over both choices, any camera, motion and timing overrides, mandatory facts, guide file and hash, source interval, ordered stills with hashes and roles, and exclusions. Changing visual detail requires a different video. Changing choreography alone keeps the files. Review each strong composition still for conflicts with the intended freedom. Preserve qualified coverage of every essential identity, prop and location and all required voice inputs. Hold on any missing or conflicting requirement.

Keep the output clock separate from the source interval. Give each required scene its start, end and action. Check the final end against the requested duration, provider limits and sound cues. Plan spare frames for the editor (handles) at each end of the take and note them in the [storyboard](../film-framework/templates/storyboard.md): they stay inside the authorized duration, hold no required action, and are left out at any end where the take must start or stop on an exact frame. Required action and boundaries take precedence over softer rhythm directions. Inspect the returned action and both sides of each cut at decoded times.

Watch the selected interval and inspect its boundaries. A written range does not trim a video. If only an excerpt may be seen, prepare, inspect and hash that clip and update its timing and label. Reconcile all mappings with the final request. Selection alone grants no upload, spend or retry. Compare the take with its own guide for leaked linework, proxy colours, held poses or temporary sound.

When the story depends on a [line of sight](../film-framework/procedures/sightlines.md), give the reviewer one sentence they can test. For example, “The crew points towards one tower ahead. In the reverse view the rear window shows open water. Cut to the tower beyond the bow.” Keep the constraint in the request or its pinned criteria even when the camera can improvise. Hold a conflicting guide or still for correction.

For a software question, [state what the picture shows](../explainer-storytelling/SKILL.md#what-the-picture-shows) in the existing handoff. Name the visible item, trigger and result with their times. Keep gaps explicit. A timing study can settle a cue. A diagram can explain an idea. A claim about what the application did needs the [recorded action and result](../software-recording/SKILL.md).

## Give each reference one job

Use the [existing reference plan](../film-framework/templates/reference-plan.json). For each source record its path, hash, revision, place and time, authority, useful aspects and exclusions. Put shot and beat times in the editorial ledger. Preserve the baseline drawn action plan in [motion-reference planning](../motion-reference-planning/SKILL.md).

| Source | Useful influence | What to keep out |
|---|---|---|
| Clean rehearsal frame | Camera, framing, relative scale, overlap and placement for one still | Proxy colours, faces, materials and any claim about unseen geometry |
| Rough moving guide | Framing, travel, camera rhythm, relative staging and order | Proxy anatomy, diagnostic colours, guides, temporary sound and placeholder type |
| Selected clean still | Approved face, material, costume, geography or lighting, as qualified | A future state, incidental pose, unrelated background or a hidden support inferred from the crop |
| Last accepted continuous frame | What and who are present, holder and attachment state, direction and actual boundary | An invented reset to the original board |

## Take the layout through both requests

Open or build the layout first for an existing or requested rehearsal or precise staging. When stills are requested or needed, follow the sequence below. A motion-only exploration can use a guide alone even at Rich detail if no still is required. In that case skip image generation and image labels and go straight to step 5. Production still requires qualified visual coverage. For local practice see [the harbour walkthrough](example.md#from-three-layouts-to-three-stills). Leave every unsent input marked as planned.

1. **Select the layout.** Open the current rehearsal or make the requested one first. For each needed view, extract a clean frame from the C++ render or other chosen layout at native size. Keep annotations separate. Record shot, source revision, parent hash, exact frame, local time, transform and extracted SHA-256. Inspect those bytes. If the hand hides the grip, choose a clearer moment or fix the camera before continuing.
2. **Prepare the image request.** Use the route checks below and the [asset production procedure](../asset-production/SKILL.md) for each stage. Attach the exact clean frame as an image input in a supported reference or edit mode. Map it to composition or set geometry in the plan. Supply qualified identity and look sources separately. If the route accepts only text or cannot combine essential sources, hold the request. For example, “Keep the camera angle, hand spacing and lever pivot from image 1. Use image 2 for the keeper's face and coat. Render the pier in weathered timber under natural light.” Match labels to actual inputs.
3. **Verify the binding at both stages.** Before upload, check the exact files, hashes and intended fields against the reviewed request. Before submission, trace each hash through the attachment or upload ID to its field and position in the final request. After an authorized submission, match the sent request to the returned job ID or receipt where available. Record the mapping in `providerCompilation.referenceMappings` and retain the actual request. A filename in prose, a local preview or an unused upload supplies no pixels. If an essential input is missing, swapped, unsupported or unverifiable, stop. Keep the plan local until resolved.
4. **Compare the returned still side by side** with the layout and approved sources. Check framing, horizon, relative size, screen direction, occlusion, reach, supports, identity, materials and story state. A convincing face cannot rescue a reversed lever or a lamp lit before the pull. Record the discrepancy and hold that candidate. Check the layout, supplied inputs and prompt before considering any authorized retry. Retain the original, its hash, parents, rights and independent qualification for the aspects it can supply.
5. **Prepare video.** Bind any selected qualified stills to actual video image-reference slots. Verify [visual coverage](../film-framework/procedures/reference-authority-and-transitions.md#production-visual-coverage-admission) and the resolved bindings again. Preserve the accepted boundary. If a moving reference is requested, [prepare a clean motion guide](clean-motion-guide.md) and use it as supported below. Watch the returned take at speed and scrub before, through and after contact. Compare the approach, grip, pull, release and reveal with the rehearsal, then check both joins. Matching poses alone leave motion unverified.

## Pick an available route without spending

Use [video provider selection](../video-provider-selection/SKILL.md) when choosing or switching services. Compare the same moving rehearsal, stills and sound request on each service. Keep the result with this handoff.

Check image and video separately before any upload or generation. Include both stages in the total and keep each within its own authorized inputs, rights, cost and attempts. Check the current provider surface and upstream constraints with [reference preflight](../film-framework/procedures/provider-reference-preflight.md). Keep one short comparison in the job. For each primary or alternative record the model and version, supported combinations and limits, aspect, length, resolution, quality, sound behaviour, recipient, terms, queue and failure behaviour, dated price basis, maximum total and remaining attempts. Compare covered subscription and per-use costs on the same brief. Treat claims about which model suits a style as hypotheses. Check availability from the approved tool inventory without reading keys, installing software, signing in or making a test generation.

- **Motion plus stills supported.** Map the clean guide to its actual video-reference slot. Map only the qualified stills to image slots. Mark the intended influence of each by its real reference label. A supported upload alone does not establish that the combination works.
- **Video accepts stills only.** If the moving guide is essential as an input, stop here. Otherwise keep it local and record the omission. Use the minimum compatible approved stills and describe the camera and indispensable beats in words. Do not send a rough proxy as a compulsory first frame. If only an exact endpoint mode exists, use a qualified endpoint or hold the request.
- **Guide too long or conflicting inputs.** Split at an authored boundary if it preserves continuity, retain frame mappings and recompute cost. Omit optional conflicting controls and record why. If a material lock cannot be supplied, stop and name the missing reference.
- **Slow, failed or unclear job.** Preserve request ID, status and charge evidence. Reconcile the original job before another submission. A backup can change recipient, rights, duration limits and price. Recheck all of them and the remaining [execution authorization](../film-framework/templates/generation-authorization.md). Never fail over or reset the attempt counter automatically.

### Dry comparison for a six-second shot

The following is a planning example. Verify real capabilities and costs before a request. A named model may have different input modes through another provider.

| Route | Request to verify | Candidate inputs and transfer | Cost and next decision |
|---|---|---|---|
| A · proposed primary | 6 s, 16:9, 720p, native effects | Moving guide plus two appearance stills to account A, if simultaneous inputs are supported | Obtain a dated per-second quote including sound, minimum billable length and fees. Cap the proposal at one submission and no retry. |
| B · possible alternative | 6 s, same aspect and quality, sound support unknown | One still only to account B. Keep motion local and describe the pull and sweep. | Check covered use, quota, rights, recipient and sound first. Hold if essential timing or sound cannot be met. No automatic switch. |

Use the configured, approved integration and non-generating status checks. Let the account holder handle secrets and sign-in outside chat. Do not copy tokens into evidence. Quote the actual recipient, model, input types, length, quality, sound, total and attempt limit before proceeding. Reuse an existing grant only if it covers that exact request. Otherwise obtain the missing decision.

## Brief the prompt engineer

An example direction for a supported combination follows. Replace the labels with the actual mappings. Fill in the `scene-video` template as the [prompt library](../film-framework/prompts/README.md) says, keep the required sound line and follow [prompt engineering](../prompt-engineering/SKILL.md).

> Use the motion guide for the camera's approach and the order of the action. Take the keeper's coat from still A and the weathered tower from still B. The keeper closes a hand around the grip and throws the lever. The beam then crosses the water. Stay with the beam long enough to see the reflected light.

Give essential timing windows only where supported and needed. Keep exact approved dialogue, causal diegetic sound and the required `NO BACKGROUND MUSIC.` line in a video request. Keep the score separate. Run the existing independent request check and `film-request-preflight` for generation, save the actual request before any authorized call and retain the unchanged result and cost evidence immediately. Review through `film-output-review` on the real attempt. Do not count the rehearsal as another production input unless its actual transfer was covered.

## Make sound follow the edit

After viewing the actual cut, try a separate instrumental cue sheet with [audio production](../audio-production/SKILL.md). For the harbour study, leave 0–2 s open for waves, let a low pulse gather from 2 s to contact, leave space for the mechanical click and bring in a sustained note as the beam becomes visible. Follow the actual contact and reveal if the take differs. Compare with silence before commissioning a score. If the tail grows, recompose the release against the new out-point.

Verify rights for the intended distribution and commercial use. Quote and authorize any separate music service on its own merits. Mix under the original dialogue and effects with headroom. Listen across cuts on the final export and retain the stems, cue times and a way back to the unmixed version.

## Worked comparison

Suppose planned grip contact is frame 65 of a 24 fps rehearsal. In one take the hand closes at decoded time 2.84 s and the beam starts at 3.47 s. A modest timing difference may cut well. In another the lamp is lit at 2.5 s before the hand arrives. Check for a still that already shows the lamp on, an earlier cue in the guide, a wrong reference assignment or a cut that removed the pull. Record the observed failure separately from any suspected cause. Compare actual frames on both sides of the join. Keep a legible performance, correct misleading input, or return to staging before spending again.
