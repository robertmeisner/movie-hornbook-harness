# Can you read the word and see the change?

For a short vertical cut where a title or gesture carries the point, try a cheap local moving proof. Name what the viewer should see change and when. Keep files and previews on approved devices in approved storage.

1. Reproduce the destination crop at the intended small display size. Include the actual captions, controls and other overlays. Try the interface expanded and collapsed, including longer caption wraps. Measure the covered areas on the target or label the dimensions and coverage as estimates. Say which device and playback states remain untested. There is no universal safe margin.
2. Before the first watch, check how long each text stays against the [starting reading time](../coded-graphics/titles.md#mark-a-readable-interval). The ticket gate below teaches obstruction, not reading time. Play through at normal speed with sound, then muted, each with its intended captions. Can you finish reading while following the moving subject? Does contrast hold as the background changes? This is informed review. For a [first watch](../film-framework/procedures/viewer-attention.md#test-a-first-watch), screen privately before sharing anything and use a different unbriefed viewer for each mode and revision. Leave missing first views pending.
3. Step through just before, at and after the key word or action. Use the actual language and recording when available, mark provisional timing otherwise and keep Unicode spelling intact. Follow natural sentences or silence. Check when the cue first becomes readable, how long it stays clear and whether it arrives too late to guide the eye. Look between samples for jumps, blank beats, accidental freezes and sound drift. Keep a cut or pause that helps the viewer. No fixed rhythm or styling of individual words is required.

## Try it with a ticket gate

Can you read **WEJŚCIE** as the gate unlocks? In this fictional 360 × 640 portrait crop, estimate controls at the right from x = 310 and captions below y = 480. The light at (80, 320) turns green at 1120 ms as the narrator says “wejście”. A hand sweeps an opaque ticket across the sign.

Use milliseconds from cut start and pixels from top left. Boxes give left, top, right and bottom edges. The word appears at start and disappears at end. The ticket’s left edge starts at x = 0 at the card start time and moves right at the given pixels per millisecond.

```json
{
  "word": { "start": 1000, "end": 1360, "box": [130, 240, 210, 280] },
  "card": { "start": 1000, "width": 100, "top": 220, "bottom": 300, "pxPerMs": 1 },
  "raised": [130, 160, 210, 200],
  "lateStart": 1400
}
```

- **Original.** At 1000 ms the ticket spans x = 0–100. At 1350 it spans 350–450. Both views look clear. Its leading edge reaches 130 at 1030 ms and its trailing edge clears 210 at 1210 ms. At 1120 it spans 120–220 and hides the entire word.
- **Repair.** Raise just the sign to the raised box. Replay the same source moments at 1000, 1120 and 1350 ms in both cuts. The ticket now passes below the letters. If the read still feels rushed, try holding the raised sign through the quiet beat until 1600 ms while the gate keeps moving. Leave the picture and sound clocks alone.
- **Counterexample.** With the original sign and the ticket starting at 1400 ms, the crossing begins at 1430 ms, after the word has gone. Extending that low sign to 1600 would introduce a clash. Keep the earlier cut if the read is clear.

These calculations show possible obstruction only. They cannot establish playback, device clearance or audience understanding. Watch the exact final export in both modes through both joins. Match source actions to their new presentation times if the edit shifted. Check that the raised sign survives the crop, stays clear of overlays and never hides the next gesture. Recheck the light, speech, captions and following cut for regressions. Note the revision, observed times and anything still unseen.
