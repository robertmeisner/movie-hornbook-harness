# ElevenLabs: speech timings for captions and cuts, and music rights

Use when a film project has chosen ElevenLabs for voices and captions, titles or cuts must follow the spoken words, or when ElevenLabs music is considered for a film. Not for choosing the voice tool or asking the owner for one; use [shot-technique](../../shot-technique/SKILL.md) instead.

Read 19 December 2026 from ElevenLabs' own pages; recheck them before relying on a fact. Access, price and licence of the ElevenLabs API are in the [tool examples note](../../shot-technique/references/tool-examples-20261219.md) and are not repeated here. Nothing was signed in to or called for this note.

## Speech with timings

1. Request the line with ElevenLabs' [Create speech with timing](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps) endpoint (`POST /v1/text-to-speech/{voice_id}/with-timestamps`), under a [generation authorization](../../film-framework/templates/generation-authorization.md) record like any paid call. Its response holds `audio_base64` and an `alignment` object for the text as sent: `characters`, `character_start_times_seconds` and `character_end_times_seconds`, one entry per character. A `normalized_alignment` covers the text after normalization (numbers spelled out, for example); use `alignment`, which matches the sent text.
2. Keep the decoded audio file unchanged with its SHA-256, and the response's alignment JSON unchanged beside it, together with the exact text sent.
3. Turn character times into word times with one rule: a word is a run of characters in `alignment.characters` with no whitespace in it, punctuation included; its start is the start time of its first character and its end is the end time of its last character. Example from the page's own response: the characters `H`, `e`, `l`, `l`, `o` with starts 0, 0.1, 0.2, 0.3, 0.4 and ends 0.1 to 0.5 give one word, `Hello`, from 0.0 to 0.5 seconds.
4. Word times count from the start of the returned audio. Add the clip's offset in the edit (its edit-in time, less any trimmed head) before placing a caption, title or cut against a word.
5. These are measured timings in the sense of [audio-production](../SKILL.md#procedure) step 1, replacing the planned window for that line. They are not a listening check: [check the voice and subtitles](voice-and-captions.md) at step 7, and a word time does not prove the word is heard as written.

## Rights

Write the ElevenLabs plan used and the date of the terms read into the generation authorization record's terms and rights field.

ElevenLabs' [Music Terms](https://elevenlabs.io/music-terms) (last updated 9 October 2026, read 19 December 2026) give the Free, Starter, Creator, Pro, Scale, Business and Enterprise Music Lite plans "All online and offline commercial use permitted, except film, TV, radio, and Studio Games"; only the Enterprise Music plan lists all commercial use. The terms do not define film. So music generated with ElevenLabs for a film waits for the owner's rights decision, asked once and kept as a [decision](../../film-framework/templates/decision.json) record through [knowledge-upkeep](../../knowledge-upkeep/SKILL.md); until that decision exists no film music is generated with it. A source and licence record for each sound is outside this note.
