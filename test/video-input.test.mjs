import test from 'node:test'
import assert from 'node:assert/strict'
import { exercise, matchesResize } from '../harness/video-creator/skills/motion-reference-planning/video-input-exercise.mjs'

test('full-frame doubling preserves every sample and presentation time', () => {
  const source = { width: 2, height: 2, frames: [{ ms: 0, pixels: Buffer.from([1, 2, 3, 4]) }] }
  const pixels = Buffer.from([1, 1, 2, 2, 1, 1, 2, 2, 3, 3, 4, 4, 3, 3, 4, 4])
  const copy = { width: 4, height: 4, frames: [{ ms: 0, pixels }] }
  assert.equal(matchesResize(source, copy), true)
  pixels[14] = 3
  assert.equal(matchesResize(source, copy), false)
})

test('only eligible, correctly bound guides reach the fake once', () => {
  const rows = exercise()
  assert.equal(rows.small.output, '3840x2160')
  assert.equal(rows.small.pixels, 100000)
  assert.equal(rows.boundary.pixels, 400000)
  assert.deepEqual(rows.swap.timesMs, [0, 40, 80, 120])
  assert.deepEqual(rows.drift.timesMs, [0, 40, 81, 120])
  for (const [name, reason] of Object.entries({
    small: 'below minimum', missing: 'unknown rule', swap: 'sequence', drop: 'sequence',
    drift: 'sequence', stale: 'binding', reordered: 'binding'
  })) {
    assert.equal(rows[name].decision, reason, name)
    assert.equal(rows[name].creates, 0, name)
  }
  for (const [name, decision, http, lookups] of [
    ['boundary', 'review output', 202, ['job-7']],
    ['failed', 'stop', 202, []],
    ['timeout', 'pending', null, ['job-7']],
    ['noId', 'pending', null, []],
    ['ambiguous', 'pending', null, []]
  ]) {
    const row = rows[name]
    assert.equal(row.creates, 1, name)
    assert.equal(row.decision, decision, name)
    assert.equal(row.http, http, name)
    assert.deepEqual(row.lookups, lookups, name)
    assert.equal(row.charge, 'unknown', name)
    assert.equal(row.accepted, false, name)
  }
  assert.equal(rows.failed.state, 'failed')
})
