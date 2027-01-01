---
name: canon-and-script
description: Write or revise film scripts with cited canon, exact dialogue and explicit action causality. Use when describing the world of a film, when drafting or revising narration, when a film screenplay or its dialogue is written or revised, or when a canon conflict must be settled. Not for the treatment or visual bible; use creative-development. Not for speech windows, sound events or score; use audio-production.
---

# Canon and script

Use the existing world guide or [one short WORLD.md](../film-framework/templates/WORLD.md) when facts need to carry between scenes. Follow [world ownership and asset links](../film-framework/procedures/film-library.md). Mark estimates separately. Link accepted canon and scene events in their existing homes.

## Inputs

Accepted treatment, film-specific visual bible, canon snapshot from the project's named canon authority, owner decisions and prior screenplay. Use [screenplay](../film-framework/templates/screenplay.md) and [scene](../film-framework/templates/scene-30s.md).

## Procedure

1. Build a short canon lock with source path/locator and authority for names, relationships, chronology and world rules. A conversation or generated image is not authority to change source canon. Start the film's [list of protected lore](../film-framework/procedures/protected-lore.md) with it.
2. Before the first line of dialogue or narration, [decide what the viewer has to know](../film-framework/procedures/viewer-attention.md#decide-what-the-viewer-has-to-know) and when they get it. Use the table of the treatment if there is one. If the lines depend on how a recurring prop or room works, [draw it first](../film-framework/procedures/film-library.md#draw-it-before-the-dialogue).
3. Write the scene's dramatic purpose and action in observable beats. State permission before the permitted action, preparation before testing, and travel before arrival.
4. Before locking new or revised lines, [check the narration](#check-the-narration). Lock exact dialogue text, speaker and intended speech windows, and complete the list of protected lore for this script. Apply the film's dialogue and narrator decisions and follow the cast rules the project names for its canon authority. Never infer a ban on all dialogue from a narrower rule: that the ghost in the lighthouse never speaks does not silence the keeper. At the first full draft, [check personal claims](personal-claims.md) before illustrating lines or recording or generating voice.
5. Check structural descriptions: a part that carries the load, a brace, a guide rail or line and a cover or decoration have different jobs. A missing visible preparation needs an explicit prepared-ellipsis note, the completed state it implies and a cited accepted basis.
6. At the first full draft, [check the story with isolated readers](story-check.md) before costly staging. Keep the first local rehearsal independent of provider choices. Only when planning authorized generation, split into provider-sized clips respecting the selected profile's dated limit without rewriting the dramatic edit to fit.
7. Identify speech timings as planned until an actual performance is measured. Record conflicts with both passages; propose a decision if the story or canon would change.

## Check the narration

After the read-through, [check the voice and subtitles](../audio-production/references/voice-and-captions.md) when the recording and cut are available.

Imagine the speaker telling one person what happened. Use full sentences by default, varying their length and rhythm. In the speaker's own words, link what happened to why it mattered or how it felt.

- Choppy draft. “Missed the last bus. Had to walk home. Halfway up the hill. Heard a bell. Dad. On his bike.”
- Same story. “I missed the last bus, so I had to walk home. Halfway up the hill, I heard a bell. It was Dad on his bike.”

Before recording and after each rewrite, read the passage aloud at the intended pace across lines and cuts. Where can you breathe? Does the rhythm carry the thought clearly across the cut? Can you finish in the time available without rushing? If you only have text, label your timing and delivery as predictions. If the delivery sounds mechanical, tell the writer where the rhythm breaks and ask for a revision.

Keep “Duck!” short when there's no time to explain. Respect interruptions, an approved sparse style and scenes meant to stay silent. Never add a narrator, alter locked words, quotations or personal claims, or force speech to fit. Flag conflicts for the authorized owner to decide.

## Read the dialogue as one script

At the first takeover of a film, and when resuming after context loss or conversation compaction, the main agent personally reads **all current dialogue in film order as one continuous script**, with the action, addressees and chronology transitions needed to understand it. A chat summary, former verdict, per-clip checks, subagent report or Jev judgment does not replace this read. Subagents and, where the project configures it, the Jev typed-judgment service add independent assessment. Start with the maintained controlling screenplay and chapter sources; compare the ordered speaker/text sequence with the clip plan. Retain paths, hashes, order and line/shot locators, including the source of important action and transitions. If a generated export differs, retain that discrepancy and use the current maintained source for meaning; rebuilding or correcting the export requires its own authorized scope.

Read for sense and flow, not only contradiction: questions and replies, topic handoffs, pronouns and visible referents, what each character knows at that moment, flashback cues, each character's manner of speaking, emotional progression, and distant setups and payoffs. A character's mistaken belief, lie or dry joke can be intentional. A shown object or gesture can make a short line clear; do not add explanatory dialogue merely to make an action-dependent film read like a radio play. Record only material findings, with the exact passage and the action that resolves it or the remaining ambiguity.

Reuse the pinned full-read evidence during ordinary continuation, including a resume with intact context, while its sources and scope remain valid. A new takeover or loss of context still requires the main agent's personal complete read. A material change to story, dialogue or chronology requires a fresh full read; for a demonstrably nonmaterial change, inspect and reconcile the delta, update the hashes and explain reuse. Before compiling or changing a scene, check the preceding final and following opening utterances together with the action introducing the topic or referent. Review a distant setup or payoff only when affected. Do not repeat the full-film audit for every unchanged clip or copy the internal review into a detailed second-by-second generation prompt.

Keep the owner's protected scenes, locked dialogue and permitted changes explicit. Reading or reviewing grants no authority to rewrite them. A task may name protected clips that remain unchanged except already agreed changes; such a boundary is task-specific, not a universal frozen clip range. Propose any further repair separately and preserve the originals.

Retain a short full-read receipt: source/version and completeness check, the main agent's actual read, independent review and Jev outcome where configured, material findings and their disposition, and the next affected scene. Keep **source coherence, conversational clarity and actual performance** separate. Review the real adjoining footage and audio for gesture-to-word order, delivery, intelligibility and voice/music continuity before accepting a performed join. If the host cannot listen or view, state that limitation and attribute owner observations; source text, planned windows and valid hashes cannot establish an unheard or unseen result. Preserve failed or unresolved Jev results and investigate the dependent decision instead of simulating a result or rerolling for agreement.

## Ask about prior exposure

Before sharing **anything**, even a title, first line or preview, the editor asks the reader or viewer privately. Default to a new agent isolated from project context, or choose a different unbriefed person. Give no story clues or expected answer. Ask for just `yes`, `no` or `unknown` to each question:

1. Have you received a handoff related to this project? (`handoff`)
2. Do you already remember an answer for this project? (`rememberedAnswer`)
3. Have you had instructions that disclose the outcome? (`revealingInstructions`)
4. Have you seen any part of a cut of this project? (`priorCut`)

Keep only these four answers in the private `exposure` object on this attempt. Never ask for, save or repeat details. Never infer answers or fill in old receipts. Only four explicit `no` answers allow the other checks to proceed. A new ID, disabled inheritance, a neutral assignment or an `unbriefed` label cannot establish freshness.

For an agent, [inspect the delivered input](../film-framework/procedures/viewer-attention.md#check-what-the-agent-received) even after four negative answers. Inherited notes or a previous attempt disqualify a reviewer even with four `no` answers. If unsure or ineligible, withhold the material and try someone else. Leave the fresh check pending until someone qualifies. If you deliberately compare versions with an informed reviewer, keep that separate and give a short purpose, such as “Compare pacing”.

## Check a first reading

Start with the [private questions](#ask-about-prior-exposure). For an agent, also [check what the agent received](../film-framework/procedures/viewer-attention.md#check-what-the-agent-received) before revealing anything and through each answer. The example below is for the editor alone.

The editor runs [first-read.mjs](first-read.mjs) locally with Node 22 or later. Try this invented scene in a private scratch folder with a copy of that file. Save this as `script.json`:

```json
{"title":"The bell","lines":[
  {"speaker":"secret","name":"","words":"Who rang?","reveals":[]},
  {"speaker":"keeper","name":"Jo","words":"I did.","reveals":["Jo learns someone heard the bell."]}
]}
```

For a real handoff, make this list from the **current** screenplay in playing order. Include all the exact words and actual speakers. Leave the opening title or a public name empty until viewers know it. Put any later title or caption in sequence as its own line. At each line list the reveals in order, including visual clues, who learns what and when. Keep these notes private.

```sh
node first-read.mjs script.json
node first-read.mjs script.json line 1
node first-read.mjs script.json line 2
```

The first command gives the editor a script fingerprint. Before showing anything, start a receipt in one private, chronological `history.json` array for the whole project. Use a unique receipt ID and a stable opaque label per reader (lowercase letters, digits, underscores or dashes). Keep names and contact details out. Record the fingerprint and the four private answers now. Start with an empty list of line answers. Keep even abandoned reads, prior briefings, watches and technical exposures in order, across all versions. Never relabel a returning reader.

Follow the [words-only test](../film-framework/procedures/viewer-attention.md#test-the-words-before-the-pictures). Give the reader **only** the output of one successful `line` command at a time. Save their answer before showing the next. The finished example in `history.json` looks like this:

```json
[{"id":"a","reader":"r1","script":"7514f6a76e5b67a7b4f04279afe1ba048fc18a0da3afbf2cebf31fb4cfa08d46",
  "kind":"first-read","source":"agent","context":"unbriefed",
  "exposure":{"handoff":"no","rememberedAnswer":"no","revealingInstructions":"no","priorCut":"no"},
  "inputCheck":{"editorBeforeReveal":"clean","editorThroughAnswer":"clean","viewerExtra":"no"},
  "answers":["Someone asks about a bell.","Jo claims responsibility."],
  "firstUnclear":{"line":1,"gap":"I cannot tell who is asking."}}]
```

For an agent, record exactly these three categories in a separate private `inputCheck`. Enter `editorBeforeReveal` before sending the title or first line. Mark `editorThroughAnswer` clean only if every line passed inspection and `viewerExtra` no only if every answer came with an explicit no. Keep any flag or uncertainty across lines. Human receipts need no input check. Never backfill an old agent receipt. It stays pending when selected and still rules out that reader for another attempt.

Use `"firstUnclear":"none"` only after checking every answer. Record a human as `"source":"human"`. Mark context `unbriefed` only if you verified no coaching, prior exposure or inherited context. Otherwise use `briefed`, `inherited` or `unknown`. For a deliberate comparison use `"kind":"informed","reason":"Compare pacing after the cut"` with the actual reason. Use `first-watch` or `technical` for other checks. These entries never qualify. For example, append this private row for a second agent making an informed comparison:

`{"id":"b","reader":"r2","source":"agent","context":"inherited","kind":"informed","reason":"Compare the timing of the two edits."}`

```sh
node first-read.mjs script.json history.json a
```

Rebuild the current list and rerun that last command before recording or finished pictures. Keep the original receipt intact. A qualifying match reports **recorded** (exit 0), the kind of evidence and the first gap. Review the gap even on success. A changed script needs a new reader. **Pending** (exit 1) gives a reason. Keep a labelled draft available for the owner's first look. If history is lost, leave freshness pending until you can establish prior exposure. This checks supplied records only. It cannot verify people's identities, isolation, the completeness of your export or history, or whether the audience understood.

Use each field name only once per JSON object. A duplicate key anywhere in the history, even with a different escape spelling, leaves the check **pending** (exit 1). Consult the original record. Never assume the last value is correct.

If a later inspection invalidates reading `a`, keep it intact and append this row to the private array with a new ID, the same reader and the affected receipt ID as `target`. Use reason `flagged` for extra context or `unknown` for an unresolved check.

`{"id":"w","reader":"r1","kind":"withdrawal","target":"a","reason":"flagged"}`

Rerun `node first-read.mjs script.json history.json a`. The later withdrawal makes that ID **pending** (exit 1). Update the handoff and use a new reader. A separate comparison or an echo cleared by inspection calls for no withdrawal.

## Outputs and checks

Versioned screenplay, exact dialogue table, action dependencies and unresolved performance timings. Run the project's integrity gate (`npm run verify`) for clocks/links. Before finished pictures or a voice are made, [test the words alone](../film-framework/procedures/viewer-attention.md#test-the-words-before-the-pictures) on someone who knows nothing about the film. Read the complete scene aloud or assess its planned delivery; word counts alone do not prove audible performance or runtime.

## Exceptions and handover

Do not silently paraphrase a locked line, add a narrator or retime accepted speech to hide a causal problem. Hand exact script and uncertainty to boards, continuity and audio; request independent review of substantive revisions.
