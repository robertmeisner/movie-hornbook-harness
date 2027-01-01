import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const exercise = new URL('film-framework/procedures/multi-shot-request.md', skills)

test('prompt, independent review, readiness and provider checks lead to the same exercise', () => {
  for (const path of ['prompt-engineering/SKILL.md', 'asset-production/SKILL.md',
    'film-framework/templates/generation-readiness-checklist.md',
    'film-framework/procedures/provider-reference-preflight.md']) {
    const page = new URL(path, skills)
    const links = [...readFileSync(page, 'utf8').matchAll(/\[[^\]]+\]\(([^)]+\.md)\)/g)]
    assert.ok(links.some(([, href]) => new URL(href, page).href === exercise.href), path)
  }
  assert.ok(readFileSync(exercise, 'utf8').length)
})

test('the split preserves the reply and both joins while removing only the slot overflow', () => {
  const rows = readFileSync(exercise, 'utf8').split('\n').filter(line => line.startsWith('| '))
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
  const row = name => rows.find(([key]) => key === name).slice(1)
  const [cut, out, start, end, tail] = row('Cut').map(Number)
  assert.deepEqual([cut, out, start, end], [2000, 4000, 1700, 2250])
  assert.ok(start < cut && cut < end && end < out)
  assert.equal(tail, end - cut)
  const [touch, release, click, fade] = row('Latch').map(Number)
  assert.deepEqual([touch, release, click, fade], [3800, 3950, 3850, 4100])
  assert.ok(cut < touch && touch <= click && click < release && release < out && out < fade)

  const caps = row('Limit').map(Number)
  assert.deepEqual(caps, [3, 2, 1, 7])
  const a = ['prior room face', 'Ada:a Bo:b', 'hand']
  const b = ['room reverse', 'Bo:b', 'hand']
  for (const [name, shots] of [['A', [a]], ['B', [b]], ['A+B', [a, b]]]) {
    const union = a.map((_, i) => [...new Set(shots.flatMap(shot => shot[i].split(' ')))])
    const counts = union.map(items => items.length)
    counts.push(counts.reduce((sum, n) => sum + n))
    const excess = counts.map((n, i) => Math.max(0, n - caps[i]))
    assert.deepEqual(excess, [name === 'A+B' ? 1 : 0, 0, 0, 0])
    assert.deepEqual(row(name), [...union.map(items => items.join(' ')), counts.join('/'),
      excess[0] ? 'hold images' : 'fits'])
  }

  const clean = [String(end), b[1], b[0], 'guide', String(release), String(fade), 'allowed']
  const changes = [
    ['short', 0, String(cut), 'clipped reply'],
    ['echo', 0, [end, end].join('+'), 'duplicate reply'],
    ['mute', 1, 'none', 'missing speaker'],
    ['swap', 1, 'Bo:a', 'wrong speaker'],
    ['loss', 2, 'room', 'missing reverse'],
    ['endpoint', 3, 'first_frame', 'incompatible endpoint'],
    ['gap', 4, String(click - 10), 'unsupported click'],
    ['fade', 5, String(out), 'clipped effect'],
    ['locked', 6, 'forbidden', 'no safe fit']
  ]
  assert.deepEqual(rows.filter(([key]) => key.startsWith('Split ')), [
    ['Split clean', ...clean, 'plan'],
    ...changes.map(([name, index, value, reason]) =>
      ['Split ' + name, ...clean.with(index, value), reason])
  ])
})
