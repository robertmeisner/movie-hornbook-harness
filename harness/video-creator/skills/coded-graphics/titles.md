# Put titles over moving footage

Use type when it gives the viewer a question, a name or a useful comparison. Let the picture answer. In a showcase, name the product early and ask something the next shot can settle, such as “Which take shows the grip?” Keep the labels still while the hand moves. Clear the screen for the payoff.

Use the editor's existing title layer for a simple caption. Consider local HyperFrames when several titles share a layout or their entrances must follow exact edit frames. Keep one approved text source. Check spelling, credits, brand permission and [opening and closing beats](../film-framework/procedures/opening-titles-and-credits.md). Describe how a demonstrated effect was actually made.

## Mark a readable interval

1. Watch the cut with its intended sound. Mark the first frame the text may enter, the spoken word or action it belongs to and the first frame that must be clear. Leave room to notice the picture as well as read the line.
2. For a three-second card at 24 fps, try frames 0–5 for entry, 6–65 fully readable and 66–71 for exit. Start the next shot at 72. At another rate recompute from the edit clock. If a reader rushes, shorten the words or extend the hold. Avoid stretching the footage or speech to fit.
3. At 1920 × 1080 try a 90 px heading and 56 px supporting line with roughly 100 px side margins. Start with one licensed local face in two weights. Break at a natural phrase. Reserve caption space. Check the actual tallest letters, descenders and punctuation.
4. Choose a quiet part of the frame. Test the brightest wave and the darkest shadow under the same words. Use a dark backing behind light text if the background changes. Keep faces, the direction of a glance, contact points and comparison labels clear. Move a title once into place and let it settle.

As a provisional starting number, allow about two words a second for each text. Count only the time in which the whole text is fully readable, without its entry and exit. Allow longer when the picture also needs attention. Before anyone watches the cut, list every text with its number of words and its readable time, and check the list against this number. It is only a first guess: if a real viewer could not finish a text, shorten it or hold it longer, whatever the number says. Subtitles that follow speech are exempt. Check those by [reading along](../audio-production/references/voice-and-captions.md#read-along).

## Make a separate local layer

This example uses HyperFrames 0.10.57 with local GSAP 3.14.2. Neither is required or bundled. Use only an approved, already provisioned local tool, browser and fonts. Work in isolated scratch with telemetry off and no network access. Skip installers, remote scripts and font downloads. If anything is missing, use the existing editor or record the gap.

Build a transparent `index.html` in a scratch folder named `type`. Keep the footage outside it. Give the root element `data-composition-id="main"`, `data-start="0"`, `data-duration="3"`, `data-width="1920"` and `data-height="1080"` for this card. Set the page and root backgrounds to transparent. Put the approved line in an element with ID `question`, class `clip`, start 0, duration 3 and track 0 using `data-start`, `data-duration` and `data-track-index`. Load the pinned local GSAP script and verify the actual font before capture. Register a paused timeline so the renderer can seek directly.

```js
window.__timelines ??= {};
const titles = gsap.timeline({ paused: true });
titles.fromTo("#question", { opacity: 0, y: 12 },
  { opacity: 1, y: 0, duration: 6 / 24, ease: "power2.out" }, 0);
titles.to("#question", { opacity: 0, duration: 6 / 24 }, 66 / 24);
window.__timelines.main = titles;
```

For a longer overlay match its duration to the cut and place each cue at its own frame divided by the edit rate. Check the first and last visible frames by seeking. Avoid wall clocks and animations that depend on page load time.

From the scratch parent use the installed executable with `HYPERFRAMES_NO_TELEMETRY=1` and `DO_NOT_TRACK=1` set for that process. Use fresh output names. This example starts a transparent ProRes 4444 overlay at frame zero of an approved 1920 × 1080, 24 fps SDR viewing source with matching time origin and MP4-compatible sound.

```sh
hyperframes render type --fps 24 --format mov --output titles.mov
ffmpeg -n -i picture.mp4 -i titles.mov -filter_complex "[0:v:0][1:v:0]overlay=eof_action=pass:repeatlast=0[v]" -map "[v]" -map "0:a?" -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a copy review.mp4
ffprobe -v error -count_frames -show_entries stream=codec_type,width,height,pix_fmt,avg_frame_rate,nb_read_frames,duration review.mp4
```

Check the overlay itself for alpha and 72 frames. The review should keep the source picture's full length and audio streams. Check for black rectangles, bright fringes, a held final letter or a clipped tail. If the sound needs a different container or mix, keep the original and return to [edit and conform](../edit-and-conform/SKILL.md). Never silently drop a track. The composite re-encodes pictures. Keep it separate from the original masters.

## Watch the actual export

- Play once muted at phone width, around 360 px, without pausing. Can a new viewer read each line and still see the action? Try the smallest embedded copy too. Then inspect full size for fallback fonts, clipped letters, jitter, colour changes and compression.
- Step across every join with and without the layer. Follow the character's gaze to its target. Check where each person stands relative to the door, rail or shoreline. A new angle can change screen position. A move to another place needs a readable bridge. Flag a reversed look or unexplained jump instead of hiding it with a title.
- Listen from start through the final decay. Check the cue against the actual word, room tone across cuts, speech clarity and music level. Leave an important click or reaction audible. A graphic needs no automatic sound effect.
- Retain the text, edit frames, scene, licensed input pins, tool versions, render settings, original hashes and reviewed export revision. Record what you could actually see and hear. For a coded shot follow the [two independent passes](SKILL.md#build-two-independent-passes) and existing output review. Use the lossless frame route for that evidence. The MOV and review MP4 alone leave it pending.
