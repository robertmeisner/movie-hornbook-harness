import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const read = url => readFileSync(url, 'utf8')
const cases = new URL('physical-plausibility/contact-cases.md', skills)

test('both physical checks lead to the same contact examples and neighbouring scene review', () => {
  for (const path of ['physical-plausibility/SKILL.md', 'film-framework/procedures/physical-plausibility.md']) {
    const page = new URL(path, skills)
    const links = [...read(page).matchAll(/\]\(([^)]+)\)/g)].map(([, link]) => new URL(link, page).href)
    for (const target of [cases, new URL('situational-continuity/SKILL.md', skills)]) {
      assert.ok(links.includes(target.href), path + ' missing ' + target.pathname.split('/').slice(-2).join('/'))
    }
  }
})

test('worked decisions follow observed order and clearance, including the step after release', () => {
  const rows = new Map(read(cases).split(/\r?\n/).filter(line => line.startsWith('| ')).map(line => {
    const [name, evidence, decision] = line.split('|').slice(1).map(cell => cell.trim())
    return [name, { evidence, decision }]
  }))
  for (const [name, facts, decision] of [
    ['Return', /10.*takeoff.*airborne.*landing.*14/i, 'PASS'],
    ['Push', /12.*moves.*3 cm.*14.*contact/i, 'FAIL'],
    ['Push repair', /14.*contact.*still.*15.*moves/i, 'PASS'],
    ['Obstruction', /12.*hidden/i, 'UNCERTAIN'],
    ['Turn', /6 cm.*fold 26.*tail 28/i, 'FAIL'],
    ['Turn repair', /6 cm.*tail 28.*fold 29/i, 'PASS'],
    ['Pin', /stationary.*clear.*travel/i, 'PASS'],
    ['Release', /36.*37.*snap/i, 'FAIL'],
    ['Recovery', /36.*37.*38.*step/i, 'PASS']
  ]) {
    const row = rows.get(name)
    assert.ok(row, name)
    assert.match(row.evidence, facts, name)
    assert.equal(row.decision.split(' ')[0], decision, name)
  }
  for (const [name, intersects] of [['Snag', true], ['Clear', false]]) {
    const { evidence, decision } = rows.get(name)
    const [, sole, cloth] = evidence.match(/24.*sole (\d+) mm.*cloth (\d+) mm/)
    const gap = Number(sole) - Number(cloth)
    assert.ok(intersects ? gap < 0 : gap > 0, name)
    assert.equal(decision, (intersects ? 'FAIL' : 'PASS') + ' ' + gap + ' mm')
  }
})
