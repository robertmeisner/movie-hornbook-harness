import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const findings = new URL('film-framework/procedures/viewer-findings.md', skills)

test('viewer feedback reaches the same investigation from both roles and the review skills', () => {
  for (const path of ['film-framework/roles/project-manager.md', 'film-framework/roles/independent-reviewer.md',
    'local-film-review/SKILL.md', 'independent-review/SKILL.md', 'situational-continuity/SKILL.md',
    'film-framework/procedures/viewer-attention.md']) {
    const page = new URL(path, skills)
    const links = [...readFileSync(page, 'utf8').matchAll(/\]\(([^)#]+)/g)]
    assert.ok(links.some(([, href]) => new URL(href, page).href === findings.href), path)
  }
})

test('whoever writes, cuts or reviews a film is led to its list of protected lore', () => {
  const lore = new URL('film-framework/procedures/protected-lore.md', skills)
  const guide = readFileSync(lore, 'utf8')
  const closure = guide.split('## The finding stays, the remedy changes')[1].split('## Who decides')[0]
  assert.match(closure, /\[.+?\]\(#who-decides\).*remove.*replace.*revised cut/i)
  assert.match(closure, /remaining.*\[.+?\]\(viewer-findings\.md\)/i)
  for (const path of ['canon-and-script/SKILL.md', 'edit-and-conform/SKILL.md', 'independent-review/SKILL.md',
    'film-framework/procedures/viewer-findings.md', 'film-framework/procedures/viewer-attention.md',
    'film-framework/templates/WORLD.md', 'film-framework/templates/screenplay.md',
    'film-framework/roles/lore-steward.md']) {
    const page = new URL(path, skills)
    const links = [...readFileSync(page, 'utf8').matchAll(/\]\(([^)#]+)/g)]
    assert.ok(links.some(([, href]) => new URL(href, page).href === lore.href), path)
  }
})

test('worked decisions follow the evidence available for that symptom and cut', () => {
  const cases = readFileSync(findings, 'utf8').split(/\r?\n/).filter(line => line.startsWith('| '))
    .slice(1).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
  function check(name, target, viewed, evidence, result) {
    const rows = cases.filter(([id]) => id === name)
    assert.equal(rows.length, 1, name)
    const [, pin, checked, basis, decision] = rows[0]
    assert.deepEqual([pin, checked, decision], [target, viewed, result], name)
    const facts = basis.split(',').map(value => value.trim())
    assert.deepEqual(facts.sort(), evidence.sort(), name)
  }
  check('Token', 'A 06', 'A 00–12', ['token named=09', 'retell=all', 'prior account=none'], 'Open')
  check('Token retry', 'A 06', 'A 00–06', ['viewer=fresh', 'first answer=token', 'cue=slot fit'], 'Verified reading')
  check('Transfer', 'A 15', 'A 14–16', ['key=left→hidden→right', 'R1=lost', 'R2=plausible', 'contact=unknown'], 'Open')
  check('Feet', 'A 21', 'B 20–22', ['clearance=yes', 'A overlap=yes', 'camera=reframed',
    'reviewer=fresh', 'gap=yes', 'joins=2/2'], 'Closed')
  check('Fold', 'A 21', 'B 20–22', ['map=opens', 'visible force=no'], 'Open')
  check('Latch', 'A 30', 'C 31–33', ['edit=alternate', 'release=yes', 'A pull=missing'], 'Open')
  check('Latch repair', 'A 30', 'D 30–32', ['edit=mapped', 'reviewer=fresh', 'pull=restored',
    'release=31', 'joins=2/2', 'regressions=0'], 'Closed')
  check('Falling cup', 'A 36', 'A 00–38', ['viewed=playback', 'sound=not heard', 'order=3/3', 'unprompted cause=1/3',
    'cause not mentioned=2/3', 'cause after reading "[door slams]"=3/3', 'intention=not asked'], 'Open')
  check('Falling cup repair', 'A 36', 'D 00–38', ['edit=mapped', 'reviewer=fresh', 'separate viewer=fresh',
    'final mix=heard', 'unprompted cause=slam', 'joins=2/2', 'regressions=0'], 'Closed')
})
