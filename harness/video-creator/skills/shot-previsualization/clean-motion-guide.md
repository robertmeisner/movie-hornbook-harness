# Prepare a clean motion guide

When a moving reference is requested, keep the screening cut intact. Export a separate guide from the same rehearsal. Match the poses, timing, camera and object paths. Cleanliness is independent of [visual detail and choreography](guidance.md). A Rich guide can be clean and a bare sketch can still hide a grip.

1. **Clear the view.** Remove editorial labels, captions, UI, drawn paths, grids, temporary effects and unnecessary surface detail. Use simple shapes for broad action. Fully animate the limbs that make contact, down to the fingers that close and let go. Held drawings can plan a grip but cannot demonstrate it.
2. **Compare the same moments at playback size.** Try neutral light without cast shadows, then add short, soft shadows. Play at speed and step through approach, first contact, occlusion and release. Can you see what supports the weight, follow each silhouette and read the negative space between parts? A stripe across a gap can look like another limb. Removing every shadow can make a foot float. Preserve story cues in both versions, including when a light changes. If neither works, propose one exception, such as a darker contact shadow under the heel. Test it against the same frames and keep it only if support and separation both read.
3. **Record the choice** in the [reference plan](../film-framework/templates/reference-plan.json). Give the guide movement, camera and cue timing. Name the approved images that control style, light, location, actor and prop appearance separately. Exclude proxy colours and temporary sound. Record source revision, export hash, interval, comparison times, observations, exceptions and owner approvals with the shot. Reuse earlier findings only for unchanged inputs and conditions that still apply.
4. **Watch the actual export** through both boundaries and repeat the contact and lighting checks. If the contact looks muddy, compare the lossless source frame with the same decoded frame of the export at playback size. Judge the source first. If it is already noisy, change only the render samples. If the source is clean and the export is damaged, change only the export settings. If both are clean but the contact is still hard to read, change only the light, in the guide alone. Then export and look again before changing anything else. If only another angle helps, change it in the rehearsal, check both neighbouring cuts, show the rehearsal to the owner again and export the guide from it. [Check the file and count decoded frames](input-passes.md#make-the-colour-video-and-check-all-three). A review MP4, contact sheet or prior result cannot clear this file. [Recheck the current route](handoff.md#pick-an-available-route-without-spending) for mode, format, size, duration, counts and supported combinations. Match hashes, slots and order to the resolved request, including every required voice binding from exact line to actor to approved sample. Hold missing or conflicting requirements. Keep upload, generation, spend and retry subject to explicit owner authorization.

Before restaging, [compare the same 3D frames and cuts](../motion-reference-planning/references/layout-check.md).

## Walk through the lever pull offline

Read the [keeper’s brief](lever.json). Start with the lamp off. The glove closes before the pull and the lamp comes on only after it. Assume the knob briefly hides the fingers and the glove then releases. Change only the stated fact in each row.

| Written observation | Guide decision |
|---|---|
| The screening cut has a caption and a long stripe across the arm gap. In the clean copy both are gone. A short soft shadow grounds the base. The glove follows the knob around the fixed pivot through occlusion and separates on release. The lamp switches on after the pull. | Pass. Contact, support and the gap remain clear. |
| Neutral light removes the lamp change. Restoring just the switch-on after the pull leaves the grip clear. | Pass the restored version. Keep the cue even when an approved still supplies the look of the light. |
| The lamp stays dark throughout. | Hold. Restore the missing story beat and recheck its timing. |
| The glove freezes at first contact while the knob moves away. | Hold. Animate the arm and grip through the arc and check release again. |

For Seedance 2.5, try the passing case with a required voice sample missing from the request. Hold the request even though the guide passed. These decisions exercise written facts only. They establish neither visual quality nor how a model will respond.
