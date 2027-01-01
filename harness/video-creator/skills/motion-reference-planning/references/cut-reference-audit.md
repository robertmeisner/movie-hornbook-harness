# Which views does this cut still need?

Before asking for art, show the creator a scene list with the missing and conflicting views first. In the editor, let them follow each finding to the moment, compare the options and see what each choice would leave unresolved. Keep this out of a blind screening.

## Walk the cut

1. Pin the cut ID, revision and hash. Walk the actual display order, splitting even a single file at embedded cuts. Include silent inserts, returns and replays. Give each occurrence its own ID, scene, shot, displayed range and source trim with time base. Record both adjacent joins by occurrence ID. For each incoming cut, name the story predecessor separately, especially when time changes.
2. At entry, each change or visible contact, and exit, check the [continuity ledger](../../film-framework/procedures/knowledge-and-continuity.md) against the picture. Trace holder, attachments, count and supports to the ground. For an obscured hand-off record the last and first visible evidence on either side and what remains unknown. Never infer contact from matching ends. Cite the authored need even when hidden.
3. In the [existing coverage tables](../../film-framework/procedures/reference-authority-and-transitions.md#production-visual-coverage-admission), bind each occurrence and moment to the exact state, view, framing and aspect required. Check the [library](../../film-framework/procedures/film-library.md) ID, revision, path, SHA-256, frame or crop, approved role, review, exclusions and permissions. Judge appearance, identity, shape, measured scale, support and geography, action and contact, voice and overlay separately. A face cannot supply a voice. A review arrow cannot establish a prop or authorize a final overlay.
4. Mark each use covered with evidence, missing when no qualified view fits, or conflicting when evidence disagrees. Show both sides of a conflict. Hold unresolved uses. List reuse first, then the smallest alternative, why it helps, its limits and the creator's decision. A proposal grants no generation, upload or spending authority.

Group missing uses under one request only when the same subject, state, place and epoch, angle, visible detail, scale and permitted role would satisfy all of them. Keep the individual checks and joins. A reverse view exposing a different attachment needs its own assessment.

## Resolve disagreements feature by feature

For each disputed feature, show the creator both pins, what each source can decide, who approved it and what depends on it. Separate a useful observation from a claim about the story. If approvals clash, keep the affected work on hold for the named decision maker. Record the choice, reason, scope and superseded evidence in the existing library log. Keep one current direction per purpose and preserve earlier decisions and accepted cuts.

Trace the old ID and its aliases through pictures, joins, later action, dialogue, sound, captions and guides. Try each lookup a maker actually uses, including scene lists and secondary indexes. Compare the returned ID, revision, bytes and role with the library. Rebuild stale listings from that source or withdraw them. Repeat the lookups and recheck each dependent use against the new cut before clearing it. A missing result or unverified dependency stays open.

### Try the signal in the workshop

In shot 14 the lead raises a brass bell in rehearsal Bell1. Approved Story2 calls for a wooden clapper struck shut with two hands. A sleeve hides the pass into shot 15, where the assistant signals. In shot 16 approved Line4 says “I heard the bell ring.” The scene picker still offers Bell1 for the signal.

Show the creator two options. Keeping the bell would require a story change and a new action review. Here the story owner retains Story2 for identity, wood and striking action because the dry knock is the cue. Keep Bell1 only for the reviewed pause before the pass. Exclude its silhouette, brass, handle grip and ringing sound. Log the change from Bell1 to the approved open and closed views Wood2 for the prop. Preserve Bell1 in history. Its timing role cannot put it back in the prop list.

Start with just that picture change. Predict what still blocks the scene after each step, then compare.

| Step | Library prop | Pass | Later line | Scene picker prop | Conflict check |
|---|---|---|---|---|---|
| Clapper picture | Wood2 | hidden | Line4 | Bell1 | hold |
| Clapper transfer | Wood2 | Take3 | Line4 | Bell1 | hold |
| Clapper line | Wood2 | Take3 | Line5 | Bell1 | hold |
| Clapper lookup | Wood2 | Take3 | Line5 | Wood2 | clear |

1. The picture alone fails all three checks. The lead's last grip and the assistant's first grip leave the release unseen. The line still promises a ring and the picker would reintroduce the bell.
2. In revised Take3 move the sleeve aside. Check shot 14 into 15 at speed and frame by frame. The assistant takes the base before the lead lets go, then closes the boards with both hands. Check the dry hit against closure and the cut into 16. Record the reviewed action and sound separately.
3. Keep Line4 and flag the contradiction to the dialogue owner. Only after explicit approval of “I heard the knock” as Line5, link that decision and check the revised performance, caption and timing against the hit in the new cut. Without approval stop here, even with a corrected picker.
4. Rebuild the picker from the library. Look up the signal by ID and old alias in both places and open the results. Both now serve Wood2 with the same approved hashes for the prop. Check the next shot's guide too. Only the historical record and scoped timing lookup retain Bell1. This clears the conflict for these uses alone.

## Try the workshop cut

Use these fictional pins as shorthand for exact revisions. Read down the table as one scene in cut C1. Cover the answers below and write the request list and joins. Then remove I, then R. Keep the authored transfer in all three edits.

| Use and shot | Entry → event → exit | Choice and reason |
|---|---|---|
| A · 10 | Lead holds an intact hand drill → turns crank → sleeve hides chuck | Reuse Tool v4 for intact shape. Keep the accepted turn for action only. |
| I · 11 | Silent insert inside shot 10's file. Bit clears chuck → lies loose across two tray rails → sleeve covers tray | Missing top view of the detached bit on both rails. Neither assembled still shows the gap. Propose only this clean view. |
| L · 12 | Sleeve blocks transfer → assistant's grip appears → assistant holds drill body | Reuse Grip v2 for the new holder. Stage a clean side rehearsal to check the hidden exchange. Keep contact unresolved until evidenced. |
| R · 11 | Replay the identical insert from the same trim, through the same contact and exit | Reuse I's view request. Return to the earlier release in story time. Do not reset the present holder. |
| B · 13 | Assistant holds body → reseats bit → tests repaired drill | Resume L. Reuse Repair v3 for the seated exit. Compare a dimensioned section for fit and a mechanism drawing for jaw travel. Verify engagement and rotation in motion. |

For example, at 24 fps the same source 11 v6 frames [8, 20) occupy C1 frames [48, 60) for I and [108, 120) for R. The bit lands at source frame 12. Pin the missing overhead support view at display frames 52 and 112 separately. A guide marked at 52 would point to the wrong moment on replay.

The workshop also has a conflict. Tray v2 shows one rail where the locked bench plan requires two. Flag that disagreement separately from the missing loose view. Withhold the faulty geometry even if the paint matches.

## Check the edits

Each pair reads from exit to entry. Compare the last visible action and first incoming action, time cue, screen direction, grip and support on both sides. Log results against the new cut.

| Cut | Display order | Request | Live uses | Retire joins | Check new joins |
|---|---|---|---|---|---|
| C1 | AILRB | Loose-1 | I R | none | AI IL LR RB |
| C2 | ALRB | Loose-1 | R | AI IL | AL |
| C3 | ALB | Loose-1 retired | none | LR RB | LB |

- In C1, AI needs the release after the turn. IL hides the transfer. LR needs a readable flashback cue and RB must restore the assistant's grip from L.
- In C2 retire I's binding. At AL the sleeve still masks the change of holder. Check the time bridge and hold the unseen transfer. R still needs the detached view. Preserve LR and RB if their evidence and context still match.
- In C3 retire R's binding. At LB the assistant retains the body. Check that the bit can enter from the offscreen tray before the test. The exposed overhead view has no users left. Retire Loose-1 with its reason and prior users. AL's open question and the repair checks survive.

On each edit, remap surviving times and verify unchanged dependencies before carrying decisions forward. Reopen changed uses, their affected joins and any later state that depends on them. Keep originals, earlier cuts, decisions and rejected attempts in place. Append withdrawals to the existing log. Never overwrite an earlier approval.

Try keeping the same guide path and bytes from C1 for R in C2. Reject the old cut binding even though the trim matches. Rebind only after checking C2 and its neighbours. Replace the bytes at that path and the hash check must also fail. An unchanged qualified library source such as Tool v4 keeps its original scope.

## Compare the scene before approval

In [World](../../local-film-review/SKILL.md), place the lead, assistant extra, workshop exterior and actual staged frame side by side. Match light direction and exposure. Align a known feature such as door height to compare apparent size, retaining uncropped originals. Then check the unscaled staging at final viewing size and playback speed. Record the cut, frames, display size and what still reads. If light or scale cannot be compared, leave that judgment open.

For example, carry soft left light, muted shadows and edge contrast across all four. Keep wool nap on the lead's coat, canvas weave on the apron and chipped paint on the door. If the extra reads as a miniature against that door, hold scale even with matching colour. If the two rails merge at viewing size, try clearer staging before commissioning another surface.

Grade the tray candidates independently. Here the twin mount has reviewed dimensions and a loaded rehearsal. The single mount tips under load. The sketch shows the intended outline only.

| View | Appearance | Shape | Mechanical function | Scale | Production |
|---|---|---|---|---|---|
| Twin mount | pass | pass | pass | pass | eligible |
| Single mount | pass | fail | fail | pass | hold |
| Review sketch | unknown | pass | unknown | unknown | hold |

Eligibility still requires the exact approved use and all production checks. A review sketch remains advisory even if every mark looks right.

For a retry, log the defect (tray tips), previous choice (single mount), changed hypothesis (two spaced rails under the load will prevent tipping), proposed test (repeat the loaded move at the same angle) and result against the new revision. Record fresh approval separately with reviewer, scope and evidence. Until then keep it proposed. Retain the attempt history and limits.
