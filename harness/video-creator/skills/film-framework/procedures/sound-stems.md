# Check music and effects against the voice

A click or a line of speech can hide a gap in the music from a silence check on the whole mix. Check the separate parts (stems) before handing over the cut. Then listen to the finished film, especially at the times in the report. Only a listener can decide whether the words come through and the pauses feel right.

## Export and plan

Export the finished mix three times, keeping the mix levels and automation. For each pass mute the other parts. Start each file at film time zero, keep the full film length including silence and use the same channel layout throughout. Turning a mono voice into stereo afterwards can shift its level by 3 dB.

Use one self-contained audio file per stem. The check accepts WAV, AIFF, FLAC, MP3 and raw AAC (ADTS). Export a WAV if you have a playlist or an M4A file.

Copy the planned pauses from the [music cue sheet](../templates/music-cue.md) and the protected silences in the music request. Include any late entrance, early ending and the quiet tail of a fade. Give each pause a reason and a start and end in film seconds, with `0 <= start < end`. For a quiet moment, try a dip of a few dB unless the plan calls for silence.

Save a plan such as `plan.json` in the project. Give all paths relative to the project root and use ordinary files inside it, without links. Keep all four keys. Use `null` for an absent voice or effects track and `[]` when no pause is planned.

```json
{
  "voice": "voice.wav",
  "music": "music.wav",
  "effects": "effects.wav",
  "musicPauses": [
    { "start": 5, "end": 6, "reason": "Leave the click alone" }
  ]
}
```

With FFmpeg on PATH, run this from the project root.

```sh
node .archon/workflows/hornbook/sound-stems.mjs plan.json
```

The command prints the report and writes nothing. Run it separately from the cut review.

## Read the report

- Exit 0 means no unplanned music hole. Exit 1 means at least one. For example, with an empty pause list, `Music hole not planned 5.0-6.0 s` tells you where to listen. A planned hole gets its own line. The check allows 0.25 s at either edge of each planned pause and tests each remaining stretch separately. It checks the opening and closing too.
- Exit 2 means the plan or stems could not be measured. Check the named input. Different channel counts, lengths more than half a second apart or a stem entirely at or below -60 dBFS prevent comparison.
- A smaller distance under the voice means a louder part. A negative distance puts it above the voice. The `louder` mark only asks you to listen. It never changes the exit code. With no voice, the check reports music holes only.

The check measures energy across channels in 0.1 s windows. Speech is less than 25 dB below the loudest voice window. Breaks under 0.3 s count as speech. The voice reference averages energy across speech. Between the first and last speech, each part gets its own average for speech, short pauses and longer pauses, counting only windows above -60 dBFS. `silent` means the part never rose above that level in that state. `no windows` means the state never occurred.

## Adjust the first guesses

These starting values are first guesses from one film. Add an optional `settings` object to the plan to change any of them, for example `"settings": { "holeSeconds": 1.5 }`. Use numbers. Durations and the hole depth must be positive, other values at least zero.

| Setting | Starting value | What to listen for |
|---|---:|---|
| `musicSpeechDb` | 15 | dB under the voice during speech and short pauses |
| `musicPauseDb` | 5 | dB under the voice during longer pauses |
| `effectsSpeechDb` | 15 | dB under the voice during speech |
| `effectsPauseDb` | 7 | dB under the voice during both kinds of pause |
| `holdSeconds` | 1.3 | Keep music down across gaps shorter than 1.3 s |
| `toleranceDb` | 3 | Mark a part more than this many dB louder than its target |
| `holeDb` | 15 | Music falls more than this many dB below its usual level, the median of windows above -60 dBFS |
| `holeSeconds` | 0.5 | Shortest stretch that counts as a hole |
