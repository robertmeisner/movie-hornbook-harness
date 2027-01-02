# Where each statement of the website comes from

A path that begins with `hornbook:` is in the Hornbook repository. These rows were compared with Hornbook 0.12.908 (commit `3ff25014`). The other files are in this repository, and `npm test` looks for the quoted words in them.

## Opening

| On the page | Proof | Words there |
|---|---|---|
| Movie Harness gives an assistant such as Claude Code or Codex the steps and checks of film work | README.md | Movie Harness adds the filmmaking steps |
|  | hornbook:README.md | Codex |
| A rough version early; the finished pictures come after it | profiles/movie/hornbook.json | Send a new film's owner a watchable whole-story draft in minutes |
|  | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | This comes before final rendering, finished sound and independent review |
| It contains no video service | README.md | Installing the harness connects no image or video service |
| You decide on the story, uploads, payments and publication | README.md | You decide the story, what to upload, what to pay for and when to publish |
| It contains no video service: what that is | README.md | is the software that generates it. A provider such as BytePlus or ElevenLabs is the service you send the request to |
|  | README.md | services for pictures, voices and clips charge their own prices |
| Free and open source | README.md | Movie Harness and Hornbook are free |
|  | LICENSE | MIT License |
| Hornbook lets a team hand work to AI coding agents | hornbook:README.md | one agent builds what you asked for |
| Review by somebody else and the project’s checks before a change goes in | hornbook:README.md | Another one, which did not build it, looks for faults. Then your project's own checks run. What passes goes into your project. |
| Acceptance comes after that, by you or somebody you name | hornbook:docs/guide/tasks.md | to accept or reject, the owner or an owner delegate |
|  | hornbook:docs/guide/tasks.md | and the owner’s acceptance follows it |
| The Last Tram was drawn without a video service | made here | pictures/make.py draws and measures them on this computer |

## The film

| On the page | Proof | Words there |
|---|---|---|
| A boat is lost at sea, and somebody on shore switches on the lighthouse | docs/harbour/showcase/README.md | Someone on shore throws a lever. How do you show the crew has seen the light? |
| Our first example: 30 seconds | docs/harbour/showcase/README.md | Watch the 30-second reel |
| Drawn sketches beside the finished pictures | docs/harbour/showcase/README.md | Compare the pointing arm in the |
|  | docs/harbour/showcase/README.md | The drawings are above three different |
| The keeper grips and pulls, then the light comes on in the rehearsal prompt | README.md | Show the hand grip the handle, then pull, then the light coming on. |
| Frame times use the middle of each picture | docs/harbour/showcase/README.md | We edited at 24 pictures per second |
| The upper bound is excluded | docs/harbour/showcase/README.md | Frame numbers start at zero and the end of each range is the first frame left out |
| Glove canvas and slider, frames 128–199 (5.35–8.31 s) | docs/harbour/showcase/README.md | 128–200 |
| Original left and local repair right, light warming at the end | made here | docs/harbour/showcase/bring-them-home.mp4 frames 128, 164 and 199 |
| Both pictures come from film/bring-them-home.mp4 | .github/workflows/pages.yml | docs/harbour/showcase/bring-them-home.mp4 |
| Original at left and repair at right | docs/harbour/showcase/README.md | beside the same pull after the local edit |
| Check the motion beside the glove | docs/harbour/showcase/README.md | The spray and the handle stay in step. |
| Story canvas starts with crew at frame 320 (13.35 s) | docs/harbour/showcase/README.md | 257–344 |
| The sketch was made afterwards | docs/harbour/showcase/README.md | We drew this longer rehearsal after the film to study its timing. |
| Tower button selects frame 365 (15.23 s) | docs/harbour/showcase/README.md | 344–397 |
| Hand pointing in the right panel, then the beacon beyond the boat | made here | docs/harbour/showcase/bring-them-home.mp4 frames 320 and 365 |
| The source contradiction was removed | docs/harbour/showcase/README.md | In the source the tower passes behind the crew first. We took that part out. |
| The turn is missing | docs/harbour/showcase/README.md | it still can’t show the missing turn into port |
| Free retelling before asking about the turn | harness/video-creator/skills/canon-and-script/story-check.md | Save each free retelling verbatim before anyone gets a prompt. |
| Imagined keeper and mat | made here | Hypothetical additions to the rescue, separate from the reel |
| Compare the keeper at the same angle | harness/video-creator/skills/motion-reference-planning/references/wide-still.md | Put the approved face beside an approved full figure at the planned angle |
| A hidden edge leaves placement open | harness/video-creator/skills/motion-reference-planning/references/wide-still.md | Defer placement until the edge is visible or independently established. |
| Imagined reply over crew and tower | made here | The latch exercise adapted to the rescue |
| Imagined blackout at the beacon | made here | Apply the signal rehearsal to the keeper |
| Same grip, opposite causes | harness/video-creator/skills/physical-plausibility/reaction-exercise.mjs | The screen falls before the hand reaches it. The grip lifts it to the catch |
| Spring restores the light | harness/video-creator/skills/physical-plausibility/reaction-exercise.mjs | After release the spring extends and the screen rebounds without the hand. |
| Proposed deck shot | made here | Combine the source and setting checks before sending |
| Timing cannot prove the parent | harness/video-creator/skills/motion-reference-planning/references/video-input-check.md | For flat motion require the chosen flat render. Never substitute a shaded editorial master, beauty still or earlier frame. |
| A matching pose can import a bench | harness/video-creator/skills/asset-production/prop-state.md | A good pose on an indoor bench imports the wrong room and a level surface. |
| Keeper and deck exchange places before a shorter cut | made here | Adapt the silent scene board swap and trim to the grip |
| Rebuild before showing the director | harness/video-creator/skills/local-film-review/scene-board.md | Resolve it, rebuild, check again and show the new version. |
| Check the order and prompt | harness/video-creator/skills/local-film-review/scene-board.md | Number from one and map each number to the actual field, reference label and purpose. |
| Show both in chat | harness/video-creator/skills/local-film-review/scene-board.md | Embed the readable board and exact playable clip together wherever supported. |
| Imagined tray at the lighthouse | made here | Apply the porter example to a proposed turn |
| A corner can hit between clear endpoints | harness/video-creator/skills/motion-reference-planning/references/layout-check.md | At 0.8 the tray hits between clear endpoints while the porter clears. |
| Check the whole turn | harness/video-creator/skills/motion-reference-planning/references/layout-check.md | Sweep the entire interval between samples, including turns and overhang. |
| Imagined guide for the missing turn | made here | Apply fictional sheet P to a proposed insert |
| Input pixel floor | harness/video-creator/skills/motion-reference-planning/references/video-input-check.md | 100000 → 400000 |
| Output choice cannot clear the input | harness/video-creator/skills/motion-reference-planning/references/video-input-check.md | A 3840×2160 output, cheap quote or ready upload changes none of these decisions. |
| Stop on failure | harness/video-creator/skills/motion-reference-planning/references/video-input-check.md | HTTP 202 with a failed job stops immediately. Preserve the error and reconcile charges. |
| Trace the original job after timeout | harness/video-creator/skills/motion-reference-planning/references/video-input-check.md | Never guess a job or replay creation to discover an ID. |
| Four pictures exceed three slots | harness/video-creator/skills/film-framework/procedures/multi-shot-request.md | The required reverse puts the pair one image over. |
| Keep the reply intact and check playback | harness/video-creator/skills/film-framework/procedures/multi-shot-request.md | Watch and listen through both sides of every join on the actual assembled revision at speed. |
|  | harness/video-creator/skills/film-framework/procedures/multi-shot-request.md | an explicit sound bridge carries the approved performance or effect once across the join |
| A hypothetical insert and replay need one view until both are cut | harness/video-creator/skills/motion-reference-planning/references/cut-reference-audit.md | R still needs the detached view. |
|  | harness/video-creator/skills/motion-reference-planning/references/cut-reference-audit.md | The exposed overhead view has no users left. |
| Choices made in the cut | docs/harbour/showcase/README.md | A cut can leave out the contradiction |
| AI made the realistic scenes and all the sound | docs/harbour/showcase/README.md | AI made all the realistic scenes and all the sound |
| They come from paid video services | README.md | We used BytePlus for this example |
|  | docs/harbour/guidance/README.md | Each still holds the signed record of the services BytePlus and ElevenLabs |
| Music and sound, no speech | docs/harbour/showcase/README.md | The main story and the storm, lever and music come from the 30-second Seedance 2.5 film |
|  | README.md | without a single line of dialogue |
| A small program turned the lighthouse keeper’s glove red, without AI | docs/harbour/showcase/README.md | turned the keeper’s glove red without AI |
|  | docs/harbour/README.md | Use the supplied clip and program to turn the keeper's glove red |
| There are terms for the film | docs/harbour/showcase/README.md | says what you may do with them |

## Try the film checks

| On the page | Proof | Words there |
|---|---|---|
| Stop a first watch before the answer | harness/video-creator/skills/film-framework/procedures/viewer-findings.md | Start at the beginning and stop just before the decision. Exclude the first frame, sound or caption that reveals the choice. |
| Keep the first account separate from prompts | harness/video-creator/skills/film-framework/procedures/viewer-findings.md | Save the spontaneous account before any targeted question. |
| Find the repair in the revised film | harness/video-creator/skills/film-framework/procedures/viewer-findings.md | Mark fixed only when the change is in the actual revised assembly with a linked explanation. Fixed awaits review. |
| Check the repair in context | harness/video-creator/skills/film-framework/procedures/viewer-findings.md | both joins and adjacent shots in the revised assembly for the original symptom and new problems |
| Try a phone crop with captions and controls | harness/video-creator/skills/edit-and-conform/phone-check.md | Reproduce the destination crop at the intended small display size. Include the actual captions, controls and other overlays. |
| Read while the action moves | harness/video-creator/skills/edit-and-conform/phone-check.md | Play through at normal speed with sound, then muted, each with its intended captions. |
| Check when the word helps | harness/video-creator/skills/edit-and-conform/phone-check.md | Check when the cue first becomes readable, how long it stays clear and whether it arrives too late to guide the eye. |
| Follow a cue after a recut | harness/video-creator/skills/local-film-review/review.md | Never match by title, reuse the old time or clip the card to fit. |
| Match the action across angles | harness/video-creator/skills/situational-continuity/history.md | Compare every pose across the whole shared interval, including the first reaction and any further overlap. |
| Follow an object through a cut | harness/video-creator/skills/film-framework/procedures/viewer-findings.md | from last visible state through cause, contact, travel and release to the next visible state |

## Your part, the agents’ part

| On the page | Proof | Words there |
|---|---|---|
| You say what the film is about and who will watch; the agents turn it into a goal | harness/video-creator/skills/film-framework/SKILL.md | Say who watches, what they know already, what they gain and why they stay |
| You look at the rough version; only you can say whether it is the right story | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | only you can say whether it is the right story |
| You choose the look, approve payments and publication; no code to read | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | You choose the story's look and feeling, approve spending or publication |
|  | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | No step asks you to read or change code |
|  | README.md | You decide the story, what to upload, what to pay for and when to publish |
| Which attempt stays is your choice | README.md | chooses a take for you |
|  | harness/video-creator/workflows/design.md | Creative choices among options are the owner's, never a workflow node's |
| Somebody watches at full speed and listens | harness/video-creator/skills/film-framework/procedures/video-output-review.md | Record whether the actual output was watched and heard |
|  | README.md | Someone still needs to listen |
| One agent, the coordinator, writes the tasks and directs the others | hornbook:docs/guide/roles.md | It is for the session that coordinates a project |
|  | hornbook:README.md | Act as my coordinator |
| Agents track who holds what, where the light comes from | profiles/movie/hornbook.json | Track object ID, look, holder, place, support, pose, damage, count, attachments, visibility at shot entry, key beats, exit, across scenes, even hidden |
|  | profiles/movie/hornbook.json | before generation lock characters, costumes, props, geography, light, voices, chronology |
| The work happens in the conversation; Hornbook’s page shows the tasks | hornbook:README.md | `hb ui`. The app shows the work and changes nothing. |
| The picture shows the list layout of Tasks | hornbook:docs/guide/ui-tasks.md | its list layout and a task's stable address |
| The picture of that page: a real picture of the running app with six invented tasks | made here | pictures/app.py and pictures/tasks.json, in a new project with Movie Harness 0.3.23; no workflow has worked on these tasks |
| Whoever made a shot does not review it | profiles/movie/hornbook.json | never review or accept output you requested or generated |
|  | harness/video-creator/skills/independent-review/SKILL.md | If you authored or directed the change, disclose it and obtain another reviewer |

## Steps

| On the page | Proof | Words there |
|---|---|---|
| 1. Who watches, what they know already, what they take away, why they stay | harness/video-creator/skills/film-framework/SKILL.md | Say who watches, what they know already, what they gain and why they stay |
|  | harness/video-creator/skills/film-framework/first-session.md | propose what a particular viewer will care about |
| 2. Length, caption, picture or a line of text; one command makes a silent film | harness/video-creator/skills/shot-previsualization/SKILL.md | one picture or line of text per shot with its length in seconds |
|  | harness/video-creator/skills/shot-previsualization/SKILL.md | It makes one silent film |
| 2. Before final pictures, finished sound and review | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | This comes before final rendering, finished sound and independent review |
| 2. Check script and stills before new story motion | harness/video-creator/skills/film-framework/first-session.md | Give isolated readers only dialogue and neutral visible actions. |
|  | harness/video-creator/skills/film-framework/first-session.md | to fresh viewers and separately to the owner. Use one unmarked still per shot in order. |
|  | harness/video-creator/skills/film-framework/first-session.md | Resolve material gaps before motion |
| 2. Existing footage | harness/video-creator/skills/film-framework/first-session.md | For an edit or repair, inspect the existing footage instead of rebuilding it. |
| 3. Simple shapes, on your computer, without AI | harness/video-creator/skills/film-framework/first-session.md | Show a short local rehearsal without AI as the first result for a new scene |
| 3. `film-previs`: first, last and one in between | harness/video-creator/workflows/film-local/README.md | Each shot contributes its first, key and last frames |
| 4. One way for each shot | harness/video-creator/skills/shot-technique/SKILL.md | Choose how each film shot is made |
| 4. Paid only with a recorded permission | profiles/movie/hornbook.json | never spend, upload to providers, publish, tag, handle new credentials, decide canon or act on accounts unless prior recorded owner consent covers it |
| 4. `film-request-preflight`: are the files the ones the request names | harness/video-creator/workflows/film-request-preflight/film-request-preflight.yaml | A pinned file whose state is not "match", or a failed project preflight, is at least a major finding |
| 4. Agents that did not write the request read it; it is not sent to the video service | harness/video-creator/workflows/design.md | an independent Grill and a pre-submit release review of the exact request. No provider call |
| 5. `film-output-review`: every half second, first and last, sound measured | harness/video-creator/workflows/design.md | The deterministic 0.5-second frame grid with first and last frames |
|  | harness/video-creator/workflows/design.md | it records the ffmpeg calls, integrated LUFS |
| 5. Batch the pictures | harness/video-creator/workflows/film-output-review/grid.mjs | One process per sheet. |
|  | README.md | 12 FFmpeg launches instead of 104 for identical pictures |
| 5. Compared with the request by an agent that did not make it | harness/video-creator/workflows/film-output-review/film-output-review.yaml | A fresh reviewer that did not make the output compares it with the request |
| 5. Proposes to keep, to reject or to ask you | harness/video-creator/workflows/film-output-review/film-output-review.yaml | enum: [select, reject, owner-decision] |
| 6. `film-repair-check` fails on a change outside the allowed area | harness/video-creator/workflows/film-local/README.md | Any outside change or no inside change fails the command |
| 3 and 6. `film-previs` and `film-repair-check` run without AI | README.md | can run on your computer with Node and raw frames |
| 6. The first two tries were refused, the second for one pixel in one picture | made here | 144 pictures; comment in pictures/make.py; try 1: 7,964 pixels outside; try 2: 1 pixel, picture 75; try 3: 838,865 inside, 0 outside |
| 7. Smaller copy while corrections are open | harness/video-creator/skills/film-framework/procedures/light-copy.md | Make it smaller and quicker |
|  | harness/video-creator/skills/film-framework/procedures/light-copy.md | Three times yes: render at delivery quality. One no: start no delivery render. |
| 7. The scan can flag a flash between samples | harness/video-creator/skills/film-framework/procedures/assembled-cut-review.md | It also compares every picture with its neighbours for stray frames and hops between samples. |
|  | harness/video-creator/skills/film-framework/procedures/assembled-cut-review.md | A stray black picture or a shot that jumps into position can be a fault. |
| 7. Separate check for gaps in music under speech | harness/video-creator/skills/film-framework/procedures/sound-stems.md | A click or a line of speech can hide a gap in the music from a silence check on the whole mix. |
|  | harness/video-creator/skills/film-framework/procedures/sound-stems.md | Run it separately from the cut review. |
| 7. `film-cut-review`: films of a few minutes, a longer one by hand; pictures of the film above the originals | harness/video-creator/skills/film-framework/procedures/assembled-cut-review.md | about 8 minutes 19 seconds. Review a longer one by hand |
|  | README.md | shows the frames at every join above the original frames they came from |
| 7. The agents check that the picture shows what a voice says at that moment | harness/video-creator/skills/audio-production/references/voice-and-captions.md | Measure when it is heard in the final mix and open the frame of the export at that time. Does the frame show what the voice says? |
| 7. After a trim they check every sound, action and caption of the shot again | harness/video-creator/skills/local-film-review/review.md | You shortened a shot or put in a new take. Check every sound, action and caption that belongs to it before you go on. |
| 7. You decide on the publication and its place | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | Your publication instruction names the version and destination |

## Rules

| On the page | Proof | Words there |
|---|---|---|
| The rough version comes first | profiles/movie/hornbook.json | Send a new film's owner a watchable whole-story draft in minutes |
| Nobody reviews a shot that they made | profiles/movie/hornbook.json | never review or accept output you requested or generated |
| No payment, no upload to a video service and no publication without your permission | profiles/movie/hornbook.json | never spend, upload to providers, publish, tag, handle new credentials, decide canon or act on accounts unless prior recorded owner consent covers it |
| It is written down beforehand, with the files, the highest cost and the number of tries | harness/video-creator/skills/film-framework/templates/generation-authorization.md | Action and allowed uploaded references |
|  | harness/video-creator/skills/film-framework/templates/generation-authorization.md | Reserved maximum and remaining cumulative budget |
|  | harness/video-creator/skills/film-framework/templates/generation-authorization.md | Retry count/cost stop condition |
| A plan or a setting does not count | profiles/movie/hornbook.json | Plans, packets, settings, workflows grant none |
| Requests, originals and rejected attempts are kept | profiles/movie/hornbook.json | On return first save unchanged outputs and rejects |
| Written instructions, not locks; keys stay with you | profiles/movie/hornbook.json | Owner decides creative feedback and keeps credentials |
|  | harness/video-creator/skills/film-framework/templates/generation-authorization.md | Credential handling: owner-held |

## Start

| On the page | Proof | Words there |
|---|---|---|
| The rehearsal message begins with the README safeguards | README.md | Make a first rehearsal without AI. Read project rules and check Git, existing |
| The result is a film that you can play | README.md | Give me a playable MP4 or GIF |
| Works before anything is installed | harness/video-creator/skills/film-framework/first-session.md | You can do this before installing the harness using available local tools |
| “Using it” in the README; the assistant can do it | README.md | ## Using it |
|  | README.md | ask your assistant to set it up |

## What it needs

| On the page | Proof | Words there |
|---|---|---|
| Computers | hornbook:README.md | supported platforms: `win32-x64` (Windows), `linux-x64` (Linux) |
| A Mac with Apple silicon | hornbook:README.md | `darwin-arm64` (a Mac with Apple silicon) |
| GitHub tests the installation on all three before each release and shows the result | README.md | Before each release GitHub [tests this installation on all three] |
|  | .github/workflows/compatibility.yml | os: [ubuntu-24.04, windows-2025, macos-15] |
| On a Mac the work of the agents has not been tested yet | README.md | On a Mac no workflow with AI has been tested yet |
| 20 GB of free disk space; a small film can set a lower number | README.md | 20 GB of free space on the disk with your home folder. With less, Hornbook starts no run, because every run works in a copy of the project |
| Git, Node.js, Git Bash; the README names the version | README.md | Git, Node 22 or later and, on Windows, Git Bash |
| Movie Harness and Hornbook are free | README.md | Movie Harness and Hornbook are free |
| Claude Code or Codex; the AI steps use your account and can cost money | hornbook:README.md | Codex |
|  | README.md | The other three workflows use your project's chosen AI service for review |
|  | README.md | limits of $5 per step, $10 per run and $25 per day |
| FFmpeg | harness/video-creator/skills/film-framework/first-session.md | A reel of stills with text and the review of a clip or a cut also need the `ass` filter |
| C++ compiler, Blender or a browser | harness/video-creator/skills/shot-previsualization/SKILL.md | Reuse an existing Blender scene |
|  | harness/video-creator/skills/film-framework/first-session.md | try C++17 first when permitted |

## What it does not do

| On the page | Proof | Words there |
|---|---|---|
| Makes no film by itself | README.md | None of these checks submits a generation request, uploads your film to a video generator or chooses a take for you |
| Brings no video service | README.md | Installing the harness connects no image or video service |
| Reviewing agents read the request and look at pictures through your account | harness/video-creator/workflows/film-request-preflight/film-request-preflight.yaml | then the request load.json names. Read only sources whose exact pointer in load.json has state "match" |
|  | harness/video-creator/workflows/film-output-review/film-output-review.yaml | open and look at every sheet image it lists |
| Compares with the request and the plan; taste stays with people | harness/video-creator/skills/film-framework/procedures/owner-viewing.md | only you can say whether it is the right story |
| Measures loudness and silence; a person listens | harness/video-creator/workflows/design.md | silences |
|  | README.md | Someone still needs to listen |
| Check delivery and distinguish inference from observation | harness/video-creator/skills/independent-review/SKILL.md | Verify delivery from the receiving side. |
|  | harness/video-creator/skills/independent-review/SKILL.md | Only report it as seen if the account describes it. |
| Samples can miss something between them | profiles/movie/hornbook.json | Samples never prove motion or sound |
|  | harness/video-creator/skills/film-framework/procedures/video-output-review.md | A grid may miss a cut or contact between samples |
| The scan can miss slow drift | harness/video-creator/skills/film-framework/procedures/assembled-cut-review.md | The extra sheets can miss small changes, slow drift and held frames. |

## What is in it

| On the page | Proof | Words there |
|---|---|---|
| Story and plan | harness/video-creator/skills/creative-development/SKILL.md | Develop a film treatment and film-specific visual bible, then prepare concrete look-and-feel choices for owner approval. |
|  | harness/video-creator/skills/canon-and-script/SKILL.md | Write or revise film scripts with cited canon, exact dialogue and explicit action causality. |
|  | harness/video-creator/skills/explainer-storytelling/SKILL.md | Help an audience test an idea and understand the result. |
|  | harness/video-creator/skills/storyboard-and-continuity/SKILL.md | Plan shots and boundary states, then test spatial, physical and speech-to-action continuity across film clips. |
|  | harness/video-creator/skills/shot-technique/SKILL.md | Choose how each film shot is made (a recording of real software, graphics drawn by code, a generated clip, a still or the edit), find a tool the owner has or can use for free, and prepare one owner question only when the right tool is not easily available. |
| Rehearsal | harness/video-creator/skills/shot-previsualization/SKILL.md | Rehearse shots, timing and camera moves locally. |
|  | harness/video-creator/skills/physical-plausibility/SKILL.md | Test the physical logic of a scene against visible evidence and the rules of its world. |
|  | harness/video-creator/skills/motion-reference-planning/SKILL.md | Plan targeted image repairs and video action with drawings on photos or frames, blocking diagrams and storyboard guides, mapped to the controls the selected tool supports. |
| Shots and sound | harness/video-creator/skills/software-recording/SKILL.md | Capture real software in action with demo data and keep its output intact. |
|  | harness/video-creator/skills/coded-graphics/SKILL.md | Make a repeatable film graphic from numbered frames. |
|  | harness/video-creator/skills/audio-production/SKILL.md | Plan or produce exact film speech, causal sound events and a separately generated continuous score without contaminating video prompts. |
|  | harness/video-creator/skills/asset-production/SKILL.md | Prepare and qualify film assets, sources and rights. |
|  | harness/video-creator/skills/video-provider-selection/SKILL.md | Compare video services for a shot by reference support, rights, sound, cost and recovery. |
|  | harness/video-creator/skills/prompt-engineering/SKILL.md | Compile exact film locks and timing into provider-specific image, video and audio prompts, with local dry-run validation. |
| Cut and repair | harness/video-creator/skills/edit-and-conform/SKILL.md | Make a reversible first cut from local footage or assemble and check a versioned edit with sound. |
|  | harness/video-creator/skills/selective-video-repair/SKILL.md | Keep a good take and change only a bounded detail using a local renderer or an editorial composite. |
| Review and delivery | harness/video-creator/skills/independent-review/SKILL.md | Review a film-production change from a fresh contract and raw evidence, returning findings without editing the reviewed work. |
|  | harness/video-creator/skills/evidence-verification/SKILL.md | Run film-workspace checks and meaningful negative cases, reporting exact evidence and the practical limits of each claim. |
|  | harness/video-creator/skills/release-delivery/SKILL.md | Prepare a versioned review or final film delivery, report concrete release blockers and publish only within explicit owner authorization. |
| From one day to the next | harness/video-creator/skills/film-framework/SKILL.md | Shared film-production framework for the video-creator skills; holds the role cards, prompt library, record templates, operating procedures, workflow plans and skills registry. |
|  | harness/video-creator/skills/production-intake/SKILL.md | Scope or resume a film task, assign ownership and retain a coherent source snapshot before production begins. |
|  | harness/video-creator/skills/knowledge-upkeep/SKILL.md | Retain cited production facts, decisions, lessons and handovers as append-only evidence, with explicit supersession and bounded retrieval. |
|  | harness/video-creator/skills/incident-recovery/SKILL.md | Diagnose film-source, continuity, generation or tooling failures from retained evidence and plan a bounded revision without overwriting accepted work. |
|  | harness/video-creator/skills/harness-improvement/SKILL.md | Carry useful findings, owner corrections and changes in approach through a tested, reviewed self-improvement loop. |
|  | harness/video-creator/skills/harness-update/SKILL.md | Take a newer film harness or hb into a film project in the right order, record a change to the project's own components without moving other pins, and wait for a harness change until a published version holds it. |

## Add what your film needs

| On the page | Proof | Words there |
|---|---|---|
| A rule for every agent | hornbook:docs/guide/customising.md | short rules every agent and workflow step must receive go in the policy in `hornbook.json` |
| A skill with what only your film knows | README.md | Tell it where the files are, which checks to run, which story details are settled |
| A workflow of your own | hornbook:docs/guide/customising.md | `hb component enable authoring` |

## Read on and the foot

| On the page | Proof | Words there |
|---|---|---|
| The newest version, and what changed in it | AGENTS.md | This repository on GitHub gets releases, the project’s website and issue work |
| Everybody can read the reports; what to leave out | README.md | leave out your film's title, story and media, secrets, private paths, email addresses and anything about a person's accounts |
| A security problem is reported privately | README.md | Report a security problem [privately on GitHub] |
| Not every report is taken up | README.md | or with the reason when the project will not do it |
| AI agents write and review the versions; an AI coordinator runs this work and publishes each version | AGENTS.md | from the coordinator only |
|  | AGENTS.md | The coordinator publishes every accepted version |
|  | AGENTS.md | The coordinator decides. |
| MIT licence for the software and documentation | README.md | covers the software and documentation |
| It covers the pictures of “The Last Tram” too | made here | pictures/make.py, a program of this repository, draws them without AI |
| It does not cover “Bring them home” and the other example films | README.md | The example films are not under the MIT License |
| The licence does not cover Hornbook’s name, its logo and the photos behind its page | hornbook:TRADEMARKS.md | It grants no right to the names "Hornbook" and "hb", or to any logo |
|  | hornbook:THIRD-PARTY-NOTICES.md | free photos under the Unsplash License |
