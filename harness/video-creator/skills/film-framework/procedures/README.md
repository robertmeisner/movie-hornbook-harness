# Operating procedures

These guides run a film-production workspace. Agents handle authoring, files, commands and repairs; the owner chooses creative direction and handles owner-held accounts, spending and publication decisions.

- [Run or resume production](production-cycle.md): intake, dependency order, role handoffs and evidence gates.
- [Owner viewing and decisions](owner-viewing.md): plain English steps for reviewing the look, story, sound and exact delivery.
- [Set a useful goal](viewer-attention.md#set-a-useful-goal) at the start of creative work. Use it to compare cuts and check what the viewer gained and what held their attention.
- [Decide what the viewer has to know](viewer-attention.md#decide-what-the-viewer-has-to-know) before the first line of a script. [Test the words](viewer-attention.md#test-the-words-before-the-pictures) before you make finished pictures.
- [Follow a viewer concern](viewer-findings.md) from the private note to a verified repair.
- [Send a light copy first](light-copy.md#three-questions-before-a-delivery-render): three questions to answer before you render a whole film at delivery quality.
- [Keep the lore when you cut](protected-lore.md): look at the film's list of protected lore before every cut.
- [Check the whole edited shot](whole-shot-review.md) after a repair. Follow the target and protected details through every frame of each delivery.
- [Check the line of sight](sightlines.md) when a look, gesture or landmark connects two views. Test the C++ layout and the actual generated footage separately.

- [Knowledge and continuity](knowledge-and-continuity.md): accepted locks, append-only lessons, causal timing and resumable context.
- [Coded and recorded output review](coded-and-recorded-output-review.md): what a reviewer judges for a coded render (reproduced on the same renderer) and for a recording of real software (private data on every distinct frame).
- [Assembled cut review](assembled-cut-review.md): how to prepare the finished film, its edit decision list and its sources for `film-cut-review`, and how to judge every join beside the original clips.
- [Sound sources and licences](sound-sources.md): a source and licence record beside every sound, the check from the project root that keeps a sound without an allowing licence out of a cut, and the credit list.
- [Check music and effects against the voice](sound-stems.md) and find unplanned gaps in the music.
- [Let other work go first](long-jobs.md): how to start a long render, encode or picture check with low priority, and when to wait before a second one.
- [Start another film](new-film.md): a new creative brief and style without copying a previous film's film-local choices into universal policy.
- Take source files to another place: copy the exact bytes, compare the hashes in both places and keep the original. Under "Retained source snapshot" in the [handover](../templates/handover.md), write the old place, the new one and any uncommitted edits.
- Hand one prepared picture repair, or one request for a new picture, to a host with an image tool: fill in the image packet fields of the [execution scope](../templates/generation-authorization.md). They say what the project has to bring.

## Dispatch

Read the named role contract in the film framework's `roles/` folder and its listed skills before assignment. The framework's `roles/registry.json` and `skills-registry.json` are the machine-readable crosslinks. Give each active agent exact nonoverlapping paths; registry ownership is a capability boundary, not permission to overwrite another assignment.

| Need | Responsible role | Main skill | Handoff |
|---|---|---|---|
| Scope/resume/dependencies | project-manager | production-intake | Assigned job and cited baseline |
| Treatment/look and feel | creative-director | creative-development | Owner-approved film bible |
| Canon/source conflict | lore-steward | canon-and-script | Cited accepted locks or decision question |
| Explainer question and opening | creative-director with screenwriter | explainer-storytelling | Title and thumbnail options, test, evidence and payoff |
| Exact story/dialogue | screenwriter | canon-and-script | Versioned script and speech windows |
| Shots/staging/boundaries | storyboard-director | storyboard-and-continuity | Shot plan and reference dependencies |
| Technique/tool per shot | storyboard-director | shot-technique | Technique and tool per shot, or one prepared owner question |
| Moving animatic or C++ shot prototype | storyboard-director | shot-previsualization | Shot timing and preview evidence |
| Local footage repair or coded shot extension | editor | selective-video-repair | Repair candidate and comparison evidence |
| State/causality/drift | continuity-supervisor | storyboard-and-continuity | Ledger and bounded repair findings |
| Drawn graphics or real software captures | asset-maker | coded-graphics or software-recording | Render or recording attempt for film-output-review |
| Sources/candidate media | asset-maker | asset-production | Originals, manifest and review packet |
| Choose or switch video services | prompt-engineer | [video-provider-selection](../../video-provider-selection/SKILL.md) | Compare inputs, sound, terms and total cost for the same shot. Recommend a service or explain what is missing |
| Provider-specific request | prompt-engineer | prompt-engineering | Checked local dry-run prompt |
| Voices/effects/separate score | audio-director | audio-production | Speech windows, anchored effects, cue bodies |
| Assembly/measured edit | editor | edit-and-conform | Versioned review media and conform evidence |
| Automatic/media evidence | verifier | evidence-verification | Exact results and limits; no fixes |
| Persistent evidence/retrieval | knowledge-steward | knowledge-upkeep | Cited records and bounded context |
| Fresh acceptance judgment | independent-reviewer | independent-review | Verdict and findings; no fixes |
| Delivery/readiness/publication scope | release-manager | release-delivery | Honest qualified package/blockers |

No role approves its own work. The verifier and reviewer read source and emit only reports/tool state. Their checks do not replace the owner's creative approval.

## Template selection

Copy a relevant template to its assigned production path, replace all placeholders and retain its parent revision. Templates are scaffolds, not real assets or accepted knowledge records.

| Work product | Template |
|---|---|
| Assignment and source baseline | [Job](../templates/job.md), [intake](../templates/intake.md) |
| Recurring rules, places and assets | [World](../templates/WORLD.md), [library and change log](film-library.md) |
| Creative direction | [Treatment](../templates/treatment.md), [visual bible](../templates/visual-bible.md) |
| Script and clips | [Screenplay](../templates/screenplay.md), [variable clip](../templates/scene-30s.md) |
| Boards and physical/voice state | [Storyboard](../templates/storyboard.md), [continuity ledger](../templates/continuity-ledger.md) |
| Design locks | [Character](../templates/character.md), [prop](../templates/prop.md), [set](../templates/set.md) |
| Production source/provenance | [Asset manifest](../templates/asset-manifest.json), [execution scope](../templates/generation-authorization.md) |
| Separate sound and music | [Sound event](../templates/sound-event.md), [continuous music cue](../templates/music-cue.md) |
| Sound source and licence | [Sound source record](../templates/sound-source.json) |
| Assembly | [Edit decision list](../templates/edit-decision-list.csv) |
| Acceptance and delivery | [Review](../templates/review.md), [release](../templates/release.md) |
| Stop/resume/failure | [Handover](../templates/handover.md), [incident](../templates/incident.md) |
| Persistent learning | [Decision](../templates/decision.json), [lesson](../templates/lesson.json) |
