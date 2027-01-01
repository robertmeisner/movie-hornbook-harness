# Check each decoded video guide

## Before upload

Work offline before credentials, quotes or transfers. Freeze the proposed request. For **every** attachment in order, record the exact local file, byte count, SHA-256, role, exclusions, field and slot. Hash again after inspection. Hold changed or unreadable files. On first upload the local record can read `images[0] still A, videos[0] motion B`, with both upload IDs pending. A and B here stand for full reviewed digests. Check rights, coverage, combination limits and [reference preflight](../../film-framework/procedures/provider-reference-preflight.md) separately. No step grants permission.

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

## Read the result and recover

Follow [asset production](../../asset-production/SKILL.md) and [same-job recovery](../../video-provider-selection/SKILL.md#verify-the-request-and-recover-the-take). Record storage readiness and quote separately. Save `sent, result unknown` with time and maximum exposure before sending. Count the attempt and cost against the cap. Keep the redacted creation response, job ID and state, actual render or failure, settled charge and take acceptance as distinct evidence. HTTP 202 with a failed job stops immediately. Preserve the error and reconcile charges. A queued job stays pending. Retrieve and inspect a successful render before independent take review.

On timeout keep the target frozen across packet IDs. Within existing authority and limits use only status or retrieval for that same attempt. With missing or ambiguous ID, reconcile against provider history using account, request identifier, time and packet evidence. Never guess a job or replay creation to discover an ID. If unclear, stop and ask the film owner. Only provider evidence of both no job and no charge frees the attempt. Preserve earlier evidence even if current inputs fail. Never automatically upload, resubmit or switch. A corrected attempt needs fresh review, applicable new authorization and remaining budget and attempts.

## Try it offline

From the installed motion-reference-planning skill folder run `node video-input-exercise.mjs` with Node 22+. The [exercise](../video-input-exercise.mjs) uses four in-memory frames and a counting fake. It exercises the pixel floor, sequence, binding and response decisions only. Expect zero creates for small, missing rule, swap, drop, drift, stale ID and reversed slots. Boundary reaches output review with one create. Failed stops at 202 with one create. All three timeouts stay pending with one create each. Only the uniquely identified timeout looks up job-7. Charges remain unknown and no take is accepted.

Compare the three sequence holds using `timesMs`. Swap exchanges only the two middle pictures at fixed times (0, 40, 80, 120 ms). Drop omits the 40 ms frame. Drift keeps the pictures in order and moves the third frame to 81 ms. Each must stop at `sequence`. A later `binding` rejection would mean the sequence check missed the change.
