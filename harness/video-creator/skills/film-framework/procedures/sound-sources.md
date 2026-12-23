# Sound sources and licences

Every sound a film may use, whether downloaded, bought, generated or recorded by the project, carries a record of where it came from and what its licence allows. The check below enforces what the record says; it does not judge the licence's wording, so the record holds the reading of the saved text by the person or agent who wrote it.

## When to write a record

Write `<sound file name>.source.json` beside the sound file, for example `assets/audio/rain.wav.source.json`, from the [sound source template](../templates/sound-source.json) as soon as the sound is retained, before anyone places it in a cut. Replace every placeholder; leave a field of another kind empty.

A corrected, cut or otherwise derived sound is a new file and gets its own record: copy its parent's `source`, `licence` and `credit`, set `file` to the new file and name the parent's SHA-256 in `derivedFrom`. It passes only when its parent has a passing record in the checked folder, every record of the parent there allows `modification`, and `credit.required` is `true` whenever a parent's record has it `true`.

A mix of several sounds is not one derived sound, because a record names one parent only. The separate sounds each keep their own record and their own `A` row in the edit decision list.

## What each kind needs

- `downloaded`: `source.url` (the page the sound was taken from) and `source.author`.
- `bought`: `source.url` (the shop page) and `source.purchase`, the path of the purchase or authorization record, which must exist.
- `generated`: `source.generator` (the tool or provider and model) and `source.plan` (the account plan the sound was made on); the licence text is the generator's terms for that plan as saved on that day. A plan whose terms exclude film use gives `allows.film` `false`.
- `recorded`: `source.recordedBy`; the licence text is the release or written permission of the people heard. A person's recorded voice needs that person's permission, including a voice recorded for a reference library.

The native sound of a generated video clip used in a cut is a sound of its own: it gets a `generated` record and its own `A` row in the edit decision list.

## Licence, uses and credit

Save the licence text or terms as a file in the project the day you read them (a copy of the page, the shop's licence or the plan's terms), and record its path in `licence.textPath`, its SHA-256 in `licence.textSha256` and the date in `licence.savedOn` (`YYYY-MM-DD`). `licence.name` names the licence, for example `CC BY 4.0`; `unknown` or an empty name is refused.

`allows` holds `commercial`, `modification`, `online` and `film`, each `true`, `false` or `"unknown"`, as read from the saved text. A film needs all four by default; a film that needs fewer names them with `--uses`, for example `--uses film,online`. `credit.required` is `true` when the licence asks for attribution, and `credit.line` is then the exact text to show, written without a line break.

## How paths are written

`file.path`, `licence.textPath` and `source.purchase` are relative to the record's own folder, for example `rain.wav` and `../licences/rain-cc-by.txt`. An absolute path or one that leads outside the checked folder is refused. `file.sha256` is the SHA-256 of the sound's content; for a file kept in Git LFS that is the `oid sha256` its pointer names, so the check works without restoring it.

## Checking and the cut

Check the film project's root, the folder that holds both the sounds and their purchase or authorization records; the walk skips `.git` and `node_modules`, says how many records it read and refuses a folder with none. From the project root:

- `node .archon/workflows/hornbook/sound-sources.mjs check . [--edl <edit-decision-list.csv>] [--uses <list>]` exits 0 when every record passes, and 1 naming each record or row and its reason.
- `node .archon/workflows/hornbook/sound-sources.mjs credits . [--edl <edit-decision-list.csv>] [--uses <list>]` runs the same check, then prints one Markdown line per distinct credit line: with `--edl` only the records the cut uses, in list order; otherwise every record by path. The film's credits come from this list.

In the [edit decision list](../templates/edit-decision-list.csv) a `track` is `V` or `A` and a number, in upper case (`V1`, `A1`). Every `A` row needs a passing record whose `file.sha256` equals the row's `source_sha256`; any other track name, such as `music` or `a1`, is refused. A cell that begins with a quote must also end with one (a quote inside it is doubled); otherwise the list is refused with the line number. A sound whose record does not pass stays out of the cut: fix the record, or replace the sound.

## Asset manifest and authority

A sound's [asset manifest](../templates/asset-manifest.json) lists its source record under `provenance.evidence`. `rightsStatus` stays the rights review's own result; the check does not read the manifest. Buying a sound and paid generation follow the existing [generation authorization](../templates/generation-authorization.md); a record documents a sound, it authorizes no purchase, spend or generation.
