import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const pages = ['README.md', 'AGENTS.md', 'LICENSE-FILMS.md', ...['docs', 'harness', 'samples'].flatMap(dir =>
  readdirSync(new URL(dir, root), { recursive: true }).filter(name => name.endsWith('.md')).map(name => dir + '/' + name))]
  .filter(name => !/^samples.lighthouse.local\b/.test(name)) // private working copies, which Git ignores
const text = page => readFileSync(page, 'utf8').replace(/^```[\s\S]*?^```/gm, '')
// GitHub's heading anchor: punctuation goes, spaces become hyphens.
const anchor = title => title.replace(/\]\([^)]*\)/g, '').trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-')
function leads(to) {
  const heading = decodeURIComponent(to.hash.slice(1))
  to.hash = ''
  return existsSync(to) && (!heading || [...text(to).matchAll(/^#+ (.+)$/gm)].some(([, title]) => anchor(title) === heading))
}

test('every link to a file or heading of this repository leads there', () => {
  const broken = []
  for (const name of pages) {
    const page = new URL(name, root)
    for (const [, href] of text(page).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/.test(href)) continue
      if (!leads(new URL(href, page))) broken.push(name + ' -> ' + href)
    }
  }
  assert.deepEqual(broken, [])
})

test('every link of the website to a file or heading of this repository leads there', () => {
  const links = [...readFileSync(new URL('site/index.html', root), 'utf8')
    .matchAll(/"https:\/\/github\.com\/robertmeisner\/movie-hornbook-harness(#|\/(?:blob|tree)\/main\/)([^"]+)"/g)]
    .map(([, kind, to]) => kind === '#' ? 'README.md#' + to : to)
  assert.ok(links.includes('README.md#using-it'))
  assert.deepEqual(links.filter(to => !leads(new URL(to, root))), [])
})

test('every installed film script that a page names is in the package', () => {
  const named = pages.flatMap(name => [...readFileSync(new URL(name, root), 'utf8')
    .matchAll(/\.archon\/workflows\/hornbook\/([\w/-]+\.mjs)/g)].map(([, script]) => ({ name, script })))
  assert.ok(named.some(({ script }) => script === 'film-tools.mjs'))
  assert.deepEqual(named.filter(({ script }) => !existsSync(new URL('harness/video-creator/workflows/' + script, root))), [])
  const updating = text(new URL('README.md', root)).split('## Updating')[1].split(/^## /m)[0]
  for (const agent of ['agents', 'claude']) {
    const scripts = [...updating.matchAll(/\bnode \.(agents|claude)\/skills\/([\w/-]+\.mjs)/g)]
      .filter(([, host]) => host === agent).map(([, , script]) => script)
    assert.ok(scripts.includes('physical-plausibility/reaction-exercise.mjs'), agent)
    assert.ok(scripts.includes('motion-reference-planning/video-input-exercise.mjs'), agent)
    assert.ok(scripts.includes('local-film-review/scene-board.mjs'), agent)
    assert.ok(scripts.includes('asset-production/prop-exercise.mjs'), agent)
    assert.deepEqual(scripts.filter(script => !existsSync(new URL('harness/video-creator/skills/' + script, root))), [])
  }
})
