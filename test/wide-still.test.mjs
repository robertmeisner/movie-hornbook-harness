import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const guide = new URL('motion-reference-planning/references/wide-still.md', skills)

test('planning and review lead to the same wide still exercise', () => {
  for (const route of ['motion-reference-planning/SKILL.md', 'independent-review/SKILL.md',
    'physical-plausibility/SKILL.md', 'film-framework/procedures/reference-authority-and-transitions.md']) {
    const page = new URL(route, skills)
    const links = [...readFileSync(page, 'utf8').matchAll(/\]\(([^)]+\.md)\)/g)]
    assert.ok(links.some(([, link]) => new URL(link, page).href === guide.href), route)
  }
})

test('only the camera can shorten the projected reach without changing the toy', () => {
  const rows = readFileSync(guide, 'utf8').split('\n').filter(line => /^\| [ABCD] \|/.test(line))
  assert.deepEqual(rows.map(line => line.split('|')[1].trim()), ['A', 'B', 'C', 'D'])
  for (const line of rows) {
    const [id, ...cells] = line.split('|').slice(1, -1).map(cell => cell.trim())
    const verdict = cells.pop()
    const [arm, leg, near, cos, sin, reach] = cells.map(Number)
    const short = id === 'B'
    const crossing = id === 'C'
    const turned = id === 'D'
    assert.deepEqual([arm, leg], short ? [2, 2] : [4, 5])
    assert.equal((leg + 3 + 2) / 2, short ? 3.5 : 5)
    assert.equal(near, crossing ? -0.5 : 2)
    assert.ok(near + 1 > 0) // Even the straddling pad has its centre inside.
    assert.deepEqual([cos, sin], turned ? [0.8, 0.6] : [1, 0])
    assert.equal(reach, Math.round(400 * cos * arm / (20 + sin * arm)))
    assert.equal(verdict, short ? 'reject body' : crossing ? 'reject placement' : 'accept')
  }
})
