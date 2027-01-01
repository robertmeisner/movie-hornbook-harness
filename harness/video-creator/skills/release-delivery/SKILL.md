---
name: release-delivery
description: Prepare a versioned review or final film delivery, report concrete release blockers and publish only within explicit owner authorization. Use when preparing a review copy or final delivery of a film, listing what blocks a film release, checking final voices and subtitles, checking a film's public page or replies to its viewers, or a publish request arrives. Not for assembling or conforming the edit; use edit-and-conform.
---

# Release delivery

## Inputs

Identified edit/media, source manifest, approved sound brief, actual runtime and stream evidence, independent verdict, visual approval, rights qualification and requested delivery scope. Use [release](../film-framework/templates/release.md) and [handover](../film-framework/templates/handover.md).

Review the opening/title/end card with [the editorial card procedure](../film-framework/procedures/opening-titles-and-credits.md). Bind creator spelling and tool credits to the actual delivered production manifest; a proposed tool is not an actually used one. Distinguish story duration from any credit tail, measure the complete output and inspect readable text/contrast/safe margins/audio tail. These cards remain editorial layers, never generated world lettering.

## Procedure

1. Before the final delivery is rendered, answer [the three questions](../film-framework/procedures/light-copy.md#three-questions-before-a-delivery-render). One no means another light copy or waiting. Identify the exact delivered revision and its source dependencies. Before staging media, lists or receipts, [check access, storage and sharing rights](../film-framework/procedures/assembled-cut-review.md#before-staging-anything). Keep restricted originals in approved storage. An authorized local comparison leaves an unavailable required review pending. Distinguish local review package, production-qualified master and externally published release.
2. Run the project's asset audit, its integrity gate (`npm run verify`) and its release check with the current film's ID (its binding skill names the commands; without them, see [what a project brings itself](../film-framework/SKILL.md#what-a-project-brings-itself)); use another registered film's ID for that film.
3. Block missing footage, visual approval, rights qualification, any required sound or an unresolved major/blocker. [Match the exact export to the approved brief](../film-framework/procedures/sound-sources.md#match-the-export-to-the-brief). Effects alone can qualify. Check records, credits, final mix, listening and acceptance for all audio. Block unexplained sounds and gaps. Omit mix and listening only for explicit silence with a checked picture-only list and verified video with zero audio streams. An initial release check is expected to reject an unfinished film; that rejection is evidence of protection, not a failed workspace bootstrap.
4. Assemble a versioned local package and manifest without overwriting accepted sources. Label temporary or reference-only content and provide actual measured runtime, viewing format and limitations.
   Before sealing the manifest, retain immutable hash-addressed copies of the exact review/check receipts and input manifests it depends on. Point delivery evidence pins to those retained copies, recording each original path separately; mutable latest reports or ongoing reviewer files are not stable delivery dependencies. Rehash every delivered file and retained receipt after packaging. If a report changes during capture, fail the package check and create a superseding manifest revision with complete retained evidence rather than overwriting the original. As a regression case, exercise a delivery whose evidence points to a report that changes later, which must fail, and one with an immutable snapshot, which must pass; later notes must not invalidate an accepted delivery's evidence.
5. Inspect the exact package, watch the whole film and listen to all audio and obtain independent review. Up to about 8 minutes 19 seconds, that includes an [assembled cut review](../film-framework/procedures/assembled-cut-review.md) of the exact film in the package; compare the joins of a longer film with the original clips by hand. For each packaged version, [check the voice and subtitles](../audio-production/references/voice-and-captions.md). Checks from another revision do not cover a later export. [Recheck personal claims](../canon-and-script/personal-claims.md) throughout the exact export, including long films reviewed by hand.
6. Give the owner plain English viewing steps, what changed, what was checked, unfinished work and any concrete creative/publication decision. Never ask for code review.
7. Publish/upload/share externally or tag a release only after explicit recorded owner instruction covering destination and version. No plan, dry run or local review delivery grants that permission; credentials stay owner-held. To prepare the entry, check the public page or handle viewers' comments, follow [the public page](public-page.md).

## Outputs and handover

Qualified package manifest, honest blocker/readiness report and viewing steps. Preserve the exact decision and final artifact identity. If publication is not authorized, hand over the prepared local package and keep publication pending without implying completion.
