---
name: audio-production
description: Plan or produce exact film speech, causal sound events and a separately generated continuous score without contaminating video prompts. Use when planning film dialogue timing or speech windows, placing sound events, producing a separate score cue, checking vocal delivery and subtitle timing or checking audio continuity. Not for writing the dialogue itself; use canon-and-script.
---

# Audio production

## Inputs

Accepted script and voices, edit/shot clocks, action ledger, film-specific sound palette and provider profile. Use [sound event](../film-framework/templates/sound-event.md), [music cue](../film-framework/templates/music-cue.md) and [generation authorization](../film-framework/templates/generation-authorization.md).

For returning characters, consult [the reusable voice library](../film-framework/procedures/reusable-voices.md) procedure and the project's library (its binding skill names the location) before creating another identity. Bind the character to its exact provider voice ID and retained sample revision/hash; preserve local reference audio for future films. Choose each film's cast and delivery explicitly. A provider preview is a reference, not an approved exact-dialogue performance or proof of rights; unknown model/settings stay unknown.

When the project voices lines with ElevenLabs, time captions, titles and cuts to the spoken words, and check music rights, as the [ElevenLabs speech timings note](references/elevenlabs-speech-timings.md) says.

For a portrait cut, try the [phone check](../edit-and-conform/phone-check.md) to compare the recorded word with the visible action.

## Procedure

1. Before performing narration, [check the narration](../canon-and-script/SKILL.md#check-the-narration) with the surrounding lines. Lock speaker/voice identity, exact dialogue text and intended start/end for every utterance. Mark timings planned until measured from generated/recorded delivery. Apply the film's narrator and dialogue decisions.
   Distinguish native voice generation from an edit using the exact source recording. Map each actor and exact utterance to the exact approved sample for identity and timbre; do not replace it with gender or timbre adjectives. Direct acting emotion separately. Verify actual supported binding, then listen to the unchanged native result against the sample for voice, words and timing; hashes and wired edges alone prove neither binding nor fidelity. A sample does not guarantee identity or impose its old clock. Use an authorized focused short check when the method changes or a material failure occurs, not automatically for every clip. Preserve the native result; a recorded-track conform is a separate alternative, not the requested native video. A PCM difference alone is not proof of a wrong voice.
   **Keep good native audio.** When the model's dialogue, effects and ambience work for the scene, preserve them as the selected audio. Do not automatically overlay, replace, redub or retime them because a separate voice recording exists. An owner-approved native result stays selected for its approved scope. Change sound only for a demonstrated defect or an explicit requested change, with the smallest versioned correction and retained original. Planned separate score still follows the film's edit plan; this rule does not add or ban an authorized score.
2. Give each effect a causal source and exact before/after anchor. Compare it with the full relevant dialogue window: an instruction must finish before the instructed test/action, unless an intentional overlap is explicitly approved and supported by the script.
3. Check local effects such as a rope, a lever, footsteps or breath against the depicted action, structural function and prepared-ellipsis record. Event containment in a shot alone does not establish correct causality.
   Before muxing speech, apply [generation input influence and actual-picture timing](../film-framework/procedures/generation-input-influence.md). Inspect the supplied recording's real word/silence placement, map source/excerpt/edit clocks, and compare the complete line with measured returned action, including the listening hold or response. A planned global cue is not automatically valid in a newly generated shot. If an intentionally separate recorded-track edition has a demonstrated placement defect while its visual action works, prefer a versioned audio-only correction before new TTS or video generation. This does not justify changing good native audio. Verify uncut words, joins, clip ending and any visible mouth by listening/viewing the actual conform; audio reference conditioning and packet identity alone do not prove synchronization.
4. Keep film score separate from clip sound. Design continuous cue bodies with musical entry/exit, arc, transitions and motifs across generation clips; a montage can use one continuous cue. Record source pre/post trim handles separately from cue body and planned edit runtime.
5. Video requests carry only dialogue, diegetic ambience/effects and `NO BACKGROUND MUSIC.` Music cue IDs, palettes and directions belong solely in score records/prompts.
6. Prepare inputs and bounded cost/rights authorization before production using `asset-production`. Preserve exact supplied settings, originals, stems and parent dependencies; no secret access or paid execution follows from writing a brief. Write a [sound source record](../film-framework/procedures/sound-sources.md) beside each retained sound and run its `check .` from the project root.
7. On playback, [check the voice and subtitles](references/voice-and-captions.md). Repeat the narration check by listening to the actual recording across the cuts. Listen to actual stems and assembled sound when available. Check intelligibility, speech timing, voice continuity, noise, effects, crossfades and score joins. A written plan cannot qualify the mix. With music in the mix, [measure the stems and listen at any gaps](../film-framework/procedures/sound-stems.md).

## Outputs and checks

Dialogue windows, anchored sound-event list, continuous cue sheet and retained production evidence. Run the project's integrity gate (`npm run verify`); for media also run the project's asset audit (its binding skill names the command; without one, see [what a project brings itself](../film-framework/SKILL.md#what-a-project-brings-itself)). State ungenerated voices/score and untested lip-sync/audible joins explicitly.

## Exceptions and handover

An overlong performance returns to writer/editor with measured timing; never silently cut exact text. Hand separate stems, source handles, edit placements and open mix issues to the editor and independent reviewer.
