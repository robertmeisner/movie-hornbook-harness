# Cut a narrated explainer to the words

For the question, demonstration, title and payoff, start with [explainer-storytelling](../explainer-storytelling/SKILL.md). Use the steps below to time the explanation to the actual voice.

## Decide what the film can say

Keep a short list of permitted claims. Give each an ID, the exact fact with any limits, and a source someone else can check (version and passage, or a recorded demonstration and time). Mark each script line with its claim IDs. Check the headline and pictures against the same evidence. If a source backs only half a sentence, cut the other half until you can support it.

For example, C1: the harness includes two review workflows for a single shot (movie-hornbook-harness `README.md`, “What it installs”, rows for `film-request-preflight` and `film-output-review`). Line L1 can say “Two review workflows” over a diagram of the pair. The count says nothing about speed: leave “instant results” out.

## Show a setting reaching a generated file

Software may turn a request and a setting into a text file, such as instructions for a worker. To show where a word in that file came from, build the file with and without the setting and show both. In this example the ferry office is invented. The excerpts come from two real builds by a small script.

1. **Keep the request on screen.** Both builds get “Write the notice for the Saturday ferry.” The request never contains the setting's own words, here “plain words”, or the viewer could not tell which of the two supplied them.
2. **Build the file twice for real.** Turn the setting off, then on, and change nothing else. Compare the two files: they may differ only where the setting should have reached them. Here the only difference is a new line 9. If anything else differs, or a repeat with the same setting differs, do not credit the setting.
3. **Copy the highlighted words.** First check the source file for private information. Then copy the words from it and note the file, its version and the line or field. Here that is `instructions-on.txt`, SHA-256 starting `aa0cc5eb`, line 9.
4. **Mark what you leave out.** Put `[…]` wherever lines are missing, in both excerpts and in the style of your labels.
5. **Keep your own labels outside the excerpt.** Set “File excerpt”, the request and “Plain words: off” or “Plain words: on” around it, in a different style from the file's words.

File excerpt, plain words off:

```text
[…]
Say what happens in bad weather.
Keep the notice under eighty words.
[…]
```

File excerpt, plain words on, with the middle line highlighted:

```text
[…]
Say what happens in bad weather.
Use plain words. Explain any harbour term.
Keep the notice under eighty words.
[…]
```

A file excerpt is drawn type with its own visible label. It is not a picture of software, so it needs neither the “Diagram” label nor a recording. Never dress it as a window, a terminal, a control or a live screen. Terminal and interface output still needs a [real software recording](../software-recording/SKILL.md). Hand off a coded shot of an excerpt [as usual](SKILL.md#hand-off-the-attempt), with `kind` set to `"render"` and each source file pinned in `inputs`.

**Know what the pair proves.** A clean pair supports two claims: what the file contains, and that the setting changed it in these two builds. To claim that a worker read or followed the file, you need separate observed evidence. With only one build, claim only what that file says. An ordinary concept diagram needs neither these builds nor a recording. Review it like any other drawn shot.

## Plan for a different read

Write each change as a line ID, word, occurrence in that line and action. For L1, **review, first occurrence → highlight both paths**. Keep that cue, not a cut at a fixed second.

1. Before buying any voice, sketch a free clock. Allow `60 / words per minute` seconds per spoken word. Count the words before each cue and add planned pauses. At 150 words per minute, “two review workflows” starting at zero takes 1.2 seconds without pauses; “review” starts at 0.4 seconds.
2. For a new film, or a new version of its story, send the owner [the first look](../film-framework/procedures/owner-viewing.md#the-first-look) now. Hold each shot's picture or line of text, with its caption, for the length the free clock gives it.
3. [Test the words alone](../film-framework/procedures/viewer-attention.md#test-the-words-before-the-pictures). Then use [audio-production](../audio-production/SKILL.md) for the accepted text and approved voice. Confirm rights to the inputs and music and obtain the required [generation authorization](../film-framework/templates/generation-authorization.md) for scope, cost and terms before execution. A draft clock authorizes no spend or upload.
4. For every take or replacement, listen and match each cue to the measured word start in that recording. Follow the [speech timings note](../audio-production/references/elevenlabs-speech-timings.md) for ElevenLabs. Flag any missing or ambiguous match and stop that cut until the line and occurrence are confirmed. Never fall back to the estimate or the last take.
5. Map the new word times into the edit (at normal speed: recording time minus trimmed head plus clip placement). Rebuild all scene boundaries, titles and holds, including later lines displaced by the new duration. Round each absolute boundary in seconds times fps to the nearest frame, starting at frame zero. At 24 fps the draft highlight lands on frame 10; measured at 0.5 seconds it moves to 12, then at 1 second to 24. For a cut there, the outgoing scene now ends on 23, not 11. Recalculate through the planned end of the cut using the new delivery. If a hold disappears or a label becomes unreadable, revise the picture plan rather than squeezing the speech.

## Finish the first minute first

In a new film, the owner has had the first look at the whole story before this.

Open on the strongest picture with the headline already legible on the first visible frame. No blank lead-in. Set the headline in the edit. Check raster images at the closest zoom: never give a crop more output pixels in either dimension than it contains. Reframe or obtain a larger source instead.

To show an interface, use only an authorized [real software recording](../software-recording/SKILL.md) with demo data. Preserve the actual controls, wording and logos. Never substitute a screenshot or invent branding. Such a recording may also be the page on which a 3D camera move [lands](shots-in-3d.md#land-on-a-real-software-page). Keep commentary outside the software frame. For an explanation instead, use a separate shot labelled “Diagram” with blocks and arrows that cannot pass for controls.

Finish the first 60 seconds of a longer film once with sound at delivery size, as a test. Corrections to that minute, the rest of the film and a whole film shorter than a minute come as light copies until [the three questions](../film-framework/procedures/light-copy.md#three-questions-before-a-delivery-render) are all answered yes. The checks below also apply to a shorter film. **Do not extend the cut until it passes these checks:**

- Follow [coded-graphics](SKILL.md) for each drawn shot. Compare every numbered lossless frame across two independent passes with matching inputs and renderer. One missing or unequal frame fails the shot. Send coded and recorded attempts through [film-output-review](../film-framework/procedures/coded-and-recorded-output-review.md).
- Bring the reviewed shots and checked audio stems into [edit-and-conform](../edit-and-conform/SKILL.md). Step through transitions: reject even one frame with competing headlines or text outside the safe area. Check moving labels at their extremes as well as at rest.
- Watch and listen to the rendered cut straight through. Check picture continuity and sound joins, clear speech over music and effects, and each visual change against the word you actually hear. Mark defects by revision and frame, repair, repeat the affected shot reviews and play the corrected cut as a light copy.

Once the minute passes, build the rest the same way, in light copies. Repeat the checks on the complete edit, including the join out of the first minute. Passing clips cannot qualify the assembled film. Send the exact revision for independent review and owner decisions as usual.

Ideas credited to MengTo/Skills (MIT), revision `edf092b8dcd15d886a0e0c213bde7f0bb5d34d33`: `agent-skills/media/html-explainer-video` and `agent-skills/video-editing/project-to-tutorial-film`.
