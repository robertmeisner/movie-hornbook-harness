---
name: evidence-verification
description: Run film-workspace checks and meaningful negative cases, reporting exact evidence and the practical limits of each claim. Use when running a film project's checks or verification gate, checking a claim with evidence or adding a mutation or negative test. Not for judging another agent's finished change as a second agent; use independent-review.
---

# Evidence verification

## Inputs and boundary

Written acceptance contract, identified source/media revision, commands and expected outcomes. Use [review](../film-framework/templates/review.md). The verifier reads sources and writes only under the project's verification reports (`reports/verification/` in the domain layout); tools may emit the project's declared state and report outputs. Do not repair sources, policy, tests or registries.

## Procedure

1. Record working directory, revision/snapshot ID, time and intended claim. If it is uncertain which programs are there, run the environment diagnostic, `node .archon/workflows/hornbook/film-tools.mjs`. It prints the version and path of FFmpeg, Blender, a browser, Python and Git LFS, or `not found`. Record the versions, and leave out a path that contains a person's name. If the state of the sources is uncertain, run `git status`.
2. Run the project's integrity gate (`npm run verify`) and tests (`npm test`). For media run the project's asset audit; for the current film run the project's film plan check with that film's ID (its binding skill names both commands).
3. Retain exit codes and exact summary/failure lines. Do not paraphrase red output as green or call an unrun check passed.
4. Check that negative fixtures exercise real production code: broken ancestry, hash drift, invalid clocks and music contamination must be rejected. A test asserting a copied implementation or matching only a heading gives no behavioral confidence.
5. For a save or persistence proof, compare each saved file's raw committed blob bytes (`git cat-file blob <commit>:<path>`; for an LFS pointer, the local object it names) with the frozen working bytes, and hash a fresh checkout of the saved commit against the freeze. Equal filtered `git hash-object` output is not byte retention: Git applies its filters and line-ending conversion before hashing. Evidence paths are stored byte-exact (the project's binding skill names how, for example through `-text` entries in `.gitattributes`). Where the project's integrity gate checks their line-ending class, that check does not compare whole bytes, so it does not replace this proof. A check reported `unrun`, for example without a Git work-tree root or a Git binary, is not a pass.
6. When evaluating a guard, use a bounded isolated copy/fixture under reports, mutate one relevant defect and observe rejection. Never mutate accepted source/assets, weaken a check or fix a fixture to obtain green.
7. Inspect actual paired frames, motion or sound for perceptual claims. State whether the evidence is a plan, reference, candidate, accepted source or measured final media.
8. Report only observed results and limits. Block missing footage, visual approval, rights qualification or any sound required by the brief. [Check the exact export](../film-framework/procedures/sound-sources.md#match-the-export-to-the-brief) for documented silence or a verified final mix and full listen for any audio.

## Outputs and handover

An evidence report with commands, exact results, source identity, negative-case evidence and untested claims. Hand failures to their owner and the report to the lead/reviewer. If media are absent or a tool that the project has does not run, mark the affected criterion unrun/blocked; do not switch to checks of an unrelated project. For a program that the project does not have, see [what a project brings itself](../film-framework/SKILL.md#what-a-project-brings-itself).
