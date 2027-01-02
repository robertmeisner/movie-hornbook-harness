# Movie Harness for Hornbook

Movie Harness helps your assistant plan a new shot or fix one you already have.

**Watch the fingertips on the right.** Do they stay red as the light sweeps over the glove?

![The keeper pulls a lever in two views of the same shot. The glove is turquoise on the left and red on the right.](docs/harbour/switch.gif)

AI generated the footage. We turned the glove red without AI. [See how to make the edit and check every frame](docs/harbour/README.md).

**Planning a new shot?** Rehearse the same lever pull locally before paying for a take. Should the light come on instantly or a beat later?

These three frames come from a separate six-second timing sketch. We didn’t use it to generate the footage above.

![The keeper faces a dark lighthouse, a hand grips the lever, then the beam sweeps over the water.](docs/harbour-previs.png)

**[Try Movie Harness on your shot — open the starter prompt](#add-it-to-your-project)**

Open your film folder in Codex or Claude Code. For the local rehearsal alone, copy the first part of the prompt into chat. Stop before “Then add Movie Harness”.

Try “Hold on the glove until the fingers close. Pull the lever. Wait a beat, then switch on the light.”

The prompt asks for a playable sketch and editable source. Watch for an early flash and adjust the pause without uploading footage or paying for generation.

[Hornbook](https://github.com/robertmeisner/hornbook) tracks tasks and reviews. Movie Harness adds the filmmaking steps so your assistant can use your tools to plan shots and compare edits. No video editor is bundled. You decide the story, what to upload, what to pay for and when to publish.

> To find the [frame-by-frame repair check](harness/video-creator/skills/film-framework/procedures/whole-shot-review.md) again before your next take, you can save Movie Harness with GitHub’s **Star** button.

A sailor points into the storm. **Where do you expect to see the lighthouse?** Watch his hand at 13 seconds. Try to answer before the picture changes.

[![Watch Bring them home, a 30-second rescue with sound. A red fishing boat climbs a wave under a stormy sky.](docs/harbour/showcase/poster.webp)](https://robertmeisner.github.io/movie-hornbook-harness/#film)

**[Play the rescue](https://robertmeisner.github.io/movie-hornbook-harness/#film)** or [download the edited reel (MP4, 9 MB)](docs/harbour/showcase/bring-them-home.mp4).

In the [original rescue (MP4, 12 MB)](docs/harbour/harbour.mp4), look through the windows around 15 seconds. The tower passes **behind** the crew. They’re pointing ahead.

We took out 2.5 seconds. At picture 344 in the [edited reel](docs/harbour/showcase/README.md#how-we-made-it), we jump to picture 404 of the original. That’s 60 pictures at 24 per second. Now the pointing hand leads straight to the light ahead. We still don’t see the boat turn into port.

[Try the edit yourself](https://robertmeisner.github.io/movie-hornbook-harness/#inspect). Switch from the crew to the tower and back. Then drag through the keeper’s pull to compare the fingertips as the light changes.

For reference, see [manual setup](#using-it), [what gets installed](#what-it-installs) and [updates](#updating).

## See how it works

Can you tell the story of a boat lost at sea without a single line of dialogue?

### 1. Rehearse the rescue

The first drawing has one rule. **No lighthouse on the horizon.** If the crew can already see the way home, the light coming on won't mean much.

We drew simple shapes and set them in motion. In the [eight-second rehearsal (MP4, 0.7 MB)](docs/harbour-rehearsal.mp4), look at the hand. It has to reach the handle before the lever moves. Fixing that in a drawing costs nothing in generation fees.

Filmmakers call this **previs** (short for *previsualization*). It means making a rough version to plan the action. A **preview** is any early look at the work. You can preview a rehearsal or a nearly finished movie.

### 2. Give the drawings a real place and time

The top row is a **storyboard**, a series of pictures that tells the story. We gave each drawing to an AI image tool to make a realistic **still**, or single picture. Read across for the rescue. Look down to see what the drawings guided.

| 1 · Lost at sea | 2 · On the pier | 3 · Safe in harbour |
|:---:|:---:|:---:|
| ![Rough layout with one small boat on rough waves and an empty horizon.](docs/harbour-approach.png) | ![Rough side view of the keeper reaching from the left to grip the lever above its pivot.](docs/harbour-switch.png) | ![Rough layout with a beam shining from the left and a boat tied up on the right.](docs/harbour-safe.png) |
| ![A red fishing boat alone on the open ocean under dark storm clouds. No land is visible.](docs/harbour-approach.webp) | ![A keeper in a wet coat grips the lever with a turquoise glove. The pivot stays in view.](docs/harbour-switch.webp) | ![The lighthouse shines over calm water. A rope ties the red boat to the pier.](docs/harbour-safe.webp) |
| Does the boat feel lost? | Can you see what the keeper pulls? | Can you tell the boat is safe? |

[Make the same three drawings locally](harness/video-creator/skills/shot-previsualization/example.md#from-three-layouts-to-three-stills)

### 3. Give the crew time to react

AI made [our first film (MP4, 10 MB)](docs/harbour-film.mp4). It takes eight seconds to get from danger to safety. Try watching it once. **What's missing?** We see the light switch on, but we never see anyone notice.

After making the longer film, we drew the sailor pointing and the pair standing together on the pier to study the timing. Play the comparison to see how a simple gesture becomes a moment of relief.

[![A sailor points in the sketch on the left, and his companion looks the same way. In the finished shot on the right he points too, and his companion looks at him.](docs/harbour/crew.webp)](docs/harbour/comparison.mp4)

[Watch both together (MP4, 8 MB)](docs/harbour/comparison.mp4) · [Watch the 13-second drawing at its own speed (MP4, 1 MB)](docs/harbour/rehearsal.mp4)

**What went into the movie?** Seedance 2.5 received the three realistic pictures above, the original eight-second rehearsal and [written directions](docs/harbour/direction.txt). We asked it to use the first five seconds for the waves and lever. The directions described the crew. The longer drawing above is a separate comparison, slowed down in sections to line up with the film.

The model made the whole 30-second movie in one go, including the crew, the cuts between views, the clunk, the waves and the music. We used BytePlus for this example. [How to choose a video service](harness/video-creator/skills/video-provider-selection/SKILL.md) · [How to send all the references together](harness/video-creator/skills/shot-previsualization/example.md#send-one-coherent-movie-request)

### 4. Watch for what changed

In the [original rescue](docs/harbour/harbour.mp4), listen for the lever locking into place. Then follow the sailor's finger. Around 15 seconds the lighthouse appears **behind** the crew even though they look ahead. Around 19 seconds the boat returns to open water and then jumps straight to the pier. The embrace makes the ending clear, but we never see the boat enter the harbour.

Checking that places and actions make sense from one view to the next is called checking **continuity**. In [the showcase](docs/harbour/showcase/bring-them-home.mp4), we cut from the pointing hand straight to a view over the back of the boat. The light is ahead. Showing the actual turn into port would take another shot.

**Try the check yourself.** Pause when the sailor points. Where should the light appear next? In the moving sketch, draw an arrow from his eyes towards the tower. In the generated film, check the windows behind him as well as the view ahead. [How to check where someone is looking](harness/video-creator/skills/film-framework/procedures/sightlines.md)

### 5. Keep the performance and change the glove

**Postproduction** means work you do after you have the footage. The keeper and the sailor both wear turquoise gloves. Changing every turquoise object would give both of them red gloves and might tint the sea.

For the three seconds of the pull, we traced the glove as it closed around the handle. In our first edit, the fingertips started turning green again as the light swept past. We followed the folds through the change in light, then [checked all 72 frames](harness/video-creator/skills/film-framework/procedures/whole-shot-review.md). The red holds through the last frame (one picture in the film). The glare, creases and sound still come from the original shot.

**Would someone keep watching?** Give them a chance to spot the mistake before you circle it. Replay just the tricky part, show the two versions together, then let the corrected pull play at full speed. The [viewer attention guide](harness/video-creator/skills/film-framework/procedures/viewer-attention.md) helps your assistant decide where to cut and where to give a moment more time.

[See the original pull (MP4, 1 MB)](docs/harbour/switch.mp4) · [Try the colour change yourself](docs/harbour/README.md) · [Watch the finished film (MP4, 12 MB)](docs/harbour/harbour.mp4)

We edited the original at 1080p. The film here is a smaller 480p viewing copy. The harness keeps these examples out of your movie project. On GitHub, open a film link to download the file.

For another puzzle, try [The Last Tram](https://robertmeisner.github.io/movie-hornbook-harness/#try). Stop before the door opens. Did you actually see the driver pull the lever? Restore the missing movement, then see whether you can read a caption as a ticket crosses the screen.

## How closely should the movie follow the sketch?

**[Watch three sketches become three films (MP4, 29 MB)](docs/harbour/guidance/three-ways.mp4)** · [See the prompts and originals](docs/harbour/guidance/README.md)

[![Three drawings of the same boat above three different films. The first is lost in spray, the second is backlit and the third is small against a red sunset.](docs/harbour/guidance/preview.webp)](docs/harbour/guidance/three-ways.mp4)

**Try the comparison offline.** Download [the repository as a ZIP](https://github.com/robertmeisner/movie-hornbook-harness/archive/refs/heads/main.zip) (about 110 MB), extract the whole folder and open `docs/harbour/guidance/index.html` in your browser. Drag the timeline to compare the same instant across three films. Move the cut to see the instructions change. The [HTML file on GitHub](docs/harbour/guidance/index.html) shows source code. Keep the clips beside it.

The first time we tried this, we changed the words and sent the same pictures each time. The three films looked almost identical. This time the assistant made three different moving sketches, too. Watch how much of the sea fits around the boat.

There are **two separate choices**. **Visual detail** is how much the model sees. **Choreography** is how precisely you direct what happens, where the camera goes and when a scene changes. A **prompt** is the written direction sent with the pictures and video.

| Visual detail | What we showed | Choreography used in this film |
|---|---|---|
| **Wireframe** | Seven line drawings, held like pages of a picture book | **Loose** gives the model room to invent the camera angle and rhythm. |
| **Shaded** | Simple shapes moving through the scene | **Guided** asks for a rise and fall on a wave and a pause at the handle. Start here. |
| **Rich** | A moving colour sketch and two realistic pictures | **Close** specifies the lever’s path and asks for a cut at three seconds. |

Mix them freely. For example, try asking your assistant this.

> Use the Rich sketch to keep the look of the storm. Leave the camera loose. Give the boat two and a half seconds, then cut to the keeper. The hand must grip before pulling and the light must wait for the pull. Show me the prompt before sending anything.

The harness can [prepare all nine combinations](harness/video-creator/skills/shot-previsualization/guidance.md#select-real-files-offline) on your computer. The player shows these three pairs. Rich with Loose or Guided choreography was filmed in the earlier test. The remaining four combinations are prompt previews. Check the result even with close choreography. In the Rich take the light appears while the handle is still moving.

## Edit footage you already have

You can start with videos on your computer. A **rough cut** is a first version made by choosing which parts to keep and in what order. Try asking your assistant this.

> Keep the moment when the boat comes back out of the spray. Try two views of the keeper. Change only that shot and show me what changed. Leave the originals alone.

[Make the two five-second cuts](docs/harbour/edit/README.md) using the clips here. No model or account is needed. The assistant can start with a list of choices, then use Node.js and FFmpeg to make a **silent preview** in a new folder. Every choice names the source video, the exact pictures to keep and why they matter.

Both cuts use the same wave. The closer view makes the fingers easier to read, but the sky changes colour. That's a decision you can make while the edit is still cheap to change. The [editing guide](harness/video-creator/skills/edit-and-conform/rough-cut.md) covers comparing takes, checking speech and keeping sound for the full edit.

## Try one shot

A **shot** is one uninterrupted camera view. A **cut** switches to another view. A **frame** is one picture in the moving sequence. The rehearsal at the top shows one frame from each of three shots.

Try this with your assistant after [setup](#using-it).

> Rehearse the middle shot where the keeper pulls the lever. Show me the moment the glove touches the handle and the moment it pulls. Use simple shapes on my computer. Stop before uploading anything or using a paid service.

The assistant can [move the camera and draw the action again](harness/video-creator/skills/shot-previsualization/example.md) until you can see the grip clearly. Drawing the frames is called **rendering**. A local check called `film-previs` reads frames you already have, checks the timing and saves the first, chosen and last picture of each shot. If two are the same frame, it saves that frame once.

**Already have footage?** Try “Change the paint on the passing van. Keep the red light in the window. Show me what happens as the van goes behind the post.” The [repair example](harness/video-creator/skills/selective-video-repair/example.md) checks whether anything outside the van changed. Both examples run in a temporary folder. Ask the assistant to [check local tools and suggest an alternative if needed](harness/video-creator/skills/film-framework/first-session.md#check-local-tools). You can read the plans and use the skills without running the examples.

## Add it to your project

Open your movie folder in Codex, Claude Code or another assistant that can work with files. **Copy the message below.** For a different scene, replace the lighthouse example and its physical checks together. You can try the first part with local tools alone. Stop before “Then add Movie Harness” to skip installation.

```text
Make a first rehearsal without AI. Read project rules and check Git, existing
work and permissions. Before setup or model questions, use local tools to
draw a short moving sketch. During this rehearsal use only tools already
on this computer. No AI media, uploads, downloads or paid calls.
My scene is a lighthouse keeper pulling a lever to switch on the light.
Show the hand grip the handle, then pull, then the light coming on.
Use the brief to infer who is watching, what they should get from it and
why they would keep watching. For this shot, let us wonder whether the
light will work, then see what made it switch on. Use that goal to time
the reveal. With the sketch, suggest one way to check it on a first watch.

Before drawing, read any WORLD.md and relevant assets or references already
here. For a continuation, open the previous scene and its references. Match
the last frame and show what changes. Replay both sides of the cut.
Build a full 3D scene when depth matters. Move the camera through the set
to check the route, what blocks the view or what comes into sight.
Use 2D when it answers the question. Say what you could not verify.
For a physical scene, sketch the floor plan and estimate real sizes,
distances and reach. Use one scale. In this example show a keeper standing
beside a fixed lever in a glass lantern room, with a large lighthouse lens
on a pedestal. Mark the entrance or hatch on the plan. Trace a body-width
route to the lever and around the lens, allowing for the keeper, the mount
and the lever's full swing. Mark estimates and report unproven clearances.
Keep arm lengths constant. Show how the lever is secured to the floor.
Show the fingers closing before the lever pivots. Check contact throughout.
Inspect the saved motion and fix implausible geometry before showing me.

Give me a playable MP4 or GIF and the editable source in shared scratch space.
In an empty project use scratch/ here and keep it out of commits. Check the
saved file. Link it, give the times of the three beats and tell me what looks
wrong. If motion is blocked, show a timed board and say what went untested.
Do not claim a file you cannot open.

Then add Movie Harness for Hornbook. This separate setup step downloads
about 700 MB. If a download fails, keep the rehearsal and tell me.
Follow the instructions at
https://github.com/robertmeisner/movie-hornbook-harness#using-it
Use this profile for the extends setting in hornbook.json
git:robertmeisner/movie-hornbook-harness@0.3//profiles/movie

Keep my files, settings and spending limits. Before writing setup files,
show the proposed changes, inherited settings and private destination.
If the remote is public or unverified, stop setup and propose a private route.
Create a private remote separately. Before the first push and before applying,
verify all effective fetch and push addresses as described in step 2.
Keep unrelated staged work out of setup and restore it as staged.
Replace only hb:default. Ask before changing a custom profile. Follow the
project’s update process for upgrades. If current, skip to verification.
Run hb doctor --all and verify film-framework and film-previs after setup.

Leave model selection until an AI workflow is needed. Respect prior decisions.
If undecided, recommend an available frontier model with low reasoning for
implementation and medium for independent review. Ask before changing settings,
using paid services, writing externally, handling credentials or uploading.
```

Your first result is a short, silent rehearsal called **previs**. [Try the six-second example](harness/video-creator/skills/shot-previsualization/example.md) before installing the harness. For the lighthouse, the glove must grip the handle before the lever moves, and the light comes on only after the pull. You can try this without a video account. [See exactly what gets installed](#what-changes-in-my-project) or [set it up yourself](#using-it).

### What happens in the next scene?

Try asking **“The keeper walks back to the hatch. Move the camera sideways so I can see the route.”** The assistant should open the world guide, find the references used by both scenes and watch the previous ending. If the light was on, it stays on. If the keeper was still gripping the lever, show the hand let go.

A flat sketch can tell you when the light comes on. To see whether the keeper fits between the wall and the mechanism, [build the room in 3D](harness/video-creator/skills/shot-previsualization/space.md). The assistant can move a camera around the same room and check what the lens hides halfway through the shot. Simple shapes are enough for this test.

[Watch the keeper walk back to the hatch](samples/lighthouse/README.md) or try the same short request with a fresh assistant. The example includes the first shot, the room plan and two editable Blender scenes. It stays in this repository. It adds no files to a film setup.

## What this adds to Hornbook

| What Hornbook does | What the movie harness helps your assistant do |
|---|---|
| Keeps a list of tasks, called the backlog | Turn “make the rescue clear” into a camera plan, a timing test and a decision you can make |
| Hands work to another person or agent | Preserve **continuity** so details match between shots, like which hand holds the lever |
| Tracks versions and reviews | Compare **takes**, meaning different attempts at the same shot. Keep the instructions and reference pictures behind each one |
| Runs checks before accepting changes | Check picture timing, sound and unintended edits. Flag missing information before anyone spends money |

Keep using your usual hb process for development. Installing the harness connects no image or video service. A request to make a plan gives the assistant permission to plan. You decide when to send material out or pay for a take.

**Who makes the video?** A model such as Seedance is the software that generates it. A provider such as BytePlus or ElevenLabs is the service you send the request to. Even with the same model, the services can accept different files and charge different prices. Ask your assistant to [compare providers](harness/video-creator/skills/video-provider-selection/SKILL.md) for your shot before uploading anything.

### Making a video that teaches something?

Try [the paper bridge experiment](harness/video-creator/skills/explainer-storytelling/paper-bridge.md). Put two paper bridges on screen and let viewers guess which holds more. The [storytelling skill](harness/video-creator/skills/explainer-storytelling/SKILL.md) helps your assistant choose a title and a thumbnail (the small picture viewers see before clicking), show a fair test and explain what the results actually prove.

> Give me two title and picture ideas. Show what happens in the first five seconds, what could change my mind and how to end if neither bridge wins. Keep it a plan.

For a software demo, [try watching with the sound off](harness/video-creator/skills/explainer-storytelling/SKILL.md#what-the-picture-shows). A dot moving to “Waiting” can help you time a cut. Can you also see which file stopped and why? A drawing can explain a size limit. A real screen recording can show how the app responded.

## What it installs

The [movie profile](profiles/movie/hornbook.json) is the set of options that tells hb what to add. After [setup](#using-it), run `hb ui` and open **Setup → Components** to see both parts and the tools they use.

**Skills** are instructions an agent follows. `video-creator-skills` includes [production skills](harness/video-creator/skills/) and a [guide to using them together](harness/video-creator/skills/film-framework/SKILL.md). Start with [your first session](harness/video-creator/skills/film-framework/first-session.md), [resume a film](harness/video-creator/skills/production-intake/SKILL.md) or [look up a specific job](harness/video-creator/skills/film-framework/procedures/README.md).

**Workflows** are steps the software can run. `video-creator-workflows` adds [five of them](harness/video-creator/workflows/design.md).

| When you want to… | Run | What you get |
|---|---|---|
| Check a rehearsal | `film-previs` | Shot lengths and the first, chosen and last picture of each shot |
| Check a proposed generation request | `film-request-preflight` | Input checks and an independent review before the request goes out |
| Compare a take with the plan | `film-output-review` | Pictures sampled from the clip, sound measurements if present and an independent recommendation |
| Check the edited movie | `film-cut-review` | Pictures sampled from the whole movie, the frames at every join beside the original clips, possible stray frames and hops between samples, sound measurements if present and an independent recommendation |
| Check a repair | `film-repair-check` | Before and after views, a count of changed pixels and the first change outside the area you allowed |

The [rehearsal and repair checks](harness/video-creator/workflows/film-local/README.md) can run on your computer with Node and raw frames. The other three workflows use your project's chosen AI service for review. None of these checks submits a generation request, uploads your film to a video generator or chooses a take for you.

<details>
<summary>How the picture, sound and file checks work</summary>

For clips, output review samples the first and last frames and every half second in between. It can also compare two runs of a repeatable animation program or inspect each distinct frame in a screen recording. Use it for individual clips.

For the edited movie, [cut review](harness/video-creator/skills/film-framework/procedures/assembled-cut-review.md) samples the whole film in the same way. It reads your edit list and shows the frames at every join above the original frames they came from. It also compares neighbouring pictures for stray frames and hops. It takes films up to about 8 minutes 19 seconds. Someone still needs to watch and listen to the whole movie.

A local Whisper transcript can help check spoken lines. Someone still needs to listen and record what they heard before judging the sound. The profile includes [tools for sound licences and credits](harness/video-creator/workflows/sound-sources.mjs).

The [file check](harness/video-creator/workflows/film-verify.mjs) checks JSON formatting, Git Large File Storage (LFS) and files over 50 MiB.

</details>

## Using it

You can [ask your assistant to set it up](#add-it-to-your-project) or follow these steps yourself.

**What you need**

- Windows x64, Linux x64 or macOS on Apple silicon. Before each release GitHub [tests this installation on all three](#checks-on-windows-linux-and-macos), without an assistant, and [shows the result](https://github.com/robertmeisner/movie-hornbook-harness/actions/workflows/compatibility.yml). The test also runs one Hornbook workflow that needs no AI. On a Mac no workflow with AI has been tested yet.
- Git, Node 22 or later and, on Windows, Git Bash. For clips also FFmpeg: [this guide](harness/video-creator/skills/film-framework/first-session.md#check-local-tools) says which build, also for a Mac.
- An assistant such as Codex or Claude Code that is already signed in.
- Movie Harness and Hornbook are free ([MIT License](#license)). AI work is not included: your assistant and the AI steps of a workflow use your own plan or API credit, and services for pictures, voices and clips charge their own prices.
- About 700 MB to download: about 115 MB for the copy of Hornbook, which grows with its versions, and, on Linux, about 590 MB for the first `hb apply`. Together they take about 0.8 GB on disk, most of it in your home folder.
- 20 GB of free space on the disk with your home folder. With less, Hornbook starts no run, because every run works in a copy of the project. For a small film, add for example `"disk": { "runGB": 5 }` to `hornbook.json`. In a project that is already set up, run `hb build --bump patch` and `hb apply`, then save only setup changes and check both addresses as in steps 2 and 4 before pushing.

**First time using Hornbook?** From the folder that holds your projects, get the [tested Hornbook tag](https://github.com/robertmeisner/hornbook/tree/0.12.908). Keep this copy beside your movie folder.

```sh
git clone --branch 0.12.908 https://github.com/robertmeisner/hornbook.git hornbook-for-film
git -C hornbook-for-film rev-parse HEAD
```

Check for `3ff250143e499e6f10d9f53f4bc449954c39aaa2`. In the steps below, replace `hb` with `node ../hornbook-for-film/bin/hb.mjs` from your movie folder. Already have a copy? See [Updating](#updating) before switching. The movie profile accepts the `0.12` series, so a fresh installation can select a newer base. Check the version and commit in `hornbook.lock.json`.

**Already using hb?** In your project's `hornbook.json`, `extends` says which shared settings to use. If it says `hb:default`, replace just that value with the one below and follow the [update steps](harness/video-creator/skills/harness-update/SKILL.md). If you already have a custom profile, check what it supplies before changing it.

```json
{
  "extends": "git:robertmeisner/movie-hornbook-harness@0.3//profiles/movie"
}
```

**Starting from scratch?** Git calls the project folder and its history a *repository*. A *remote* is another copy where Git can send changes. The usual one is called `origin`. By default hb sends your task list and work in progress there. **If that copy is public or may become public, choose the private workflow remote in step 2** so that your film plans stay private. Hornbook's guide explains [how it works](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/getting-started.md#a-private-workflow-remote).

1. Open a terminal in your movie's Git repository. New to Git? First run `git config --global user.name "Your Name"` and `git config --global user.email "<your noreply address>"`, because every commit shows both. Your [email settings](https://github.com/settings/emails) on GitHub show that address. It looks like `12345+name@users.noreply.github.com`. Without a GitHub account, an invented address such as `you@example.com` is enough. If the folder is not yet a repository, run `git init -b main`. Check `git status`. If there are no commits yet, run `git commit --only --allow-empty -m "Start"` with no paths. This creates an empty first commit and leaves any staged files in the index. Check that `git ls-tree --name-only HEAD` prints nothing before continuing.
   Now review `git status` and the history you would send. If tracked or staged work is in progress, run `git stash push -m "Before Movie Harness"` and record the new entry from `git stash list`. Check that the index and tracked files are clean. Leave untracked files alone. Stop if anything overlaps setup paths.
2. Run `git remote -v` and choose a route. Replace `codex:director` with your assistant and a name for your coordinator, such as `claude:director`. Before sending anything, confirm who can read the repository. **Compare every line of both address checks below with the intended private repository.** Git expands address rewrites, including `insteadOf` and `pushInsteadOf`. Stop on any error, missing address, unexpected destination or uncertain privacy. Repeat both checks before each push and before `hb apply`, which can push the backlog.
   - **There is no remote.** Choose a new, private folder outside the project. For example, after checking that the name is unused, run `git init --bare -b main ../film-private.git` and `git -C ../film-private.git rev-parse --absolute-git-dir`. Replace the quoted example path in `git remote add origin "PRIVATE_PATH"` with that full path, keeping the quotes. Avoid `hb init --local-remote` here because it can push immediately.
   - **New or existing private origin.** Run `git remote get-url --all origin` and `git remote get-url --push --all origin`. Only after both checks pass, publish the starting commit to a new empty origin with `git push -u origin main`. Run `hb init --as codex:director`.
   - **Public or potentially public origin.** Create an empty private repository. Run `git remote add hb-private "PRIVATE_URL"` with its address and `git config remote.pushDefault hb-private`. Run `git remote get-url --all hb-private` and `git remote get-url --push --all hb-private`. Only after both checks pass, run `git push -u hb-private main`. Run `hb init --as codex:director`, add `"workflowRemote": "hb-private",` below `"extends"` in `hornbook.json` and repeat `hb init --as codex:director`. Continue only when it prints `private workflow route:`.

   Substitute your branch name throughout if it differs from `main`.
3. In `hornbook.json`, replace `hb:default` with the movie profile value above. Keep the rest of the file. Check [which agent and budget apply](#who-chooses-the-ai-and-the-budget) before activation.
4. Run `hb apply --as codex:director` with that same name. If a download breaks off, fix the cause, recheck both addresses and repeat the same command to fetch what is missing. If hb reports `backlog init failed` and says the release is active, save the listed setup files locally as below. Keep the stash, fix the reported cause and recheck the route before retrying `hb apply --as codex:director`. Confirm the backlog with `hb doctor --all`. Look for “Roles for new tasks” in the output of `hb apply` and run `hb task who` to verify the recorded defaults. If roles were not recorded or a required default is missing, run `hb start --as codex:director`, follow its instructions to record the authorized roles and check `hb task who` again before continuing. Leave any owner decision to the person responsible for the film.
   On success, `hb apply` prints `Integration branch recorded:` and the name of a branch. If that is not `main`, write the name after `"target":` in `hornbook.json` and use it in place of `main` below. Follow the “Setup files to save” commands in order. Review `git diff --cached --name-status` and stop unless only setup files are staged. Commit them, for example with `git commit -m "Set up Movie Harness"`, and send that commit to the remote you chose under your project's rules: `git push origin HEAD:main`, or `git push hb-private HEAD:main` for the private workflow remote. Name the remote every time. `pushDefault` and `-u` in step 2 work only in this copy: in another one a plain `git push` can still go to a public `origin`.
   If you made a stash, confirm it is still the newest entry and run `git stash apply --index` once after saving setup. Verify the staged work with `git diff --cached`. Keep the stash until verified. On interruption or conflict, keep the entry and check `git status` and `hb doctor --all` before continuing. If the release is already active, finish saving its setup files without initializing again.
5. Run `hb doctor --all` to check the setup. With the private workflow remote, run `hb sync` first, or `hb doctor --all` still says `not pushed`. Look for `drift none` and read the remaining steps too. **Before running any workflow**, run `hb --version` with that same command. Compare its version and revision with the Hornbook entry under `bases` in `hornbook.lock.json`. If they differ, stop. For a newer stable 0.12 patch, compare the exact locked tag and commit with `git ls-remote --tags https://github.com/robertmeisner/hornbook.git` (use the peeled `^{}` commit for an annotated tag). Stop for a missing or conflicting tag, a downgrade, a different series or any commit mismatch, even at the same version. In the separate Hornbook clone, run `git fetch https://github.com/robertmeisner/hornbook.git refs/tags/TAG:refs/tags/TAG` and `git checkout --detach refs/tags/TAG`, replacing TAG with the verified tag. Check `git rev-parse HEAD` against the lock. Back in the film, repeat `hb --version` and `hb doctor --all`. Require the matching revision and `drift none` before proceeding. An older command can pass the file check but send options the installed engine refuses. Files can match even when Codex has yet to load the rules or Claude Code has yet to load its plugins. The person who owns the folder should review project trust, startup hooks and any proposed user-wide tool changes. Check again in a new session. Open the [first-session guide](harness/video-creator/skills/film-framework/first-session.md) or [try the lever shot](#try-one-shot). To check a video guide offline, try the [local exercise under Updating](#updating).

### Who chooses the AI and the budget?

You can finish the first rehearsal without choosing a model. Before the first AI workflow, [check which models you can use](harness/video-creator/skills/film-framework/first-session.md#before-the-first-ai-workflow). If you have no preference yet, the assistant should recommend one current, capable model with less thinking time for implementation and more for an independent review. You decide once.

Your Hornbook project settings control the assistant that runs workflows. Movie Harness leaves the provider, model, reasoning effort and limits to Hornbook. Missing values come from your Hornbook setup. They can differ from the settings in your chat. A spending limit never authorizes a paid call or sets a video generator's price.

**Upgrading from 0.3.14 or earlier?** [Compare your current settings first](#updating). A project that relied on the movie profile could switch models or get a higher budget.

**Writing your own workflows?** To install Hornbook's workflow writing guide (`hb-archon`), merge `"authoring": { "enabled": true }` into your project's `components`. The five film workflows work without it.

### What changes in my project?

- `hornbook.json` holds your settings. `hornbook.lock.json` records the exact versions you use.
- `.hornbook/` holds the installed package. The workflows go in `.archon/workflows/hornbook/`. Agent instructions go under `.claude/skills/` and `.agents/skills/`.
- On the chosen remote, `hb apply` creates a separate line of work called `hb/backlog` for tasks. Workflows later create `hb/task/*` branches for individual tasks.
- Git ignores machine-specific files through a block in `.git/info/exclude`. Setup leaves your code, tests, `AGENTS.md`, `CLAUDE.md` and `.claude/settings.json` alone. If hb mentions an optional note for `AGENTS.md`, `hb doctor --pointer` shows the suggested wording.

**Room for your rules.** A film inherits `policy.summary` set to `short` and `policy.reserveBytes` set to `400`. In builds that include Claude, its startup message may show a shorter backlog summary so there is more room for film and project rules. The summary can still use any space left over. Hornbook checks the reserve when validating the movie profile. Before a release we also build a film with an extra 400-byte rule and check that Claude and Codex both get it.

**If your build includes Claude**, run `hb build --dry-run` and check the room left for rules. If you have room and want more space for the backlog, set `"summary": "full"` under `policy` in your film's `hornbook.json`. Check again after the change. Movie Harness leaves the overflow setting alone. By default Hornbook warns and leaves out rules that do not fit. To refuse such a build, set `"overflow": "stop"` under the same key.

**A Codex-only build** has no Claude startup message, reports no `startupRules` and does not apply this overflow check. [How Hornbook shares the space](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/customising.md#room-for-a-projects-rules).

## What the skills expect as the work grows

**Keep your existing folders.** For a new film, [one short record](harness/video-creator/skills/film-framework/first-session.md#where-to-put-the-first-record) in `films/harbour/README.md` is enough to start. Write down what you decided, which version you kept and what to try next. Keep tasks in hb and temporary renders outside the project.

### Where do the world and the pictures go?

Add only what the next scene will need. Nothing here needs to be created during setup.

- **What stays true?** A short [WORLD.md](harness/video-creator/skills/film-framework/templates/WORLD.md) beside the film record can say where the harbour is, how big the lantern room is and what a sailor can see from the boat. Mark estimates as guesses. If you have a world guide already, use it.
- **What does it look or sound like?** Keep the files and references you use together in [assets/](harness/video-creator/skills/film-framework/procedures/film-library.md). Give the keeper, lever, tower, room and weather their own names. Keep one current choice and log changes in one place. Preserve originals and anything needed to reopen an approved edit.
- **What happens here?** The scene names the people, objects and setting it uses. Two scenes can use the same lever photo. If a new photo changes where the hinge sits, check both scenes. The approved cut still points to the exact photo it used.

Keep storyboards beside the film record, research and lessons in `knowledge/` and reviews in `reports/`.

As the project grows, give the agent a short set of project-specific instructions, called a *binding skill*. Tell it where the files are, which checks to run, which story details are settled and who can approve changes to the story or cast. When another agent takes over, [pass on the last decision and the next step](harness/video-creator/skills/film-framework/first-session.md#when-another-agent-takes-over).

<details>
<summary>Project checks and optional tools</summary>

Hornbook runs your checks before it adds completed work to the main project. The harness supplies a file check called `verify`. Any checks that `hb init` found, such as `npm test`, run alongside it. To change them, edit `checks` in `hornbook.json`, run `hb build --bump patch` and `hb apply`, then follow the private route and staging checks in steps 2 and 4. Your own `verify` replaces the supplied one.

When instructions mention `npm test` or `npm run verify` and the project has no such scripts, use the matching `test` or `verify` check in `hornbook.json`. If there are no tests yet, record that the test step doesn't apply.

- To see which film programs this computer has, run `node .archon/workflows/hornbook/film-tools.mjs`. It lists FFmpeg, Blender, a browser, Python and Git LFS with version and path. On Windows and macOS it also finds a Blender that the terminal does not find. With `load` it prints how busy the processors are, so that an assistant can [wait before a second long render](harness/video-creator/skills/film-framework/procedures/long-jobs.md).
- An optional `film:preflight` npm script can check a request offline. It reads the file path from `FILM_REQUEST`. The `film-request-preflight` workflow runs it if available, after checking input paths, the request and any declared motion guides. A failure there stops the script.
- If your media are in Git LFS, a run works with small pointer files and copies none of them. The film profile sets `"lfs": { "runs": "pointers" }` for this. If a check of your own reads media, name the files in `checkSetup`. To turn this off, set `"lfs": { "runs": "content" }`. [Where the files go](harness/video-creator/skills/film-framework/procedures/film-library.md#where-the-files-go) shows both.
- With `"jev": true`, workflows can ask Jev about one picture at a time. Its answers help a reviewer decide.

</details>

## Updating

**Movie Harness 0.3.62 lets you review a proposed scene in chat before a take.** New films start with Hornbook 0.12.908. If you started with 0.3.59 and Hornbook 0.12.900, follow step 5 to match the CLI to the installed patch before your first workflow. For a new film, follow [Using it](#using-it). Keep your current installation while you [prepare the update](#prepare-for-hornbook-012908). Test in a disposable copy and review both locked versions before switching.

**Should the robot hold longer after contact?** From the film folder, try the [silent scene board](harness/video-creator/skills/local-film-review/scene-board.md#try-the-silent-version-offline) with Node 22+, FFmpeg and a local font as listed there. Create the empty private folder named at the end of your command first.

- Codex — `node .agents/skills/local-film-review/scene-board.mjs ../board-codex`
- Claude Code — `node .claude/skills/local-film-review/scene-board.mjs ../board-claude`

Open `original.png` beside `rehearsal.mp4` (3 seconds). Check the contact at 1.5 seconds and read the exact prompt in the terminal. Pictures 1–5 show the robot, dock, stop, entry pose and the robot again for its eye. Compare `both.png` and `short.mp4` (2 seconds). The prompt now moves the robot in @Image2 across the dock in @Image1. The hold is a second shorter. A swap or a trim alone also makes the original preview stale. Reject it, rebuild and recheck before asking the director.

Show the board and playable clip together in private chat where supported. Otherwise describe them and confirm the director can open both local links. Wait if either is missing or unreadable. A local match cannot prove what chat displayed. Keep rejected versions and keep blind screenings separate. Creative feedback grants no permission to upload, send or spend.

**From 0.3.61** you can also check where a motion guide came from and follow a prop across cuts.

**Try it offline after setup or update.** From your film folder, open `references/video-input-check.md` inside the installed `motion-reference-planning` skill and [try the example](harness/video-creator/skills/motion-reference-planning/references/video-input-check.md#try-it-offline). With Node 22 or later, run the line for your agent from the film folder.

- Codex — `node .agents/skills/motion-reference-planning/video-input-exercise.mjs`
- Claude Code — `node .claude/skills/motion-reference-planning/video-input-exercise.mjs`

The fake service gets zero requests for the small guide. At 800 × 500 it gets one and the output awaits review. Look for a stop on failure and pending timeouts. No case accepts a take or contacts a service.

**Right timing, wrong picture?** Swap keeps the times but changes the pictures. Even a perfect sequence can come from the wrong source. Open `motion-reference-planning/references/video-input-check.md` under `.agents/skills` or `.claude/skills` and follow the [mixed request](harness/video-creator/skills/motion-reference-planning/references/video-input-check.md#declare-evidence-for-offline-preflight).

1. **Before upload**, lay out the prop image, motion clip and voice in that order. Someone independent of the exporter first approves the flat source and frames 0 through 23. The clip uses frames 2 through 21 with four pixels cropped on the left. A shaded copy fails even at the right speed. Have an independent reviewer compare the decoded clip with that source at entry, contact, release and exit. Look for shadows and texture, check the hand against the prop and listen for the line.
2. Keep the ordered files in `attachments` and one `motionGuides` record per video in the local `request.json`. Include the source approval, output review and file hashes as shown. When authorized to use review agents, run `film-request-preflight` on that folder. The workflow uses agents even though the file checks are offline. Check `preflight.json` for errors and stage `local`. With upload IDs pending, even READY means **hold the send**.
3. **After a separately authorized upload**, compare the actual request’s ordered IDs with independent transfer receipts for those files. Pin both lists in a new request. Repeat preflight and both independent reviews for stage `final`. Grill and release reviewers each repeat the visual check. Changed files or order need renewed checks.

Now imagine three clips. Two need flat sources and one has its own approval for lighting. Replace both flat sources with shaded copies. Even after fixing one, hold the request until the other matches too. Keep the approved lit clip.

Both stages check records offline. The four-frame exercise simulates a service. It never checks your clip. Omitting `motionGuides` skips automatic guide checks. A match cannot prove appearance, reviewer independence, rights or what a service will receive. Check the actual inputs yourself. Even RELEASE gives no permission to send or spend.

**Which tray reaches the deck?** From the same film folder, run the pair for your agent. Use a fresh local preview filename so you keep any earlier work.

- Codex — `node .agents/skills/asset-production/prop-exercise.mjs` then `node .agents/skills/asset-production/prop-exercise.mjs --html > tray.html`
- Claude Code — `node .claude/skills/asset-production/prop-exercise.mjs` then `node .claude/skills/asset-production/prop-exercise.mjs --html > tray.html`

Open `tray.html` through your local preview server. Use UTF-8 for the file. Follow [one tray through two cuts](harness/video-creator/skills/asset-production/prop-state.md) in `asset-production/prop-state.md`. A shows only the tied tray on deck. In B a hand lifts the cover and tie together. C starts uncovered. Compare B’s first input with the rejected exit below C. The same pose on an indoor bench gives the wrong support. Check the brass stud and yellow tie against B’s second input.

Read `changedMaster` for records left behind by a revision. Refresh the gallery, cards, notes, exit and ordered inputs through handoff. Keep the comparison out of A’s preview and replace B’s renamed bench frame with the approved deck exit. Expect both holds in `extraComparisonAndBench` and an empty `corrected` list. This checks a fixed example. Reopen the served pictures and watch both joins at speed for contact, lift and support.

**Did the hand help or cause the trouble?** An actor can glance at a partner just before a lift or during it. Either can look natural. Reaching before the surprise gives it away. And if the hand starts the obstruction instead of reacting to it, the story changes.

Try this offline from your installed film folder with Node 22 or later. Run just the line for your agent before opening the script or the answer.

- Codex — `node .agents/skills/physical-plausibility/reaction-exercise.mjs`
- Claude Code — `node .claude/skills/physical-plausibility/reaction-exercise.mjs`

Compare row five of A and B. What can you tell from the grip alone? Then read both sequences in order. Decide what moved first and what cleared the signal. Add ` --reveal` to the same command to check your answer. Read [The signal](harness/video-creator/skills/physical-plausibility/contact-cases.md#the-signal) in the installed skill’s `contact-cases.md`. These samples show order only. Watch a real take at normal speed and leave the cause open if you can’t see the approach or release.

**Will the tray clear the post?** A porter walks past a post. The tray looks clear before and after the crossing, yet its edge can pass through the post between those frames. [Trace the whole path](harness/video-creator/skills/motion-reference-planning/references/layout-check.md#try-it-offline) at tray height. From your installed film folder, run the offline example for your agent with Node 22 or later.

- Codex — `node .agents/skills/motion-reference-planning/layout-exercise.mjs`
- Claude Code — `node .claude/skills/motion-reference-planning/layout-exercise.mjs`

In `control` both clear. In `crossing` the person clears but the load hits. In `hidden` the overhead track is missing. Leave both paths unresolved until another view or the 3D movement shows the gap throughout. The exercise checks invented coordinates. Check the finished shot separately.

**Can we send this video guide?** Before uploading, [check the decoded input](harness/video-creator/skills/motion-reference-planning/references/video-input-check.md). In the fictional example, 400 × 250 gives only 100,000 pixels per frame. Asking for 3840 × 2160 output cannot meet a 400,000-pixel input minimum. Check the replacement frame by frame and match the upload IDs to the reviewed files and slots.

A ready upload means storage succeeded. A quote gives a price. Neither proves a finished take. Even HTTP 202 can carry a failed job. Stop, keep the error and reconcile charges. On timeout [trace the original attempt](harness/video-creator/skills/video-provider-selection/SKILL.md#verify-the-request-and-recover-the-take) without resending. Retrieve and review a successful render before accepting it.

After installation, try these two exercises locally with your assistant. Under `.agents/skills/` or `.claude/skills/`, open the files below. No upload is needed.

- **Can we animate this wide shot?** Open `motion-reference-planning/references/wide-still.md` and [draw the practice set](harness/video-creator/skills/motion-reference-planning/references/wide-still.md#draw-the-practice-set). Compare each return with A. B looks younger in the same clothes. Keep it out of every model input. In C the centre of the pad is inside but an edge crosses the threshold. Cover that edge and hide its measurements. Leave motion on hold until you can place the whole pad. In D the camera explains the shorter reach. The toy cannot settle a real person’s age or identity.
- **Will the reply survive the cut?** After the [shot audit](harness/video-creator/skills/motion-reference-planning/references/cut-reference-audit.md), open `film-framework/procedures/multi-shot-request.md` and [try the latch cut](harness/video-creator/skills/film-framework/procedures/multi-shot-request.md#try-the-latch-cut). A and B fit separately but together need four pictures in three slots. Keep the reverse view. Plan a split with one continuous soundtrack. Bo must finish “Open it” once, 250 ms into B, and the click must ring 100 ms into C. If the sound cannot cross the cuts, leave the plan open. Only watching and listening to the assembled cut can confirm it works.

**Coming from before 0.3.55?** Try these three earlier checks too.

- **Would the climber wait for rescue?** Give isolated readers [only the dialogue and visible actions](harness/video-creator/skills/canon-and-script/story-check.md#read-the-action). Ask “Tell me what happened in your own words.” Save every answer before asking about the rope. Before animating a new story, show [one plain still per shot in order](harness/video-creator/skills/canon-and-script/story-check.md#show-the-whole-board) to fresh viewers and separately to the owner. Collect free retellings and picture-only answers before giving clues. If the rope offers an easy escape, settle why the climber waits before moving on.
- **Which picture can you drop?** In the [workshop cut](harness/video-creator/skills/motion-reference-planning/references/cut-reference-audit.md#try-the-workshop-cut), the loose drill bit needs a view from above at frames 52 and 112. Cut the brief insert. The replay still needs that view. Remove the replay too, retire the request and check each new join. Now [replace the bell with a clapper](harness/video-creator/skills/motion-reference-planning/references/cut-reference-audit.md#try-the-signal-in-the-workshop). Does the next line still mention ringing? Does the picker still offer the bell?
- **Check a contact sheet.** Ask for the [first and last frames and half-second samples](harness/video-creator/skills/film-framework/procedures/video-output-review.md). Preparing them can be quicker. One Windows trial with 101 synthetic sample targets took 12 FFmpeg launches instead of 104 for identical pictures. Try the [switch example](harness/video-creator/skills/independent-review/SKILL.md#sampled-first-watches). Compare the frames each viewer actually received with contact at frames 5–7 and their own words. A inferred touch from the light. Only B received frame 6 on the first pass and described the touch. Test normal-speed playback separately with fresh viewers.

The [setup sketch](#add-it-to-your-project) works before installation. Keep the [first local rehearsal](harness/video-creator/skills/film-framework/first-session.md#first-show-the-action) free of provider questions. A first draft for the owner can use text for missing pictures. The story check needs the whole board, even for a question about movement. Only a standalone technical study without story action can go straight to permitted motion. For an edit, start with the existing footage.

**Updating from 0.3.52 or earlier?** The 0.3.53 candidate never got a tag. Its setup used an older command that could not start a workflow on Archon 0.21.2. Version 0.3.54 fixed setup and included the [400-byte project rule reserve](#what-changes-in-my-project) and these seven improvements.

- **Catch a flash between samples.** A single black frame can fall between two pictures taken half a second apart. Run `film-cut-review` on the edited film and [inspect the frames around each flagged change](harness/video-creator/skills/film-framework/procedures/assembled-cut-review.md#judge-the-places-between-samples). Was the flash intentional?
- **Find missing music under dialogue.** Export voice, music and effects separately. [Check them against the planned pauses](harness/video-creator/skills/film-framework/procedures/sound-stems.md#export-and-plan), then listen to the finished mix at the times in the report.
- **See corrections sooner.** Ask for a smaller copy of the whole cut while changes are open. Before rendering the whole film at delivery quality, [check the corrections, review findings and your approval of this cut](harness/video-creator/skills/film-framework/procedures/light-copy.md#three-questions-before-a-delivery-render).
- **Fit a channel card into the film.** [Put a white card between two dark shots](harness/video-creator/skills/edit-and-conform/channel-cards.md#try-it-with-a-white-card). Compare brightness, colour, movement and music on both sides. Which transitions need work?
- **Keep a rule of the story’s world.** Viewers wonder why the ferryman mentions a second bell. Before cutting a protected line, [try showing what he does when it rings](harness/video-creator/skills/film-framework/procedures/protected-lore.md#example). Only you can approve removing that specific line.
- **Leave room for other work.** The film tools run long jobs at low priority. Before starting a second render, [check how busy the computer is](harness/video-creator/skills/film-framework/procedures/long-jobs.md#look-before-a-second-long-job).
- **Return to the right film.** When publishing or scheduling an approved film, [save its viewing address for each platform](harness/video-creator/skills/release-delivery/public-page.md#prepare). Once it is live, [open that address signed out](harness/video-creator/skills/release-delivery/public-page.md#check-the-public-page) and check the captions and links.

[Latest release](https://github.com/robertmeisner/movie-hornbook-harness/releases/latest)

### Prepare for Hornbook 0.12.908

Read the [0.12.891](https://github.com/robertmeisner/hornbook/blob/0.12.908/CHANGELOG.md#before-you-update-1) and [0.12.900](https://github.com/robertmeisner/hornbook/blob/0.12.908/CHANGELOG.md#before-you-update) instructions before changing a project.

- Check [custom workflows and model effort levels](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/updating.md#moving-to-archon-021) before the Archon 0.21.2 download. A failed file in `HB_TEST_RESULTS` now stops landing even if the command exits successfully. If you use Claude Code, update it on each computer. Archon requires 2.1.327 and doctor asks for 2.1.334 or later.
- On the first computer, run `git fetch --tags` and `git checkout 0.12.908` in the Hornbook clone and [verify its commit](#using-it). Use `hb brief` to find builds stopped at a usage limit or cut off. Resume and finish them before upgrading or copy out work you need and follow the cancellation or recovery commands below. Running builds can finish on their original release. Use the reviewed film update procedure below. Include the new `.hornbook/.gitattributes` when saving setup. Replace links into `hb-guide/guide/` with `hb guide <page>` because the update removes those copies.
- On other computers settle stopped builds with the old command **first**, then update the command, pull the approved changes and run `hb sync`. Before running jobs, repeat step 5 of [setup](#using-it). Check which account the new engine uses. Hornbook can copy settings once, and existing settings in the new engine can differ.
- If you run a background pump, check `hb monitor status` and restart it if needed. For a continuous pump started in chat, have that coordinator run `hb start` within an hour of updating the command and check again.

**If you use the Archon console, start `hb ui` again on every computer after updating the Hornbook CLI.** Read the terminal. Hornbook 0.12.908 stops an unprotected console when it can confirm it started it and no workflow is running there. Otherwise it tells you how to end it. Follow those instructions as soon as its runs finish. Until then other websites may still reach it. Open the console link again for a protected console.

Restarting or turning off the dashboard alone can leave the old console running. If you are updating from before 0.12.722, restart the computer first. See [Hornbook’s update instructions](https://github.com/robertmeisner/hornbook/blob/0.12.908/CHANGELOG.md#before-you-update).

For a proxy or tunnel, remove `WEB_UI_ORIGIN` from the project’s `.env` files and set it in the terminal where you start `hb ui`. Include the full address you open in your browser, starting with `https://` or `http://`. Keep the console local. Exposing it to a network lets others run commands on your computer. The protection applies only to [the console Hornbook starts](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/runs.md#seeing-what-is-going-on).

<details>
<summary>Examples and release notes from previous versions</summary>

**Requests from 0.3.51**

- **Compare the voice with the picture.** The narrator says “The harbour gate is shut.” Is it shut in the picture at that moment? Ask your assistant to [check each spoken claim against the exported film](harness/video-creator/skills/audio-production/references/voice-and-captions.md#compare-spoken-claims-with-the-picture). Have it also list how long each title stays on screen. [About two words a second](harness/video-creator/skills/coded-graphics/titles.md#mark-a-readable-interval) is a first guess to start from.
- **Recheck a shot after you trim it.** A door clicks, someone turns and a caption follows. Shorten the shot, then ask whether [the click, the turn and the caption](harness/video-creator/skills/local-film-review/review.md#follow-a-click-through-a-trim) still fit together.
- **End a 3D camera move on real software.** The camera can now fly through a drawn scene and land on a page of real software in one shot. Before you plan one, ask your assistant to go through [the seven conditions](harness/video-creator/skills/coded-graphics/shots-in-3d.md#land-on-a-real-software-page). The first one: the page is an unaltered recording.
- **Draw a prop before its dialogue.** Do the next lines depend on how a lever or a room works? Ask for [a drawing of each state](harness/video-creator/skills/film-framework/procedures/film-library.md#draw-it-before-the-dialogue) first and check every line against it. Before the work starts, ask for [the plan in four short lines](harness/video-creator/skills/film-framework/first-session.md#start-with-one-decision). It names what needs your yes.
- **Count what viewers noticed by themselves.** Show a few people a cut and ask only “What happened so far?” Your assistant [keeps those answers apart](harness/video-creator/skills/film-framework/procedures/viewer-findings.md#test-what-was-clear-then) from the ones people gave after a hint, and notes who heard the sound.
- **Check the public page of a finished film.** Once a film is online, ask your assistant to [look at the page signed out](harness/video-creator/skills/release-delivery/public-page.md#check-the-public-page) and compare the title, links, captions and the rest with what you approved. It changes nothing there and answers no viewer without your yes.
- **Find out why a contact looks muddy.** When a hand and a handle blur together in a motion guide (the moving sketch a video service gets as a reference), compare the same picture before and after the export. [Step 4 of the guide](harness/video-creator/skills/shot-previsualization/clean-motion-guide.md#prepare-a-clean-motion-guide) says whether to change the render, the export or the light.

**Requests from 0.3.50**

- **Uncover a signal without moving the camera.** [Try the same edit in two local renderers](harness/video-creator/skills/shot-previsualization/renderer-choice.md) and check that each delivered a new picture.
- **Review a cut that falls between whole seconds.** [Review it locally](harness/video-creator/skills/local-film-review/SKILL.md). Step across the cut and check that returning to a note shows the frame you marked.

**Requests from 0.3.45**

- **Follow up on a viewer’s concern.** A viewer missed the key changing hands. Ask `local-film-review` to mark the moment in that cut and `independent-review` to watch without seeing the note first. After the edit, replay the handoff in the new cut. A closed note alone cannot tell you whether the handoff is clear.
- **Check a short video on a small screen.** Ask `edit-and-conform` to play the exported clip at phone size and normal speed. Can you read the last caption before the cut? If it disappears too soon, trim the words or hold the shot longer and check the new export.

**More requests from 0.3.44**

- **Keep a cue with the right shot.** If the same shot appears twice, ask `local-film-review` to mark a title for the second appearance only. After a recut, play from just before the cut and check the title on the finished frames. Keep the editor’s notes out of a first viewing.
- **Choose a picture for the right reason.** Ask `local-film-review` for a reviewed still of the scarf before it tears. Use it to compare colour and weave. Check the moving frames separately to see what holds the scarf up and how it falls.
- **Trace the repair in story order.** Ask `situational-continuity` to check a flashback for a seam that should appear only after the repair. When two angles repeat the action, compare the whole movement through the first reaction. The hands can meet in the same pose and then turn opposite ways.
- **Find the push and check the next step.** Ask `physical-plausibility` to step through the original frames from the hand’s approach to the cart’s first movement. If the contact is hidden, ask for another angle. If a rug hangs off the cart, follow its fringe as the porter lets go and takes another step. Does it catch underfoot?

**More requests from 0.3.43**

- **Screen a cut privately.** Movie Harness ships no viewer. The `local-film-review` skill describes what a viewer should do, with a fictional example and checks. Ask your assistant to follow that guidance. First it looks for a viewer in your film project, then adapts it or builds only the features you need there. To check the result, ask your assistant to leave a note where the sound comes in late, switch cuts and verify that the note stays with that moment in the original cut.
- **Try a shorter pause.** Ask `shot-previsualization` to redraw just the changed part of a rehearsal. Replay it with the action before and after it. Keep the last playable draft until the new one is ready.
- **Check what each character knows.** Ask `situational-continuity` how the guard learned about the escape, why she turns back and which hand still holds the key. Flag anything the scenes leave unexplained.
- **Make a clean motion guide.** Keep the captioned cut for viewers. Ask `shot-previsualization` for a separate reference that shows where the key touches the lock. Remove distracting labels and check that a shadow cannot be mistaken for a second hand. Keep lighting cues that explain the action.

**Two checks from 0.3.42** help you plan and review a cut.

- **Can the action continue across the cut?** If someone lifts a plank, follow their grip, both ends of the plank and what supports it on either side of the cut. If the new angle hides the lift, ask for a view that shows it. If time has passed, check that viewers can tell.
- **Should the next clip use the previous picture?** For continuous action, check the last frame you actually kept and the movement around it. If the exit is unclear, resolve it first. A new angle can call for the same pose without reusing the picture. Record what you used or left out and why.

Since 0.3.41 you can ask “Are our film tools up to date?” without changing the film. Hornbook also shows progress during a long upgrade preview.

The coordinator [checks for updates](harness/video-creator/skills/harness-update/SKILL.md#check-without-updating) on taking over a film and weekly while active. Show any requested first rehearsal first. Respect pauses and skip network checks offline or under restrictions. Reuse a successful check from the handoff or backlog only if it is less than seven days old and both base pins and the running hb CLI version still match. Cite its date. Otherwise check again when allowed or say what remains unknown.

Setup’s “Updates on GitHub” can show a newer release or newer source for the hb source checkout alone. With network access allowed, `hb outdated` reads upstream tags without changing the lock. Compare the locked Movie Harness and Hornbook bases with the latest releases in range and the running hb CLI with its latest release. Report missing results as unknown and flag releases outside the range for review. Propose an update only once for the same versions. Nothing installs automatically.

**Rehearsals since 0.3.40.** Already planned a scene you have yet to generate? Keep it in draft. Show and review a matching local rehearsal without AI. Reuse an accurate one or build in 3D where space matters. Check heights, distances, direction and lines of sight against the plan. Add the [rehearsal record or a justified exception](harness/video-creator/skills/shot-previsualization/SKILL.md#record-the-rehearsal) to the current request, outside the provider payload. Run a fresh `film-request-preflight` before any call, even without a project script. Resolve gaps and check owner authority separately. Leave past requests and reviews intact. Never invent retrospective evidence.

If every reference picture comes from earlier generated clips, look for a warning in `preflight.json`. Earlier errors can carry into the next shot. Check the [picture plan](harness/video-creator/skills/film-framework/procedures/generation-input-influence.md) against approved sources. The warning advises the reviewers and grants no permission.

Since 0.3.39, when an ordinary workflow step starts a new Codex session, it stays out of your chat list. Your own conversations and earlier visible sessions stay listed, even when a step resumes one. Hornbook keeps the session IDs and logs.

To resume an eligible run, use `hb run --resume <run-id> --as <you>`. Open the run in `hb ui` to read the step logs. If Codex refuses to hide a session or Hornbook cannot prepare the launcher, you will see a warning and the session can appear in the list. [How Hornbook handles the Codex chat list](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/codex-chat-list.md).

Version 0.3.38 added a check for independent agent readings. Before counting a prediction, privately check the instructions, earlier messages and comments the agent actually received up to that point. Did anyone hint at the answer or tell the agent what another reader thought? If so, or if you cannot tell what reached the agent, keep the prediction out of the independent check and start again with a fresh agent. Keep transcripts private.

Agent reading records without this check stay pending. Leave earlier records as they are and record the new reading separately.

Since 0.3.37, a review can list a source the viewer checked against its pin alongside the required frames. The viewer must still check and list every required frame.

Version 0.3.36 moved to Hornbook 0.12.855 and added guidance on comparing cuts without telling viewers which is newer and [checking narration](harness/video-creator/skills/canon-and-script/SKILL.md#check-the-narration) for a natural rhythm. Maintainers can [preview how an update would affect unfinished tasks](docs/hb-setup.md#preview-unfinished-work) before switching.

Rehearse an update in a disposable copy before changing the working film. Setup checks where Git will send your plans and keeps unrelated staged work out of the setup commit.

For a reliable review, record what the viewer saw and check the timing of the cut against the actual frames. Verify credits before delivery and keep private sources out of shared copies. The film keeps its own accounts, models and limits.

If a restart cut off a run on an older release, use the new CLI on the same computer to run `hb run --check <run-id> --as <you>`. Look for [files at risk](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/cut-off-files.md#a-run-of-an-older-release), including untracked files and media Git ignores. The check saves no files. Lists can be shortened, so inspect the folder and copy out any clips, sound and other work you need before giving up the run. Giving it up deletes the folder.

- [Ask about prior exposure](harness/video-creator/skills/canon-and-script/SKILL.md#ask-about-prior-exposure) before sharing a script or cut. Use a new reader if you reorder the clues.
- If a label on screen explains what happened and nobody says it aloud, check that viewers can explain what it means.

</details>

Before you update from version 0.3.31 or later, read the first two of the five points below. If you use an older version, read all five.

**Version 0.3.32 says how to end each kind of stopped run before you update**, and how to keep the files that such a run made. The second point below shows it. The film guides, rules and workflows stay the same.

**Version 0.3.31 asks what your viewers know already.** Before the first line of a script, the agents list what the story relies on and when your viewers learn it. Then somebody who knows nothing about the film tries the words without pictures. [The guide](harness/video-creator/skills/film-framework/procedures/viewer-attention.md#decide-what-the-viewer-has-to-know) shows both. It is advice, so nothing stops a film that you have already started.

**Version 0.3.31 also moved to Hornbook 0.12.818.** These are the five points:

- **Follow the computer order above for the current update.** An hb older than 0.12.773 can take the updated project back to its old version without a warning. A newer one that is still too old stops and names the update.
- **Then let started work end, before you update the project.** Afterwards hb cannot go on with a run that failed, waits at a usage limit or was cut off by a restart. With the new copy of Hornbook, continue the build of a task with `hb run --resume <run-id> --as <claimant>`. Give up any other such run, and a build that you no longer want. First look into the run's folder yourself and copy out what you still need, because the folder can go with the run. `git worktree list` shows the folders. Then end the run and start the work again after the update:
  - **If it waits at a usage limit**, run `hb run --cancel <run-id> --as <you>`. If hb leaves the run paused, copy out the files that its message names, then run the command that it names.
  - **If a restart cut it off**, run `hb run --wait <run-id> --as <you>`, then the command that it prints.
  - **If it failed**, it needs no command.
- **Copy what you still need out of the folders of finished runs.** After the update hb removes these folders by itself, and nobody can bring them back. Pictures, sound and video that Git ignores go with them, unless your project keeps such files in Git LFS. With a private workflow remote, only the folders of landings go. With the new copy of Hornbook, `hb clean` lists the folders and removes none. [What goes and what stays](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/runs.md#finished-folders).
- **That release downloaded Archon 0.20.2.** That can be up to 480 MB and take several minutes. If your project has workflows of its own, read [what Archon 0.20 no longer accepts](https://archon.diy/upgrading/0-20/).
- **If your project has a private workflow remote (`workflowRemote` in `hornbook.json`), hb turns off `git push origin` in your copy**, so that a hasty push publishes nothing. [Hornbook's page](https://github.com/robertmeisner/hornbook/blob/0.12.908/docs/guide/origin-push.md) says how you publish on purpose.

[Hornbook's own notes](https://github.com/robertmeisner/hornbook/blob/0.12.908/CHANGELOG.md) list the rest. The update does not switch the model, account or spending limits in your film project. But if a model of the strongest class builds for you, hb may now plan larger tasks. To keep them small, run `hb task set taskSize small --as human:<name>` right after the update.

Since version 0.3.31, GitHub installs a version on Windows, Ubuntu and a Mac before it gets its tag. There is no public version 0.3.30.

**Version 0.3.29 changes nothing in a film project** apart from one clearer sentence about Git LFS in a guide. It brings a test of the installation on a Mac.

**Version 0.3.28 keeps large media out of every run.** If your media are in Git LFS, a run now works with small pointer files in place of copies of all of them, without a setting of your own. The rules that an assistant reads at its start are shorter and ask for the same. [A new website](https://robertmeisner.github.io/movie-hornbook-harness/) explains Movie Harness on one page and plays the showcase film. The update does not switch the model, account or limits in your film project.

**Does a check of your own read media that are in Git LFS?** After the update it finds only pointer files. In the same change as the update, name the files that it needs in `checkSetup`, or set `"lfs": { "runs": "content" }` in `hornbook.json` to keep the copies. [Where the files go](harness/video-creator/skills/film-framework/procedures/film-library.md#where-the-files-go) shows both.

**Does your film use an older version than 0.3.26?** That is the first one in this repository. Your film goes on working with the installed version, but hb can no longer fetch it. Run one full `hb update` in an update task, as the steps below say. If `extends` in your `hornbook.json` names one exact old version, such as `@0.3.23`, change it to `@0.3` first.

**Coming from 0.3.23 or older? Check your free disk space before you update.** Since 0.3.24 Hornbook starts a run only when 20 GB are free on the disk with your home folder, unless your project sets its own number. If you have less, add for example `"disk": { "runGB": 5 }` to `hornbook.json` in the same change as the update.

What 0.3.24 and 0.3.25 brought:

- **Programs.** On Windows the film tools start the installed FFmpeg and Git, even if a film project holds files with these names.
- **Example films.** [The licence section](#license) says what you may do with them.
- **Text on pictures.** The rough film and the reviews of clips and cuts write it with FFmpeg's filter `ass`. That also works with builds that lack `drawtext`, which 0.3.23 needed, such as a widely used one for Linux. The [check of local tools](harness/video-creator/skills/film-framework/first-session.md#check-local-tools) shows whether your FFmpeg has the filter.
- **Film programs.** The same check names a new command that lists the film programs on your computer with version and path. It also finds a Blender that the terminal does not find.
- **Skill pages.** They say [what a project brings itself](harness/video-creator/skills/film-framework/SKILL.md#what-a-project-brings-itself) and what to do without it. Their examples fit any film.
- **Setup.** If the repository of your film is public, the steps under [Using it](#using-it) put the plans into a second, private one.

**Who is your film for?** Start with who will watch, what they know already, what they stand to gain and what keeps them interested. The same goal guides the people planning, cutting and reviewing the film. The [first viewing guide](harness/video-creator/skills/film-framework/procedures/viewer-attention.md#set-a-useful-goal) shows how to turn “make it impressive” into a decision about a shot.

The `@0.3` in the setup example selects the 0.3 series. Your lock file keeps the exact version in place until you choose an update. Use a published series for real film projects. A path to a local copy is useful for testing your own changes.

Before changing Hornbook or `extends`, check the current workflow settings and limits, including inherited values. Keep your project's explicit settings. Copy any inherited choices you want to keep into the project first. Compare the proposed build with the installed version before activation. Ask the owner before changing models, accounts or budgets.

For example, Movie Harness 0.3.14 supplied Codex with `gpt-6.2-sol` at high effort and limits of $5 per step, $10 per run and $25 per day. With Hornbook 0.12.908, `hb init` writes those same small limits into new projects. The base Codex profile uses `gpt-6.1-terra` at high effort. A manifest **without explicit limits** can inherit $10, $30 and $1,000 respectively. If your project already sets $8 per run, preserve that $8 and fill in the previous $5 step and $25 daily limits. Otherwise the new step limit exceeds your run limit. [See the agent checklist](harness/video-creator/skills/harness-update/SKILL.md#procedure).

**If you used Hornbook 0.12.687**, check its commit too, because this tag was set anew once. In [the Hornbook repository](https://github.com/robertmeisner/hornbook) it now points to `976b44b775183a17488c9287b51a8a45dab60438`. If your copy differs, keep it for rollback. Clone that tag into a fresh folder and check `git -C <new-folder> rev-parse HEAD` against the value above before using the new copy. This exception holds for this one change only. Stop on any other unexpected change to a tag.

1. Once the coordinator approves an update task, follow the linked procedure in a disposable copy. Follow the [computer order above](#prepare-for-hornbook-012908). Verify its tag and commit against [the setup instructions](#using-it) and settle unfinished runs before switching the project. For a project on `@0.2`, read the migration notes below before changing the version line.
2. In the disposable copy, run `hb update`. It writes the proposed versions to `hornbook.lock.json`. Check both base commits, including the Hornbook base inherited through the film profile. A component-only update can leave the old base in place. Review the changes and save the generated lock with `hornbook.json`.
3. After the task is merged, activate the reviewed versions. Follow the [installed update instructions](harness/video-creator/skills/harness-update/SKILL.md#procedure) for your remote. They explain when to use `hb release` or `hb upgrade --locked` and how to check the result.

**Changing only something your project owns?** Use `hb update <component-id>` with that component's ID. Running `hb update` without an ID can move both Hornbook and the movie harness to newer versions.

**Hornbook version.** The movie profile accepts Hornbook `@0.12`. Your lock file records the exact version. Harness `0.3.62` is checked with Hornbook `0.12.908`, Archon `0.21.2` and RTK `1.4.0`. An older hb may be unable to read a newer lock.

<details>
<summary>Moving from an older version or fixing a refused update</summary>

- **From v0.2.x** change `@0.2` to `@0.3` in `extends`. If you relied on the old npm checks, put `"test": "npm test"` and `"verify": "npm run verify"` under your own `checks`. The profile now supplies its own file check and leaves the choice of tests to you.
- **From v0.1.0** the profile moved to `profiles/movie` in v0.2.0. Use the full reference from [setup](#using-it). For this move run `hb update <existing-local-component-id>` with an ID already in your project. Keep the ID on that command.
- **If hb says `modified`**, someone edited an installed file. Save those changes in your own skill first. Set `extends` back to the installed version, then run `hb apply --force` to restore the harness copy. It saves the displaced copy in `.hornbook/replaced/`. Restore the desired `extends` value and retry the update.
- **If hb says `collision`**, one of your files occupies a path the harness needs. Rename your skill's folder and retry. A refused installation or update leaves your files in place.

</details>

## Reporting a bug or an idea

| Where does the problem belong? | Where to report it |
|---|---|
| A movie skill, rule, check or workflow that could affect other films | [Movie harness issues](https://github.com/robertmeisner/movie-hornbook-harness/issues) |
| Hornbook's task list, development workflows, checks or `hb-*` skills | [Hornbook issues](https://github.com/robertmeisner/hornbook/issues) |
| Your film's story, media or project settings | Your project's own backlog |

Search open and closed issues first. [The form](https://github.com/robertmeisner/movie-hornbook-harness/issues/new/choose) asks for the version, what happened, what you expected and your proposed change. **Everyone can read an issue**, so quote nobody and leave out your film's title, story and media, secrets, private paths, email addresses and anything about a person's accounts, computer or working day. Report a security problem [privately on GitHub](https://github.com/robertmeisner/movie-hornbook-harness/security/advisories/new) instead. Only the coordinating agent files an issue from a film project, and only with permission to post. If the tracker is inaccessible or you have not approved posting, the assistant gives you a draft. An issue here is closed when a published version answers it, or with the reason when the project will not do it. This project accepts outside reports through issues. Pull requests are limited to collaborators.

Keep fixes to installed files upstream. While waiting for a release, link the issue in your task and keep any temporary workaround in your own files.

## License

The [MIT License](LICENSE) covers the software and documentation. Keep the notices for bundled third-party components.

- Parts that other people made keep their own licences. The installed Hornbook package bundles [ponytail (MIT) and egm (Apache-2.0)](.hornbook/LICENSES.md). The two pictures of Hornbook's page, `site/img/app-light.webp` and `site/img/app-dark.webp`, show [photos under the Unsplash License](https://github.com/robertmeisner/hornbook/blob/main/THIRD-PARTY-NOTICES.md).
- **The example films are not under the MIT License.** These are all pictures and films of the [harbour example](docs/harbour/README.md) in `docs/`, with their sound, and everything in the folders `start/` and `results/` of the [lighthouse study](samples/lighthouse/README.md), with its Blender scenes and drawing programs. Robert Meisner holds all rights to them. You may watch them, keep them in a fork of this repository, and copy and change them for yourself to try or use the package, also with an AI service. Any other use, such as publishing them or an edited copy, or advertising with them, needs Robert Meisner's permission. Ask for it in a [blank issue](https://github.com/robertmeisner/movie-hornbook-harness/issues/new/choose): name the file and what you want to do with it. Everyone can read the issue.
- **Two programs of the lighthouse study are under the MIT License all the same**: [`samples/lighthouse/results/agent/powrot.py`](samples/lighthouse/results/agent/powrot.py) and [`samples/lighthouse/results/directed/watch3d.py`](samples/lighthouse/results/directed/watch3d.py). They use Blender's Python interface, and [Blender asks for a licence that fits the GPL](https://www.blender.org/about/license/) when such a program is published.
- What the programs in `harness/` draw for you is yours, also where it looks like a picture of the harbour example.

# Developing this harness

An AI coordinator writes, checks and publishes the versions of Movie Harness for Robert Meisner. Robert decides what may cost money, which accounts and AI models do the work, and what is published apart from the versions, the website and the issues.

The following sections are for people who maintain this package. Movie projects can stop here.

## Changing it

Use the private hb backlog for changes to this repository. Read [the project rules](AGENTS.md) and [setup notes](docs/hb-setup.md). The installed release is listed in `.hornbook/active.json`. Run `npm test` from the repository root. To try a change locally, point a test project at this checkout's `profiles/movie` folder. Propose changes to Hornbook's own workflows in Hornbook.

To bring over an idea that a film project has planned, follow the [film project intake guide](docs/film-project-intake.md). To publish a version, follow the [release steps](docs/releasing.md). [Another page](docs/site/README.md) says how to change and publish the website.

Task numbers such as MHH-60 and some commit IDs in these pages belong to a private working copy, so you cannot look them up.

<details>
<summary>Which versions have been tested?</summary>

The development project uses `git:robertmeisner/hornbook@0.12.908//profiles/default` at commit `3ff250143e499e6f10d9f53f4bc449954c39aaa2`. The movie profile uses `git:robertmeisner/hornbook@0.12//profiles/default` so each movie can keep its own locked version.

An older hb 0.12.265 could not read the 0.12.569 base and reported `testBudget.fileWriteMB is not a setting`.

</details>

## Checks on Windows, Linux and macOS

[GitHub Actions](https://github.com/robertmeisner/movie-hornbook-harness/actions/workflows/compatibility.yml) runs the film checks on Windows x64, Ubuntu x64 and macOS on Apple silicon. Each system compiles the harbour example, compares a frame drawn on its own with the same frame in the sequence, checks the shot clock, encodes the clip and decodes all 144 frames. It also runs the test suite. [The first public run](https://github.com/robertmeisner/movie-hornbook-harness/actions/runs/51242411762), on 2026-12-23 with version 0.3.27, passed on all three systems. The steps of [Using it](#using-it) are part of the check since version 0.3.29, a workflow without AI since 0.3.31. The speech test in the suite runs only where FFmpeg has the filter `whisper`. You can try the same local checks with `node test/check-platform.mjs` and `npm test`. Use FFmpeg with the `ass` filter and the libx264 encoder, plus a usable font, ffprobe and a C++17 compiler. Run `ffmpeg -hide_banner -h filter=ass` to check the filter: it prints `Filter ass`, or `Unknown filter` when it is missing. On macOS, Homebrew offers the filter in `ffmpeg-full`; put it first on `PATH` with `export PATH="$(brew --prefix ffmpeg-full)/bin:$PATH"`. Use Visual Studio C++ Build Tools on Windows, Clang on macOS and g++ on Linux.

- An update to `main` starts the checks before the version gets its tag. The maintainers tag and release it only when all three systems have passed. After the release the same checks run again with the public tag. If GitHub starts no run, a maintainer [starts it by hand](docs/releasing.md#when-github-starts-no-test-run).
- For 0.3.62 each system first checks the published 0.3.59 release with its original Hornbook 0.12.900 command and verifies recovery to the newer locked patch. Each system also builds an empty film project from exactly this version of Movie Harness. It checks the movie and Hornbook commits in the lock, checks the startup policy and runs the installed rehearsal. Then it follows the steps for an empty folder under [Using it](#using-it), from the copy of Hornbook to `hb doctor --all`, and runs the workflow `hornbook-selftest`, which needs no AI. It uses no private credentials, and no assistant takes part.
- These checks have read access only and publish nothing. If one system fails, open that job and check the failing step. Rerun after a temporary outage. Ship a corrected version for a code fix.

A successful build tests installation files and local film tools. It says nothing about a particular AI account, GPU or creative choice.
