---
name: independent-review
description: Review a film-production change from a fresh contract and raw evidence, returning findings without editing the reviewed work. Use when another agent's finished film-production change needs a second-agent review, a substantive change awaits acceptance, a cut needs independent review of vocal delivery and subtitles or a film harness improvement needs review. Not for running checks to prove your own claim; use evidence-verification.
---

# Independent review

Before approving a wide still for motion, [compare the returned image with the face, matched body view and floor plan](../motion-reference-planning/references/wide-still.md). Repeat on corrections with the selected inputs, image descriptions and action together.

For a physical scene, [test the geometry](../film-framework/procedures/physical-plausibility.md#before-the-first-sketch) independently on each rehearsal and again on the current output. Check the actual frames before reading the maker's verdict.

When a look, point or reveal matters, [reconstruct the line of sight](../film-framework/procedures/sightlines.md) from the actual frames before comparing it to the plan. Follow the background through the gesture, the cut and the next view. Record any impossible change of position and any evidence you could not see.

For an early story review, keep the briefed reviewer separate from the [fresh readers and still viewers](../canon-and-script/story-check.md). Check each material cause and both sides of each repair before recommending polish.

## Sampled first watches

The editor keeps the test private. Follow [first-watch screening](../film-framework/procedures/viewer-attention.md#test-a-first-watch). Fix the viewer list and exact export hash first. Present the sequence in order, unmarked, without highlighting a moment. Save everyone's independent retelling and picture-only answers before cues, discussion or replay. Keep the original words. For each pass record the zero-based decoded frame indices actually received in order, including any extras. Verify delivery from the receiving side. Generated sheets, a send list or a nominal interval cannot establish receipt. Leave unknown delivery pending.

After all first reactions, step through the **assembled export** to locate the approach, first touch, every contact pose, release and result. Record indices and presentation times. Intersect each delivery with the verified contact frames. An empty overlap rules out a sampled sighting, even if the viewer guessed right. Retain a conflicting claim verbatim and flag it for investigation. A hit makes observation possible. Only report it as seen if the account describes it. Keep inference and uncertainty separate.

Run `node coverage.mjs` beside [coverage.mjs](coverage.mjs) with Node 22 or later. In this synthetic 24 fps example the half-second grid skips switch contact at frames 5–7. Extra samples were generated, but only B received frame 6 and reported touch. A inferred it from the light. Then A saw frames 4–8 on a targeted revisit. Keep both verdicts under A. The revisit adds no vote. Neither verdict establishes normal-speed legibility. Test that separately with fresh viewers watching uninterrupted playback.

For another check, import `coverage` and pass the example's shape with the export hash as `cut`, stable viewer aliases, initial generated indices and chronological responses. Use `seen`, `inferred` or `unclear` for contact. Append to the private history and save each JSON result separately. The example checks the supplied record only. It cannot authenticate delivery, identity, freshness or the pictures.

## Inputs and independence

Receive only the written task contract, identified diff/snapshot and minimum necessary raw artifacts. Do not inherit the author's conclusions as evidence. If you authored or directed the change, disclose it and obtain another reviewer. Write only under the project's review reports (`reports/reviews/` in the domain layout); tools may emit check reports and the project's declared state outputs. Use [review](../film-framework/templates/review.md).

## Procedure

1. Confirm scope, acceptance criteria, exact revision and source authority. Missing evidence is a finding, not permission to assume success.
   Inspect the [reference plan](../film-framework/templates/reference-plan.json) against [reference authority and transitions](../film-framework/procedures/reference-authority-and-transitions.md): transition, epochs, aspect-specific authority, excluded bad backgrounds, causal route/arrival, strict-endpoint justification and actual provider capabilities/mapping. A camera cut permits another projection, not another world state. New locations use their own sets; carried objects retain their causal history.
   For an audience cut, record your interpretation and when your interest changed before reading the editor’s explanation. Compare that with the intended effect. Keep your briefed assessment separate from a [first watch](../film-framework/procedures/viewer-attention.md#test-a-first-watch). The editor screens a different viewer privately before sharing anything. Leave the watch pending without a qualifying viewer. For viewer feedback, [check the reported moment and the repair](../film-framework/procedures/viewer-findings.md) independently.
2. Review eight lenses: scope/owner intent; canon and film-specific style; chronology/causality; physical/spatial/voice continuity; provider/cost/rights boundaries; source/dependency provenance; checks and negative-case strength; truthful readiness/handover.
   Compare the film's [list of protected lore](../film-framework/procedures/protected-lore.md) with the cut. Report every listed item that is missing or changed without a recorded owner decision for it.
3. Independently [check the voice and subtitles](../audio-production/references/voice-and-captions.md) on the reviewed cut. Compare before/after effect anchors with exact dialogue windows. Inspect explicit preparation and prepared ellipses; a line and action in the same shot may still be wrongly ordered. Check which parts carry the load and which only brace, guide, cover or decorate.
   Independently apply [physical plausibility](../film-framework/procedures/physical-plausibility.md) to actual artifacts: load/contact paths, attachment distribution around the centre of mass, tension directions, gravity/liquid state and causal motion response. A crop leaves uncertainty; a visible unbalanced support or unsupported contact is a defect. Do not report a support as missing because the crop hides it, or certify a mechanical simulation from a still. Editorial forward-tests must include a real bad parent from the project's retained failures and a valid corrected/uncertain case, retaining concrete decisions rather than keyword checks.
   After any local repair, independently [check the whole shot](../film-framework/procedures/whole-shot-review.md). Follow the intended change and nearby protected details through every decoded frame, even when the light changes or the target disappears and returns. Check each delivery and both joins. Keep deliberate examples of a failure separate from the corrected replay.
4. Inspect the actual changed prompts and boundaries. Video prompts must contain `NO BACKGROUND MUSIC.` and no score directions; score cues remain continuous, separate, and trimmed outside planned runtime.
   Compare object anchors/identity under each camera, not pixel identity. Distinguish a verified crop/occlusion from an exposed missing fixture, duplicate location or uncertain hidden route. Inspect script and neighbours before naming the target; two similar boats at the same pier are not interchangeable. Advisory actor references with excluded wrong backgrounds cannot establish geometry or actual motion.
   Accept natural face/pose microvariation within identity/anatomy, emotional beat, eyelines and contact. Check that concise provider direction retains exact dialogue/essential causal beats, detailed planned timing stays in the editorial ledger, and actual returned timing is reviewed rather than assumed from per-second instructions.
5. Run the project's integrity gate (`npm run verify`) on the reviewed revision. Inspect or run relevant real negative fixtures; a bounded isolated mutation must reject the protected defect. Never alter accepted files or tests.
   For editorial skill changes, independently forward-test realistic raw cases using the revised skill and necessary inputs; retain concrete decisions/output, including valid camera/location/time cuts and rejected continuity/reference-role errors. Keyword checks or tests mirroring new text do not establish behavior. If the written contract assigns integrated checks to another owner, report them pending and cite that scope rather than duplicating a contended run.
6. Classify findings: blocker prevents safe/authorized continuation or truthful release; major breaks a contract or likely causes wrong production; minor is bounded nonblocking quality; note is informational. Give source locator, consequence and required correction.
7. Return `pass`, `changes-required` or `blocked`. No open blocker or major permits acceptance. State automatic and perceptual checks separately and name anything ungenerated/unheard/unwatched.

## Outputs and handover

Review record with exact evidence, findings and verdict. Save each report before announcing it; after announcement preserve those bytes and use a new revision file for corrections or added coverage, linking the prior report. If only an earlier notification survives, retain it explicitly as notification-only, never reconstruct it as the missing raw report. The author implements corrections and requests review of the changed revision; the reviewer never patches it. Owner creative approval and publication authorization remain separate from technical review.
