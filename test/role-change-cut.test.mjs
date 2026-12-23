import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const explainer = 'explainer-storytelling/SKILL.md'
const weave = '4-weave-the-explanation-through-the-action'

// GitHub's heading anchor: punctuation goes, spaces become hyphens.
const anchor = title => title.trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-')

function section(path, id) {
  const part = readFileSync(new URL(path, skills), 'utf8').split(/^## /m).slice(1)
    .find(text => anchor(text.split('\n')[0]) === id)
  assert.ok(part, path + ' has no section #' + id)
  return part
}

function follow(path, id, to) {
  const links = [...section(path, id).matchAll(/\]\(([^)]+)\)/g)]
    .map(([, href]) => new URL(href, new URL(path, skills)).href)
  assert.ok(links.includes(new URL(to, skills).href), path + '#' + id + ' needs a link to ' + to)
  section(...to.split('#'))
}

test('the transition audit leads to the check for a cut to the people behind a result', () => {
  follow('film-framework/templates/storyboard.md', 'transition-audit', explainer + '#' + weave)
})

test('the check for that cut leads to what the viewer already knows', () => {
  follow(explainer, weave, 'film-framework/procedures/viewer-attention.md#plan-what-changes')
})
