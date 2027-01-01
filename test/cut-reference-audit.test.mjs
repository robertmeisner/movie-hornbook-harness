import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const audit = new URL('motion-reference-planning/references/cut-reference-audit.md', skills)

function checkRoute(route) {
  const page = new URL(route, skills)
  const links = [...readFileSync(page, 'utf8').matchAll(/\]\(([^)]+\.md)\)/g)]
  assert.ok(links.some(([, link]) => new URL(link, page).href === audit.href), route)
}

function exerciseRows() {
  return readFileSync(audit, 'utf8').split('\n').filter(line => line.startsWith('| '))
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
}

test('library conflict exercise holds each stale dependency after a picture change', () => {
  checkRoute('film-framework/procedures/film-library.md')
  const rows = exerciseRows().filter(([stage]) => stage.startsWith('Clapper '))
  assert.deepEqual(rows.map(([stage]) => stage),
    ['Clapper picture', 'Clapper transfer', 'Clapper line', 'Clapper lookup'])
  for (const [i, [, picture, transfer, line, lookup, result]] of rows.entries()) {
    assert.equal(picture, 'Wood2')
    assert.equal(transfer, i < 1 ? 'hidden' : 'Take3')
    assert.equal(line, i < 2 ? 'Line4' : 'Line5')
    assert.equal(lookup, i < 3 ? 'Bell1' : picture)
    assert.equal(result, transfer === 'hidden' ||
      line !== 'Line5' || lookup !== picture ? 'hold' : 'clear')
  }
})

test('planning, authority and World share a replay exercise with scoped decisions', () => {
  for (const route of ['motion-reference-planning/SKILL.md',
    'film-framework/procedures/reference-authority-and-transitions.md', 'local-film-review/SKILL.md']) {
    checkRoute(route)
  }
  const rows = exerciseRows()
  let prior = []
  for (const [cut, order] of [['C1', 'AILRB'], ['C2', 'ALRB'], ['C3', 'ALB']]) {
    const joins = [...order.slice(1)].map((id, i) => order[i] + id)
    const uses = [...order].filter(id => id === 'I' || id === 'R')
    assert.deepEqual(rows.filter(row => row[0] === cut), [[cut, order,
      uses.length ? 'Loose-1' : 'Loose-1 retired', uses.join(' ') || 'none',
      prior.filter(pair => !joins.includes(pair)).join(' ') || 'none',
      joins.filter(pair => !prior.includes(pair)).join(' ')]])
    prior = joins
  }

  for (const [view, ...grades] of [
    ['Twin mount', 'pass', 'pass', 'pass', 'pass', 'eligible'],
    ['Single mount', 'pass', 'fail', 'fail', 'pass', 'hold'],
    ['Review sketch', 'unknown', 'pass', 'unknown', 'unknown', 'hold']
  ]) {
    assert.deepEqual(rows.filter(row => row[0] === view), [[view, ...grades]])
  }
})
