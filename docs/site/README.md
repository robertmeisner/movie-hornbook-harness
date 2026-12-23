# The project’s website

<https://robertmeisner.github.io/movie-hornbook-harness/> explains Movie Harness to people who have never heard of it, and plays the reel “Bring them home”. It is one page of plain HTML and CSS, without a build step and without requests to other servers. It names no version. Robert Meisner decided on 2026-12-23 that it goes online. This page is for the maintainers.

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

Run `node --test test/site.test.mjs`. It fails when

- a link inside the page or a picture leads nowhere, a file is not used, or the folder is too large
- the page asks another server for something
- a picture or a film has no words for people who cannot see it
- the first message differs from the one in the README
- words that prove a statement no longer stand in the file that [`sources.md`](sources.md) names. Then compare the page with the new words, and correct the page where it is wrong and the row in `sources.md`.
- a row of `sources.md` has more or fewer than three cells, for example because the quoted words hold a vertical bar. Quote other words then.
- this repository pins another Hornbook version than the one that `sources.md` names. Then compare the rows that begin with `hornbook:` with the new version, and name it there.

Links inside the site are relative, because it lives under `/movie-hornbook-harness/`. There are two exceptions: the `og:` addresses, which the preview picture needs, and the way back on the 404 page.

## Publish it

A release alone does not change the website. When a release changes `site/`, the reel or its poster, start the workflow once the release is on GitHub:

```sh
gh workflow run pages.yml --repo robertmeisner/movie-hornbook-harness --ref main
```

When the run has ended, open the website without signing in, play both films and open an address that does not exist. If the run has failed, correct the cause and start a new one. Do not choose **Re-run all jobs**: the same run would then hold the folder twice, and the publication can stop at that.

The first command prints the commit that is online: that of the last publication that succeeded. The second shows what the website lacks:

```sh
gh run list --repo robertmeisner/movie-hornbook-harness --workflow pages.yml --status success --limit 1 --json headSha --jq ".[0].headSha"
git diff --stat <that commit> main -- site docs/harbour/showcase
```

Before the first publication, **Settings**, **Pages** needs the source **GitHub Actions**. This command sets it: `gh api -X POST repos/robertmeisner/movie-hornbook-harness/pages -f build_type=workflow`. If the repository gets another name, change `<base>` in `site/404.html`, the `og:` addresses in `site/index.html`, the condition in `pages.yml` and the links.

## Keep it true

The test sees only words that are gone. Look at the page yourself when one of these changes:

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
