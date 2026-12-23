# Publishing a version

This page is for the maintainers of this repository. Film projects do not need it.

**Before activation or distribution**, check the example films. Robert Meisner holds all rights to the [harbour films](harbour/README.md) and the [lighthouse sample](../samples/lighthouse/README.md) and cleared both, as they are now, for public versions. The sample has 22 tracked files, and `test/lighthouse-sample.test.mjs` compares its request, starting files and results with their recorded hashes. Check origin and rights before you add or change a picture, a film or sound. Using them in promotion needs a decision by Robert Meisner. Keep ignored working files private. Keep the release tree identical to the accepted tree. Never omit files while publishing to bypass this check.

1. Set `version` in `package.json`, `hornbook.json` and
   `profiles/movie/hornbook.json` to the same new value in a backlog task
   (`AGENTS.md`, rule 8), which lands through `hb run hornbook-integrate`.
   In the same task rewrite what `README.md` says about the newest version
   at the top of [Updating](../README.md#updating), and set the version in
   its paragraph "Hornbook version" and in the example of
   `.github/ISSUE_TEMPLATE/report.yml`.
   The root is an active hb project, so activate that version on the private
   `main` after the task lands: run `hb apply --as <actor>`, run every
   staging command hb prints, in order, commit only what they stage, and push
   the commit to the private remote only (`git push hb-private main`). hb's
   guide activates a new version with
   `hb upgrade --bump <part>`, which sets the number in `hornbook.json`
   only; this repository carries it in three files that must agree, so it
   sets them by hand and uses `hb apply`.
2. Run `npm test`. Make a fresh clone of `origin` (it has the release tags
   that the `version tag` step compares with), install the push guard in it
   (`docs/hb-setup.md`), add the private remote as `hb-private` as
   `docs/hb-setup.md`, "Bringing a checkout onto the route", says, fetch the
   candidate commit from it and check it out. In this clone make
   checks 1 to 3 of that section of `docs/hb-setup.md`; `hb build`,
   `hb tools` and `hb validate` need no more than these, except that an
   agent on Linux first needs what the section says about `hb tools`.
   From its root,
   with empty task-owned `HB_HOME` and `ARCHON_HOME`, run `hb build --json` using
   Hornbook `0.12.687` at `976b44b775183a17488c9287b51a8a45dab60438`. Use no
   scratch lock or warm cache. If Windows snapshot paths require long-path
   support, set `core.longpaths=true` through process-local Git environment
   configuration, leaving existing entries and Git configuration intact.
   Verify the release ID and the exact standalone upstream tag and commit
   in the generated release lock. The domain checks install no tools, so
   take a second pair of task-owned folders, run `hb tools` at the
   repository root to install the pinned tools into them (on Linux about 460 MB
   to download and about 0.5 GB on disk), and with those folders run
   `hb validate --domain .` and `hb validate --domain profiles/movie` with
   the same hb. Both must report `"ok": true`, including the `version tag`
   step. The domain check does not print the Hornbook tag that the `@0.12`
   range of `profiles/movie` resolved to: read it from the `lockDiff` of
   `hb build --json` in a scratch project that extends the profile, and
   record it. If that tag is newer than `0.12.687`, repeat the profile's
   domain check and that build on a scratch copy whose profile range is
   pinned to `@0.12.687`. The pinned result decides, and the record names
   both tags.

   Check what the assistant receives at startup. In each scratch project
   set `"agents": ["claude", "codex"]` and leave project policy empty.
   From the harness checkout run
   `node test/check-movie-policy.mjs "<dir>" "<scratch film>" "<trusted hb clone>/bin/hb.mjs"`.
   Use the build directory printed by `hb build --json`, the folder with
   the scratch film's manifest and the same trusted builder. The check
   builds a temporary sibling with one extra project rule. It requires all
   film rules and the extra rule in the full policy, the startup message and
   the text hb gives Codex (the build's top-level `policy.md`).
   The release check reserves 400 bytes including line breaks by default.
   Pass a final argument such as `600` to test a larger reserve. Hornbook
   determines how much will actually fit. For a real film that already
   has local rules, run `node test/check-movie-policy.mjs "<dir>"` to check
   the existing build without writing anything or imposing a release reserve.
3. Check the [release identity](before-opening.md#before-creating-a-release) for both the commit and the annotated tag. Publish the release. The coordinator does this, without asking again,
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
   `main`, stop: this is the first release into a new repository, and
   [the opening](before-opening.md#how-the-repository-opens) says what differs.
   Before anything is
   pushed, check four things and stop if one fails:
   `git merge-base --is-ancestor <accepted> hb-private/main` exits 0; the
   `version` of `package.json`, `hornbook.json` and
   `profiles/movie/hornbook.json` at `<accepted>` is `X.Y.Z`; and every commit
   that `git log --first-parent --format='%H %s' <previous>..<accepted>` lists
   is one of four kinds: an `Integrate <id> (...)` merge commit whose task is DONE
   in `hb task status <id>`; an activation commit made by `hb apply` that
   changes only `.hornbook/`, `.claude/skills/`, `.agents/skills/` and
   `.archon/workflows/`; for the first release only, one of the five
   commits of the hb setup, `8ba5e905095948cd17dc311f312e72c6e760d29e` to
   `b212d76d6d9ccebb2c0d65fff5d16257bd9dedd1`, accepted before
   the backlog held its first task; or one of two direct landings, MHH-29
   (`2c94181cab958b5ea688ede8305d93ab64b95588`) and MHH-70
   (`1d0e092d694ba6ccb19f03a3e76a99a793c1e939`), whose task is DONE in
   `hb task status <id>` and which Robert Meisner allowed for that change alone.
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
   exits 0, an earlier run published it: take `origin/main` as `<release>`
   and go on with step 4. Otherwise
   `git commit-tree <accepted>^{tree} -p origin/main -m "Release vX.Y.Z" -m "Files of the accepted private main commit <accepted>."`;
   it prints the release commit `<release>`. Run `node test/check-release-identity.mjs <release>` before pushing. `git diff --quiet <accepted> <release>`
   must exit 0. Push only that commit with
   `git push --no-follow-tags origin <release>:refs/heads/main`. The push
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
4. Create `git tag -a vX.Y.Z <release> -m "Release vX.Y.Z"`. Run `node test/check-release-identity.mjs <release> vX.Y.Z`, then push only
   that tag with
   `git push --no-follow-tags origin refs/tags/vX.Y.Z:refs/tags/vX.Y.Z`,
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
   of the `git diff --quiet` check. `hb task landed` cannot record this
   publication: it needs a public commit that contains the private history
   (hb guide, "Landing on a private workflow remote").
   Then close each issue that the release answers and name the version:
   `gh issue close <number> --repo robertmeisner/movie-hornbook-harness --comment "Answered in vX.Y.Z."`.
   Last, tell the coordinators of the film projects that they can update
   (`AGENTS.md`, rule 1). Send the message to their
   own agent sessions, never into an issue or the release notes, because it
   can name a private film.
