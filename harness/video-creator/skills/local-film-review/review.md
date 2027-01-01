# What the director and agent need

## Watch and find a moment

Order chapters and their parts. Give each part a stable ID that survives moves, a title, revision, material type, media locator, source in and exclusive out. Measure the media, check the trim fits and count only the played duration. Keep labels, language, paths and version conventions in project data.

Use the latest complete, checked rehearsal. Otherwise play the matching timed storyboard range, labelled as a board, or show an explicit gap with its known extent. Flag unknown timing. Keep earlier footage separate. Play across joins, preload the next part, honour both trims even on a shared reel and stop at the end. Distinguish loading from unavailable media.

Show chapter, ID, title, revision, kind, seconds in the part and elapsed / total time on this track. Give a key and coverage by duration for rehearsal, board, earlier footage and gaps. Allow click or drag to seek, jump by ID, restart part, previous and next part, and jumps of five seconds either way. Offer keyboard play/pause, one-second steps and track switching. Disable playback shortcuts while typing. On narrow screens stack the controls and details in one column.

Compare measured assembly length and join positions with the ordered trims, accounting for planned overlaps and holds. Flag drift and its first known location. Check the actual joins under [assembled cut review](../film-framework/procedures/assembled-cut-review.md). Use [video output review](../film-framework/procedures/video-output-review.md) for individual shots. A working player proves neither.

## Plan post-production

Give the director a private **Post-production** panel separate from feedback. Keep its plans, markers and instructions out of first-watch and public views. Leave the audience’s intended story captions in the cut. Follow the project’s picture and sound assignments in both the panel and the private editor handoff.

- **In the shot.** Check the visible cause, action and contact, plus any speech and scene sounds assigned to the generator. If the hand misses the switch, flag the shot even if a title explains the blackout.
- **In post.** List the edit, time cards, titles, score and final mix. Keep editorial overlays out of generated artwork and motion guides. Add a timed cue for a subtitle, a sound that must land on a particular beat or a cleanup confined to certain frames.
- **Review only.** Keep speaker labels, action notes and rehearsal placeholders on a removable review layer. Exclude them from generation and delivery.

On a compact timeline, click a cue to seek, replay with enough pre-roll to see the lead-in and play through the transition, then show and offer a jump to the next cue. Export one row per occurrence in cut order. Include the assignment, stable occurrence and part IDs, cut and part revisions, matching source media digest, trim, local and cut ranges with clock units, exact text and language where applicable, purpose, editor action and status.

Show a rehearsal placeholder separately from planned work. Seeing the placeholder leaves the final card due. Mark it verified only after checking the exact words, placement and timing on the delivered frames. Listen for sound cues in the delivered mix. Record which delivery passed and [recheck after a recut](#follow-a-click-through-a-trim).

### Two returns to the present

In this separate example, both English cards signal a return from a flashback. Both are planned in post. The editor must replace each rehearsal label with the exact title below. Short keys stand for the matching media digests of A revision 2 and C revision 3. Both trims start at source zero. All ranges are seconds, start included and end excluded. Local zero is the first played frame of the part.

| Occurrence | Part | Digest | Local | Text |
|---|---|---|---|---|
| card-1 | A | a2 | [1, 3) | PRESENT DAY |
| card-2 | C | c3 | [1, 3) | PRESENT DAY |

Use the measured assembly for each cut. Here the parts play at normal speed with straight joins. In v1, A plays from 0 to 4, B from 4 to 8 and C from 8 to 12. Add two seconds to B in v2. C now plays from 10 to 14. Add each part’s measured start to both local bounds. For card-2 the new start is 10 + 1 = 11. Reopen v1 with its saved mappings to recover the original times.

| Cut or trial from v2 | card-1 | card-2 |
|---|---|---|
| v1 | [1, 3) | [9, 11) |
| v2 | [1, 3) | [11, 13) |
| v1 again | [1, 3) | [9, 11) |
| missing | [1, 3) | unresolved |
| changed | [1, 3) | unresolved |
| short | [1, 3) | unresolved |

Try removing C, replacing its media with c4 under the same ID, or trimming C to end at cut second 12. In each trial keep card-2 visible as unresolved and withhold its seek and placement until the editor explicitly remaps and checks it. Never match by title, reuse the old time or clip the card to fit.

### Follow a click through a trim

You shortened a shot or put in a new take. Check every sound, action and caption that belongs to it before you go on. In this example a door clicks, someone turns towards it and a caption follows the click.

Take 1 has 120 frames, numbered from 0. All ranges are whole frames, start included and end excluded.

| Event | Where it is made | When |
|---|---|---|
| click | in the shot | take frames [30, 34) |
| turn | in the shot | take frames [54, 66) |
| caption | in the edit | starts 6 frames after the click starts, lasts 36 |

The shot starts at frame 100 of the cut and plays at normal speed. To find an event in the cut, take its frame in the take, subtract the first take frame you use and add 100. In the first cut the click starts at 30 - 20 + 100 = 110. The spare frames are the unused ones before and after the part you use.

| Cut | Part used | click | turn | caption | Unused take frames before and after |
|---|---|---|---|---|---|
| first cut | take 1 [20, 92) | [110, 114) | [134, 146) | [116, 152) | 20 and 28 |
| shorter, both kept | take 1 [26, 80) | [104, 108) | [128, 140) | [110, 146) | 26 and 40 |
| shorter, click lost | take 1 [36, 92) | unresolved | [118, 130) | unresolved | 36 and 28 |
| new take | take 2, not measured | unresolved | unresolved | unresolved | unresolved |

- **Both kept.** Move the caption with the click. Any later shot that moved needs the same check from its own new start.
- **Click lost.** An event that is missing or only partly inside the used part is unresolved. The turn still plays, but nothing causes it now, so the editor decides whether it stays. Hold the caption back. Either use the spare frames to bring the click back, add the click as a separate file, or drop the caption and look at the turn again.
- **Click heard twice.** If you add a separate click, silence the one in the shot wherever both would play. Listen across the cut again whenever you restore frames or change the take.
- **New take.** Its old frame numbers mean nothing, even if the action looks the same. Find the click and the turn in the new take, write down their frames and its length, then work out the row again.
- **Separate voice.** A voice recording has its own clock, so this sum does not place it. Play it against the new picture, set it by ear and note where it now starts.

Keep the decisions that the change did not touch: where each event is made, the words of the caption and its distance from the click. Update the event's line in the [storyboard](../film-framework/templates/storyboard.md) and mark its time as measured only after checking the new cut.

## Follow one note through review

1. At entry, list unresolved notes. Document the film’s local commands for open work and full history beside its start command. Both read the same project store as the browser. Include fixes awaiting review in unresolved work.
2. Focusing a note pauses and captures the project, exact cut, track, chapter, stable part, occurrence, revision, immutable source identity, trim, local time and track elapsed time immediately. Pin the [verified displayed frame](scenarios.md#pin-a-note-at-a-cut), including during pre-roll. If a seek is pending or the picture is uncertain, keep the draft unresolved until the reviewer confirms the verified moment. Show both clocks before save. Retain the source frame or timestamp. A moving filename cannot identify the viewed bytes.
3. Save by button or Ctrl/Cmd+Enter. Confirm the note number only after durable save. Preserve draft and pin privately across failures and reload until acknowledged or discarded. Show errors. Reuse one submission ID on retry so a lost reply yields the same note. Serialize concurrent additions or merge by ID. Reject stale conflicting edits visibly and preserve both replies for reconciliation.
4. Count open, fixed and closed notes separately and show dismissals. Sort in film order. Distinguish open and fixed pins. Selecting a pin or row pauses, switches track and seeks the recorded moment. Warn on version change. Keep the original accessible or mark the mapping unresolved. Never move a pin by matching ID, clamping time or picking a neighbour. Record explicit reviewer-approved links to replacements alongside the original.
5. From the queue, [investigate each material observation](../film-framework/procedures/viewer-findings.md) on the pinned version and inspect neighbouring shots for continuity. Show the evidence and readiness with jumps to both versions. Require the actual revised assembly, exact new moment and short explanation before marking fixed. The reviewer compares both after a fresh independent recheck of the symptom and surrounding shots, returns it to open for more work, closes a verified fix or dismisses an obsolete request with a reason. Keep the original text, ID and timestamp plus a dated history of role, status and reply for every change. Refresh never clears notes.

## When the film needs more

- **Compare cuts.** Align chapters visually. Scale earlier parts in proportion to their durations within each chapter. Seek on either track using its own clock. Offer an approximate switch by chapter fraction only for a corresponding scene. Mark uncovered spans and absent scenes or chapters. Never infer frame correspondence or transfer a note this way.
- **Explain a shot.** Follow the playhead with current intent and assigned references. Identify inputs actually used for that exact revision from production records, including earlier footage. Separate proposals, unknown use and empty assignments. Expand the exact sent prompt when recorded, label drafts as planned and show the timed shot plan when unwritten. Inspection is read-only.
- **Explore World.** Pause, group by cast, locations, props, states and voices, then return to the same Film frame and draft. Give each item a name, role, status, short note, full-size view or inline audio. List shots needing each view, including missing states and distinct missing audio placeholders. Distinguish provisional sketches, approval limited to a named use and retired designs. Gallery presence alone never qualifies an input. Check [reference authority](../film-framework/procedures/reference-authority-and-transitions.md).
- **Protect a first watch.** Before any title, link or preview, check [prior exposure](../canon-and-script/SKILL.md#ask-about-prior-exposure) and follow [Test a first watch](../film-framework/procedures/viewer-attention.md#test-a-first-watch). Require four explicit no answers and clean history, including the agent context checks where applicable. Otherwise replace the viewer or leave pending. Pin the exact cut through playback. Hide notes, pins, intent, expected answers, prompts, review cards and revealing labels until responses are saved, even across reload. Separate agent predictions, informed comparisons and human reactions.

  In first-watch mode offer one ordered stream. Withhold later pages or ranges until their turn, including on direct requests and reload. Keep thumbnails, chapter titles, comments and other versions hidden until answers are saved. Leave scrubbing and switching free in the editor.

  On the private attempt keep the exact cut, pages or ranges actually served in sequence (including repeats), interruptions, resume points and first response. Keep requests and viewer acknowledgements distinct from delivery. None proves human playback, attention or comprehension.

  Before scoring, check the sequence. Full coverage cannot undo an early reveal. Mark uncertain order unverified. In either case keep the answer separately with the reason for exclusion and use a new eligible viewer.

## Protect the project

Limit access to the local machine and this project’s declared media. Resolve opaque IDs inside that boundary, refusing arbitrary paths, escapes and other projects’ IDs. Support byte ranges for seeking. Load media lazily and cache measured durations by immutable revision. Refresh changed versions, references and notes without restarting or rescanning the library. Preserve the part and position where valid, warning on changes. Keep the last playable revision until its replacement is complete and checked.

Within permission, back up viewer version, settings, mappings and feedback privately before changes. Replace notes atomically with a recovery copy. Test restoration in isolation and compare history, pins and playback. Keep adapters, playback, note storage and gallery changes separate. Document how a new track maps time, a category maps assignments or a state changes transitions and counts. Trial migrations on copies. If checks fail, pause writes, preserve newer notes and drafts, restore the compatible version and data, reconcile later entries by ID and recheck before resuming.
