---
name: edit-and-conform
description: Make a reversible first cut from local footage or assemble and check a versioned edit with sound. Use when logging selects from raw footage, comparing retakes, making a rough cut, revising a cut, assembling accepted film clips and sound into an edit, conforming footage and sound, matching subtitles to the final voice or measuring the runtime. For packaging and publishing use release-delivery.
---

# Edit and conform

[Choose between cuts](../film-framework/procedures/viewer-attention.md#choose-between-cuts) by what the viewer gains and what holds their attention. Carry the goal into the edit notes and identify the moment where the choice matters.

**Start with existing footage.** Follow [Make a first cut](rough-cut.md) to log useful moments, try two shots and compare one change. Keep originals intact. The optional local preview is silent and for picture review only. Listen to the original takes before choosing. Return here for source qualification, sound and final checks.

For short vertical edits, try the [phone check](phone-check.md) when a title or gesture carries the point.

For a localized change to retained footage, consider [selective video repair](../selective-video-repair/SKILL.md) and review the exact final export.

## Inputs for conform

Accepted shot/edit plan, source asset IDs/hashes, the sound brief and any planned dialogue, effects and score cues and qualified output specification. Use [edit decision list](../film-framework/templates/edit-decision-list.csv), [review](../film-framework/templates/review.md) and [release](../film-framework/templates/release.md).

Read [reference authority and transitions](../film-framework/procedures/reference-authority-and-transitions.md) before conforming joins: identity/world-state continuity does not freeze camera, face angle or actor composition. Read [opening, titles and credits](../film-framework/procedures/opening-titles-and-credits.md) for exact editorial text layers and separate story/delivery clocks. Preserve the final emotional beat; do not silently replace it with credits or ask a generator to render title lettering.

When the project edits in Velorn, work through its MCP server as the [Velorn note](references/velorn.md) says: inspect, preview, apply only after approval, and treat an export job ID as accepted, not finished.

## Procedure

1. Check storage and sharing permissions before staging any original, cut or list. Follow [the restricted source procedure](../film-framework/procedures/assembled-cut-review.md#before-staging-anything). Audit sources and dependencies against the brief. Identify missing footage, reference-only stills, temporary voices, missing planned score and unqualified rights before assembly.
   Carry good native generated dialogue, effects and ambience into the edit unchanged when they meet the scene's needs or have been accepted for the current review scope. Do not paste a reference recording over them by default. Only a demonstrated defect or an explicit requested change calls for a targeted, versioned audio intervention; retain the original. Separate planned score remains governed by the film's music/edit plan. See [native audio preservation](../film-framework/procedures/generation-input-influence.md#keep-good-native-audio).
2. Record each source in/out and edit in/out, transforms, speed changes and audio overlaps. After a trim or a new take, [recheck each sound, action and caption it touches](../local-film-review/review.md#follow-a-click-through-a-trim). Changes to locked action or exact dialogue need review; do not silently retime a line to conceal an upstream defect. Before assembly, run `node .archon/workflows/hornbook/sound-sources.mjs check . --edl <edit-decision-list.csv>` from the project root ([sound sources](../film-framework/procedures/sound-sources.md)); add `--silent` only for an explicitly silent brief and a picture-only list. Block missing required cues and any sound without a passing record.
3. Assemble joins using the reference authority procedure's declared transition. A continuous join carries the actual accepted video state for holder, location, support, physical pose, damage, count and attachments. An authored new view allows another screen projection and natural performance variation; it preserves physical causes and fixed world geometry. A new location requires a credible departure/travel/arrival bridge. A reviewed time cut names the elapsed change and causal state bridge; declare a new chronology epoch when appropriate, rather than making every camera or location cut an epoch. Trace each prop through pickup, carrying, transfer and put-down. A cut or occlusion never silently resets an object, repairs damage or creates a duplicate. Advisory illustrations do not impose pixel-identical faces, gaze or blocking.
4. When planned, lay continuous music separately across clip boundaries. Trim source handles outside the cue body; source-generation duration and overlapping stems do not extend planned edit runtime.
5. Render a new review revision without overwriting source or accepted exports. Measure actual duration, frame rate, dimensions and audio streams using available documented local tools; record the exact commands and result. [Match the export to the brief](../film-framework/procedures/sound-sources.md#match-the-export-to-the-brief).
6. Watch and listen to the complete rendered version. [Test the first watch](../film-framework/procedures/viewer-attention.md#test-a-first-watch) before scrubbing. Trim a repeated explanation or hold an answer that disappears too soon, then check the revised cut in context. On each export, [check the voice and subtitles](../audio-production/references/voice-and-captions.md).
   Inspect continuity inside every clip as well as joins. Scrub before, during and after each key action and around occlusions, cuts and contact or support changes. Compare those frames with the object ledger and neighbouring clips. Track details such as the stripes of a flag, rope ends and separate crates. For a local repair, [check the whole shot](../film-framework/procedures/whole-shot-review.md) in every decoded delivery version. Inspect every frame of the repaired shot, including changes in light, edges, protected neighbours and the target’s return after it leaves view.
   Record the exact media revision, timestamps or frames, observed movement and unresolved defects. A plan, matching endpoints or successful export cannot prove continuous motion, travel, performances, lip-sync or sound joins.
   For a film up to about 8 minutes 19 seconds, also prepare an [assembled cut review](../film-framework/procedures/assembled-cut-review.md), which compares every join with the original clips.
7. Retain manifest, edit decision list, tool/settings, measurements, captions if applicable and unresolved issues. Give review media an honest review-only/unfinished status until qualified.

For a still-board animatic, derive speech timing from the retained actual guide audio, preserving natural speed and complete words. A calculated words-per-minute window is an estimate. If removing synthesized silence, prove that only digital-zero padding is removed, retain a guard and preserve the unchanged original. Protect instruction-to-action, listening, travel, test and contact intervals after reflow. Use a state-safe image reveal after its cause; omit a sub-second late endboard flash when the next clip can show the completed state. Bind each crop to its named source path, exact source hash and transform, and inspect the actual derivative; correct coordinates applied to another image are still wrong. Include the parent hash and transform in derivative cache identity so a changed parent cannot reuse a stale crop. A reaction crop may avoid a misleading wide illustration but does not correct or demonstrate its missing object action. Record the defect separately. Label shared stock guide voices, missing planned score/foley and unanimated action. When the runtime cannot hear or play the media, record that limitation; full decoding, sample comparison and rendered-frame inspection never qualify a listening/performance claim. Reconcile these findings through the mandatory improvement loop.

## Outputs and checks

Versioned edit, reproducible assembly record and measured conform evidence. Run the project's asset audit (its binding skill names the command; without one, see [what a project brings itself](../film-framework/SKILL.md#what-a-project-brings-itself)) and its integrity gate (`npm run verify`). Keep perception checks distinct from automatic structure checks.

## Exceptions and handover

If a required source is missing, label any review substitute and block release. Hand exact delivered revision and limits to verifier, independent reviewer and release manager; do not claim another export's checks cover a later render.
