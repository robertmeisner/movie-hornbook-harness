import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

test('private screening routes to a guide with a consistent fictional cut and no app', () => {
  const registry = new URL('../harness/video-creator/skills/film-framework/skills-registry.json', import.meta.url)
  const { skills } = JSON.parse(readFileSync(registry))
  const route = skills.find(s => s.id === 'local-film-review')
  assert.ok(route, 'private screening is missing from the skill registry')
  assert.equal(route.file, '../local-film-review/SKILL.md')
  const guide = new URL(route.file, registry)
  assert.deepEqual(readdirSync(new URL('.', guide)).sort(), ['SKILL.md', 'example.json', 'review.md', 'scenarios.md', 'scene-board.md', 'scene-board.mjs'])
  const { current, earlier, pin, assembled } = JSON.parse(readFileSync(new URL('example.json', guide)))
  const duration = parts => parts.reduce((sum, p) => sum + p.out - p.in, 0)
  const index = current.findIndex(p => p.id === pin.id)
  assert.ok(index > 0)
  const part = current[index]
  assert.equal(part.source, pin.source)
  assert.equal(part.revision, pin.revision)
  assert.ok(pin.local >= 0 && pin.local < part.out - part.in)
  assert.equal(part.in + pin.local, pin.sourceTime)
  assert.equal(duration(current.slice(0, index)) + pin.local, pin.elapsed)
  assert.equal(duration(current) - assembled, 1)
  const chapter = parts => parts.filter(p => p.chapter === part.chapter)
  assert.equal(pin.elapsed * duration(chapter(earlier)) / duration(chapter(current)), 9)
  assert.ok(!earlier.some(p => p.chapter === current.at(-1).chapter))

  assert.match(readFileSync(guide, 'utf8'), /\]\(scenarios\.md\)/)
  const exercises = readFileSync(new URL('scenarios.md', guide), 'utf8').split(/^## \d+\. /m).slice(1)
  assert.equal(exercises.length, 6)
  const viewing = exercises[4]
  assert.match(viewing, /\[first-watch checks\]\(review\.md\)/)
  const decisions = viewing.split('\n').filter(line => line.startsWith('| ')).map(line =>
    line.split('|').slice(1, 4).map(cell => cell.trim()))
  for (const [requests, served, order] of [
    ['1,3,2,3', '1,2,3', 'In order'],
    ['1,3,2,3', '1,3,2,3', 'Exclude'],
    ['1,2,3', '1, pause, resume, 2,3', 'In order'],
    ['1,2,3', '1,?,3', 'Unverified'],
    ['1,2,3', 'A1,B2,B3', 'Exclude']
  ]) {
    const row = decisions.find(([request, delivery]) => request === requests && delivery === served)
    assert.equal(row?.[2], order, `requests ${requests}, served ${served}`)
  }
})

test('fractional cut distinguishes the rounded seek from the first incoming picture', () => {
  const file = new URL('../harness/video-creator/skills/local-film-review/example.json', import.meta.url)
  const { boundary } = JSON.parse(readFileSync(file))
  assert.ok(boundary, 'missing fractional cut probes')
  const { rounded, inside, variable } = boundary
  const cut = 17741 / 24
  assert.equal(rounded, 739.208333)
  assert.ok(17740 / 24 <= rounded && rounded < cut)
  assert.ok(cut < inside && inside < 17742 / 24)

  const { originMs, ptsMs, seekMs } = variable
  const [previous, start, end] = ptsMs.map(t => t - originMs)
  assert.deepEqual([previous, start, end], [0, 40, 48])
  assert.ok(start < seekMs && seekMs < end)
  assert.ok(start + 1000 / 48 >= end, 'half a nominal 24 fps frame skips the target')
})
