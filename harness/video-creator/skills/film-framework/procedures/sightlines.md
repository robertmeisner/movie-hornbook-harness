# Does the next shot show what they saw?

Use this check when a look, a pointing hand, a window, a light or a change of direction tells the audience where something is. Run it twice. First prove the staging in the moving sketch. Then have someone else reconstruct it from the actual film. A model can invent a convincing new background halfway through a shot.

## Agree on one fact the audience must understand

Use the existing board or continuity ledger. Draw a tiny map from above. Mark the people, their direction of travel, where they look or point, the target, what blocks the view and each camera's position and viewing direction. Keep the same names for the same objects. For a vehicle, mark the front and back and label the windows. A passenger can look sideways or turn around.

For example, the crew should see one fixed lighthouse ahead, slightly to their left, before the boat reaches port. The crew faces the bow (the front). A camera near the bow looks back at them. The windows behind them face the stern (the back). The next camera looks forward from behind the boat.

| Moment | What should be visible | What would break the story |
| --- | --- | --- |
| The beam reaches the cabin | Light can sweep the faces while the tower stays out of view. | The same tower passes through the rear window behind the crew. |
| A sailor points | Follow the arm and eyes towards the intended opening. Check that the other sailor can see through it. | A wall blocks the view or the gesture points away from the promised target. |
| Cut to what they see | From behind the boat, the tower is ahead. Check the bow, wake and landmark together. | The boat passes the tower and approaches it again without a turn or an explained time change. |

Carry the fact and the forbidden view into the **existing request or pinned criteria** so a reviewer starting fresh can find them. Keep it even with loose choreography. List a deliberate exception such as a reflection, an earlier event or someone looking back, plus the visual cue that will make it clear. A viewer should be able to tell from the pictures.

## First pass · C++ rehearsal

1. Place each fixed target once in the scene. Move the boat, characters and cameras against that map. Draw simple window frames and solid walls. From above, trace from the eyes to the target and extend the pointing direction. Check both the character's view and the audience camera. A visible object can still be hidden from the character.
2. Use the same positions and directions that drive the renderer. As a quick check, subtract the observer's position from the target's and project that offset along the observer's forward direction. A negative result means behind. Check the boat's heading, the actor's gaze and the camera direction **separately**, from their own positions.
3. Render the reaction, the view it leads to and their neighbours. Inspect the first, chosen and last picture of each shot, then scrub through every glance, point, turn, reveal and window crossing. Check both sides of each cut. A tower can appear for three frames and disappear before the last image. Inspect the native frames when a preview is small.
4. Before sharing any preview or playing the scene, [ask the viewer privately about prior exposure](../../canon-and-script/SKILL.md#ask-about-prior-exposure). For an agent, [check what the agent received](viewer-attention.md#check-what-the-agent-received) before the preview and through the answer. With a qualifying viewer, play it silently without labels. Ask them to point out the target and say where it lies. If the answer depends on the map, change the blocking, view or cut and render that span again. Keep debug arrows off the clean reference. Check realistic stills, crops and the final input clip again before handing them over.

### A small C++17 check

Here the water surface uses x and z, as in the [C++ example](../../shot-previsualization/example.md). The bow points along positive z. These fixed cases let you test the check before using it with your animated values.

```cpp
struct XZ { double x, z; };
constexpr double along(XZ eye, XZ forward, XZ target) {
    return (target.x - eye.x) * forward.x + (target.z - eye.z) * forward.z;
}
constexpr XZ boat{0, 0}, bow{0, 1}, tower{-8, 60};
static_assert(along(boat, bow, tower) > 0);                // ahead
static_assert(along({0, 2}, {0, -1}, tower) < 0);        // behind the camera facing the crew
static_assert(along({0, -5}, bow, tower) > 0);           // ahead of the following camera
static_assert(along({0, 70}, bow, tower) < 0);           // boat has passed it
static_assert(along({0, 70}, {0, -1}, tower) > 0);       // after a real turn
```

With a nonzero direction, a positive sign only puts the target in the forward half of the map. A nearly sideways target, unknown direction or coincident positions need inspection. Check the angle, height, lens, obstructions and exact gesture in the rendered views. The sign cannot prove visibility or a convincing performance. A 2D sketch can use the same test by hand on the map. The local preview tool extracts pictures and leaves judgment open.

## Second pass · independent footage review

Open the exact returned movie and the request. Watch it once without the sketch beside it. Reconstruct the map from the visible cues, including what passes **behind** the actors. At a look or point, pause before the cut and predict the next view. Step across it. Does the target land where the action led you? Check what stays in place as the camera moves. Compare the observed map to the promised one and the rehearsal.

Use the [full review procedure](video-output-review.md). In addition to its half-second samples, inspect consecutive original frames through the gesture, any brief background change and each side of the reveal. Use the actual frame times. A cut can reverse screen left and right while the world stays consistent. A visible turn can put a fixed tower behind the crew. A crop, a flash or a reflection alone cannot establish its location.

| Evidence | Decision |
| --- | --- |
| Only the camera reverses. The windows, wake and tower still agree with the route. | Record the cues that explain the change. This check can pass. |
| The same landmark changes sides without the necessary turn, or the actor cannot see the stated target. | Record a major finding when it breaks the story. Stop the handoff. Request changes before generation or fail the take and recommend rejection. |
| The window could be a reflection, the map is missing, or a required angle is hidden. | Record what is unknown. If the story depends on it, hold the decision and seek the missing view or evidence. Never infer a pass from the sketch. |

Use the existing review fields. In `criteria` compare the expected and observed positions. In `findings` give the severity, time, consequence and smallest useful correction. Link the adjacent frames in `denseChecks`. List gaps in `unwatched`. Keep proposed staging and observed frames separate.

**Example review note.** “The crew points forward at 13.5 s. At 15.625 s the tower is in the window behind them. At 16.83 s the camera follows the boat towards the same tower. No turn is shown. Major. Try cutting from the gesture directly to the approach.”

Keep the original. Reframe any earlier glimpse if needed and try the earlier cut on a copy. Inspect the full revised sequence and its sound, including the first and last new frames, the new join and the next arrival. Make sure a crop has not removed the gesture. A cut to a tied rope can communicate elapsed time, but it does not show the actual turn into port. If the brief requires that turn, keep the gap open. A replacement shot or paid retry needs its own authority.
