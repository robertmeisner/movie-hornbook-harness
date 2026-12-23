# Motion-reference capabilities — observed 18 October 2026

These are primary-source documentation observations, not production benchmarks. “Documented” means the author describes or demonstrates the mode; it does not prove exact contact accuracy, annotation suppression, a saved voice, your hardware or a particular reseller's surface. Recheck the active version and schema before use. No provider call or download was made for this research.

## Semantic planning references

| Model/surface | Documented mechanism | Drawing claim and confidence | Surface boundary |
|---|---|---|---|
| Seedance 2.0, ByteDance model demonstration | Image-based shooting script/storyboard; appearance, scene and props assigned to separate images | **High** for storyboard-image interpretation. **Unproven here** for arbitrary arrows/boxes or invisible annotations | The demonstration is not a schema. Verify the authorized provider's actual reference mode and count; do not force a storyboard into first/last-frame ports |
| Seedance 2.5, ByteDance model demonstration | Clay-render reference supplies structure, poses, paths, camera/blocking; separate image supplies appearance | **High** for the demonstrated clay-render workflow. **Hypothesis** for a box-only still or overpainted arrows | A published `@Clay Render` example is not proof of an API field with that name or acceptance of SVG. Usually plan a supported media reference, with actual schema evidence |
| MiniMax H3, official model guide and native Comfy R2V | Structured reference roles include storyboard composition/shot order; `<Subject N>` for reusable content, `<Picture N>` when the picture itself is a planning/frame anchor | **High** for storyboard references and explicit role assignment. **Hypothesis** for arrow/box parsing and mark removal | Native `MiniMaxH3ReferenceToVideo` and matching ref2va checkpoint, not an arbitrary H3-labelled I2V/API/lip-sync node. Actual graph and weights must be checked |
| MiniMax hosted H3/H3 Max API | `content[]` includes image/video/audio items with appropriate reference roles; separate first/last-frame mode | **High** for those API input types. No documented special arrow/box port found in the reviewed guide | Hosted API controls are not local Comfy node parameters. Current API guide lists max9 images/3 video/3 audio, max12 total; these are dated surface facts, not universal family limits |

Sources:

- [S01 — ByteDance Seedance 2.0 official launch](https://seed.bytedance.com/en/blog/official-launch-of-seedance-2-0), 12 February 2026, “Supports Multimodal All-Round Reference”, storyboard example. The demonstration assigns one image to the shooting script and others to character, scene and props.
- [S02 — ByteDance Seedance 2.5 launch](https://seed.bytedance.com/en/blog/one-take-creation-flexible-referencing-introducing-seedance-2-5), 31 July 2026, multimodal/clay-render examples. The page also acknowledges remaining physical and multi-subject limitations. It contains timed examples; concise beats are our directing default, not a claim that timing is forbidden.
- [S03 — MiniMax H3 full-reference writing guide](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/docs/VIDEO_PROMPT_WRITING_GUIDE_ref_en.md), sections2.2,3,4.2,5. The guide distinguishes a planning reference from a concrete frame anchor and copying an audio signal from referencing its timbre. Six structured sections are documented.
- [S04 — MiniMax official API guide](https://platform.minimax.io/docs/guides/video-generation), input requirements and reference-generation example. Parameters are hosted API parameters, not proof of a connector feature.
- [S05 — Comfy native H3 reference-node documentation](https://github.com/Comfy-Org/embedded-docs/blob/main/comfyui_embedded_docs/docs/MiniMaxH3ReferenceToVideo/en.md), input table and notes. Uses 1-based tags and growable image/video/audio slots; image/video VAE and audio VAE determine latent conditioning. A wire to a text encoder alone is not equivalent to media latent conditioning.

## Dedicated control and visual anchors

| Route | What actually supplies control | What must be checked |
|---|---|---|
| MiniMax H3 Multiframe Reference | Chained `MiniMaxH3AddGuide` nodes anchor images/clips at chosen frame indices | **High documented**, not the default for advisory sketches. A guide can pin the drawn composition; encoder references and guide anchors are distinct. Compatible core version, graph, checkpoint and installed assets remain task-specific |
| MiniMax H3 Fun ControlNet Union | Matching patch plus Canny/Depth/HED/MLSD/Pose **control video** at `control_video`; optional mask/source route for inpainting | **High documented**. Additional checkpoint and correctly encoded temporal input required; no evidence that an ordinary annotated image is interchangeable or that human pose fits non-human actors |
| LTX Motion Control IC-LoRA | Drawn sparse point tracks interpolated into a guide video, applied through the matching IC-LoRA | **High documented**. This is the clearest direct “draw where it moves” route researched. Requires specific local workflow/adapter, correct image canvas/frame grid and actual installed nodes. It is not an ElevenLabs LTX A2V parameter |
| LTX Union / structural IC-LoRA | Depth, canny/edges or pose signals supplied to a matching adapter | **High documented**. Signal type, frame grid, resolution, adapter compatibility and spatial strength/mask support depend on exact workflow. No universal transfer to every LTX endpoint |
| Kling Motion Brush | Select a region and draw its trajectory in Kling's dedicated feature; Static Brush for fixed regions | **High documented** for the described feature; guide dated24 November2025. Do not infer support in every current Kling version/API or ordinary image-to-video node |
| Kling VIDEO3.0 Motion Control | Character image plus motion extracted from a reference action video | **High documented** for video-driven performance, **not** a generic box/arrow image parser. Facial/human assumptions and use for a non-human character require a task-specific test |

Sources:

- [S06 — Comfy H3 Multiframe Reference](https://docs.comfy.org/tutorials/video/minimax/minimax-h3-multiframe), timeline anchors versus references and frame-index notes.
- [S07 — Comfy H3 Fun ControlNet Union](https://docs.comfy.org/tutorials/video/minimax/minimax-h3-fun-controlnet), control-video input, patch and mask guidance. Reviewed example uses a human pose extractor; this does not qualify non-human anatomy.
- [S08 — LTX Motion Control IC-LoRA](https://docs.ltx.io/open-source-model/feature-guides/structural-control/motion-control), track editor → guide video → matching adapter. Sparse points are authored at selected frames and interpolation supplies the intermediate trajectory. Official guide recommends starting with few keypoints; no frame-by-frame manual direction is necessary.
- [S09 — LTX IC-LoRA guide](https://docs.ltx.io/open-source-model/usage-guides/ic-lo-ra), control-type adapters and control signals. The `attention_strength`/`attention_mask` controls belong to the documented implementation, not every hosted API.
- [S10 — Kling Motion Brush](https://kling.ai/quickstart/how-to-animate-image-parts), region selection, trajectory and Static Brush. It warns that a trajectory on an immovable building can be interpreted as camera motion. Do not repeat the page's precise-following marketing language as a guaranteed result.
- [S11 — Kling Motion Control](https://kling.ai/quickstart/motion-control-user-guide), 5 March2026, image+action-video workflow and edge cases. It separately discusses facial element binding; character image identity and video motion are distinct.

## Observed connector ports, separate from model claims

Read-only connector schema snapshots, inspected on 18 October 2026:

- ElevenLabs Seedance 2.5 schema retained17 October: `prompt`, `start_frame`, `end_frame`, `reference_images`, `reference_videos`, `reference_audios`. No explicit box/arrow, track, mask or pose-control port in that snapshot. An image can be a semantic drawing experiment only when compatible reference mode is confirmed.
- ElevenLabs LTX Audio-to-Video retained17 October: `prompt`, required `audio`, optional `image`; no IC-LoRA/trajectory/control-video port. Do not transfer the open LTX control workflow to this node.
- ElevenLabs Kling3 Pro retained17 October: prompt and start/end images; no Motion Brush/control-video port shown.
- ElevenLabs MiniMax H3 Max Lip Sync retained17 October: required image+audio, no reference diagram port shown. This is not the native H3 R2V workflow.
- The expanded graph of a native local H3 I2V workflow and a catalog R2V template are evidence for two different routes, not approval to change a production that is running. A catalog template does not prove every dependency is installed or that a generated output was reviewed.
- Provider credential availability is neither evidence of sketch/trajectory controls nor execution authority.

No reviewed source in this packet establishes a universal “upload arrows and the model will obey/remove them” guarantee. Treat that method as a narrowly testable semantic reference when supported; dedicated structural controls are a separate option.
