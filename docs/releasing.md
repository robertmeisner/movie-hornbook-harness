# Publishing a version

This page is for the maintainers of this repository. Film projects do not need it.

**Before activation or distribution**, check the example films. Robert Meisner holds all rights to the [harbour films](harbour/README.md) and the [lighthouse sample](../samples/lighthouse/README.md) and cleared both, as they are now, for public versions. The sample has 22 tracked files, and `test/lighthouse-sample.test.mjs` compares its request, starting files and results with their recorded hashes. Check origin, permissions, credits and [the marks of the AI films](#the-marks-of-the-ai-films) before you add or change a picture, a film or sound. Using them in promotion needs a decision by Robert Meisner. For the reel “Bring them home” on the [project’s website](site/README.md) that decision is from 2026-12-23. Keep ignored working files private. Keep the release tree identical to the accepted tree. Never omit files while publishing to bypass this check.

1. Set `version` in `package.json`, `hornbook.json` and
   `profiles/movie/hornbook.json` to the same new value in a backlog task
   (`AGENTS.md`, rule 8), which lands through `hb run hornbook-integrate`.
   In the same task rewrite what `README.md` says about the newest version
   at the top of [Updating](../README.md#updating), and set the version in
   its paragraph "Hornbook version" and in the example of
   `.github/ISSUE_TEMPLATE/report.yml`.
   Generate the lock with the pinned `hb build --json` in an isolated Git copy
   of the updated source. Compare its `harness.lock.json` with the generated
   `hornbook.lock.json` and check the base against step 2. Bring back only
   the generated project lock. Keep the clean build cache from step 2 for preview.
2. Before acceptance of **every release**, even with no website diff, follow
   the [website checklist](site/README.md#keep-it-true). Record the comparison,
   gaps and decision in the release evidence. For 0.3.62 compare this revision
   with the live 0.3.61 site deployed by Pages run 53252942987.
   Skip redeployment if visitor content is unchanged. Try the boat and
   lighthouse exercises at desktop and phone widths. Record what changed,
   both films, the controls and the limits of sampling. Follow every rendered README
   link under Updating. Open the linked pages in the installed skills.
   Work through their examples by hand and record the results.

   For 0.3.62 repeat these checks on the activation commit before any
   public push, including the cold build, lock comparison, suite, domain
   and policy checks, installed exercises, site and no-model workflow.

   - Run both [scene board commands](../README.md#updating) from the clean film
     with separate empty folders. Compare the [installed example](../harness/video-creator/skills/local-film-review/scene-board.md#try-the-silent-version-offline)
     in both roots. Open all four boards with their clips. Check the five
     numbered roles, repeat, contact at 1.5 seconds, exact prompts and holds.
     Swap, trim and both must each invalidate the original. Each rebuilt pair
     must match itself. Try the director question with private inline playback
     and local links where available. Record unsupported media and hold if
     required inputs cannot be inspected. Never upload to test playback.
     Try the seventh lighthouse question at both sizes with and without scripts.
     Review the scene feature and release together and record fixes and rechecks.

   Retain the 0.3.61 checks.

   - Compare both installed copies of the [mixed request](../harness/video-creator/skills/motion-reference-planning/references/video-input-check.md#declare-evidence-for-offline-preflight).
     Run the video exercise from both roots as below. Separately exercise
     the installed loader and preflight with local test files. From the
     disposable film root put the mixed request in `batch/request.json`
     with a rehearsal record and create a fresh empty `out` per trial.
     Run `node .archon/workflows/hornbook/film-output-review/load.mjs out batch`
     then `node .archon/workflows/hornbook/film-request-preflight/preflight.mjs out`.
     Inspect `out/preflight.json`, including errors even on exit zero.
     Check image, video and voice in order. Extend to two flat guides
     and one approved lit guide as in `test/motion-guides.test.mjs`.
     Substitute shaded parents for both flat sources, updating clips and
     reviews but retaining independent approvals. Require failure before
     the project validator even after fixing only one. Compare actual
     decoded outputs at entry, contact, release and exit independently.
     Correct both and require local stage, READY possible but RELEASE refused.
     Use clearly synthetic transfer records offline. Reject missing receipts,
     reordered or stale IDs. Require final stage and fresh Grill and release
     checks for matched records. Change a pinned file and verify saved
     positive verdicts fail. No upload or generation.
   - Run both tray command pairs under Updating with separate output files.
     Compare JSON and serve both previews locally at phone and desktop widths.
     Follow [the tray](../harness/video-creator/skills/asset-production/prop-state.md)
     through tied A, lift in B and uncovered C. Check the stud, tie, deck
     slope and support. Compare B input 1 to the rejected bench exit and
     input 2 to the tied master. Verify a changed master flags stale records
     through handoff, the extra comparison holds A preview and the renamed
     bench holds B packet. Expect no corrected holds. Inspect both joins
     at speed on a real cut before claiming continuity. The preview is static.
   - Try the sixth rescue question with and without scripts at both widths.
     Hold for either the wrong parent or the wrong setting. Replay both
     films and recheck all five earlier choices and controls.

   Retain the 0.3.59 checks.

   - Run both reaction commands under Updating from a clean film. Compare
     the installed outputs before and after adding `--reveal` to each.
     Before revealing, confirm row five matches and leaves the cause open.
     In A the screen falls first and the hand lifts it. In B the hand pulls
     it down and the spring returns it after release. Try both readings
     in the imagined blackout on the page alongside the other six choices.
   - Follow [The signal](../harness/video-creator/skills/physical-plausibility/contact-cases.md#the-signal)
     from both installed roots. Keep either glance if the grip and line
     still read between bells. Repair a reach before the first bell.
     Hide the grip and hold judgment pending a synchronized view.
     Separate what happened from the decision to keep the fingertip brush.
     Record independent review of direction, exercise and packaging together,
     including fixes and rechecks.

   Retain the 0.3.58 checks.

   - In a clean film run both [Updating](../README.md#updating) layout commands
     and compare their output.
     - `node .agents/skills/motion-reference-planning/layout-exercise.mjs`
     - `node .claude/skills/motion-reference-planning/layout-exercise.mjs`

     Check the [installed layout](../harness/video-creator/skills/motion-reference-planning/references/layout-check.md#try-it-offline)
     by hand. At depth 1.5 m both clear. At 0.8 m the tray crosses the post
     at x = 0 between clear endpoints while the porter clears. Without the
     overhead track both paths stay unresolved. Expect a mirrored guide for
     the reflection. Swapped images and repaired bindings with stale words
     both hold. Only the fully revised order restores the match after the swap.
     Try the hidden tray turn on the page. Record independent review of the
     layout feature and release packaging together, including fixes and rechecks.

   Retain the 0.3.57 checks.

   - Run both video-input commands under Updating in the same film.
     Compare the installed [offline exercise](../harness/video-creator/skills/motion-reference-planning/references/video-input-check.md#try-it-offline)
     results. With 3840 × 2160 output, expect zero creates for small
     (100,000 pixels), missing rule, swap, drop, drift, stale ID and reordered
     slots. Check the three sequence holds before binding. At the 400,000
     pixel boundary expect one create, lookup of job-7 and output review.
   - Follow the same request through [recovery](../harness/video-creator/skills/video-provider-selection/SKILL.md#verify-the-request-and-recover-the-take).
     HTTP 202 with failure stops after one create and no lookup. Each timeout
     stays pending after one create. Only the unique ID permits lookup of
     job-7. Reconcile missing or ambiguous IDs without resending. All charges
     remain unknown and no take is accepted. Record independent review of
     input checks and recovery together, including fixes and rechecks.
     Try the fictional turn on the page alongside the other six choices.

   Retain these checks for 0.3.56.

   - In the installed [wide still exercise](../harness/video-creator/skills/motion-reference-planning/references/wide-still.md#draw-the-practice-set),
     compare A with B’s changed proportions, C’s crossing edge and D’s
     foreshortening. Exclude B from every model slot. Hide C’s near edge
     and measurements and hold motion. Check the corrected image against
     its description and action before clearing it.
   - After the shot audit, run the installed [latch exercise](../harness/video-creator/skills/film-framework/procedures/multi-shot-request.md#try-the-latch-cut).
     Count four images against three slots despite seven total inputs fitting.
     Keep the reverse and Bo’s sample in B. Trace one reply across A/B
     (300 + 250 ms), contact at the click and 100 ms of ring over C.
     Try each failed split, including the forbidden sound bridge. Hold
     submission and leave actual playback pending in this paper exercise.
   - Review both procedures together. Check that a rejected wide return
     cannot fill a required slot in a group. Recount after replacement.
     Verify both hypothetical answers on the page alongside the existing
     examples and both films. Record the independent review and fixes.

   Retain these checks for 0.3.55.

   - Check the climber’s easy escape with isolated script readers, then
     fresh viewers of the whole unmarked board and a separate owner pass.
     Save all free retellings before questions. Hold new story motion for
     missing pictures or an open cause. Distinguish the pre-install sketch,
     early local work without provider questions and edits of existing film.
   - Follow the loose bit at 52 and 112 through C1, C2 and C3. Recheck
     the new joins, retire the request only after the replay goes and
     keep the hidden hand-off open. Try the clapper with the old line
     and picker. Check both again after the approved changes.
   - Compare the same 101-target synthetic grid with 0.3.54 on Windows.
     Record FFmpeg launches and compare pictures, labels, first and last
     frames and half-second times. Check the reported 104 to 12 launches
     without promising a speedup. Run the installed switch example.
     Match each account to delivered frames 5–7 where present, keep A’s
     revisit separate and leave normal-speed legibility for fresh playback.

   Retain these checks for the improvements shipped in 0.3.54.

   - Explain how a black frame between samples gets flagged and what
     the reviewer must judge. Name a change the scan can miss.
   - Compare a music gap from 5 to 6 seconds with the example pause
     plan and again with an empty list. Say where to listen.
   - With two corrections open, choose the next render. Check that
     MHH-172 records the after-landing trial with a fresh assistant
     deferring the full render. Do not repeat that trial.
   - Calculate the brightness jumps on both sides of the white card
     and decide which transitions to rebuild.
   - Trace the protected second bell from the first objection to
     what new viewers saw in the revised scene.
   - At 90% load on 20 processors, decide when to start a second job
     and with how many threads. Try again for an exact repeat.
   - Walk through a scheduled post with no viewing address yet and
     then an address that opens the wrong film. Keep it a paper exercise.

   Check that the clean maintenance build allows only
   `provider-profiles/codex-builds`. Every AI step there must use Codex
   with `gpt-6.3-astra`. Check for medium effort on `hornbook-task` steps
   `implement`, `implement-continue` and `fix` (including repeat fixes)
   and high effort everywhere else. Film projects keep their own settings.
   Automated link checks prove reachability only. Require independent review of the whole batch.
   Record the exact integrated private commit, clean
   0.3.62 build, both domain validations and all nine film rules below.
   Run `hb slot -- npm test` on that commit. Make a fresh clone of `origin` (it has the release tags
   that the `version tag` step compares with), install the push guard in it
   (`docs/hb-setup.md`), add the private remote as `hb-private` as
   `docs/hb-setup.md`, "Bringing a checkout onto the route", says, fetch the
   candidate commit from it and check it out. In this clone make
   checks 1 to 3 of that section of `docs/hb-setup.md`; `hb build`,
   `hb tools` and `hb validate` need no more than these.
   From its root,
   with empty task-owned `HB_HOME` and `ARCHON_HOME`, run `hb build --json` using
   Hornbook `0.12.908` at `3ff250143e499e6f10d9f53f4bc449954c39aaa2`. Use no
   scratch lock or warm cache. If Windows snapshot paths require long-path
   support, set `core.longpaths=true` through process-local Git environment
   configuration, leaving existing entries and Git configuration intact.
   Verify the release ID and the exact standalone upstream tag and commit
   in the generated release lock. The domain checks install no tools, so
   take a second pair of task-owned folders, run
   `hb tools --validation-only` at the repository root to install the pinned tools into them (about 120 MB
   to download and on disk), and with those folders run
   `hb validate --domain .` and `hb validate --domain profiles/movie` with
   the same hb. Both must report `"ok": true`, including the `version tag`
   step. The domain check prints under `bases` the Hornbook tag that the `@0.12`
   range of `profiles/movie` resolved to: record it. If that tag is newer than `0.12.908`, repeat the profile's
   domain check on a scratch copy whose profile range is
   pinned to `@0.12.908`. The pinned result decides, and the record names
   both tags.

   Check what the assistant receives at startup, in a scratch project that
   extends the profile. If you made the pinned copy, repeat this in a second
   one that extends the copy. In each scratch project
   set `"agents": ["claude", "codex"]` and leave project policy empty.
   From the harness checkout run
   `node test/check-movie-policy.mjs "<dir>" "<scratch film>" "<trusted hb clone>/bin/hb.mjs"`.
   Use the build directory printed by `hb build --json`, the folder with
   the scratch film's manifest and the same trusted builder. The check
   builds a temporary sibling with one extra project rule. It requires all
   film rules and the extra rule in the full policy, the startup message and
   the text hb gives Codex (the build's top-level `policy.md`).
   The movie profile gives more room to rules by allowing a shorter
   backlog summary. Its `policy.reserveBytes` sets the minimum space
   that `hb validate --domain profiles/movie` must find free. The release
   check uses that same value for the extra rule, now 400 bytes including
   line breaks. It checks actual delivery even if domain validation passed.
   Pass a final argument such as `600` for an additional trial at that size.
   For a [film with its own settings](../README.md#what-changes-in-my-project) that already
   has local rules, run `node test/check-movie-policy.mjs "<dir>"` to check
   the existing build without writing anything or imposing a release reserve.

   Run the installed rehearsal on each scratch film build too. From this
   repository, substitute its absolute build directory for `<dir>` and run
   `node --input-type=module -e "import { rehearse } from './test/check-platform.mjs'; rehearse(process.argv[1])" "<dir>"`.
   Record the result and check playback of both website films before acceptance.
   Compare the generated release lock byte for byte with the reviewed
   project lock. Verify both upstream tags (`0.12.908` and `v0.12.908`)
   against the commit above. In a disposable film on older published pins
   with complete cached bases, compare the lock before and after
   `hb outdated`. Require identical bytes and check both base rows and
   the separate CLI row against upstream tags.
   Before acceptance and again on the activation commit **before any public push**,
   run `node test/check-public-install.mjs` from the exact clean commit with
   fresh temporary storage. Record its SHA, the resolved tags and commits,
   installed rehearsal, README setup, doctor and CLI comparison, completed
   no-model selftest and restored staged work. Stop on any failure and retain
   the diagnostics privately. A build alone cannot prove the first workflow.
   Keep failed run 53220805201 separate. Require green results on Linux,
   Windows and macOS before tagging and again after publication. In each
   run verify the real v0.3.59 at `f27a4fd9e1e33ff135095c9976e8a4dfcf0b4c74`
   with its README CLI 0.12.900 and recovery to the locked public 0.12.906
   or newer stable 0.12 patch. Record the same evidence separately for
   0.3.62. Only this candidate may use a simulated tag before publication.
   After release require both actual public tags. For the candidate on each
   hosted platform before tagging and after publication, require both installed
   scene board commands to pass. Check both logs for one current original
   and three stale comparisons. The historical 0.3.59 has no scene board.

   Repeat step 2 if the integrated commit changes. Record the owner's
   acceptance of that exact commit after independent review and passing
   checks, before activation.
3. After acceptance, [preview unfinished work](hb-setup.md#preview-unfinished-work)
   on refreshed private `main` with the reviewed lock before running `hb apply`.
   Record a complete comparison and settle any differences first.

   Follow the [upgrade preparation and computer order](../README.md#prepare-for-hornbook-012908), settling stopped builds before activation. After the preview, the coordinator switches the dedicated Hornbook clone
   to the tag in step 2, checks its commit and runs `hb doctor --all` before
   activating the version on private `main`. On each host that uses the
   Archon console, follow [Hornbook’s console restart instructions](https://github.com/robertmeisner/hornbook/blob/0.12.908/CHANGELOG.md#before-you-update)
   after switching the CLI. A running console keeps its old protection
   even if you reopen the dashboard.
   Start with a clean index, verify both fetch and
   push addresses as in `docs/hb-setup.md`, run `hb apply --as <actor>`, run every
   staging command hb prints, in order, check for the new `.hornbook/.gitattributes`,
   commit only what they stage, and push
   the commit to the private remote only (`git push hb-private main`). hb's
   guide activates a new version with
   `hb upgrade --bump <part>`, which sets the number in `hornbook.json`
   only; this repository carries it in three files that must agree, so it
   sets them by hand and uses `hb apply`.
   If a download stops, fix the cause and repeat `hb apply --as <actor>`.
   If backlog initialization fails after activation, preserve the listed
   setup files, repair the route and retry apply. Confirm the active ID and
   backlog with `hb doctor --all` before proceeding. Never run init to recover.

   Record the exact activation commit. Repeat step 2 on that commit,
   including the clean build, tests, both domain checks and film policy checks.
   Check fresh installations on that same commit before publishing its tree.
   Use this verified activation commit as `<accepted>` below.

   The coordinator records the Windows, Ubuntu and
   macOS public setup results on the release commit as a separate gate
   before tagging. Record publication and post-release checks separately.
   Check the [release identity](#the-release-identity) for both the commit and the annotated tag. Publish the release. The coordinator does this, without asking again,
   once every task of the version is accepted and step 2 passed on the
   accepted commit of the private `main` (`AGENTS.md`, rule 1). GitHub's
   `main` gets one commit per release whose files are exactly those of the
   accepted commit, on top of the previous release; the private history, with
   its task, review and activation commits, stays on `hb-private`. In a clone
   with the push guard, `origin` and `hb-private` (the commands are for Git
   Bash or another POSIX shell; PowerShell needs `'<accepted>^{tree}'` in
   quotes), run `git fetch origin main`
   and `git fetch hb-private main`, and take as `<accepted>` the full id of
   the commit of `hb-private/main` on which step 2 passed. If `origin` has no
   `main`, stop: it is not the published repository. Before anything is
   pushed, check four things and stop if one fails:
   `git merge-base --is-ancestor <accepted> hb-private/main` exits 0; the
   `version` of `package.json`, `hornbook.json` and
   `profiles/movie/hornbook.json` at `<accepted>` is `X.Y.Z`; and every commit
   that `git log --first-parent --format='%H %s' <previous>..<accepted>` lists
   is one of four kinds: an `Integrate <id> (...)` merge commit whose task is DONE
   in `hb task status <id>`; an activation commit made by `hb apply` or
   `hb rollback` that changes only `.hornbook/`, `.claude/skills/`, `.agents/skills/` and
   `.archon/workflows/`; for the first release only, one of the five
   commits of the hb setup, `8ba5e905095948cd17dc311f312e72c6e760d29e` to
   `b212d76d6d9ccebb2c0d65fff5d16257bd9dedd1`, accepted before
   the backlog held its first task; or one of six direct landings whose task
   is DONE in `hb task status <id>`: MHH-29
   (`2c94181cab958b5ea688ede8305d93ab64b95588`) and MHH-70
   (`1d0e092d694ba6ccb19f03a3e76a99a793c1e939`), which Robert Meisner allowed
   for that change alone, and the commit
   `e5c04363e12ff6e53e58f75cf6df11f07017ff22` of MHH-103. It raised the daily
   spending limit for the work on 0.3.29, as Robert Meisner asked, and the
   coordinator allowed its direct landing for that change alone. The fourth
   exception covers only the accepted MHH-110 commit
   `78620354b3736d2947d72e2588faa49e4470a542`, which moved coordination
   and subscription work to Codex. The fifth covers only the accepted
   MHH-166 commit `86e4fd3f77e4973acd5206b7fb5d11382fda71dd`, which moved
   coordination, landing and AI steps to Claude. The sixth covers only the
   tested and reviewed fast-forward of MHH-178 for the approved transfer
   back to Codex. Its two commits, in order, are
   `a99b66501a7861036b83f2847c6316dcd869f890` and
   `25dd9b2fa3dbf0f40358518a44cf048700d0a28f`.
   Any other commit was pushed to the private
   `main` without a task: it goes through a task before it is released.
   `<previous>` is the accepted commit that the body of GitHub's newest
   release commit names. For the historical first release, use the parent of
   `8ba5e905095948cd17dc311f312e72c6e760d29e`, the first commit of the hb setup, from the private checkout. And the files at `<accepted>` hold no home-folder path, no
   e-mail address other than an example one, no secret, no quote of a
   person's chat words and no private project's name: search them with
   `git grep -n -I -i -E` for user-folder paths, `@` addresses and key
   formats, and read every hit. If GitHub's newest release commit already
   names `<accepted>` in its body and `git diff --quiet <accepted> origin/main`
   exits 0, an earlier run pushed it: take `origin/main` as `<release>`
   and go on with its tests, at the end of this step. Otherwise
   `git commit-tree <accepted>^{tree} -p origin/main -m "Release vX.Y.Z" -m "Files of the accepted private main commit <accepted>."`;
   it prints the release commit `<release>`. Run `node test/check-release-identity.mjs <release>` before pushing. `git diff --quiet <accepted> <release>`
   must exit 0. Push only that commit with
   `git push --no-follow-tags "$(git remote get-url origin)" <release>:refs/heads/main`,
   then run `git fetch origin main`. The command names the address because hb
   turns off a push to `origin` by name (`docs/hb-setup.md`). The push
   guard lets it through only with `MHH_PUBLISH_APPROVED=1` set for that one
   command (`docs/hb-setup.md`). It is a fast-forward; never force. Check
   `git ls-remote --symref origin` and stop unless remote `main` is at
   `<release>` and the release tag is absent. Never push `hb/backlog`, an
   `hb/task/*` branch or the private `main` to `origin`, and never merge
   `origin`'s `main` into the private `main`.
   The one-off exception `d1410d8` (MHH-22) made the private `main` a
   descendant of published `v0.3.3`, so while `origin/main` is at `v0.3.3`
   the push guard blocks a push of private history that Git would accept as
   a fast-forward.
   **Wait for the tests before you make the tag**, also when an earlier run
   pushed the commit. The push starts [GitHub's
   tests](https://github.com/robertmeisner/movie-hornbook-harness/actions/workflows/compatibility.yml)
   of `<release>` on Windows, Ubuntu and a Mac. They install it as the README
   says, although its tag is not public yet, and run one workflow that needs
   no AI. [Start them by hand](#when-github-starts-no-test-run) if there is
   no run. Go on with
   step 4 only when all three systems have passed. When one fails, make no
   tag. Film projects install tags only, so none of them can install the
   version. Repeat the run after an outage. Repair a fault through a task and
   publish it under the next version number. The notes and records of that
   version also cover the tasks of the one without a tag.
4. Create `git tag -a vX.Y.Z <release> -m "Release vX.Y.Z"`. Run `node test/check-release-identity.mjs <release> vX.Y.Z`, then push only
   that tag with
   `git push --no-follow-tags "$(git remote get-url origin)" refs/tags/vX.Y.Z:refs/tags/vX.Y.Z`,
   with `MHH_PUBLISH_APPROVED=1` set for that command too. Verify that the
   advertised annotated tag peels to `<release>` and that remote `main`
   still matches. Then register the release on GitHub with
   `gh release create vX.Y.Z --repo robertmeisner/movie-hornbook-harness --verify-tag --title vX.Y.Z --notes-file <notes>`.
   The notes say in plain words what changed for film projects since the
   previous release, and hold no machine path, e-mail address or private
   project name. Check it with
   `gh release view vX.Y.Z --repo robertmeisner/movie-hornbook-harness`.
5. Record the publication on each task that the release carries for the
   first time: `hb task evidence <id> --file <record> --as <coordinator>`,
   where the record names the tag, `<release>`, `<accepted>` and the result
   of the `git diff --quiet` check. Then run
   `hb task landed <id>... --on main --commit <release> --same-tree --channel "<the rule and the version>" --as <coordinator>`.
   It compares the files of the release commit with those of the accepted
   one (hb guide, "Landing on a private workflow remote").
   Check that GitHub's test run of the release passed on all three systems.
   [Start it by hand](#when-github-starts-no-test-run) if there is none.
   Require a passing public setup on the published tag on Windows, Ubuntu
   and macOS. Check each log for the actual tag and record the results on
   the same tasks. Then follow the README in a fresh disposable film.
   Verify the released Movie Harness tag and commit, the inherited Hornbook
   pin, both startup surfaces and the check-only route. Confirm that
   `hb outdated` leaves the lock unchanged. Resolve failures before
   closing issues or notifying film teams.
   Then close each issue that the release answers and name the version:
   `gh issue close <number> --repo robertmeisner/movie-hornbook-harness --comment "Answered in vX.Y.Z."`.
   Follow the [website decision](site/README.md#publish-it). Record the deployment
   or why none was needed, then the anonymous live checks separately.
   Resolve failures before notifying film teams.
   Last, tell the coordinators of the film projects that they can update
   (`AGENTS.md`, rule 1). Send the message to their
   own agent sessions, never into an issue or the release notes, because it
   can name a private film.

## The release identity

Use the repository owner’s verified [GitHub noreply address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) for the author, committer and tagger. In a dedicated release shell only, set both `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL` to that address. Run the first command before you create either object. In Git Bash, set `release` to the full commit ID after you create the commit, and `tag` to the version with its initial `v`. Check each object before you push it.

```sh
node test/check-release-identity.mjs
node test/check-release-identity.mjs "${release:?Set the release commit ID}"
node test/check-release-identity.mjs "$release" "${tag:?Set the release tag}"
```

The checks read the current Git identities and the stored release headers. They push nothing and change no setting. They do not look into files, messages or older commits. If one fails, stop and keep the commit or tag on your computer.

## The marks of the AI films

`test/film-labels.test.mjs` checks that all nine films with AI pictures say so in their own file.

- **Four of them carry the record of the video service**: `docs/harbour-film.mp4` and the three original takes in `docs/harbour/guidance/`. It names the services, the model, the job and the time, and it marks the clip as made by AI. In the three takes it also names Eleven Labs Inc. as the author. Leave it in. Without it that mark is gone, and the three takes are no longer the untouched originals that [their page](harbour/guidance/README.md) promises.
- **The other five say it in a line of ours**: `harbour.mp4`, `comparison.mp4`, `switch.mp4`, `guidance/three-ways.mp4` and `showcase/bring-them-home.mp4` in `docs/harbour/`. They were cut and encoded anew, which drops the record of the service. If you encode one again, write the line again with `-metadata comment="AI made the realistic pictures and the sound of this film."` and keep `-movflags +faststart`, so that the film starts quickly on a web page. For `switch.mp4`, which has no sound, leave out “and the sound”.

## When GitHub starts no test run

A push to `main` and a published release should each start [the tests on Windows, Ubuntu and macOS](https://github.com/robertmeisner/movie-hornbook-harness/actions/workflows/compatibility.yml). For 0.3.26 and 0.3.27, the last versions from before the repository was public, GitHub started none, and we do not know why. For 0.3.28 it started both. Look for a run twice: after the push, before you make the tag, and again after the release. If there is none, start it:

```sh
gh workflow run compatibility.yml --repo robertmeisner/movie-hornbook-harness --ref main
```

Every run also installs the version in an empty film project and sets up a second one as the README says. Before the tag is public, the log says `is not public yet`, and the run tests the commit in its place. The log of a run after the release must not hold these words. Read four things in the log of each system: the result of the tests, the drawn frames, the step that installs the version, and the versions of Movie Harness and Hornbook. A skipped job says nothing about its system.

## How GitHub is set up

- **The public repository starts with v0.3.26 and holds no older history.** The older versions, with their issues, comments and release notes, are in a private archive, because all of that was written for a private repository. Keep the archive private. The issue numbers go on after those of the archive, from 27. Private tasks and film projects name the old issues under the same address, and `hb brief` leaves out every issue whose link stands in a task.
- **Two [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) protect the history**, and nobody can bypass them. For all branches GitHub refuses a new branch, a merge commit and a force push. For the tags of the versions in the archive it refuses to create them. So an ordinary push from a forgotten old clone cannot bring the old history. Read both back after a change of the settings:

  ```sh
  rulesets=repos/robertmeisner/movie-hornbook-harness/rulesets
  for id in $(gh api $rulesets --jq '.[].id'); do gh api $rulesets/$id --jq '[.target, .enforcement, .current_user_can_bypass, (.conditions.ref_name.include | join(" ")), ([.rules[].type] | join(" "))] | join(" | ")'; done
  ```

  The line for the branches must start with `branch | active | never | ~ALL` and name `creation`, `required_linear_history` and `non_fast_forward`. The line for the tags must start with `tag | active | never`, end with `creation` and name `v0.[12].*`, `v0.3.?`, `v0.3.1?` and `v0.3.2[0-5]`.
- **If something private got into the public repository, a new version does not take it out.** Deleting a branch or a tag is not enough either, because GitHub keeps the commits. Tell Robert Meisner at once.
- Private vulnerability reports are on: `gh api repos/robertmeisner/movie-hornbook-harness/private-vulnerability-reporting` prints `"enabled":true`. They do not appear in the list of issues, so a check for new issues misses them. Count the new ones at each such check: `gh api "repos/robertmeisner/movie-hornbook-harness/security-advisories?state=triage" --jq length`. GitHub tells the owner about one only when they watch the repository with **All Activity** or, under **Custom**, **Security alerts**.
- The label `hb-intake` exists, and no issue form sets it. With it the coordinator lets [an issue from outside](film-project-intake.md#an-issue-from-outside) into the backlog.
- Only collaborators can open pull requests. That is the choice [**Collaborators only**](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/disabling-pull-requests) under **Settings**, **Pull requests**.
- [The website](site/README.md#publish-it) has its own workflow and its own setting.
