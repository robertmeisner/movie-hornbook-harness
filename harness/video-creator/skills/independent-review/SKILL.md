---
name: independent-review
description: Review a film-production change from a fresh contract and raw evidence, returning findings without editing the reviewed work. Use when another agent's finished film-production change needs a second-agent review, a substantive change awaits acceptance or a film harness improvement needs review. Not for running checks to prove your own claim; use evidence-verification.
---

# Independent review

For a physical scene, [test the geometry](../film-framework/procedures/physical-plausibility.md#before-the-first-sketch) independently on each rehearsal and again on the current output. Check the actual frames before reading the maker's verdict.

When a look, point or reveal matters, [reconstruct the line of sight](../film-framework/procedures/sightlines.md) from the actual frames before comparing it to the plan. Follow the background through the gesture, the cut and the next view. Record any impossible change of position and any evidence you could not see.

## Inputs and independence

Receive only the written task contract, identified diff/snapshot and minimum necessary raw artifacts. Do not inherit the author's conclusions as evidence. If you authored or directed the change, disclose it and obtain another reviewer. Write only under the project's review reports (`reports/reviews/` in the domain layout); tools may emit check reports and the project's declared state outputs. Use [review](../film-framework/templates/review.md).

## Procedure

1. Confirm scope, acceptance criteria, exact revision and source authority. Missing evidence is a finding, not permission to assume success.
   Inspect the [reference plan](../film-framework/templates/reference-plan.json) against [reference authority and transitions](../film-framework/procedures/reference-authority-and-transitions.md): transition, epochs, aspect-specific authority, excluded bad backgrounds, causal route/arrival, strict-endpoint justification and actual provider capabilities/mapping. A camera cut permits another projection, not another world state. New locations use their own sets; carried objects retain their causal history.
   For an audience cut, record your interpretation and when your interest changed before reading the editor’s explanation. Compare that with the intended effect. Keep your briefed assessment separate from a [first watch](../film-framework/procedures/viewer-attention.md#test-a-first-watch). The editor screens a different viewer privately before sharing anything. Leave the watch pending without a qualifying viewer. For viewer feedback, [check the reported moment and the repair](../film-framework/procedures/viewer-findings.md) independently.
2. Review eight lenses: scope/owner intent; canon and film-specific style; chronology/causality; physical/spatial/voice continuity; provider/cost/rights boundaries; source/dependency provenance; checks and negative-case strength; truthful readiness/handover.
3. Compare before/after effect anchors with exact dialogue windows. Inspect explicit preparation and prepared ellipses; a line and action in the same shot may still be wrongly ordered. Check which parts carry the load and which only brace, guide, cover or decorate.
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
