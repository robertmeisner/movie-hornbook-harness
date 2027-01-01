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

test('a click, a turn and a caption follow the trimmed take or stay unresolved', () => {
  const guide = readFileSync(new URL('../harness/video-creator/skills/local-film-review/review.md', import.meta.url), 'utf8')
  const section = guide.split('### Follow a click through a trim\n')[1]?.split('\n#')[0] ?? ''
  const rows = section.split('\n').filter(line => line.startsWith('| '))
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
  // Independent cut data in frames: the measured take, where the shot starts in the cut, what each cut plays.
  const measured = { take: 'take 1', length: 120, click: [30, 34], turn: [54, 66] }
  const caption = { afterClick: 6, length: 36 }
  const shotStart = 100
  const range = ([from, to]) => `[${from}, ${to})`
  for (const [cut, take, from, to] of [
    ['first cut', 'take 1', 20, 92], ['shorter, both kept', 'take 1', 26, 80],
    ['shorter, click lost', 'take 1', 36, 92], ['new take', 'take 2']
  ]) {
    const known = take === measured.take
    const place = ([start, end]) => known && from <= start && end <= to
      ? [start, end].map(frame => shotStart + frame - from) : null
    const click = place(measured.click)
    const turn = place(measured.turn)
    const text = click && [click[0] + caption.afterClick, click[0] + caption.afterClick + caption.length]
    assert.deepEqual(rows.find(([name]) => name === cut)?.slice(1), [
      known ? `${take} ${range([from, to])}` : `${take}, not measured`,
      ...[click, turn, text].map(event => event ? range(event) : 'unresolved'),
      known ? `${from} and ${measured.length - to}` : 'unresolved'
    ], cut)
  }
})
