# Can these shots share a request?

After the [shot audit](../../motion-reference-planning/references/cut-reference-audit.md), check the actual proposed group before upload or submission. Save the result beside the [readiness checklist](../templates/generation-readiness-checklist.md). This check grants no authority to send anything.

1. **Lay the cuts over the action.** On the pinned edit, map source trims, speed changes and audio offsets to one exact time base. Mark each displayed cut, including the joins into and out of the group. Use start-inclusive, end-exclusive intervals for every whole line (words, speaker, approved take and sample), effect and visible cause, contact, release and result. Read both sides of each cut. Who is heard off screen? What still supports the object? Keep dependent shots together unless a verified split preserves the action and an explicit sound bridge carries the approved performance or effect once across the join. A gap in contact evidence stays open.
2. **Count the actual packet.** For each shot trace every required use to the ordered field, slot, approved hash, role and transfer rights. Compare the union with current dated wrapper and upstream evidence for this exact route, model version and mode. Map every speaker to their authorized sample, including off-screen speakers. Count distinct samples and charged slots separately. Include each image role, movement guide and any approved previous frame. Count repeated bindings as the route charges them. Check each cap, shared pool, duration and permitted combination, even below the limits. Keep local evidence in a separate list. It fills no outgoing slot.
3. **Reconcile and decide.** At both [provider checks](provider-reference-preflight.md), compare required uses with actual local bindings and then resolved upload IDs, hashes and roles. HOLD missing, conflicting, unsupported or unknown coverage, rights or combinations. Never trim a performance, drop a view, swap a voice or change a role to fit. Rebuild the counts and recheck adjacent joins and speaker mappings after any change. Record the smallest feasible plan or the open need and decision owner.
4. **Verify the assembly separately.** Assign a listener and picture reviewer. Watch and listen through both sides of every join on the actual assembled revision at speed. Then step through contact and compare the mixed sound with the approved takes and cue boundaries. Record evidence by interval for each speaker, complete words once, sync, effect tails and visible causes. Hold any gap, overlap that doubles a cue, wrong voice or unsupported action. Until that review, mark playback pending.

## Try the latch cut

Local paper exercise only. A shows Ada asking “Ready?” (600–1100 ms). Bo replies “Open it” in A and continues off screen over B, a reverse view of the latch. C is an existing silent reaction shot. A starts at zero. Read the cut and sound rows in milliseconds on the same timeline.

| Edit | A to B | B to C | Reply in | Reply out | Reply over B |
| --- | --- | --- | --- | --- | --- |
| Cut | 2000 | 4000 | 1700 | 2250 | 250 |

| Action | Touch | Release | Click in | Ring out |
| --- | --- | --- | --- | --- |
| Latch | 3800 | 3950 | 3850 | 4100 |

On the fictional Finch route, model F1, ensemble mode, the exercise specification allows these inputs together for up to five seconds. Each distinct file binds once per request. The approved preceding frame (prior) guides entry, room establishes layout, face supplies identity and reverse alone shows the catch. All use image guidance. A strict first frame cannot accompany voice references. The hand movement clip guides approach only. Samples a and b are approved for Ada and Bo respectively, including transfer for these uses. The edit map, contact annotations and approved continuous mix stay local.

| Budget | Images | Samples | Motion | Total |
| --- | --- | --- | --- | --- |
| Limit | 3 | 2 | 1 | 7 |

| Group | Images | Speaker:sample | Motion | Images/samples/motion/total | Result |
| --- | --- | --- | --- | --- | --- |
| A | prior room face | Ada:a Bo:b | hand | 3/2/1/6 | fits |
| B | room reverse | Bo:b | hand | 2/1/1/4 | fits |
| A+B | prior room face reverse | Ada:a Bo:b | hand | 4/2/1/7 | hold images |

The shared room costs one slot together. The required reverse puts the pair one image over. Plan separate A and B packets as above. This mode permits picture timing against the mapped samples with local finishing. Keep the approved audio on one continuous track, with no generated audio layered in. At A/B check Bo on both sides (300 ms then 250 ms), with Ada finished and the approach continuous. In B see the finger on the latch when it clicks. At B/C verify release before the cut and hear the last 100 ms of ring over C without another strike. These are playback targets.

Reset to the clean split for each trial. Keep A fixed. Read the reply column as the end of each copy starting at 1700 ms. The role applies to the reverse. Only the clean row can proceed to planning. Every other result is a HOLD.

| Trial | Reply ends | B speaker | B images | Role | Release | Ring out | Bridge | Result |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Split clean | 2250 | Bo:b | room reverse | guide | 3950 | 4100 | allowed | plan |
| Split short | 2000 | Bo:b | room reverse | guide | 3950 | 4100 | allowed | clipped reply |
| Split echo | 2250+2250 | Bo:b | room reverse | guide | 3950 | 4100 | allowed | duplicate reply |
| Split mute | 2250 | none | room reverse | guide | 3950 | 4100 | allowed | missing speaker |
| Split swap | 2250 | Bo:a | room reverse | guide | 3950 | 4100 | allowed | wrong speaker |
| Split loss | 2250 | Bo:b | room | guide | 3950 | 4100 | allowed | missing reverse |
| Split endpoint | 2250 | Bo:b | room reverse | first_frame | 3950 | 4100 | allowed | incompatible endpoint |
| Split gap | 2250 | Bo:b | room reverse | guide | 3840 | 4100 | allowed | unsupported click |
| Split fade | 2250 | Bo:b | room reverse | guide | 3950 | 4000 | allowed | clipped effect |
| Split locked | 2250 | Bo:b | room reverse | guide | 3950 | 4100 | forbidden | no safe fit |

In the gap trial contact ends 10 ms before the click. In the locked trial the editor cannot bridge the approved audio and the pair still exceeds capacity. Leave it open for the film owner to resolve with a supported route or approved edit. Do not submit.
