# Reference authority and transitions

Use this before choosing images or compiling a shot request. Fill [reference-plan.json](../templates/reference-plan.json) for each join; placeholders are not production evidence.

## Choose the transition before the references

| Transition | Camera and place | Required state bridge |
|---|---|---|
| `opening` | No earlier clip or story predecessor | Establish the entry from approved script, ledger and clean references. |
| `continuous-same-view` | One continuous action/view | Inspect the actual last accepted video frame and carry its physical exit state into continuation. A planned illustration cannot replace that evidence. |
| `new-view-same-place` | Authored cut to another camera or crop | Preserve fixed world anchors and causal character/prop state. Reprojection may change screen positions, visibility and apparent size. |
| `new-location-cut` | Authored cut to another place | Use that place's own geometry. Carry only travelling characters/props through established departure, carrier/support, route, arrival and placement as applicable. Do not copy the prior set. |
| `time-cut` | Explicit reviewed elapsed time or flashback; camera/place may also change | Name source/target epochs, story evidence and causal state bridge; retain identity and account for changes. Equality of physical state resumes within the target epoch. |

Record camera/place changes separately from `chronologyEpochFrom`/`To`. A cut or another location alone does not reset chronology or excuse a changed holder, duplicate prop or unexplained arrival. A genuinely new time sequence needs the reviewed transition; a label alone proves nothing. Establish travel/preparation before arrival/test. A continuous action may have an authored camera cut without restarting that action from a storyboard pose.

## Decide what crosses the cut

Before compiling **each clip**, fill `handoff` in the same plan. Name the clip immediately before it in playback order (`timelineNeighbour`) and the take that establishes the incoming story state (`storyPredecessor`). They can differ after a cutaway or flashback. Use null for a genuine absence and explain why. For a required take still to come, keep its ID and mark the evidence unresolved. Never call that an opening.

1. **Find the exit.** Pin the approved take's path, SHA-256, acceptance review and exact source range, including trims and splits. Count decoded frames in presentation order from zero. For `[in, outExclusive)`, inspect `outExclusive - 1` with the nearby motion. Check that the selected range is accepted, the picture is sharp and compatible, and the grip, support, direction and phase are readable. Compare with the ledger. Record what travels, what changes and any uncertainty. A blurry or hidden contact stays unresolved even if an earlier pose looks clear. A rejected take cannot supply state.
2. **Check the clock.** Record the source time base and full decoded frame count. For each ordered sample keep exact `index`, native presentation timestamp `pts`, `seconds` since the first source frame and `extractionSha256` of the exact extracted bytes. Multiply the difference between this PTS and the **first source PTS** by the time base. Do not reset at the trim or infer timestamps from average frame rate. Compare with a fresh decode of the pinned source. Motion samples help inspect action. Only the edit defines boundaries, and generation duration is a ceiling.
3. **Choose the image's job.** Write intent, scope, exclusions and reason. A sharp compatible exit may supplement clean references for pose. Limit its aspects or keep it local when the angle changes. Withhold an unsafe image. Keep the actual accepted exit evidence for continuous action even when the image stays local. Preserve every required predecessor qualification and [production coverage check](#production-visual-coverage-admission). Missing evidence or required coverage blocks execution.
4. **Check the combination before preparing a request.** Verify current dated support on the selected surface for mode, image roles, geometry, controls and approved speech together. A supplementary image cannot fix the first frame. Use a fixed first frame only for a separately justified, reviewed endpoint. Stop on a required conflict. Never silently drop a control or voice. Keep planned slots in `referenceMappings`. After authorized use, record each actual reference ID, sent SHA-256, pin, field, slot and applicable upload ID in `actualBindings` against the retained request. Log omissions and reasons separately in `omittedReferencesOrConstraintsAndReason`. Practice leaves bindings empty.

After reordering, splitting, retrimming or replacing a parent, revisit both neighbours and any story dependants. Invalidate only affected clips and joins. After generation and before further spend, review the outgoing and incoming frames **with surrounding motion** for contact, direction, camera, timing and speech. Record the evidence and hold unresolved joins. No automatic retry.

## Trace supplied pictures

Keep an approved, unfiltered original for each key character and set in the intended light. Use the accepted exit for the state it establishes. Return to clean sources for identity, detail and colour so successive generated frames do not compound losses. Pin comparison material separately when it stays local.

In the plan, map each supplied picture's `requestPin` to the exact `load.json` pointer of its existing `{ path, sha256 }` pin. For example, with the supplied portrait and crop pinned in that order under `inputs`, copy this optional top-level field into the saved `request.json` only. Keep it out of the provider payload.

```json
{
  "referencePictures": [
    { "pin": "/inputs/0", "role": "identity", "source": "approved portrait A", "generations": 0, "width": 1200, "height": 1600, "transforms": [] },
    { "pin": "/inputs/1", "role": "continuity", "source": "portrait A via take 1 and take 2 frame 18", "generations": 2, "width": 640, "height": 480, "transforms": ["crop 640x480 at 80,40", "warm grade v1"] }
  ]
}
```

List only pictures actually supplied. Give each a role, a traceable source including take and frame where relevant, final pixel dimensions and ordered edits (crop, resize, filter or grade, with settings). Use `[]` for no edits. Count generated clip steps from original art (zero) in whole numbers. Extracting, filtering or cropping a frame keeps its count. Zero alone says nothing about approval or filtering. Use `null` for any unknown field, including uncertain ancestry. Keep the row. Use an empty picture list only for a request with no pictures.

## Assign authority by aspect

| Reference role | Binding information | Allowed flexibility |
|---|---|---|
| `identity` | Named character, costume, prop appearance and immutable revision | Camera, expression and pose within the accepted action |
| `set-geometry` | Correct fixed topology, anchors, support and spatial relationships for this place/epoch | Projection, crop, light changes explicitly allowed by the script |
| `actor-composition` | Advisory actor placement, expression, emotional beat and approximate composition | Camera, crop and minor blocking consistent with action, contacts, eyelines and locked world/object states |
| `accepted-video-continuation` | Actual accepted video frame/state, identified by source hash and time/frame | Only the authorized continuation/cut; inspect generated motion rather than forcing an illustration's pose |
| `strict-endpoint` | Explicitly required exact image endpoint, separately justified and reviewed | Only what the accepted endpoint contract and supported provider mode allow |

A picture may have several roles only when each is justified. A known wrong background is never world authority. Flag the defect and, if useful, retain the picture solely as `actor-composition` with explicit background exclusion and a correct geometry source. If the authorized provider surface cannot express/use that separation reliably, omit that image from provider inputs or prepare a separately scoped correction; wording alone does not prove the background will be ignored. Do not promote a disputed image by repetition.

Identity does not freeze a face or pose across shots. Encourage natural small changes in head angle, gaze, expression, blinks and body weight while preserving anatomy, identity, emotional beat, eyelines and causal contact. Do not reject legitimate performance variation because it differs from the illustration's pixels or repeats neither its face angle nor actor position.

## Small persistent objects and interaction references

When a small prop's shape, attachment or material is essential, prepare a small relevant set of detail references from the existing accepted source rather than relying on its few pixels in a wide board. Bind each detail/view region to its original path/hash, stable object ID, source epoch, authoritative appearance and necessary anchor context; retain crop coordinates if a derivative is later made. Keep the full-scene geography reference as well. A view region is a proposal until actually exported/uploaded; never claim a crop or a reference was supplied when only an HTML zoom was prepared. Wrong/rejected generated details are evidence of failure, not replacement prop authority. Existing-media detail extraction grants no new image synthesis or accepted-art replacement.

Map editorial identity/geometry roles to the actual provider's reference-image port and concise explicit image-to-object assignments. Do not invent a provider `role: object` control or import another model's role fields/reference limits. Source references govern the intended appearance and anchors; the state ledger still governs holder, support, attachments, damage and motion. More pictures do not establish contact causality, and a collage may be interpreted as multiple objects; use only the few references needed for the shot, within the current surface's verified limits.

Before rejecting an unusual contact as an unrequested addition, trace the exact authored action. For example, a script may intentionally let the storm blow the keeper's scarf across their eyes before the keeper pulls it down; that does not authorize a scarf that grows, moves without wind or merges with the face, or a pull that nobody can read. Review the actual contact/release at adjacent frames and name occluded uncertainty. An anatomy lock such as two hands with five fingers each describes anatomy and supported movement, not a ban on a closed fist or on briefly taking one hand off the rail for a scripted gesture. Keep prompt intent to a few causal beats; detailed clocks remain in the ledger.

## Production visual coverage admission

[Audit the current cut](../../motion-reference-planning/references/cut-reference-audit.md) before selecting sources and after each recut. Link repeated uses to the same missing view while checking each occurrence and join separately.

Before production upload or generation, join three separate records for the clip. The package has no form and no program for them. Keep them as tables beside the request in `films/<film-id>/generation-plans/`, unless the project's binding skill names another place or form:

1. **Source requirements:** the exact authored shot IDs and requested interval; pinned production, ledger and lock sources; place/epoch; required identity, set/support/anchor, critical prop/attachment/count, entry composition and intended exit/continuation aspects. Account for each critical source state; [what needs a picture of its own](#what-needs-a-picture-of-its-own) says which these are. Nonapplicability or offscreen visibility needs an individual source-located judgment; an empty object list, omitted shot or blanket offscreen clause does not erase requirements.
2. **Source qualifications:** exact media path/hash/bytes/kind, permitted domains and object/state/aspect authority, exclusions, place/epoch and independently retained actual-content review. A picture qualified only for identity cannot become a geometry or prop source through a new label. A general set master must still fit the actual place/epoch and required support/route state.
3. **Coverage and provider binding:** the path and SHA-256 of the two records above and of their reviews, the shots and interval that the request covers, and the SHA-256 of the prepared request before any upload ID is filled in; each requirement mapped to an actually supplied media hash/slot and supported provider field. A review is a file of its own that names the SHA-256 of the record it read. Exclusions take precedence. Missing or wrong-epoch bytes, a proposed viewport and an unproduced predecessor do not cover a requirement.

Beside each requirement that comes from an object's state in the ledger, write the expected value exactly as the source gives it: the appearance-lock revision with its identity features, and the location, holder, support, pose, count, attachments and damage. Do not reword a value, guess a missing one or write a label in its place. A required value that is missing or unresolved in the source blocks the request. After an independent look at the actual media, each aspect that a picture may prove carries the same value. A matching aspect name cannot turn three visible oars into the required two. Only an aspect for which the ledger has no field, such as the framing, goes without an expected value.

`none` is an expected support only where the ledger itself says so, for example for a lantern that the keeper carries. Someone who wrote neither the requirement nor that ledger state checks it against the source: a known holder, or an event that moves the object, has to explain why nothing supports it. If the ledger carried the value over from an earlier state, trace it back to that source; if it was inferred, it also needs its approved [review receipt](../templates/continuity-ledger.md#inference-review-receipt-basisreviewpath). A missing or `unknown` support, an unresolved count, pose or appearance still blocks, and nobody may replace a real support with `none`. A `null` left over from a template is a gap, not a value.

Count each shot's times from the start of its clip: its start and end on the film clock minus the start of the clip. Any local time written elsewhere must agree exactly. Missing or inconsistent times block the request rather than changing the authored scope.

Someone who wrote neither the records nor the request compares them by hand: every shot and critical state has its row, every file still has the SHA-256 that its record names, every requirement points to a file that the request really sends, and nothing excluded serves as proof. The workflow `film-request-preflight` compares the SHA-256 of the files that the request itself pins and has two fresh reviewers read the request. A project may bring a program that compares the records; that workflow runs it as the npm script `film:preflight`. No program can inspect semantic truth in pixels or prove that a recorded reviewer is genuinely independent. Actual visual reviewers must inspect the selected images at a useful resolution, verify the requirements/qualifications against current locks, and name what remains uncertain. Hashes, reference counts, role strings, upload-ready status, price quotes and a generic PASS do not establish content sufficiency. A board of a character plus text describing its surroundings is insufficient when production depends on the surroundings, supports or persistent props.

Removing a defective image preserves every requirement it previously needed to cover. Stop until an existing correct source or a separately authorized, reviewed correction supplies those aspects. Do not remove an exclusion or weaken a state lock merely to make the packet pass. A close crop or legitimately invisible object may have a reviewed individual visibility disposition; it does not require inventing unseen pixels, and does not waive unrelated visible context. Identity coverage does not require an extra actor or cast board in an authored empty establishing view: an actual qualified scene image can establish a precise reviewed absence aspect such as no-visible-character. This is a visual source judgment, not a blanket textual waiver of offscreen actor states. One suitable scene image may cover several domains when its independent qualification explicitly supports each one.

### Material readability review before provider access

For a returned wide still, [check the matched silhouette and floor plan](../../motion-reference-planning/references/wide-still.md) before motion approval. Keep any image with rejected identity out of the model packet even when cleared for internal set study.

At the existing **image-audit → video-plan** boundary, an uninvolved visual reviewer inspects the actual selected scene images, exported crops and any rendered guides against the source shot and chronology. Repeat affected criteria when selected inputs change. This content reading supplies the qualifications above; it is not another automated PASS, a new workflow or a substitute for comparing the records.

Freeze a few material criteria from source and owner feedback, and judge what the pictures actually communicate, not only whether their captions repeat the instruction:

- **Actor and pose:** correct identity, role, age/proportions and relative scale. Distinguish a low camera or lowered head from an actual supported crouch. Compare a trusted appearance and visible joints, feet and support: a character must not turn younger or smaller to fit the pose. Check the phase that this picture has to show; the pose may change later where the script says so. If anatomy/support is cropped, leave that aspect unresolved instead of proving a pose from the face alone.
- **Place and support:** the right actor on the right platform/station, fixed world anchors and platform hierarchy under this camera, actual visible load support and entry/exit route. A similar-looking tower or a text description does not supply absent surroundings. A still showing arrival cannot prove the intervening walk, climb or contact.
- **Important objects and causality:** stable identity, count, holder, location, support and attachments at the required phase; approach before contact, cause before reaction, transfer/release before the new state. Keep similar instances distinct. Use actual detail crops when a wide frame cannot resolve the important feature, without discarding its scene context.
- **Continuity and input role:** compare within-clip and end → next-start states, useful neighbouring start → start views and distant recurrences for the material risk. Account for camera, travel and epoch changes. Preserve image exclusions and map clean scene/identity/detail/advisory references to actual supported controls; scene guidance is not a true first frame, and a mode change must not silently remove approved voices.

Turn a material owner correction into a named observable criterion here, with its source locator, exact media hashes/regions, expected and actually visible state, reviewer, and one disposition: `compatible-for-named-aspects`, `demonstrated-defect` or `unresolved`. A defect gets a bounded repair proposal; a required unresolved aspect keeps admission held with a named next action. Reuse unchanged evidence and stop when the material criteria pass. Cosmetic/pixel differences and natural occlusion alone justify neither regeneration nor a wider audit. Annotating a missing route or contact does not supply its evidence.

**Pre-upload:** check these retained content judgments, qualified exact local bytes, the pinned records, reviews and capability evidence and the intended fields/slots before the command that sends them reads credentials or makes network calls. Upload IDs need not exist yet. **Pre-submit:** compose the complete final body, then recheck unchanged coverage and each actual upload-ID-to-hash/slot mapping before the same command reads credentials or contacts a provider. No skip flag and no program that the sender picks replaces these two checks. Planning may report missing records and predecessors that do not exist yet as explicit readiness gaps without declaring old evidence corrupt; execution must reject them.

Before a command reads a key or signs in to check the account, the balance or a price for the first clip of the current production scope, that clip has to pass the pre-upload check. Hypothetical estimates for later clips do not qualify their inputs and do not require inventing future predecessor frames. Polling or retaining an already-authorized existing job is a separate bounded recovery operation: validate the existing job and its authorization, preserve the original output/failure, and permit no new upload, submission POST, retry or generation. The visual admission gate must not prevent retrieval of the evidence of an earlier failure.

A true first/last-frame constraint is different from a reviewed scene/start/end image supplied as reference guidance. As of dated primary-source mode evidence of 25 October 2026, Cuddler Seedance 2.5 endpoint mode uses adaptive aspect and cannot be mixed with omni reference arrays, including audio. Use only a supported mapping and preserve the approved voice route. Strict endpoint needs that conflict with voice-reference requirements stay blocked until an authorized supported method is selected. Do not silently change voices or promise exact endpoint pixels from reference guidance. Other providers require their own current capability evidence.

Reviewers must answer these questions against the actual final input set and all applicable uses/joins:

- Which exact visible scene, support/anchor and critical-object requirements does each supplied image establish, and which does it exclude?
- After every omission or exclusion, is the lost coverage supplied by a qualified replacement with the correct epoch/place and object state?
- Are start composition, exit target and any continuous predecessor actually qualified? Is a planned still being falsely presented as an accepted video state?
- Do the prepared provider fields/slots and final uploaded bindings carry those exact files? Is an advisory start image being misreported as a true first-frame control?
- Are all source shots and critical states accounted for, with individual visibility dispositions and retained actual-media judgments rather than a generic PASS?

Good inputs remain a prerequisite, not an output certificate. Motion, contacts, support transfers, speech/voice, timing and both sides of generated cuts still need actual-output review.

### What needs a picture of its own

What matters in a clip needs a picture of its own as proof when the clip begins, at each moment that changes the story and when the clip ends. A picture still counts at a later moment for everything that nobody and nothing has touched, moved or changed since. Nothing counts as background unless someone decided that it is.

- **What matters** is every character in view, every object that someone handles, that changes or that the script names at the start or end of the clip, and whatever holds, carries or supports one of them, down to something that cannot move, such as a floor. A support that can move, such as a boat, is an object of its own: its place comes from the source, never from what stands on it.
- **A moment changes the story** when something is handed over, attached, detached or worked, when a character comes or goes, or when something that matters changes its look, number, place, holder or support. A new pose alone is no such moment, but a light that goes on or off is one. A light that keeps flashing is not.
- **Everything else in view**, the place included, needs one reviewed picture that shows it as the source has it. One picture can show several things. The request always sends the picture of the place. For the rest, the [readiness checklist](../templates/generation-readiness-checklist.md) says what it also has to send: its check 1 applies to every scene, its sentence on recurring objects to a scene that continues another one.
- **Background** needs no picture of its own, but an object that recurs still has to meet the readiness checklist. Only the film's owner decides that something is background, and never for a character of the cast or a thing that a character handles, that changes or that holds, carries or supports something that matters. Write it down with the owner's words. It still follows the ledger.

If a supplied picture shows anything differently from the source, background included, exclude that part in writing before you use the picture. An exclusion proves nothing about that part, and the service still sees it. Crop such pixels away or repair them before generation, as the readiness checklist asks, or leave the picture out. For a wrong background alone, [Assign authority by aspect](#assign-authority-by-aspect) names another way. A portrait or an identity board proves no place and no support, and what a picture does not show is not thereby absent. Someone other than the author compares all of this with the script and the pictures.

## Compile and execute within actual capability

For each selected input record ID/path/SHA256, role, epoch/place, authority source, excluded aspects and destination. Distinguish editorial reference intent from provider input. Check dated capability evidence and the actual authorized surface; use only supported reference/continuation controls. Never automatically map advisory art to `start_frame` or `end_frame`, invent an API field or combine incompatible modes. If an optional end constraint is unsupported or unnecessary, omit it and describe the intended final state in the prompt. Record what was actually supplied separately from the plan.

Keep exact dialogue and speech/action windows. Each film keeps its accepted voice identities and narrator decision; other films use their own accepted casts. Video contains diegetic sound and `NO BACKGROUND MUSIC.`; generate continuous music separately. A new plan grants no paid call, upload, credential action or publication.

Keep the exact editorial/script timeline distinct from provider direction. Compile concise shot intent, a few causal action beats, motivated cuts, essential identity/world locks and exact dialogue; avoid a stream of per-second microcommands. Retain detailed planned times and cause-before-reaction, permission-before-action, preparation-before-test and speech-before-effect constraints in the ledger. Express essential ordering clearly in the request without promising frame/second precision. Measure and review the returned performance, then conform or reject it against those constraints; planned timing is never performed timing. This is an editorial practice, not a claim that a provider technically forbids fine timing.

## Review physical continuity and bounded repairs

Compare each object's identity, world anchor, holder, support, count, attachments, pose, damage and visibility with script and neighbouring accepted states. Judge geometry under the new camera, not pixel identity. Cropped, occluded, absent and unknown are distinct; an exposed empty anchor is different from an unobservable one. Do not relocate an anchor to explain a new camera.

Use retained image reviews as bounded evidence, not a rule to copy a whole composition. Three invented findings from the harbour film show what one picture can and cannot establish:

- The end of a clip shows the pier without its rail. The next clip opens on a tight crop of the planks, and that crop does not demonstrate the same defect. Identify the first wrong frame from action and neighbours before choosing a repair.
- The end of one clip and the start of the next both show the lighthouse twice, on its rock and again on the far headland. The two pictures match, and the duplicated geography is still not valid.
- A start picture omits the ladder that the film has already shown at the pier. The boat shed beside it keeps its own established state, so its doors stay closed. A hidden end of the ladder does not establish where it leads; restore only what earlier accepted pictures demonstrate, without inventing an open way or anticipating a later repair.

Before any image replacement, freeze the whole selected inventory and exact target IDs/hashes, demonstrated defects, retained parents and bounded retry/review criteria. Preserve valid neighbours and accepted/rejected originals. After selection compare the whole inventory and reject every change outside the list. A rebuild of the storyboard or a review of the whole film grants no additional art generation.

For video, inspect actual before/mid/after frames, contacts, occlusions, travel and both sides of cuts. A reference plan, matching stills or a valid ledger cannot qualify generated motion. Retain reviewer, exact media hashes/timestamps, findings and unresolved states; no footage means that review remains pending.
