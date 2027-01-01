# Make a 3D shot move, join and look real

Use this for a shot with a camera in a 3D scene, built in a tool such as three.js or Blender; if the camera ends on a page of real software, [these conditions](#land-on-a-real-software-page) decide first whether the shot is allowed at all. Flat graphics do not need it. The frame, render and hand-off rules in [coded-graphics](SKILL.md) still apply. First settle [the set and route in 3D](../shot-previsualization/space.md#when-to-build-in-3d), [scale and supports](../film-framework/procedures/physical-plausibility.md#before-the-first-sketch) and [what each person can see](../film-framework/procedures/sightlines.md#agree-on-one-fact-the-audience-must-understand).

## Before polishing

- Write down the one visible change the viewer should notice, such as “the gate is now open”. Drop any move that hides it.
- Cut rough frames with the neighbouring shots at the delivery rate. Watch muted. If the change does not read, fix the staging now.
- Animate on the shot's own frame numbers. Its place in the edit is a separate number: `edit frame = placement + n - first`. Moving the shot in the edit must not change its pictures.

## Camera

1. **Block two views.** Set the first and last camera, then check the frames between. Move the camera when near things should slide against far ones. Change the field of view only when you want a zoom.
2. **Aim at the thing itself.** For each frame pose the prop, read a point on it in world space, then place and turn the camera. A typed-in coordinate goes stale when the prop moves.
3. **Key gaze apart from position.** Let the gaze reach its target before the camera stops, and hold it there through the landing. Recheck headroom: an earlier gaze can crop a head.
4. **Compute the pose from the frame number.** For a move from frame `a` to frame `b`, numbered like `n`:

   ```text
   u = clamp((n - a) / (b - a), 0, 1)
   s = u * u * (3 - 2 * u)
   position = start + (end - start) * s
   ```

   Say a camera slides 2 m past a market stall over frames 10 to 50. At frame 20, `u` is 10 / 40 = 0.25. Then `s` is 0.0625 × 2.5 = 0.15625, so the camera has moved 0.3125 m. No earlier frame was needed. The slope of `s` is `6 * u * (1 - u)`: zero at both ends, highest at frame 30.
5. **Choose the ending.** Use that curve when the move comes to rest inside the shot. When it carries across a cut, do not brake at the cut. `s = u * u` starts at rest and is still moving at `b`; start the next shot at a matching screen speed and direction.
6. **Check the risky frames.** Step through the fastest ones, here around 30, for a lost subject or strobing edges. At the closest pass, check that the near clipping distance does not slice a surface open.

## Joins

1. **Give the cut a reason to happen**: a look, a hand closing, a door crossing the lens.
2. **Mark three edit frames**: the last clear outgoing pose, the peak of the change and the first clear incoming pose. For example 112, 115 and 119. A straight cut has no peak, only the two poses.
3. **View the join with effects off.** Remove blur, fringing, flashes and shake. Fit both shots to the delivery frame and compare the marked poses: screen direction, target position, target height as a share of the frame, and speed.
4. **Repair the cause.** If the target jumps in size or place, correct the camera move or framing. If it reverses without a visible reason, correct the staging. Return the effects only when the bare cut works. Then [prove the join](../shot-previsualization/space.md#build-and-check-the-moving-shot) in the moving shot.
5. **Add motion blur inside the shot.** Render several fractional frames within the shutter time, never before the first frame or after the last. Average them in linear light, before the display curve.
6. **Tie colour fringing to zoom speed.** Scale it by the slope of the zoom curve, so it disappears when the zoom rests.

## Sets and materials

Repair in this order. A later step cannot hide an earlier fault.

1. **Shape and support.** View the object in plain grey. Fix size, thickness, edges and every contact with the ground or its mount. A lamp hovering above its bracket needs a joint, not a shadow painted over the gap.
2. **Response to light.** Give each material its own roughness; one shared value makes everything look like the same plastic. Bare metal is fully metallic and needs surroundings to reflect. Paint, wood, cloth and skin are not metallic. Load roughness, metalness and normal maps as data, not colour: “Non-Color” in Blender, `NoColorSpace` in three.js. Colour maps stay sRGB.
3. **Wear.** Add it last, where things touch: a handle rubbed bright, a scuffed step, dust in a corner nobody reaches. Even dirt all over looks like a filter.

Set exposure with a matte mid-grey card in the main light. It must not glow. Remove the card, then leave the exposure alone while you tune materials.

Finally inspect one locked frame and one short move at delivery size. The still shows shape, contact and exposure. The move shows crawling texture, flicker and highlights that stick to the surface instead of sliding.

## Land on a real software page

A camera may fly through a drawn scene and arrive at a page of real software. The shot is allowed when that page is an unaltered recording that the viewer can really read. All seven conditions must hold. If one cannot, use [two separate shots](SKILL.md#combine-tools-when-a-film-needs-both-graphics-and-real-software).

1. **Record first.** Take the page from a [software recording](../software-recording/SKILL.md) with demo data that has already been reviewed and accepted. Draw nothing on it and retouch nothing.
2. **Hand off a render.** [Submit the move](SKILL.md#hand-off-the-attempt) with `kind` set to `"render"`. In `inputs`, pin the recording's original and the recording's own `request.json`. In `brief`, name that recording and its accepted review, by run ID or by the path of the review record. Also say which recording frame the page shows at which shot frame.
3. **Show a state or an action.** One frame of the recording shows only a state. When the film claims that something happens in the software, the recording advances with the shot. Compute its frame from the shot's frame number.
4. **Keep the colours true.** Leave the page unlit. The renderer's colour look (tone mapping, or a view such as Blender's AgX) must not change it. At the landing, keep the pixel filter narrow enough that dark text stays as dark as in the recording. In Blender, ease **Filter Size** from its default down to 0.01 as the camera arrives: the default turns black text grey, and a narrow filter during the flight makes edges jagged.
5. **Have enough pixels.** At the closest view the page covers no more output pixels, in width or height, than the capture has. Otherwise record it larger or stop farther away.
6. **Let the viewer read.** Bring the camera square to the page and to rest before anything must be read. [Mark a readable interval](titles.md#mark-a-readable-interval) says how long to hold.
7. **Compare the landing.** Put the lossless last frame, not one from the export, beside the matching recording frame at full size. An export with 4:2:0 colour slightly softens coloured text. The words, colours and layout must be the same.

Ideas credited to MengTo/Skills (MIT), revision `edf092b8dcd15d886a0e0c213bde7f0bb5d34d33`, folder `agent-skills/procedural-film`: `block-first-person-camera-motion`, `design-motion-for-shot-transitions`, `light-photorealistic-threejs-sets` and `direct-procedural-short-films`.
