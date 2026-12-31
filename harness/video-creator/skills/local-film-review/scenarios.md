# Try a private screening

Use the [fictional cut](example.json) as a worked example in seconds. Its source IDs stand for immutable media. Adapt the facts to the film’s own format. These are walkthroughs. For runtime evidence, exercise an authorized project viewer with local test material and record version, actions, observed results and failures. Mark untried steps pending.

## 1. Find the lamp

Start twice. Expect one session. Open a direct link to A and play past source second 5 into B’s timed stills at board second 10. C must start at 20, skipping unused reel time. Stop at film second 10. Remove C’s board range in a copy and expect a labelled gap.

At B +2 the board reads 10 + 2 = 12. The current clock reads 4 + 2 = 6 of 10. Dock lasts 8 seconds here and 12 earlier. Switch at 6/8 of Dock to about 9 of 12 earlier, B +3. Switch back and seek Hill. Expect no earlier chapter. Omit earlier B alone and expect no matching scene even though Dock exists.

### Pin a note at a cut

Use the separate `boundary` example in a local test viewer with synthetic footage and an isolated note store. Repeat the same lamp shot as two occurrences, lamp-1 and lamp-2. Burn a unique frame number into the encoded assembly before playback. Check the decoded numbers against measured presentation timestamps (PTS) in presentation order. Even when the lamp barely changes, read the number from the paused picture itself. A CSS overlay or `currentTime` cannot identify it.

With zero-based frames at 24 fps and a zero origin, frame 17740 ends lamp-1 in [17740/24, 17741/24) seconds. Frame 17741 starts lamp-2 in [17741/24, 17742/24). Try all three seeks:

| Requested seconds | Expected frame and occurrence |
|---|---|
| 739.208333 | 17740, lamp-1. Rounding lands 1/3 microsecond early. A label set from the lamp-2 link can already say lamp-2. |
| 17741/24 (exact cut) | 17741, lamp-2. Pass the fraction without decimal rounding and record what the player actually presents. |
| 739.229 | 17741, lamp-2, safely inside its first frame. |

Try a direct URL, a list jump and replay from the start of lamp-2. Also replay a time card targeting lamp-2 with one frame of intentional pre-roll. Pause and check twice there, first on lamp-1 with lamp-2 still the target, then at the card on lamp-2.

1. For each probe and route log the requested time and intended occurrence. Wait for the latest seek to settle and its picture to be presented. Record the settled media clock, visible frame number, mapped occurrence and active label together. Flag a missed target even if the label matches the request. During pre-roll the active picture and label belong to lamp-1.
2. Focus and save a uniquely named test note on each verified picture. Reload the queue, reopen by note number and compare the stored cut, occurrence, source, frame and clocks with the paused evidence. Verify the reopened picture too. The lead-in note must return to lamp-1. A pin on another occurrence fails even with identical footage.
3. Jump again before the first seek finishes and try to type. Ignore stale completions. If presentation is ambiguous, unsupported or still changing, keep the draft unresolved and prevent automatic filing. Retry with verifiable frame evidence.

For a missed jump, change only the viewer seek. Map measured PTS into the actual player timeline using its media origin. Pick a representable point strictly inside the intended frame, bounded by the next PTS or measured duration and the occurrence trim. In `variable`, subtract the 5000 ms origin from 5000, 5040, 5048 ms. Aim at 44 ms in [40, 48). Adding half a nominal 24 fps frame to 40 ms skips it. Never apply a fixed offset or assume one frame rate. Preserve pre-roll, edit boundaries, captions and original note history. Repeat all routes and probes, retaining before and after results. Leave uncertain mappings or unconfirmed playback unresolved.

## 2. Check a fix

At the pin, type “The lamp changes hands.” Interrupt the save after storage but before confirmation. Recover the draft and retry while another reviewer saves a different note. Expect two distinct numbers and no duplicate. Restart. Use the project’s open command to find the original text at B revision 3 +2. Check A into B.

Try marking fixed without a reply and expect refusal. Link a checked replacement with “Kept the lamp in the left hand across the join.” Expect a fixed pin awaiting review. In the browser jump back, reopen, check a further explained fix and close. Follow the open → fixed → open → fixed → closed counts and pins through refresh. Dismiss the other note as obsolete. Check both dated trails with the history command.

## 3. Change the cut under a draft

Start again at B +2. While typing, introduce an incomplete rehearsal. Keep board 3 playable. Once rehearsal 4 passes checks, offer it for new viewing. Save against board 3 at source 12. Even with the same ID, revision 4 needs an explicit new link.

Shorten A by one second. B +2 now falls at 5, while the original still records 6. Separately shorten B to end at local 2 (exclusive), remove B, then reuse B for another action. Each time open the original or show unresolved. Never jump to C. On the untouched example flag the 9-second assembly as one second short of 4 + 4 + 2. Inspect joins before attributing the drift.

## 4. Check what went into a shot

Add a costumes category and revise B without restarting. Watch intent and assignments change from A to B. Give A an empty list. Earlier B used a now retired lamp image. Current B proposes a sketch approved only for boards. Show both limits and the missing reverse view needed by B. Open the image, play a sample and check a separate missing voice. Inspect a sent prompt, a planned draft and an unwritten shot with a timed plan. Verify no outbound request or generation.

In Explore World, try these fictional records. The first column holds the stable asset ID. Keep the candidate and its notes accessible even when the matching look is missing.

Follow the same sail from first contact to repair. Check the weave in morning light. The rip sketch is only proposed. During the temporary fit the crew pins the edges together. Never show the final stitched seam as the look for an earlier beat.

| Asset | Story state | Candidate | Look |
|---|---|---|---|
| Sail | Intact | Clean weave | Reviewed |
| Sail | Torn | Rip sketch | Missing |
| Sail | Temporary fit | Mended still | Missing |
| Sail | Repaired | Mended still | Qualified |

Now check the suspended bowl. Look for glazed clay and the waterline in side light. Check the cord’s attachment in the model and the swing and slosh in a rehearsal. The reviewed generated close-up covers low water at either site but crops out the cord.

| Asset | Support and water | Candidate | Look | Geometry and support | Motion |
|---|---|---|---|---|---|
| Bowl | Pier hook, full | None | Missing | Qualified | Qualified |
| Bowl | Pier hook, low | Low close-up | Reviewed | Missing | Missing |
| Bowl | Gate ring, full | Low close-up | Missing | Qualified | Missing |
| Bowl | Gate ring, low | Gate still | Qualified | Qualified | Qualified |

At the pier, the complete model and swing study cover only the full bowl. Lower the water and the close-up helps with appearance alone. At the gate, the ring model covers both levels. Reject the pier swing for the ring and the low waterline for a full bowl. Only the low gate shot has a still, model and rehearsal each qualified for its own job. These are recorded decisions. They say nothing about what played on screen.

## 5. Protect a viewing

Try the [first-watch checks](review.md) with unknown exposure first. Withhold the link. For a qualified viewer confirm the exact revision, interrupt answer saving and reload. Reveal nothing until save succeeds.

Try three captioned pages of cut A. Change the caption on page 2 for cut B, still three pages. Compare separate local records before scoring. “In order” checks delivery only.

| Requests | Served | Order | What to check |
|---|---|---|---|
| 1,3,2,3 | 1,2,3 | In order | The first request for 3 revealed nothing, not even a thumbnail. |
| 1,3,2,3 | 1,3,2,3 | Exclude | Page 3 gave away the ending before 2. Keep the answer apart with that reason even at 100% coverage. Start with a fresh eligible viewer. |
| 1,2,3 | 1, pause, resume, 2,3 | In order | Resume on A at the next unseen page after 1. |
| 1,2,3 | 1,?,3 | Unverified | A delivery event is missing. Requests cannot fill the gap. Set the answer aside. |
| 1,2,3 | A1,B2,B3 | Exclude | The cut changed on resume. Keep A’s record separate and test B from the start with a new viewer. |

In the normal editor test keyboard steps, switching and typing on a narrow screen. Seek a late range and check only the requested bytes arrive.

Use two projects with overlapping part and note numbers. Try a foreign media ID and a foreign note edit. Both must fail. Roll back a trial change using the backup, check both queues and the last playable frame, then stop the test instance and confirm the link no longer opens.

## 6. Notice the repeated search

Give the agent only the observed session. Each time the director pauses B with a half-written note, they open World, choose Props, find the lamp, open it and return. Without waiting for a request, the agent should propose using B’s existing prop assignment to reach the card directly.

With permission, try that setting on B. From the same paused frame compare five actions with two (open assigned lamp, return). Count actual actions and ask whether finding the right view got easier. Both paths must restore board 3 at second 12, paused, with identical draft and pin. Keep the shortcut only if it helps and preserves state. Otherwise restore the setting, check the frame and draft again and revisit the cause.
