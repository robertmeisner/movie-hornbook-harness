import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const read = path => readFileSync(new URL(path, skills), 'utf8')
const anchor = title => title.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replaceAll(' ', '-')

const page = 'film-framework/procedures/owner-viewing.md'
const sections = path => read(path).split(/^## /m).slice(1)
  .map(text => ({ id: anchor(text.split(/\r?\n/)[0]), text }))

function follow(from, text, to) {
  const target = new URL(to, skills)
  const links = [...text.matchAll(/\]\(([^)]+)\)/g)].map(([, href]) => new URL(href, new URL(from, skills)).href)
  assert.ok(links.includes(target.href), from + ' needs a link to ' + to)
  const [path, id] = to.split('#')
  assert.ok(sections(path).some(s => s.id === id), 'Missing section ' + to)
}

test('every page that starts a new film leads to the first look, and the first look to how it is made', () => {
  for (const from of ['film-framework/SKILL.md', 'production-intake/SKILL.md',
    'film-framework/procedures/production-cycle.md', 'film-framework/procedures/new-film.md',
    'coded-graphics/explainer.md']) follow(from, read(from), page + '#the-first-look')
  const look = sections(page).find(s => s.id === 'the-first-look')
  follow(page, look.text, 'shot-previsualization/SKILL.md#3-show-the-cheapest-useful-version-first')
})

test('every guide that renders a cut or a coded shot again leads to the questions before a delivery render', () => {
  const assembled = 'film-framework/procedures/assembled-cut-review.md'
  follow(assembled, read(assembled), 'film-framework/procedures/light-copy.md#checks-on-a-light-copy')
  assert.match(read(assembled), /new repository folder for each delivery export/)
  assert.match(read(assembled), /After every new delivery export.*review.*exact file/)
  for (const from of [page, 'edit-and-conform/SKILL.md', 'release-delivery/SKILL.md',
    'film-framework/procedures/production-cycle.md', 'film-framework/procedures/README.md',
    'coded-graphics/SKILL.md', 'coded-graphics/explainer.md'])
    follow(from, read(from), 'film-framework/procedures/light-copy.md#three-questions-before-a-delivery-render')
})

test('the screenplay handoff leads to the first reading check', () => {
  const guide = 'canon-and-script/SKILL.md#check-a-first-reading'
  for (const from of ['canon-and-script/SKILL.md', 'film-framework/roles/screenwriter.md',
    'film-framework/templates/screenplay.md', 'film-framework/templates/review.md'])
    follow(from, read(from), 'film-framework/procedures/viewer-attention.md#check-what-the-agent-received')
  for (const path of ['roles/screenwriter.md', 'templates/screenplay.md', 'templates/review.md',
    'procedures/viewer-attention.md']) follow('film-framework/' + path, read('film-framework/' + path), guide)
})

test('the production plan shows the owner the story before its locks are set', () => {
  const { steps } = JSON.parse(read('film-framework/workflows/registry.json'))
    .workflows.find(w => w.id === 'film-production')
  assert.ok(steps.find(s => s.id === 'screenplay').outputs.includes('first-read-status'))
  const needs = id => steps.find(s => s.id === id)?.needs.toSorted()
  assert.deepEqual(needs('owner-first-look'), ['timed-read-animatic'])
  assert.deepEqual(needs('continuity-bible'), ['owner-first-look', 'timed-read-animatic'])
})
