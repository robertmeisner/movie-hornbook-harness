# Four ways to save a shot

Follow the [repair procedure](SKILL.md) for all four. Keep a clean copy of the plate (the original picture), a view of the selection alone and a playable comparison. Treat the short briefs as requests for local proposals, with the film's existing creative holds intact.

## Change a moving surface, protect matching lights

> Cool the red van's paint as it passes behind the post. Keep the red shop light, glass, tyres, road and post. Show the crossing first.

1. Sample lit paint, deep shadow, edge and a protected red light. Track body anchors in the ungraded plate. Build a soft surface matte with holes for glass and foreground occlusion. Independently outline a slightly larger region in which paint changes are allowed.
2. Within the tracked matte, weight each pixel by proximity to the target colour. In the [C++ example](repair.cpp) the weight is coverage times `max(0, 1 - distance / tolerance)`. Try a narrower tolerance before widening the matte. Preview the shop light with a deliberately broad colour test to show why the spatial restriction matters.
3. Rotate the chroma around the luma axis, mix with the original by weight and inspect clipping. For real footage work in the production colour pipeline. Preserve luma texture, specular highlights, shadow detail and grain. Treat any change to a reflection as a separate, named region.
4. Scrub the crossing in both directions. Check for a red fringe, a sudden hue shift in the shadow or blue on the foreground post. A colour key alone cannot distinguish the shop light.

## Correct one moving word

> The stitched patch should read TIDE. Keep the stitch line and fabric folds. Show the second where a sleeve covers it.

- Confirm the exact approved spelling, artwork, use rights, font, kerning, baseline and orientation. Inspect frame by frame and identify the first and last readable views. Preserve genuine motion blur.
- Pin four stable corners on a flat patch. Solve the planar transform from patch coordinates to each frame. Warp into a straight working view with its inverse, remove **only** the old strokes with a clean texture sample from the same material, then add the approved glyphs. Preserve shading with a separate low-frequency light map and reapply fine weave. Keep the lettering in patch coordinates.
- In projection, sample at subframe transforms over the shutter interval to match blur. Composite premultiplied colour and alpha in linear light. Restore foreground occlusion, edge softness and grain. Allow changes only inside the exposed patch. A folding strap may need a small deforming mesh pinned to seam points. Stop on an untrackable fold.
- Read the letters at delivery scale in every legible view. Check corners, mirrored frames, spacing and the first visible frame after cover. Reject swimming type, leftover doubled letters or ink visible through the sleeve. Do not repair a logo without authority to use it.

## Replace a disc with a luminous opening

> Let the dormant ring flare to cyan when the contact closes. Put a faint response on the adjacent wall. Keep the actor silhouetted. Offer a warmer variant using the same motion.

Track the rim's centre, radii, rotation and perspective. Work in rectified ring coordinates. Compute radius `r = hypot(u,v)` and angle `a = atan2(v,u)`. Use a smooth envelope anchored to the actual contact time. For a stylized rim, try `exp(-((r - radius(t)) / width)^2)` multiplied by a bounded travelling ripple such as `1 + 0.1*sin(8*a - speed*t)`. Clamp width above zero. Render the core, rim, particles and spill separately from a fixed seed and absolute time.

Keep edges behind intervening geometry. Light only the approved receiving surface, with a falloff based on distance and facing. Constrain the blurred glow **after** filtering so it cannot wash through the actor. Budget separate allowed areas for the opening and wall response. Give colour, radius, onset, peak, decay and spill independent controls. Preview the onset, peak and last affected frame. Reject a screen-fixed halo, early response, crushed detail or an unrelated exposure change. If the light would need to reveal unseen geometry, return to staging.

## Add a five-second tail with staggered beams

> Hold the locked end view. Let three signal posts light in succession and send beams into the mist. Play the original ending and the extension together with sound.

1. Check the original last moving second, actual last decoded image and final audio samples. A locked and deliberately still composition can support a freeze. Visible waves, faces mid-word, camera travel or a moving foreground will betray it. Use a longer source, a designed cutaway or replan motion there. A held plate cannot reveal new surfaces.
2. For a 24 fps edit add exactly 120 frames with local indices 0–119 starting at the old **exclusive** out-point. Mark the hold in the edit decision list. Derive a clean plate from the exact last frame and carry over its colour transform. Keep the unextended version.
3. Mark each emitter in the scene. Use known camera geometry or matched perspective guides for the beam direction, occlusion and relative widths. If depth is unknown, limit the effect to a defensible flat view. Start at local frames 6, 18 and 32. Grow each beam from its own anchor, ramp brightness, add restrained mist and contact spill, then leave time for the eye to settle. Render state from the local frame so seeking cannot change it.
4. Compare the shared original range unchanged. Use a second comparison against an explicit repeated-plate baseline to measure where the new effect lands. Confirm no jump in the first extension frame, no unplanned frozen motion and no duplicated original action. Review the complete new shot and both sides of any following cut.
5. Keep the prior mix through its original out. Extend approved ambience with a checked crossfade, time effects to actual onsets and update the optional score and captions. Do not stretch speech, loop an identifiable transient or duplicate the final audio packet. Listen across the seam for clicks, abrupt silence and lost sync. Recompute the final runtime and every downstream cue.
