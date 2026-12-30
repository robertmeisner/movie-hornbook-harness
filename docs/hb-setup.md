# How hb is set up in this repository

This repository is a Hornbook (hb) project of its own. This page says which Hornbook version it uses, how its private workflow remote works and how to run its checks. Film projects do not need it: they follow [Using it](../README.md#using-it). [`AGENTS.md`](../AGENTS.md) has the rules for the agents that maintain the package. How to sign in, set a key or change a limit is in the maintainers' private records: `hb task evidence MHH-96` lists the page.

## What is set up

| Item | Value |
|---|---|
| Hornbook | tag `0.12.873`, pinned in the root `hornbook.json`; commit `639e27bfc4cc28c111d95bb95e7f35fe89aff8b4`, in `hornbook.lock.json`. It pins Archon `0.20.2` and RTK `1.4.0`. |
| Active release | Read the release ID in `.hornbook/active.json` and confirm it with `hb doctor --all`. A film project that uses the movie profile can have another one. |
| hb program | a clone of `robertmeisner/hornbook` at the pinned tag: the folder `movie-hornbook-harness-hb` beside the maintainers' primary checkout. Run it as `node <that folder>/bin/hb.mjs`. |
| Private remote | a bare Git repository: the folder `movie-hornbook-harness-hb-private.git` beside the maintainers' primary checkout. It holds the only up-to-date copy of the backlog. |
| Push guard | `hooks/pre-push` in the repository's Git folder refuses every `git push` from the clone except one to the private remote ([text and limits](#the-push-guard)). The private repository's own `hooks` folder holds the same file. |
| Roles in hb | `codex:coordinator` coordinates, decides scope, integrates into the private `main` and accepts work. The implementer pool is `pool:agents`. In hb the owner is the role that accepts the result of a task, not the person who owns the repository. |

## How the private remote works

Everyone can read what a public repository holds. So plans and unfinished work go to a second Git remote, `hb-private`: the backlog on the branch `hb/backlog`, the task branches `hb/task/*` and the integration branch `main`. The setting `"workflowRemote": "hb-private"` in the root `hornbook.json` tells hb to work there. hb reads `origin` (GitHub) and never writes to it. Since 0.12.773 `hb sync` and `hb apply` also give `origin` a push address that leads nowhere, so a push to it by name fails; [the release steps](releasing.md) name the address instead. A finished version reaches GitHub as one commit that holds the files and none of the private history ([release steps](releasing.md)).

hb's guide describes [such a remote and its setup](https://github.com/robertmeisner/hornbook/blob/0.12.873/docs/guide/getting-started.md#a-private-workflow-remote). hb takes the setting from the primary checkout's `hornbook.json`, also when it runs in a linked worktree.

The project depends on its private history. Do not delete the private repository, disable the guard or reset a branch to undo this setup.

## Bringing a checkout onto the route

In a clone that does not have the remote yet: install [the push guard](#the-push-guard) before anything else, and check that `git config --get core.hooksPath` prints nothing. Then run `git remote add hb-private <absolute folder path of the private remote>` and `git fetch hb-private`. A clone of `origin` has a local `main` at GitHub's newest release, a commit that the private `main` does not contain, so point it at the private one: `git switch -C main hb-private/main`, then `git branch --set-upstream-to=hb-private/main main`. Write the path as a plain folder path that starts with the drive letter (outside Windows with a slash) and does not end in a backslash: the guard refuses a relative path, a `file://` address and any address that contains `@`. If you cannot find the private remote's folder, report it and do not create one.

A primary checkout that already has the remote but stands on another commit needs only `git switch main` and `git pull --ff-only`.

Then make four checks:

1. **The push guard is installed.** The folder that `git rev-parse --git-common-dir` prints holds a file `hooks/pre-push` whose text is the block in [The push guard](#the-push-guard), and `git config --get core.hooksPath` prints nothing. Outside Windows the file is also executable (`test -x`).
2. **The remote is the one private repository.** `git remote get-url --all hb-private` and `git remote get-url --push --all hb-private` must each print the same single line: the path of the folder `movie-hornbook-harness-hb-private.git` beside the maintainers' primary checkout, and not of a copy of it or another folder of that name.
3. **`MHH_PUBLISH_APPROVED` is not set** in the environment.
4. **The route is private.** The primary checkout's `hornbook.json` contains `"workflowRemote": "hb-private"`, and the `remotes` line of `hb doctor --all` names `hb-private` as the private workflow route. If it reads `remotes unavailable: workflowRemote routing refused` or names only `origin`, bring the primary checkout onto the private `main` first.

Until all four pass, run no hb command but `hb doctor --all`, whatever hb advises. `hb build`, `hb tools` and `hb validate` push nothing: the release checks ([release steps](releasing.md)) may run them after checks 1 to 3, or in a throwaway copy that has neither a remote to GitHub nor `hb-private`, with task-owned `HB_HOME` and `ARCHON_HOME` folders. An agent runs `hb tools --validation-only`, which needs no `hb start` and installs the tools of the active release for a check.

Then run `hb sync`; before the first one `hb doctor --all` also lists the pinned tools as not installed. The first sync downloads them (on Linux about 460 MB, and about 0.5 GB on disk) and sets up the Archon engine that other projects on the same computer use too, so do it only when no film run is in flight there. Do not run `hb init` or `hb apply` for setup again. A linked worktree needs nothing once the primary checkout is on `main` and synced. Cut worktrees for work on this repository from the local `main`, because the release commits on `origin/main` are not part of the private history.

## Preview unfinished work

Before activation, the coordinator compares the active release with the reader that would use the reviewed pins. Use a complete, trusted checkout of private `main` with its active setup intact. Check the route above, the integrated commit and the reviewed `hornbook.json` and `hornbook.lock.json`. Use the verified 0.12.873 CLI for [preview](https://github.com/robertmeisner/hornbook/blob/0.12.873/docs/guide/updating.md#preview-task-changes-before-upgrading). The disposable film update rehearsal in `harness-update` checks a lock elsewhere and cannot show how this backlog would change.

1. Refresh hb’s private workflow refs in this checkout. In Git Bash run `HB_FETCH_WINDOW=0 node ../movie-hornbook-harness-hb/bin/hb.mjs task list` with the current project CLI. The setting lasts for this read only. A plain Git fetch into remote-tracking branches alone does not refresh hb’s private namespace.
2. Keep the clean build’s `HB_HOME` from [the release checks](releasing.md) for its cached sources. Point only the preview process at that home with the same reviewed lock. Run `hb upgrade --preview` for text or record `hb upgrade --preview --json` for release evidence. Omit `--candidate` so that `candidate.kind` is `prospective`. Preview reads one local snapshot offline. It never fetches, changes pins, builds, validates, installs or activates anything.
3. Check `route` is `private:<key>` for the verified `hb-private` route. Compare `refs/hb/workflow/<key>/` with `git ls-remote --heads hb-private`, including task tips. Match `ledger` to `refs/heads/hb/backlog` and `integration` to `refs/heads/main` and checked-out HEAD. Record the reader revisions, lock and `refsDigest` with the report. Stop on stale or missing inputs, missing cached sources, incomplete history, `unavailable` or `no backlog` (even with exit code zero). Read `reason` and `gaps`, restore the evidence and repeat from the refresh.
4. Only `agreement` and `changes` give a complete comparison. Resolve every stage difference before switching. Check `advancesWhileClaimed` with the claimant. Compare claims, pauses, grooming and start holds and each finding’s receipt even when stages agree. Investigate newly blocking findings and those that cease to block. Only `moved to advice` confirms advice. Repeat after any change to the inputs or tasks.

Preview grants no approval. Follow the [release steps](releasing.md) for acceptance and activation.

## Running the checks

`npm test` at the repository root runs every test. [Checks on Windows, Linux and macOS](../README.md#checks-on-windows-linux-and-macos) names the programs it needs and a second check, `node test/check-platform.mjs`.

hb checks this repository and the movie profile with `hb validate --domain .` and `hb validate --domain profiles/movie`. Both build the harness in a scratch project and need Claude Code and the tools that `hb tools` installs. An agent runs `hb tools --validation-only`. Both checks report `"ok": true` on a published version. On a commit after it the step `version tag` fails until the version is raised. [The release steps](releasing.md) say how the maintainers run them.

## What to know about hb here

- A finished integration run keeps its worktree and its local branch, and hb prints the commands that remove them. Run `git pull --ff-only hb-private main` first, and `git branch -d <branch>` in place of `-D`: with `-d` Git checks for itself that the commit is on `main`.
- A read command reuses hb's last fetch for 30 seconds. After a task branch is pushed by hand, `hb task status` shows the task in REVIEW only after that time, or at once with `HB_FETCH_WINDOW=0` set for the command.
- If a download breaks off, hb may print only `hb: terminated`. Run the same command again: it fetches what is missing.
- hb takes the permission to integrate, `integration.allow` in `hornbook.json`, from the private `main` as it stands before the landing. So let the present coordinator land the change that names a new one. Then `hb task role-default` sets the roles of new tasks and `hb task handover` those of existing ones.
- A task card that sets its own `effort` replaces the profile's effort in that task's build. Leave it unset so the three implementation and fix steps keep medium effort and reviews keep high effort. Follow [rule 5](../AGENTS.md) before launching any AI step, including on the emergency route.
- hb's guide says that only the owner publishes to `origin`, by hand. Here the coordinator does it, as the [release steps](releasing.md) say.
- If an hb capability is unavailable while the profile of `AGENTS.md`, rule 5, works, record the blocker. You may then use hb's emergency route on this same profile, with real independent reviewers. That needs no new approval.

## The push guard

The file `hooks/pre-push` in the repository's Git folder serves every worktree of that clone. Git does not track hooks, so each clone installs the file itself:

```sh
#!/bin/sh
# Push guard for movie-hornbook-harness (see docs/hb-setup.md).
# Pushes go only to the private workflow remote, a bare repository in a folder on this machine.
# Any other destination, GitHub included, needs Robert Meisner's own words for that exact push;
# whoever has them sets MHH_PUBLISH_APPROVED=1 for that one command.
remote="$1"
url="$2"
case "$url" in
  *://*|*@*|[\\/][\\/]*) ;;
  [A-Za-z]:[\\/]*movie-hornbook-harness-hb-private.git|[A-Za-z]:[\\/]*movie-hornbook-harness-hb-private.git/) exit 0 ;;
  /*movie-hornbook-harness-hb-private.git|/*movie-hornbook-harness-hb-private.git/) exit 0 ;;
esac
if [ "${MHH_PUBLISH_APPROVED:-}" = "1" ]; then
  echo "pre-push guard: push to '$remote' allowed for this command (MHH_PUBLISH_APPROVED=1)" >&2
  exit 0
fi
echo "pre-push guard: refused to push to '$remote'." >&2
echo "  Only the private remote hb-private takes pushes from this repository." >&2
echo "  Any other destination needs Robert Meisner's own words for that exact push;" >&2
echo "  then repeat the command with the environment variable MHH_PUBLISH_APPROVED=1." >&2
echo "  The guard is hooks/pre-push in the repository's git folder (docs/hb-setup.md)." >&2
exit 1
```

Outside Windows, then run `chmod +x` on the file: git skips a hook file that is not executable.

The guard stops a mistake, not a decision: the two pushes of a release ([release steps](releasing.md)), and a push that Robert Meisner has decided, run with `MHH_PUBLISH_APPROVED=1` set for that one command; every other push to GitHub is refused, Robert's own from this clone too. The guard's comment and message ask for Robert Meisner's own words for each push. For a release, the standing permission in `AGENTS.md`, rule 1, stands for those words. The text stays as it is so that every installed copy matches this page (check 1 in [Bringing a checkout onto the route](#bringing-a-checkout-onto-the-route)). The guard acts on `git push` only: it does not see `git push --no-verify`, the `gh` tool, the GitHub website or another clone that lacks the file, and git skips it when `core.hooksPath` is set (`git config --get core.hooksPath` must print nothing). While `MHH_PUBLISH_APPROVED=1` is set, every destination is open, to hb's own pushes too: set it on the one command, never for a whole shell or in the user's environment.

The guard checks the address, not which folder it is. It lets a push through to any folder path that starts with a drive letter or a slash and ends in `movie-hornbook-harness-hb-private.git`, so a copy of the private repository passes, and so does a folder of that name on a mapped network drive. It refuses an address that starts with two slashes (a network share by its own name), a relative path and every address with a scheme or an `@`. It also refuses the private repository itself when the path ends in a backslash or spells the name in other letter case. The private repository's own `hooks` folder holds the same file, so a push that is started inside that folder is checked too. Deleting the file removes the guard.
