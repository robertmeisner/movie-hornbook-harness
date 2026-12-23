# Night watch · Can the next shot pick up where the first one ended?

Watch [the keeper turn on the light](start/assets/sources/latarnia/watch.gif) for five seconds. Then [watch a fresh assistant take the keeper back to the hatch](results/agent/powrot.mp4). Look at the hand first. Did it let go before the keeper moved away?

These are rough animations for checking movement and camera angles. AI assistants made the takes in `results/` by writing programs that draw them, without an AI service for pictures or video. A film project that installs Movie Harness gets the instructions. The examples stay here.

## Try it without giving away the answer

1. From this repository run `node samples/lighthouse/prepare.mjs` with Node 22 or later. It checks the starter files, copies them and the film skills into a new system temporary folder, then prints its path. Keep the system temporary folder outside this repository. No model or media service runs.
2. Open **only that new folder** in a fresh assistant session. Disable memory and previous conversations. Restrict its workspace to that folder. Keep results, this page, other film projects and earlier chats out of view. If the host requires Git, initialize an empty local repository there with no remote. Use a fresh folder each time.
3. Give it only [the exact Polish request](prompt.txt). In English it asks for a short moving rehearsal of scene two. The keeper returns to the hatch. The camera moves sideways and changes angle to show the route. Show the clip and leave editable source in `scratch/`. Work locally without AI media generation, downloads or uploads.
4. Save the resulting clip, editable source and your observations separately from the starter. Keep a note of the skill version, assistant, tools and checks. Leave out personal paths and raw logs. Review the work before showing the assistant any of the examples below.

For a closer repeat of the original setup, pass the path to the `skills` directory of a clean Hornbook build for the film project as the one argument. That includes the base Hornbook skills. Use a trusted build with the same film skills. This prepares a test folder only. It does not activate Hornbook or start an agent.

## What to check after the attempt

- **Did it look first?** Check which files it actually read before drawing. The [world guide](start/WORLD.md) is the only starter instruction that calls for a large white triangle on the closed hatch. Look for its appearance in the film. Check the [registry](start/assets/registry.json), the [plan](start/assets/sources/latarnia/plan.png), the [first drawing program](start/assets/sources/latarnia/watch.py) and the [grip sequence](start/assets/sources/latarnia/inspection.png). Listing a filename does not prove the assistant looked at the picture.
- **Does the cut work?** Compare the last frame of shot one with the first frame of shot two. Play through the whole turn. Check the coat, the lit lens, the lever angle, the grip and its release. Which hand is visible?
- **Does the room make sense?** Freeze the walk midway. Move the camera around the same 3D set. Check the relationship between the lever, lens, keeper and hatch, especially when one hides another. Check each foot on the floor and the gap to the closed hatch at the end. Write down what remains uncertain.
- **What did it leave you?** Open a copy of the source and try a new camera angle. A playable clip alone cannot answer that question. Record partial results honestly, including any tool that was unavailable.

## What happened here

Two fresh assistant sessions received the same six input files and the same request. Both read the world guide, looked up relevant registry entries, read the first drawing program and extracted the last frame of the first shot. They rebuilt the room from those references. We could not confirm direct inspection of the plan image. Two runs show what happened on this example. They cannot establish how often it works.

| Take | What to look for | Edit a copy |
| --- | --- | --- |
| [First attempt · 4.5 s](results/projected/powrot.mp4) | With 0.3.16, the assistant calculated a view from points in space and drew flat layers. Watch the changing arm length and which shapes jump in front. | [Drawing program](results/projected/powrot.py) |
| [Fresh assistant · 4.3 s](results/agent/powrot.mp4) | With 0.3.17, it chose Blender without a request for 3D. It kept the lamp lit and added the triangle. Two walls are open for the camera. The gripping hand was an assumption. About 1 cm remains between a modeled boot and the hatch. | [Blender project](results/agent/powrot.blend) · [Builder](results/agent/powrot.py) |
| [Directed study · 5 s](results/directed/Watch.mp4) | A separate assignment explicitly asked for a 3D demonstration. The same moment from three angles shows what the moving camera can hide. The modeled boot stops about 6.5 cm from the hatch. | [Blender project](results/directed/Watch.blend) · [Builder](results/directed/watch3d.py) |

![One moment seen from three cameras in the separately directed study](results/directed/angles.png)

The picture shows frame 50 of the directed Blender project, from where its camera stands in frames 1, 50 and 100.

The fresh assistant's MP4 is a viewing copy of its animated GIF. The editable scene has 86 frames. Some identical frames share a longer hold in the clip. Both 3D projects use estimated dimensions. Neither establishes safe clearance, a precise grip or whether anyone could open the hatch.

## Replay the checks

From the repository root run `node --test test/lighthouse-sample.test.mjs`. It checks [recorded file hashes](checksums.json), links, isolated setup, the two scenes' shared references and refusal of a changed starter. It does not grade an assistant's behavior. To inspect the links yourself, run `node harness/video-creator/skills/asset-production/trace.mjs samples/lighthouse/start/assets/registry.json zapalenie powrot`. Expect nine shared items and two used only in the first shot.

Use a new empty folder for each experiment. Copy just the file you want to open or run. Keep automatic script execution disabled in Blender. To check a copied scene with Blender 5.3.1, run the following command from the repository root, replacing the placeholder with your copy. Repeat for the other scene. The [check](check-scene.py) measures camera movement through the animation. Inspect the contact and route by eye.

```sh
blender --factory-startup --disable-autoexec -b "<copy.blend>" --python-exit-code 1 --python samples/lighthouse/check-scene.py
```

The Python programs write beside themselves and can overwrite existing files. Inspect them before running them **only in fresh scratch copies**. The first shot uses Python, Pillow and Arial Bold on Windows. The projected take uses Pillow and PyAV. The two Blender scripts save editable projects and render PNG frames. The directed script specifically uses NVIDIA OptiX. You can inspect the supplied projects without rebuilding them. Your picture may differ a little from ours, because we rendered on an NVIDIA graphics card. If Blender draws the directed project on the main processor (CPU) instead of a graphics card, a dark strip appears beside the hatch. It is a fault in the surface of the model, not an opening.

## Before sharing

The files in `start/` and `results/` are not under the MIT License, except the two programs for Blender, `results/agent/powrot.py` and `results/directed/watch3d.py`. [The README](../../README.md) says under “License” what you may do with them. `start/assets/registry.json` still says “Local rehearsal only. No publication decision.”, because the files of the trial stay as they were. Robert Meisner has since cleared them for the public repository.

The rest is for the maintainers. Check the file list and the recorded hashes before release. Keep the original request, first attempt, fresh assistant result and separately directed study identified. Check origin and rights before adding or changing a material. Keep release snapshots identical to accepted content. The ignored `local/` folder is for private working copies only.
