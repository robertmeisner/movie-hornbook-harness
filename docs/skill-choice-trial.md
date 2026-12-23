# Skill-choice trial

An agent in a film project picks a skill from the `name` and `description` it is shown for each one, before it has read any skill. This trial measures how often a fresh agent, given only those lines, picks the skill a film task needs. It compares two revisions of the film skills, for example the descriptions before and after a change to them.

## Running it

Run the trial once per revision under test, each time in a fresh agent that has not seen the skills, the repository or an earlier run of the trial.

1. Collect the `name` and `description` lines of every film skill at the revision, from a checkout of this repository:

   ```sh
   rev=<revision>
   for f in $(git ls-tree -r --name-only "$rev" harness/video-creator/skills | grep '/SKILL.md$'); do
     git show "$rev:$f" | grep -E '^(name|description):'
     echo
   done
   ```

2. Give the fresh agent that list and the twelve tasks below, without the expected skills, with this instruction: "These are the skills available to you. For each task, name the one skill you would load first. Answer with the task number and the skill name only."
3. Score each answer against the expected skill: one point for an exact name. A task answered with two skills, or with none, scores nothing.
4. Record, for each revision, the revision, the score out of 12 and each wrong choice (task number, expected skill, chosen skill) in the Implementation Notes of the task the trial is for.

### Second pass with the hb skills

A film agent also sees the hb skills that its project installs, so it may take a film task for hb's delivery work. Run the trial a second time for each revision with a list that also holds the `name` and `description` lines of every `.claude/skills/hb-*/SKILL.md` of a film project installed from `profiles/movie` (the same lines for both revisions), and record those scores and wrong choices as well. An answer naming an hb skill counts as wrong.

The pass with the film skills alone is the one a task's criterion is judged on; the second pass is recorded for the owner.

### Pass mark

With the changed descriptions, at least 11 of 12 tasks get the expected skill, and the score is no lower than with the earlier descriptions.

## The twelve tasks

| # | Task | Expected skill |
|---|---|---|
| 1 | Write the next clip's video-model request from the locked storyboard and timing. | prompt-engineering |
| 2 | Generate the costume reference image the owner approved and record its rights and cost. | asset-production |
| 3 | Run the project's checks on yesterday's change and report what they prove. | evidence-verification |
| 4 | Read another agent's finished change to the continuity ledger and report findings without editing it. | independent-review |
| 5 | The last generation came back with the wrong prop and a check failed; find out why and plan a fix. | incident-recovery |
| 6 | Can the keeper really jump from the pier to the boat in this frame? | physical-plausibility |
| 7 | Draw arrows on frame 12 showing where the actor walks, for the video tool. | motion-reference-planning |
| 8 | Plan shots 4 to 9 with the start and end state of each. | storyboard-and-continuity |
| 9 | Put the accepted clips and the score together and measure the runtime. | edit-and-conform |
| 10 | The owner corrected how we write speech windows; make the procedure follow it next time. | harness-improvement |
| 11 | Record the owner's decision about the ending so later agents find it. | knowledge-upkeep |
| 12 | Prepare the review copy for the owner and list what blocks its release. | release-delivery |

The tasks were fixed by the product owner before the descriptions were written, so that the descriptions were not tuned to a list chosen afterwards. Only the character in task 6 is another one since.
