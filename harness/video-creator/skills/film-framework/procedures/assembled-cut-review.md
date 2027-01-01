# Assembled cut review

Use this review on each delivery export of the assembled film. For a [light copy](light-copy.md#checks-on-a-light-copy), watch the whole film with sound and inspect every correction. On the copy for the owner's approval, also review story, timing, joins, sound and captions. Save the exact-file review below for delivery.

The `film-cut-review` workflow samples the whole film every 0.5 seconds. At every join it also sets the film's frames above the frames of the original clips they should come from. It also compares every picture with its neighbours for stray frames and hops between samples. That shows a wrong frame, a jump or a missing shot, which no review of a single clip can show.

A cut goes straight to `film-cut-review`. Never send it through `film-request-preflight`: that check is for a paid generation request, and a cut generates nothing. Review one clip, still, render or recording with `film-output-review`.

## Before staging anything

Check permission for the cut, each original, the list, identifying metadata and derived frames **before** copying, listing, staging or committing them. Check who may inspect them, where copies and review artifacts may be stored, and whether repository history, remotes, run worktrees and the workflow reviewer may receive them. Stop if permission is unknown.

- For a cleared original, confirm that all those uses are covered, then follow the request below. The workflow compares the actual pinned picture files available in its checkout. It cannot see a private local path or compare a hash alone.
- For a restricted original, leave it in approved storage. Withhold the affected files, list and request from unapproved destinations. Only if local viewing is authorized, compare the join there and record permitted findings and limits. A local comparison, proxy or partial list cannot satisfy the full workflow. Leave the required review and release pending while the workflow lacks authorized access to any required input.

## Prepare the request

1. Before assembly, [check the sound sources](sound-sources.md) against the brief and list. For deliberate silence use `--silent` with the picture list and verify the actual export has no audio streams before review. The cut review does not check licences.
2. Use a new repository folder for each delivery export, such as `reports/production/<film>/cut-03` (replace the placeholders; no spaces). Put the assembled film in `run/original.mp4` (`.mov` and `.webm` also work).
3. Save the [edit decision list](../templates/edit-decision-list.csv) that made this film. [Fill in the list](#fill-in-the-edit-decision-list) explains the columns.
4. Protect the list from Git's line-ending conversion before you hash it. For example, put this in the film repository's root `.gitattributes`:

   ```gitattributes
   reports/production/**/cut-*/** -text
   ```

   This line also covers the film in that folder. If your project keeps media in Git LFS, check that its own rule for that file type still applies.
5. Write `run/request.json`. Give each path from the repository root and the SHA-256 of the actual file. List every clip and still that a picture row uses:

   ```json
   {
     "kind": "cut",
     "brief": "Harbour opening, 5 seconds: the boat fights the spray, then the keeper reaches for the lever. One straight cut at 3 seconds. No sound.",
     "edl": { "path": "reports/production/harbour/cut-03/list.csv", "sha256": "<sha256>" },
     "sources": [
       { "path": "footage/loose.mp4", "sha256": "<sha256>" },
       { "path": "footage/guided.mp4", "sha256": "<sha256>" }
     ]
   }
   ```

   In the brief, name what the picture alone cannot explain: fades, layers, titles, speed changes and black on purpose. For a narrated cut, also list each [spoken claim about the screen](../../audio-production/references/voice-and-captions.md#compare-spoken-claims-with-the-picture) (state, count, name or order) with its measured time. The reviewer cannot hear the voice and compares each listed claim with the frame at its time.
6. Commit the rules, film, list, sources and request. Check that a fresh checkout supplies every file with matching bytes, not just LFS pointers. The request has no pin for the film, so compare it with your working copy.

From that revision the coordinator sends the **cut's folder**, not `run/` or a file (use the project's coordinator ID):

```sh
hb run film-cut-review reports/production/harbour/cut-03 --as claude:coordinator
```

To use frozen criteria, append their repository-relative path as the second word of the message.

## Fill in the edit decision list

The review reads `edit_id`, `track`, `source_sha256`, `source_in_sec`, `source_out_sec`, `edit_in_sec` and `edit_out_sec`, and shows `source_asset_id`. A list without one of the first seven columns is refused. It does not read `transform_or_speed`; the reviewer does.

- **Tracks.** `V1`, `V2` and so on are picture, `A1`, `A2` and so on are sound. The review compares only the V rows. Where several V rows cover a moment, as in a dissolve or a title over a shot, the sheet shows the source of each.
- **Times.** Give decimal seconds. Edit times count from the film's first frame and source times from the first frame of that clip, whatever timestamps the files carry. A time means the nearest frame, or the earlier of two equally near. A row holds its in frame and stops before its out frame, so the next row starts at the time where this one ends.
- **Speed.** When the source range and the edit range differ in length, the review assumes one constant speed over the row. Split a speed ramp into rows. A row that plays backwards is refused, because its source out must come after its source in.
- **Held frame.** For a freeze from a clip, give the source range of that one frame.
- **Stills.** A PNG or JPEG has no clock. Every film frame of its row is compared with that one image. The two source times must still be numbers but are not used: write `0` and `0`, or `0` and the seconds it is held. The edit times are checked as for a clip.

The joins step stops and names each row to correct when a source is not pinned, a time is no number or a row lies beyond the film or its source. Correct the list or the film, not the check: a list that does not fit describes another film.

## Judge the joins

`joins.json` in the run's artifacts lists the joins as `J001`, `J002` and so on. Each has a sheet with up to three film frames before the join and three from it on, and the source frames under them.

1. Open every join sheet, and the full-size frames where a pair is hard to judge.
2. Check that each film frame shows the frame under it: no wrong, repeated, dropped or black frame and no other take. Where frame rates or speeds differ, a neighbouring source frame can be right. A drift that grows is a fault.
3. Compare size, colour, crop and text. Accept a difference only when the list or the brief explains it.
4. Check that the story continues across the join: who holds what, where people stand, which way they move, the light and cause before effect. [Reference authority and transitions](reference-authority-and-transitions.md) says what a declared time cut or new view may change.
5. Record one criterion for each join under its own ID. Report every stretch under `uncovered`, where no picture row covers the film, with its times.
6. Judge the whole film with the [video output review](video-output-review.md).

The save step refuses any verdict but BLOCKED unless the reviewer viewed every grid sheet, the first and last frames, every join sheet and every place sheet, and gave a criterion for each join and each place with a sheet. The joins and changes records must belong to this film and the join record must match its edit list.

## Judge the places between samples

For a brief causal gesture, [check what each viewer received](../../independent-review/SKILL.md#sampled-first-watches). Keep technical sheets away from fresh viewers until independent responses are saved. Inspect exact poses on this assembled export even if the grid and change detector find nothing. Check readability separately at normal speed.

Open `changes.json`. Even if there are no places, check that `edl.sha256` matches `joins.json` and the `/edl` pin in `load.json`. A **single** looks different from both neighbours while those neighbours look alike. A **hop** is a much bigger change than the usual movement nearby, away from a listed cut. Look especially for a shot that moves again just after the cut. The record names the nearest earlier join or place within half a second. The thresholds are first guesses from one film.

Open each sheet and read the frame numbers and times. Compare the strongest change with the action on either side, the brief and the edit list. A stray black picture or a shot that jumps into position can be a fault. An intended flash is fine. Give one criterion under the place id (such as `P001`) with what you saw and why it fits or fails.

Consecutive finds share one place. A sheet shows up to two pictures on each side of the strongest find. If the range extends beyond them, inspect denser frames or list the unseen part under `unwatched`. Only the strongest 40 places get sheets. List each remaining id and time under `unwatched` too. A missing sheet beyond that limit means the measurement is available but the reviewer has no pictures there from this step.

## What it leaves to people

- **Listening.** The run measures sound but hears nothing. A person watches and listens to the whole film. Without that person's listening record in the repository, a film with sound gets at most PASS_WITH_DISCLOSURES.
- **Long films.** A film can have at most 999 samples, about 8 minutes 19 seconds. Review a longer one by hand through [release delivery](../../release-delivery/SKILL.md).
- **Motion between samples.** The grid still shows only one picture every 0.5 seconds. The extra sheets can miss small changes, slow drift and held frames. Check lighting across listed cuts on the join sheets and extract denser frames for doubtful movement. For a repaired shot, [check the whole shot](whole-shot-review.md).
- **The decision.** The coordinator records the proposed verdict and the owner accepts or rejects the film. After every new delivery export, prepare a new folder and review that exact file again, even if only the encoding changed.
