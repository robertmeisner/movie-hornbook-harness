# Check a repair through the whole shot

Use this after a local change to footage. A repair can stay inside the right outline and still fail on the object itself. Keep the [usual review of the complete film](video-output-review.md). In the repaired shot, **look at every decoded frame, from the first through the last**. A half-second sample can miss the only frame that gives the edit away.

## Decide what should persist

Use the approved change and the untouched source. Name the affected object, when the effect starts and ends, and what must stay untouched. Allow for real changes of light, focus and motion. A wet red glove can have a white glint and deep shadows. The fabric between them should still read as red.

Mark a few places you can follow as the object moves. For the glove, track a fold on the palm, the thumb, an outer fingertip and the shadow under the grip. Pick separate controls such as the amber handle, dark sleeve and water. A fixed screen coordinate may land on the wrong thing as the hand turns.

## Watch once, then inspect

1. **Start with the exact file people will see.** Identify its revision and hash. Play the whole cut at normal speed with sound. Note what catches your eye or pulls you out of the story before examining the fix. For a silent copy check the intended silence. Check both joins, including the last frame before the shot and the first frame after it where available.
2. **Line up the views.** Match source, repair and decoded export by the action and actual presentation times. Keep source and delivery frame numbers separate. Map slow motion, held or repeated frames, crops and each comparison panel explicitly. Use actual timestamps for variable frame rates. Mark a deliberately shown failed attempt and the interval where the fix must hold.
3. **Step through without gaps.** Start on the shot’s first frame, even if the change begins later. Look at the whole picture and a moving detail view at delivery resolution. Check the visible surface, edges, gaps between fingers, shadows and protected neighbours on each frame through the last. Follow the light into the brightest part **and back out**. Check blur, reflections, exposure shifts, passing objects and the first visible frame after each obstruction. Hold on any sudden change and compare the frames on both sides.
4. **Separate a miss from a reflection.** Does the glint follow the light while the fold keeps its new colour? Or does the fold return to the original colour while the palm stays changed? Compare the same visible patch in both versions. Look for an outline sliding off, a one-frame flash, tint on protected objects or lost texture. Mark hidden parts as hidden. Reacquire them when visible. If a necessary view or frame is missing, record the gap and leave that claim open.
5. **Correct and recheck.** Give the editor the first bad frame, worst visible example, affected range and last observed state. Fix the track or selection locally, render a new revision and repeat the entire shot and joins. Check each delivery version, including a vertical crop or a smaller encode. If two files have the same encoded pictures, verify identical decoded frames, order, timing and display settings before sharing picture evidence. Check each file’s audio and sync separately.

For a vertical repair, try the [phone check](../../edit-and-conform/phone-check.md) to see whether the action still reads at delivery size.

## Read the numbers with care

The optional `film-repair-check` compares the raw frames **before** compression. Its `perFrame` list shows how many pixels were allowed to change and how many of those actually changed. A dip can tell you where to look. Zero can be right when the hand is hidden. Steady counts can hide a missed finger or the wrong colour. Inspect the result even if nothing changed outside the allowed area. A raw comparison cannot clear the delivered file.

**Example.** In a three-second pull at 24 frames per second, number the frames 0–71. In an early edit the thumb loses red around frame 40. By frame 60 the lower fingertip looks green again even though the palm still looks red. Reject that edit. In the correction, follow the same fold through frame 71 and check that the bright rim still moves naturally. A single good final frame cannot clear the preceding 71.

Use the [existing review record](../templates/review.md). Give the independent reviewer the intended change and exact files. Log continuous ranges compactly, with frame numbers and times for exceptions, the first, worst and last observations, hidden intervals and any unviewed material. No extra project folder is needed.
