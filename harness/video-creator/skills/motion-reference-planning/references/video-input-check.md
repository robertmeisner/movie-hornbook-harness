# Check each decoded video guide

## Before upload

Work offline before credentials, quotes or transfers. Freeze the proposed request. For **every** attachment in order, record the exact local file, byte count, SHA-256, role, exclusions, field and slot. Hash again after inspection. Hold changed or unreadable files. On first upload the local record can read `images[0] still A, videos[0] motion B`, with both upload IDs pending. A and B here stand for full reviewed digests. Check rights, coverage, combination limits and [reference preflight](../../film-framework/procedures/provider-reference-preflight.md) separately. No step grants permission.

Before export, a visual reviewer independent of the exporter freezes each guide ID, shot, source path and digest, approved frame range and intended appearance in project custody. Keep that version outside exporter control. For flat motion require the chosen flat render. Never substitute a shaded editorial master, beauty still or earlier frame. Intentional lighting is valid with its own lit approval.

An independent output reviewer opens each actual resolved video beside that approved source. Inspect entry, contact, release and exit at useful size and keep the paired frame numbers, images and observations. Compare texture, shadows, text and competing silhouettes with the intended appearance and exclusions. Log any inapplicable beat with a reason. Check contact against the attached authoritative prop image and check audio against its assigned action. A label, digest, selected source or previous frame cannot establish appearance or approval.

Grill and release reviewers each verify the independent records against their custodians' frozen versions and repeat the comparison in actual attachment order, including custom packets. Check every slot for omissions, extras or substitutions. Hold on any difference, missing evidence or uncertain coverage. A packet cannot approve itself.

For each video run these locally on the pinned file. Keep the tool versions, reports, diagnostics and exit codes with the digest.

```sh
ffprobe -v error -show_format -show_streams -show_frames -of json guide.mov
ffmpeg -v error -xerror -i guide.mov -map 0:v -map '0:a?' -f null -
```

Identify every stream by index, including alternate video, attached pictures and audio. Establish which stream the recipient decodes. Hold ambiguity, decode errors or incomplete evidence. Compare frame widths and heights throughout, multiplying decoded width by height for pixels per frame. Record coded size, sample aspect, display aspect and rotation separately. Use the rule's specified orientation and units. Check codec/profile and pixel format. Compare nominal and average rates with actual presentation intervals. Use presentation timestamps in stream time base through the last frame plus its duration, preserving gaps and variable timing. Compare with stream and container durations. Record audio presence, codec, sample rate, channels and span.

Retain dated wrapper and upstream sources with locators for the exact provider, endpoint, model/version and mode. Copy the applicable input rules, including inclusive or strict bounds, into each file's report. Here every row uses **fictional sheet P**, Paper Mill, /draw, v1, motion mode, 2027-01-01, input table. Replace it with actual evidence for real work.

| Measurement | Original B → derivative C | P rule | Decision |
|---|---|---|---|
| Decoded size | 400×250 → 800×500 | even sides | pass both |
| Pixels | 100000 → 400000 | at least 400000 | fail → pass |
| Display aspect | 8:5 → 8:5 | 8:5 square pixels, no rotation | pass both |
| Rate | 25 → 25 fps | constant 25 fps | pass both |
| Duration | 160 → 160 ms | 120–200 ms inclusive | pass both |
| Codec | raw gray8 → raw gray8 | raw gray8 | pass both |
| Audio | absent → absent | silent video without audio streams | pass both |
| Audio sample rate | absent → absent | applies only to sound mode | inapplicable |

A mandatory violation fails. Mark a missing rule or measurement unknown and incompatible sources conflicting. Hold all three outcomes until corrected or resolved with evidence. Mark inapplicable only with a documented reason. A 3840×2160 output, cheap quote or ready upload changes none of these decisions. Judge artistic suitability independently.

## Verify the derivative and final request

Keep B unchanged. Before making C, record the permitted transform, source digest, tool/version and settings. Here take the entire rectangle at (0,0), 400×250, and double both axes by nearest neighbour without retiming. Write a new file. Rehash B and review C under its own new digest. Probe C afresh.

Pair **every** decoded frame in presentation order. Save an indexed comparison of timestamps, durations, expected transformed content and actual content, including crop edges and landmarks. Here each source sample must fill the corresponding 2×2 block and starts stay at 0, 40, 80 and 120 ms with 40 ms durations. For lossy media specify justified tolerances before comparison and inspect aligned full sequences for framing, action and detail loss. Hold unexplained differences, swaps, omissions, duplicates or drift even when endpoints and counts agree. Check audio alignment and contents where present. Upscaling restores no lost detail.

Rebuild and independently review the real packet after changes, repeating eligibility, creative checks and authorization for the revised bytes and new packet ID. Keep all other hashes, roles and slots fixed. Only after separately authorized transfer, bind each returned ID to its account, receipt, exact bytes and slot. Immediately before creation, offline before that command accesses credentials, rehash and compare the entire resolved ordered body with the reviewed pins and receipts. Check inline bytes and URL evidence too. For example, expect `images[0] image-1 → A, videos[0] video-2 → C`. A stale `video-old → B`, missing ID, reorder or unverified mapping stops creation.

## Declare evidence for offline preflight

In the project's `request.json`, use `attachments` as the actual ordered input list and `motionGuides` as one row per video in that order. Keep the provider format separate. The workflow checks this convention before running the project's offline validator. Without `motionGuides` there is no automatic guide coverage. Manually reconcile the actual body even when the check passes.

Use the following JavaScript shapes to write JSON. Each `pin(name)` stands for exactly `{path, sha256}` with a repository-relative slash path and lowercase SHA-256 of the current file. Use unique guide IDs and slot names, explicit roles and nonempty files without links. Frame pairs are source frames from the first included to the first excluded. Record the exact transform settings or `identity`.

```js
// The source custodian saves approval.json before export.
const chosen = { guide: 'g1', shot: 's1', appearance: 'flat', // or 'lit'
  range: [0, 24], source: pin('flat.mov') }
const approval = { ...chosen, reviewer: 'director', approved: true }

const prop = { kind: 'image', slot: 'i0', role: 'prop shape', ...pin('prop.png') }
const video = { kind: 'video', slot: 'v0', role: 'motion', ...pin('clip.mov') }
const voice = { kind: 'audio', slot: 'a0', role: 'dialogue', ...pin('line.wav') }
const attachments = [prop, video, voice]
const item = { ...chosen, slot: 'v0', trim: [2, 22], transform: 'crop left 4px' }
// After inspection the output reviewer saves review.json.
const review = { ...item, output: video, bindings: [prop, { slot: 'v0' }, voice],
  reviewer: 'viewer', approved: true }

// Add these fields to the local request. Keep the rehearsal and other pins.
const local = { attachments, motionGuides: [
  { ...item, approval: pin('approval.json'), review: pin('review.json') }
] }
```

In each review, copy every audio and image binding in full and represent each video by its slot in the same position. Pin the reviewed video in full as `output`. Keep the visual evidence alongside these decisions. Reuse unchanged records. Renew affected reviews for changed bytes, trims, transforms, slots or bindings and obtain fresh source approval for changed source choices. Preserve superseded evidence.

Run `film-request-preflight` on the frozen folder. With IDs pending omit both final fields. A local READY still requires HOLD at release. After separately authorized transfer freeze a **new** request and run both reviews afresh. Add `resolved: pin('resolved.json')` and `receipts: pin('receipts.json')`. Retain the actual redacted body and transfer records. Extract these two arrays independently in attachment order, using unique returned IDs. For the example the resolved list is `[{slot:'i0',id:'image-1'}, {slot:'v0',id:'video-2'}, {slot:'a0',id:'audio-3'}]`. Each receipt adds the full local attachment, for example `{slot:'v0',id:'video-2',attachment:video}`. Never manufacture receipts from the proposed list. Verify each against the original transfer and account.

Inspect `preflight.json` for errors and `motionGuides.stage` (`local` or `final`). Positive saves and final checks rehash the inputs and bind the verdict to the request. RELEASE needs the final stage. This proves consistency only. Rights, reviewer independence, actual media and owner authority still need separate checks. From the harness source root run `node --test test/motion-guides.test.mjs` for a synthetic three-guide example with two substituted parents, a permitted lit guide, corrections and final receipts.

## Read the result and recover

Follow [asset production](../../asset-production/SKILL.md) and [same-job recovery](../../video-provider-selection/SKILL.md#verify-the-request-and-recover-the-take). Record storage readiness and quote separately. Save `sent, result unknown` with time and maximum exposure before sending. Count the attempt and cost against the cap. Keep the redacted creation response, job ID and state, actual render or failure, settled charge and take acceptance as distinct evidence. HTTP 202 with a failed job stops immediately. Preserve the error and reconcile charges. A queued job stays pending. Retrieve and inspect a successful render before independent take review.

On timeout keep the target frozen across packet IDs. Within existing authority and limits use only status or retrieval for that same attempt. With missing or ambiguous ID, reconcile against provider history using account, request identifier, time and packet evidence. Never guess a job or replay creation to discover an ID. If unclear, stop and ask the film owner. Only provider evidence of both no job and no charge frees the attempt. Preserve earlier evidence even if current inputs fail. Never automatically upload, resubmit or switch. A corrected attempt needs fresh review, applicable new authorization and remaining budget and attempts.

## Try it offline

From the installed motion-reference-planning skill folder run `node video-input-exercise.mjs` with Node 22+. The [exercise](../video-input-exercise.mjs) uses four in-memory frames and a counting fake. It exercises the pixel floor, sequence, binding and response decisions only. Expect zero creates for small, missing rule, swap, drop, drift, stale ID and reversed slots. Boundary reaches output review with one create. Failed stops at 202 with one create. All three timeouts stay pending with one create each. Only the uniquely identified timeout looks up job-7. Charges remain unknown and no take is accepted.

Compare the three sequence holds using `timesMs`. Swap exchanges only the two middle pictures at fixed times (0, 40, 80, 120 ms). Drop omits the 40 ms frame. Drift keeps the pictures in order and moves the third frame to 81 ms. Each must stop at `sequence`. A later `binding` rejection would mean the sequence check missed the change.
