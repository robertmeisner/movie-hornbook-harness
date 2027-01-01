---
name: video-provider-selection
description: Compare video services for a shot by reference support, rights, sound, cost and recovery. Use when choosing a video provider, comparing ways to send references or deciding whether to switch services.
---

# Choose a video provider

The **model** generates the take. The **provider** receives the media and bills the account. The interface you use determines which controls you can reach. For example, you can request Seedance 2.5 through BytePlus ModelArk directly or through ElevenLabs Flows. Choosing either leaves the Hornbook development agent's provider and billing profile unchanged.

## Compare the same shot

Honour a requested generation size at the point of purchase. For example, if the owner specifies 480p and the model starts at 720p, stop before submitting. Shrinking the file later still incurs a 720p charge. Keep this decision separate from the size of an existing original used in local postproduction.

1. Start with the [rehearsal handoff](../shot-previsualization/handoff.md). List the essential stills, moving guide, exact endpoints, approved voices and native sound needs. Mark optional inputs. Fix the output duration, aspect, resolution, quality and delivery deadline.
2. Check the available integrations without a test generation. For each candidate, record the account, recipient, model version, mode and dated evidence. Check count, format, size and duration limits and whether the **whole combination** works together. A reference can guide appearance without fixing the first frame. If exact endpoints exclude essential voice input, reject that mode.
3. Before any transfer, check consent for likeness and voice, rights for the intended use, permitted recipients including upstream processors, retention and sharing terms. Use only an approved account and credential mechanism. Leave sign-in to the account holder. Keep keys, tokens and signed links out of notes. An estimate that uploads media also needs transfer permission.
4. Compare the total for the same deliverable. Include input clip length, output length, resolution, sound, minimum charges, fees, covered credits and overage. Record the quote date, unit, maximum cost across allowed attempts and remaining budget. Check queue time, cancellation, failure charges and how to retrieve the original. Leave unknown costs open until verified.
5. Eliminate routes missing a required control, permission or verifiable binding. Among the rest, choose the one that meets the deadline and budget with the best evidence from comparable accepted takes. Record the reason and any fallback in the job. If none qualifies, hold and name the missing capability or decision.

## Worked choice for Seedance 2.5

Suppose a six-second take needs two appearance stills, a four-second camera guide and native effects. The guide must influence motion without forcing its opening pose. Check the following examples again on the selected account. Documentation checked 20 December 2026.

**BytePlus ModelArk direct.** In the [create-task API](https://docs.byteplus.com/en/docs/modelark/create-video-generation-task-api), check the [Seedance 2.5 examples](https://docs.byteplus.com/en/docs/ModelArk/seedance-2-5). Map each still to an `image_url` item with role `reference_image` and the clip to a `video_url` item with role `reference_video`. For the clip, verify a permitted fetchable URL or an eligible `asset://` ID. A local path cannot supply the clip. Never make a private guide public to satisfy a URL field. Use [ModelArk pricing](https://docs.byteplus.com/en/docs/modelark/model-pricing) for the video-input case with four seconds in and six out. An output-only quote could understate the cost.

**ElevenLabs Flows.** On the connector observed 20 December 2026, explicitly connect both stills to `reference_images` and the guide to `reference_videos`. Leave start and end frame slots empty. Read back the connected sources, duration, resolution and audio settings after edits. Before paid execution, use `creative_run_flow_nodes` with `estimate_only=true` on the intended nodes. Stop at `needs_confirmation` and resolve the required confirmation. A quote grants no spending authority. The [ElevenLabs Image & Video API guide](https://elevenlabs.io/docs/eleven-api/guides/how-to/image-and-video/references) describes previous generations, uploaded assets and inline media for that API. Verify Flows connections separately.

**Check the link before sending.** An ElevenLabs library `preview_url` we checked returned a single WebP thumbnail. A server can report success for the wrong file. Fetch the approved link without your personal login, check the file type, decode the clip, check its duration and compare its hash with the intended rehearsal. Make sure the link lasts long enough for the service to fetch it. A storage service is another recipient and needs permission too.

If you have no eligible ModelArk asset or permitted URL, rule out that direct request. Choose Flows if its private transfer, connected inputs, terms and quote all qualify. If the guide is essential and neither route can receive it, hold the shot.

## Verify the request and recover the take

Follow [reference preflight](../film-framework/procedures/provider-reference-preflight.md) and give [prompt engineering](../prompt-engineering/SKILL.md) the selected mode and ordered mappings. Inspect and hash the exact files before upload. For inline bytes verify the decoded content, for URLs verify the served file and access window, and for asset IDs trace the upload receipt to the file hash and account. Match each to its final field and position. Map each approved voice to its speaker and line. Keep the score separate. Complete independent request review, preflight and execution authorization before submitting.

[Read the job state and recover the same attempt](../motion-reference-planning/references/video-input-check.md#read-the-result-and-recover). A terminal failure in a 202 response stops creation work. Hold an uncertain ID without guessing or resubmitting.

Keep a redacted copy of the sent request, job ID, status and charge evidence. A queued job or timeout is pending. Reconcile the original job and cost before considering another submission. On success save the unchanged original and its hash. Check the actual duration, resolution and audio tracks. Watch the motion and cuts, and listen for native effects, speech and unwanted music before output review.

Never retry or switch automatically. Record what failed and what would change, preserve prior attempts, and recheck the new recipient, rights, bindings, sound, price and remaining authorization. A provider switch does not reset the attempt limit.
