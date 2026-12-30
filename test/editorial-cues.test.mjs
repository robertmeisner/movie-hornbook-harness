import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('repeated cards follow measured joins only on matching footage', () => {
  const brief = new URL('../harness/video-creator/skills/local-film-review/review.md', import.meta.url)
  const rows = readFileSync(brief, 'utf8').split('\n').filter(line => line.startsWith('| '))
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
  const cues = rows.filter(([id]) => id.startsWith('card-'))
  assert.equal(cues.length, 2, 'expected both card occurrences in the review brief')
  assert.deepEqual(cues, [
    ['card-1', 'A', 'a2', '[1, 3)', 'PRESENT DAY'],
    ['card-2', 'C', 'c3', '[1, 3)', 'PRESENT DAY']
  ])
  // Independent measurements in seconds, with a two-second extension to B.
  const original = { A: [0, 4, 'a2'], B: [4, 8, 'b1'], C: [8, 12, 'c3'] }
  const recut = { ...original, B: [4, 10, 'b2'], C: [10, 14, 'c3'] }
  for (const [cut, assembly] of [
    ['v1', original], ['v2', recut], ['v1 again', original],
    ['missing', { ...recut, C: undefined }],
    ['changed', { ...recut, C: [10, 14, 'c4'] }],
    ['short', { ...recut, C: [10, 12, 'c3'] }]
  ]) {
    const expected = cues.map(([, part, digest, local]) => {
      const [start, end, media] = assembly[part] ?? []
      const [from, to] = local.slice(1, -1).split(', ').map(Number)
      return media === digest && start + to <= end
        ? `[${start + from}, ${start + to})` : 'unresolved'
    })
    assert.deepEqual(rows.find(([name]) => name === cut)?.slice(1), expected, cut)
  }
})
