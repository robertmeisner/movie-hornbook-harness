# Follow one tray through two cuts

Pin one current approved image per item and story state in the [film library](../film-framework/procedures/film-library.md). Record the item ID, state, revision and SHA-256 of the original. Keep originals, earlier revisions and rejected images with their decisions. For each resize retain the transform, parent digest and resulting file digest. Follow every link back to the approved bytes. A new filename cannot clear a rejection.

## Decide what changes

Compare each new master with its predecessor. Here one wooden tray keeps its flared silhouette and brass stud. One yellow tie fastens the green cover on the stud side. Confirm material, side and count against the source. Mark the hidden underside unknown. Hold if a required detail lacks evidence.

| Shot | Picture, card, typed note, caption and prompt | Ordered example inputs |
| --- | --- | --- |
| A | One tied tray rests on the sloping deck. | Tied tray, deck |
| B | A hand grips the cover and lifts it away with the tie. The tray stays put. | A exit, tied tray, deck, uncovered tray |
| C | The same uncovered tray rests on the deck. | Uncovered tray, deck |

Only B compares both states. Keep the comparison sheet outside every input list. B needs the individual images for entry and effect. Keep even hints of removal out of A. If shared inputs can expose a later state to A, split the request.

## Inspect before spending

1. Resolve IDs and digests once for the union of shot needs. Keep identity and placement evidence separate. Inspect the entire resolved picture for floor, support, backdrop, scale cues and incidental people. A good pose on an indoor bench imports the wrong room and a level surface. Use a matching set or pair neutral ground with the correct deck. Neutral ground only reduces interference. Words cannot repair conflicting pixels.
2. Before inserting A’s actual exit into B, trace the frame to its cut, time, digest and tied master. Check deck slope and rail geography, holder (none), visible damage (none seen) and support under the base. Hold a bench exit even if a crop hides the contact. Use the frame as guidance unless the route supports first-frame control and the exact start is approved.
3. Match the library, served gallery, cards and typed notes to the pins and story order. Read the actual wording. Trace every derivative and compare each actual packet slot with the numbered upload preview in order. Hold stale wording, stale or rejected bytes, wrong states, missing evidence, swaps and extras. After any resize, replacement or previous-frame insertion, rebuild affected records and thumbnails, reopen the served images and repeat the check through handoff.

After a repair watch the entire edited action at speed across both joins. At A → B check tied entry, reach, contact and lift as cause, then release from the tray and the exposed rim. At B → C check the next entry for the same stud, position and support. Record consistency separately from real generation success. Count first tries, repairs and salvaged edits separately.

## Try it offline

From either installed skill root (`.agents/skills` or `.claude/skills`), run [the exercise](prop-exercise.mjs) with Node 22+.

```sh
node asset-production/prop-exercise.mjs
node asset-production/prop-exercise.mjs --html > tray.html
```

Choose a fresh output name in your local preview folder. Open it through your existing local static server. Compare B input 1 with the rejected exit below C. Which surface actually supports the tray? Check the stud and tie against B input 2.

The JSON lists stale records after a master change, then holds A’s extra comparison and B’s renamed bench frame. The corrected list should be empty. The checker compares this fixed example with its expected records and SVG bytes. Visual facts still need observation. This exercise proves neither film quality nor permission to send.
