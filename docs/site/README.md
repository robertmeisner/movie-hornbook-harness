# The project’s website

<https://robertmeisner.github.io/movie-hornbook-harness/> explains Movie Harness to people who have never heard of it, and plays the reel “Bring them home”. It is one page of plain HTML, CSS and local JavaScript, without a build step and without requests to other servers. It names no version. Robert Meisner decided on 2026-12-23 that it goes online. This page is for the maintainers.

| File | What it is |
|---|---|
| `site/` | the website. `share.png` is the picture that people see when somebody shares the link |
| `.github/workflows/pages.yml` | publishes it when a maintainer starts it |
| `test/site.test.mjs` | its check, a part of `npm test` |
| `docs/site/sources.md` | each statement of the page with the words that prove it |
| `docs/site/pictures/` | the program that draws the invented film “The Last Tram” and makes the example pictures, and one that takes the pictures of Hornbook’s page with six invented tasks |

Every film project downloads the whole repository, so `site/` holds at most 300,000 bytes. The reel is not in it: the workflow copies the film and its poster from `docs/harbour/showcase/` to `site/film/` before it publishes.

## Look at it

Open `site/index.html` in a browser. To see the reel too, copy its two files as the workflow does, and delete the folder `site/film/` again before you commit. `404.html` finds its style only on GitHub Pages, because GitHub shows it for wrong addresses in any folder.

## Check it

Run `hb slot --short -- node --test test/site.test.mjs test/doc-links.test.mjs`. It fails when

- a link inside the page or a picture leads nowhere, a file is not used, or the folder is too large
- the page asks another server for something
- a picture or a film has no words for people who cannot see it
- the first message differs from the one in the README
- words that prove a statement no longer stand in the file that [`sources.md`](sources.md) names. Then compare the page with the new words, and correct the page where it is wrong and the row in `sources.md`.
- a row of `sources.md` has more or fewer than three cells, for example because the quoted words hold a vertical bar. Quote other words then.
- this repository pins another Hornbook version than the one that `sources.md` names. Then compare the rows that begin with `hornbook:` with the new version, and name it there.

Links inside the site are relative, because it lives under `/movie-hornbook-harness/`. There are two exceptions: the `og:` addresses, which the preview picture needs, and the way back on the 404 page.

For the rescue exercises at `#inspect`, compare the previous page with the staged
candidate in a real browser. Repeat on the signed-out live page. Check desktop
and 320, 360 and 390 CSS pixels in light and dark themes. Use touch and keyboard.
Check focus, 44 px targets, wrapping, no horizontal scroll and the accessible
picture descriptions, slider time and selected shot.

1. Start cold with slow media. Before touching anything expect paired gloves at
   frame 128 and crew at 320. Repeat with input before loading finishes. Compare
   both canvases with [the reel frames](../harbour/showcase/README.md).
2. Keep the pointer down while dragging slowly to 199 and back. Save several
   samples **before release** showing distinct intermediate glove pixels and
   matching times. Watch for flashes, layout shifts, repeated announcements or
   a freeze. Reverse quickly with delayed decoding and check the last request wins.
3. Alternate and repeat crew (320) and tower (365) during a drag. Check the
   active button and caption against the settled picture. Each exercise keeps
   its own position. Start the film during loading. Only deliberate input should
   pause it. Resume at the same time and let late events arrive during playback.
4. Try the times by hand without scripts. Block the reel and check the error
   guidance and offline notes. Record the browser, sizes, results and gaps.
5. At each width choose before opening each imagined rescue question.
   Toggle all seven answers independently with touch, Enter and Space, also
   without scripts. For the imagined blackout, leave the grip undecided
   until movement distinguishes lifting a fallen screen from pulling it
   down and letting the spring lift it. Keep the wide still on hold for the younger appearance
   and hidden mat edge. For the tray, clear endpoints and a safe keeper still
   leave the turn unknown. Check for advice to trace the whole load past the
   post at its height. Keep all four pictures and split only if the reply
   survives once in the same voice. Hold the 100,000-pixel guide despite
   the 4K quote. Distinguish a failed job from a missing reply.
   For the proposed deck shot, reject the shaded parent despite matching
   timing and the indoor bench despite the right tray and pose. After the keeper and deck swap
   and the clip is shortened, reject the old board. Check picture numbers
   against the prompt and judge the grip from the rebuilt board and clip
   together. Check that
   each scenario is clearly hypothetical and opening it leaves the player
   and the other answers alone.

Open `#try` and `#steps` directly and by changing the fragment after closing
The Last Tram. Try the reveal, caption controls and rough film again.

## Publish it

A release alone does not change the website. When a release changes `site/`, the reel or its poster, start the workflow once the release is on GitHub:

```sh
gh workflow run pages.yml --repo robertmeisner/movie-hornbook-harness --ref main
```

Record the run, deployed commit and result separately from live verification. For a justified no-change decision, leave the existing deployment in place. If the run has failed, correct the cause and start a new one. Do not choose **Re-run all jobs**: the same run would then hold the folder twice, and the publication can stop at that.

After publication of every release, open the public URL signed out. Play both films, try the interactions (repeat changed examples at both sizes), follow the links including the latest release through to the expected tag, and check a missing URL returns 404 with a working way home. Record the URL, time, results and any gaps in release evidence. Resolve failures before notifying film teams.

The first command prints the commit that is online: that of the last publication that succeeded. The second shows what the website lacks:

```sh
gh run list --repo robertmeisner/movie-hornbook-harness --workflow pages.yml --status success --limit 1 --json headSha --jq ".[0].headSha"
git diff --stat <that commit> main -- site docs/harbour/showcase
```

Before the first publication, **Settings**, **Pages** needs the source **GitHub Actions**. This command sets it: `gh api -X POST repos/robertmeisner/movie-hornbook-harness/pages -f build_type=workflow`. If the repository gets another name, change `<base>` in `site/404.html`, the `og:` addresses in `site/index.html`, the condition in `pages.yml` and the links.

## Keep it true

Before accepting **every release**, even if no website file changed, the coordinator records these checks in the release evidence.

1. Name the last reviewed release and the candidate commit. Read the changes since that review, including intervening releases. If a record is missing, go back to the last documented comparison. If none exists, review the whole page against the current product and release history.
2. Open the public page and the candidate. Match each new capability and changed example, limitation, link, requirement and supported version to what a visitor actually sees and can try. Check the sources below. A working latest link or HTTP response alone says nothing about coverage.
3. List gaps and their disposition. If anything needs updating, include the scoped page and source changes in the reviewed release. Run [the checks](#check-it) and exercise each changed example in a real browser at desktop and narrow phone widths. Try the controls, replay and reset where offered, and check timing, readability, keyboard access and clipping. Save browser, sizes, actions and observed results with the commit. Resolve material gaps and recheck before acceptance.
4. Otherwise record why the existing page still covers the changes and which deployment remains current. For example, a test fixture correction with unchanged instructions and examples needs no deployment. A new review exercise missing from the page needs an edit and [publication](#publish-it).

Use these comparisons as a starting point.

| When this changes | Look at |
|---|---|
| Hornbook’s version, which this repository pins | the rows of `sources.md` that begin with `hornbook:`, and the picture under “Where you see the work” |
| a workflow does something else | the steps, and “What it does not do” |
| the kinds of skills | “What is in it” |
| the supported computers or programs, the tests on a Mac | “What it needs” |
| the terms for the example films | the words under the reel, and the foot of the page |

## Make the pictures again

```sh
python docs/site/pictures/make.py <checkout of this repository> <empty scratch folder> <folder site/img>
python docs/site/pictures/app.py <address of the project in hb ui> <folder site/img>
```

The first one makes `site/share.png` too. It needs Node, FFmpeg with the filter `ass`, and Python with `playwright`, `pillow` and `numpy`. It uses no AI and no network and takes about two minutes. `film.html` draws the film. The harness’s own tools then make the rough version, the rehearsal pictures, the half-second pictures and the repair check. If the repair check finds a change outside the allowed area, the program stops.

The second one needs a project with the tasks from `tasks.json`. Its first lines say how to prepare it.
