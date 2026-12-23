# Before opening the repository

This page is for the maintainers of this repository. Nobody can take back what readers have once seen, so everything stays private until the steps below are done. Release approval for a private version is separate.

## How the repository opens

**The public repository starts fresh.** Its first commit holds the files of the next accepted version, with no history behind it. The present repository gets another name, stays private and keeps all versions, issues, comments and release notes. All of that was written for a private repository, so it stays in one, and no published tag moves.

**Only Robert Meisner decides whether and when it opens** ([`AGENTS.md`](../AGENTS.md), rule 3). The decision of 2026-12-22 is to open it. The last switch, to public, stays with Robert Meisner. Do steps 6 to 9 on one day. Before step 6 nothing changes for the film projects.

1. **Prepare the version.** Do steps 1 and 2 of [the release](releasing.md) with a version number that was never published. Read its files as [the review](#review-everything-a-reader-could-reach) says.
2. **Create the new repository** under the temporary name `movie-hornbook-harness-new`: private, empty, without a wiki and with the description of the present one. Invite everyone who can reach the present one, because the new one stays private until step 8.
3. **Publish into it.** In the release clone run `git remote set-url origin https://github.com/robertmeisner/movie-hornbook-harness-new.git`. Then do steps 3 and 4 of the release. Four things differ this once:
   - `origin` has no `main` yet, so there is nothing to fetch and nothing to compare with.
   - The newest release commit of the present repository names `<previous>`. The clone still has it as `origin/main`.
   - `git commit-tree` gets no `-p origin/main`, because that would take the whole old history along. Before the push, `git rev-list --count <release>` must print `1`.
   - `--repo` takes the temporary name.
4. **Lock it.** Add two [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository), both with the status **Active** and an empty bypass list:
   - for all branches the rules **Restrict creations**, **Require linear history** and **Block force pushes**;
   - for the tags of all old versions the rule **Restrict creations**. Up to `v0.3.25` the patterns are `v0.[12].*`, `v0.3.?`, `v0.3.1?` and `v0.3.2[0-5]`. If the present repository gets a later version, raise the last digit to it.

   GitHub then refuses every new branch, every merge commit and every old tag, so an ordinary push from a forgotten old clone or a cloud session cannot bring the old history. Read both rulesets back, because a new one starts as **Disabled** and one without targets does nothing:

   ```sh
   rulesets=repos/robertmeisner/movie-hornbook-harness-new/rulesets
   for id in $(gh api $rulesets --jq '.[].id'); do gh api $rulesets/$id --jq '[.target, .enforcement, .current_user_can_bypass, (.conditions.ref_name.include | join(" ")), ([.rules[].type] | join(" "))] | join(" | ")'; done
   ```

   The line for the branches must start with `branch | active | never | ~ALL` and name `creation`, `required_linear_history` and `non_fast_forward`. The line for the tags must start with `tag | active | never` and name the four patterns and `creation`. Then set up [the rest](#set-up-github-for-reports-from-outside).
5. **Review what arrived.** If readers must not see something there, this repository stays private for good. Deleting a branch or a tag is not enough, because GitHub keeps the commits. Give it another name and ask Robert Meisner to delete it on GitHub's website, because the coordinator's login may not. Then start again at step 1 with the next version number.
6. **Switch the names.** An old clone goes on pushing to the old address, which will soon lead to the new repository. So first end the cloud sessions of the present repository and install the [push guard](hb-setup.md#the-push-guard) in every old clone that lacks it. Rename the present repository to `movie-hornbook-harness-archive` and directly afterwards the new one to `movie-hornbook-harness`. From then on the old address leads to the new repository and [no longer to the archive](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository). In the primary checkout `git remote get-url origin` must still print the old address, because `gh repo rename` can change it.
7. **Finish the release.** Do its step 5, but leave the message to the film projects for step 8. The issues are in the archive, so name the archive in `--repo`. Transfer none of them: [their comments would come along](https://docs.github.com/en/issues/tracking-your-work-with-issues/administering-issues/transferring-an-issue-to-another-repository). If one stays open, file it anew in the new repository, in general words. Then do points 1 to 3 of [the rehearsal](#rehearse-the-readers-first-visit).
8. **Open it.** Directly before, repeat the first two points of the review. If the rehearsal or this review finds something that must not go out, undo the switch: rename this repository back to `movie-hornbook-harness-new` and directly afterwards the archive back to `movie-hornbook-harness`. Then do what step 5 says. If all is well, tell the coordinators of the film projects what [their films need](#keep-existing-films-working). Then Robert Meisner reads [the terms for the example films](../README.md#license) a last time and makes the new repository public.
9. **Directly afterwards** turn on private vulnerability reports, watch the repository as [the setup](#set-up-github-for-reports-from-outside) says and do point 4 of the rehearsal.

## Review everything a reader could reach

- `git ls-remote https://github.com/robertmeisner/<name>.git` must show one branch, `main`, and no tag of an older version. `gh api repos/robertmeisner/<name>/activity --jq '.[].ref'` must name no other branch, because it also lists branches that are gone again. Read the commit message, the tag and the author and committer fields. Search every file for private branch names, paths, contact details, account data, film projects and working copies.
- Check that the new repository holds nothing older. `gh api repos/robertmeisner/<name>/commits/<id>` must work for the new commit and fail for the first commit of every older history. In the release clone run `git fetch hb-private`, then `git rev-list --max-parents=0 v0.3.23 --remotes=hb-private`. It names all of them: the first commit of the present repository and those of the private `main`, the task branches and the backlog.
- Read the release notes. Check issues, wiki, Pages, Actions logs and artifacts. [GitHub makes Actions history and logs visible](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility) when a project becomes public. A skipped job is no evidence about the platform.
- **Robert Meisner holds all rights to the example films**: to the harbour films, with their generated sound, edits and stills, and to the whole lighthouse study, with its editable projects and source references. Both may be shown and downloaded publicly on [the terms in the README](../README.md#license). Check the origin, permissions and credits of everything added later. Promotion is a separate decision.
- **Four clips carry a record of how they were made**: `docs/harbour-film.mp4` and the three original takes in `docs/harbour/guidance/`. The video services wrote it into the files. It names the services, the model, the job and the time, and it marks the clip as made by AI. Leave it in. Without it that label is gone, and the three takes are no longer the untouched originals that [their page](harbour/guidance/README.md) promises.
- **The other five films that AI made say so in a line of ours**: `harbour.mp4`, `comparison.mp4`, `switch.mp4`, `guidance/three-ways.mp4` and `showcase/bring-them-home.mp4` in `docs/harbour/`. They were cut and encoded anew, which drops the record of the video service. If you encode one again, write the line again with `-metadata comment="AI made the realistic pictures and the sound of this film."` and keep `-movflags +faststart`, so that the film starts quickly on a web page. For `switch.mp4`, which has no sound, leave out “and the sound”. `test/film-labels.test.mjs` checks all nine films.
- Keep the archive private.

## Before creating a release

Use the repository owner’s verified [GitHub noreply address](https://docs.github.com/en/account-and-profile/how-tos/email-preferences/setting-your-commit-email-address) for the author, committer and tagger. In a dedicated release shell only, set both `GIT_AUTHOR_EMAIL` and `GIT_COMMITTER_EMAIL` to that address. Run the first command before creating either object. In Git Bash, set `release` to the full commit ID after creating the commit and `tag` to the version including the initial `v`. Check each object before its respective push.

```sh
node test/check-release-identity.mjs
node test/check-release-identity.mjs "${release:?Set the release commit ID}"
node test/check-release-identity.mjs "$release" "${tag:?Set the release tag}"
```

These checks inspect the current Git identities and the stored release headers. They never push or change configuration. They do not scan file contents, free text or prior history. If a check fails, stop and keep the affected object local. Refer to [the release procedure](releasing.md) for the remaining checks. Do not change published tags.

## Keep existing films working

After the switch of names the versions published before are in the archive only. Rehearsals on local copies with Hornbook 0.12.687 showed what a film project on 0.3.23 meets then:

- The installed film goes on working. `hb sync`, `hb doctor` and a run of `film-previs` pass, also in a new clone on another computer, because the project holds its own release.
- Where hb has no copy of the old version, every command that builds again stops with `unable to read tree` (Git before 2.45 says `reference is not a tree`): `hb build`, `hb apply` after a changed setting, `hb upgrade --locked` with the old lock and `hb update` for one component.
- One full `hb update` takes the new version from the new repository. After it, `hb upgrade --locked`, `hb build` and `hb doctor` pass.
- A project whose `extends` names one exact old version, such as `@0.3.23`, gets `no stable release matches` from `hb update`. It changes that line to `@0.3` first.

So tell the coordinators of the film projects that each project needs one full `hb update`. They do it in an isolated task, review both inherited bases and test the resulting build before activating it. Keep the project's checks, limits and model choices. [Follow the update checklist](../harness/video-creator/skills/harness-update/SKILL.md#procedure). Stop on unexplained tag changes. Check one real project with and without hb's cache, because a cache can hide a broken pin.

## Set up GitHub for reports from outside

- A new repository has GitHub's own labels only. Create `hb-intake` and check that no issue form sets it. With this label the coordinator lets [an issue from outside](film-project-intake.md#an-issue-from-outside) into the backlog.
- **Let the issue numbers go on after the old ones.** The new repository counts from 1 again, but private tasks and film projects name the old issues under the same address. `hb brief` leaves out every issue whose link stands in a task, so it would hide new reports with such a number. Create empty issues up to the last number of the present repository and delete them again. Then check with one more that it gets a higher number, and delete that one too.
- The README says that pull requests are limited to collaborators. Open **Settings** and choose [**Collaborators only**](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/disabling-pull-requests) under **Pull requests**.
- Turn on private vulnerability reports directly after the change of visibility, because [GitHub offers them only for a public repository](https://docs.github.com/en/code-security/security-advisories/working-with-repository-security-advisories/configuring-private-vulnerability-reporting-for-a-repository). The owner opens **Settings**, then **Advanced Security**, and clicks **Enable** beside **Private vulnerability reporting**. Until then the links for security problems in the README and in the issue form lead nowhere. Afterwards `gh api repos/robertmeisner/movie-hornbook-harness/private-vulnerability-reporting` must print `"enabled":true`. Check `robertmeisner/hornbook` in the same way, because its security policy promises private reports too.
- These reports are no issues, so a check for new issues misses them. GitHub tells the owner about one only when they watch the repository with **All Activity** or, under **Custom**, **Security alerts**. Choose this after the change of visibility, because [GitHub removes all watchers then](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility#changing-from-private-to-public).

## Rehearse the reader’s first visit

1. Confirm the final approved public Hornbook 0.12 tag and the commit behind it without signing in. Check both the executable and the version that the movie profile actually selects. A newer stable patch can become available during preparation.
2. Follow [Using it](../README.md#using-it) in an empty repository. Check for any existing remote before setup. Inspect the chosen destination before applying. Verify both skill directories, the five film workflows, the startup policy and the example shot. Repeat with the exact Movie tag and the `@0.3` line. Report which steps used a local copy.
3. Before opening, check the release, media permissions, support links and owner decision again. Check that the release commit is on the default branch. A new release changes what needs checking.
4. After an authorized opening, verify a signed-out clone, the guide, film and download links, offline comparison and issue access. Check [the public installation run](https://github.com/robertmeisner/movie-hornbook-harness/actions/workflows/compatibility.yml) on Windows, Ubuntu and macOS. For each job inspect the tests, rendered frames, actual installation step and both versions. A push alone skips the public installation step. Record missing or failed jobs before any announcement.
