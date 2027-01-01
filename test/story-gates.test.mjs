import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('switch coverage follows delivered frames and keeps one first reaction per viewer', async () => {
  const guide = new URL('../harness/video-creator/skills/independent-review/SKILL.md', import.meta.url)
  const link = readFileSync(guide, 'utf8').match(/\]\((coverage\.mjs)\)/)
  assert.ok(link, 'reviewers need a runnable coverage example')
  const { coverage, example } = await import(new URL(link[1], guide))
  const [miss, hit, revisit] = example.responses
  const check = (...responses) => coverage({ ...example, responses })
  const report = coverage(example)
  assert.deepEqual(report.contact, [5, 6, 7])
  assert.deepEqual(report.generated, [0, 5, 6, 7, 12, 24])
  assert.equal(report.normalSpeed, 'open')
  assert.deepEqual(report.viewers, [
    { viewer: 'A', first: { delivered: [0, 12, 24], overlap: [], verdict: 'inferred' },
      revisit: { delivered: [4, 5, 6, 7, 8], overlap: [5, 6, 7], verdict: 'seen' } },
    { viewer: 'B', first: { delivered: [0, 6, 12, 24], overlap: [6], verdict: 'seen' } }
  ])
  assert.equal(check(miss, { ...hit, verdict: 'unclear' }).viewers[1].first.verdict, 'unclear')
  assert.throws(() => check({ ...miss, verdict: 'seen' }, hit), /undelivered/)
  assert.throws(() => check(miss, revisit, hit), /first reactions/)
  assert.throws(() => check(miss, hit, { ...hit, verdict: 'unclear' }), /duplicate/)
  assert.throws(() => check(miss, hit, revisit, revisit), /duplicate/)
  assert.throws(() => check(miss, hit, { ...revisit, viewer: 'C' }), /viewer/)
  assert.throws(() => check(miss, { ...hit, cut: 'other' }), /cut/)
  assert.throws(() => check(miss, { ...hit, delivered: [6.5] }), /frame/)
})
