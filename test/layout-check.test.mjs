import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const planning = new URL('motion-reference-planning/', skills)

test('five working pages link directly to the shared layout check', () => {
  const target = new URL('references/layout-check.md', planning)
  for (const page of [
    'motion-reference-planning/SKILL.md',
    'shot-previsualization/clean-motion-guide.md',
    'physical-plausibility/SKILL.md',
    'prompt-engineering/SKILL.md',
    'film-framework/procedures/video-output-review.md'
  ]) {
    const source = new URL(page, skills)
    const links = readFileSync(source, 'utf8').matchAll(/\[[^\]]+\]\(([^)]+)\)/g)
    assert.ok(Array.from(links).some(([, href]) => new URL(href, source).href === target.href),
      page + ' must link to the layout check')
  }
  assert.ok(readFileSync(target, 'utf8').trim())
})

test('matched views, swept footprints and image roles fail independently', async () => {
  const { check, scene } = await import(new URL('layout-exercise.mjs', planning))
  const clean = { guide: 'match', person: 'clear', load: 'clear', images: 'match' }
  const expect = (changes, result) =>
    assert.deepEqual(check({ ...scene, ...changes }), { ...clean, ...result })

  expect({}, {})
  expect({ guide: scene.layout.map(x => -x) }, { guide: 'mirrored' })
  expect({ guide: [1, 2, 3] }, { guide: 'changed' })
  expect({ overhead: null }, { person: 'unresolved', load: 'unresolved' })
  // Post at origin. Both endpoints miss it, but the wider load crosses it.
  expect({ overhead: { from: -4, to: 2, depth: 0.8 } }, { load: 'hit' })
  expect({ overhead: { from: 4, to: -2, depth: 0 } }, { person: 'hit', load: 'hit' })
  expect({ overhead: { from: -4, to: -3, depth: 0 } }, {})

  const attachments = [...scene.attachments].reverse()
  const bindings = [...scene.bindings].reverse()
  const wording = [...scene.wording].reverse()
  const hold = { images: 'hold' }
  expect({ attachments }, hold)
  expect({ attachments, bindings }, hold)
  expect({ attachments, wording }, hold)
  expect({ attachments, bindings, wording }, {})
  expect({ attachments: attachments.slice(1), bindings: bindings.slice(1), wording: wording.slice(1) }, hold)
  expect({ attachments: Array(2).fill(attachments[0]), bindings: Array(2).fill(bindings[0]),
    wording: Array(2).fill(wording[0]) }, hold)
})
