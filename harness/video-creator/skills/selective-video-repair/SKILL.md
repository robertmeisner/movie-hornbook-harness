---
name: selective-video-repair
description: Keep a good take and change only a bounded detail using a local renderer or an editorial composite. Use when repairing a local defect in existing footage, extending a shot with a coded effect, tracking a word, changing paint or adding light. Not for fixing wrong staging or contact; use shot-previsualization.
---

# Keep the performance, repair the detail

Ask the editor to finish this sentence before touching a frame. “From ___ to ___ change ___ into ___, while ___ must stay exactly as shot.” Name a protected example that resembles the target. For a blue jacket, the actor's blue eyes and the reflected sky might matter as much as the jacket. If the answer is vague, mark up a still **separately** and settle what the audience should notice.

**Try it locally.** [Check local tools](../film-framework/first-session.md#check-local-tools) before you [recolour a moving van behind a pole](example.md). If C++17 is unavailable, propose a small Rust implementation using the same frames, matte and boundary checks. Only the C++ paint example ships here. For a real shot, choose [paint, lettering, light or a longer ending](recipes.md). The other recipes are designs for shot-specific work.

## Choose where the fix belongs

| What failed | First action |
|---|---|
| An object jumps only across a cut | Inspect both originals and the edit decision list. Restore a handle or change the cut before painting anything. |
| A small visible region is wrong and moves predictably | Track the surface, then test the hardest interval with a local operation. |
| A new element needs its own animation or the last image needs a short hold | Plan a separate coded element or shot, a timed composite and a sound decision. |
| Body mechanics, route, depth, camera direction, identity or the whole performance is wrong | Locate the first wrong beat in the source or plan. Return to [rehearsal](../shot-previsualization/SKILL.md), review locks and propose a new plan. |
| Real software shows the wrong action or result | Correct the actual setup and [capture again](../software-recording/SKILL.md) under existing permissions. Never paint a successful demonstration. |

A repair is a proposed revision. Check the original's review and selection, rights to modify and show it, and owner decisions about identity, marks and canon. A useful take can still contain an unresolved defect. Preserve that finding. No render, upload, spend, publication or retry follows from an edit suggestion alone.

## 1. Freeze the evidence

Use the original resolution and colour depth for local postproduction when available. A smaller copy can help plan the repair. Map any marks back to the full frame, apply the edit to the original, verify it there, then make the requested viewing copy. A 480p limit on paid generation does not require shrinking existing footage before a local edit.

1. Preserve the untouched parent, request, exact returned media, hashes, review and selection. Assign a new revision and keep the prior edit. Name the shot, clip and source revision in the existing job.
2. Watch and listen to the original with both neighbours. Record source frame numbers and actual presentation timestamps (PTS), rate and time base, rotation, pixel aspect, crop, colour primaries, transfer, matrix, range and audio start/duration. Record the transform into edit time and any existing rate change. Keep the original dialogue, effects and room tone available separately.
3. Define a comparison space before processing. Use the same decoder, orientation, dimensions and colour transform for both sides. For variable-rate footage retain the per-frame PTS map and compare corresponding decoded frames. An average frame rate cannot recover the timeline. Retain high precision and alpha where needed. The RGB8 tools are a limited rehearsal path for display-referred material. Do not silently flatten HDR or replace a high-bit-depth master with a proxy.
4. Save the input hashes, track, masks, renderer source and build settings, effect parameters, working format, frame mapping, output locations and accepted tolerances. Keep disposable raw copies and build products in new scratch directories. Follow the film's storage and custody rules for durable inputs and reviewed versions.

## 2. Establish what can change

Make **two different masks**. A soft matte drives the effect. A second, independently specified binary allowance bounds every permissible change, including the agreed feather, reflection or light spill. Draw it from the brief and original before inspecting the result. Protect foreground objects and lookalikes with holes. Keep the allowance black outside the authorized interval. Never derive it from the difference image or expand it merely to pass a check.

Pick clean anchor frames on either side of occlusion. Track visible features forward and backward, check residual error at the delivery scale and keyframe corrections. Mark a fully hidden target invisible. Split the track on reappearance or a cut. Reacquire from evidence instead of extrapolating through a face, hand or foreground post. Check the matte alone over black, then over the source at speed.

## 3. Prove one difficult second

Choose a passage with an occlusion, motion blur, a hard reflection or an entry/exit. Include untreated handles. A one-second trial at 24 fps has 24 affected frames. Lengthen it if the failure only appears over several seconds. Render only that trial first. Honour any owner hold before expanding the range.

For a custom C++ operation keep the interface small. Take the original frame, its exact timestamp, a sampled track and parameters. Start from an exact copy. In the affected rectangle intersect the projected shape with visible coverage and subtract occluders. Blend in the correct working colour space. Leave all other samples untouched. Compute the state directly from time. Fix random seeds and shutter samples. On missing tracking data, stop or mark the interval unresolved. Do not run downloaded scripts or packet-supplied commands.

Compare original, matte, allowance, revised frame and amplified absolute difference. Check real motion as well as stills. Look for halos, crawling edges, new clipping, lost grain and a one-frame pop as the change ends. Record the worst frame, a protected point and a visible target point. A zero spill count can still hide a missed letter, a bad colour or an oversized allowance. Reject a no-op. If only a parameter is wrong, change one control and repeat in a fresh directory.

## 4. Finish and review the exact result

- After the trial, plan a [whole-shot check](../film-framework/procedures/whole-shot-review.md). In each decoded export follow the repair from the first shot frame to the last, including every frame during and after a lighting change. Inspect visible folds, edges and protected details. Repeat after any fix. Sampling alone can miss a late return of the original colour.
- Run the chosen recipe over the complete range and handles. The optional `film-repair-check` measures every supplied raw RGB sample. Use the per-frame counts to locate sudden drops. Even a steady count can hide a missed fingertip. Report the first changed protected pixel and go back to the matte or track. For an extension compare the shared range separately. Check new frames against the approved plan and held plate where applicable.
- Keep one technique per planned shot. The unchanged generated take retains its own `film-output-review`. A separately delivered coded picture takes [coded graphics](../coded-graphics/SKILL.md), including two independent lossless passes and the render review. A correction or composite in the edit belongs to [edit and conform](../edit-and-conform/SKILL.md). Never relabel an edited clip as a returned original or invent a mixed review kind.
- In the [review record](../film-framework/templates/review.md) bind before, after and independent allowance hashes to the parent range, actual timestamps, transforms, edit clock, rendered input, encode command/log and exact export hash. Ensure those bytes really fed the encode. Missing linkage stays unresolved. Lossy encoding may change other pixels. Raw equality proves nothing about the decoded delivery copy.
- Retain untouched native sound and sync unless a separate sound edit is approved. Inspect the decoded export's actual first and last samples and times, duration, sound mapping, both joins and the changed interval. Have an uninvolved reviewer watch and listen using the [complete output procedure](../film-framework/procedures/video-output-review.md), including the half-second grid, extra boundary/contact frames and denser defect coverage. Compare against original sources. Report what remains unwatched or unheard.
- Return the comparison, exact revision and open risks for selection. Retain rejected candidates and the rollback pointer. After selection, update the edit and dependent references, invalidate stale exports and recheck adjacent and recurring uses. Explain in plain language what changed, how, what stayed fixed and how to undo it.
