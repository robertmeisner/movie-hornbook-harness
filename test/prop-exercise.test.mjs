import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { check, example, view } from '../harness/video-creator/skills/asset-production/prop-exercise.mjs'

test('changing only the approved master exposes every obsolete consumer', () => {
  const stale = example('old')
  assert.ok(stale.shots.A.exit.frame.svg.includes('#16598a'), 'historical exit needs the blue cover')
  assert.deepEqual(stale.shots.B.preview[0], stale.shots.A.exit.frame)
  stale.library.tied = 'tied'
  const holds = check(stale)
  for (const surface of ['gallery', 'A card', 'A note', 'A preview', 'A packet', 'A handoff']) {
    assert.ok(holds.includes(surface), 'missed stale ' + surface)
  }
  for (const field of ['note', 'preview', 'handoff']) {
    const repaired = example()
    repaired.shots.A[field] = stale.shots.A[field]
    assert.deepEqual(check(repaired), ['A ' + field])
  }
})

test('hold extra and reordered shot groups even when each shot is intact', () => {
  const data = example()
  const { A, B, C } = data.shots
  const comparison = { prompt: 'Compare', preview: data.comparison }
  const sequences = [{ comparison, A, B, C }, { C, A, B }]
  assert.deepEqual(sequences.map(shots => check({ ...data, shots })), [['shot order'], ['shot order']])
})

test('hold each wrong input or missing observation independently', () => {
  for (const [hold, change] of [
    ['A packet', d => { d.shots.A.packet[1] = d.rejected }],
    ['A packet', d => { d.shots.A.packet[0] = d.gallery.uncovered }],
    ['B preview', d => { d.shots.B.preview[0] = { ...d.rejected, id: 'exit' } }],
    ['B packet', d => { d.shots.B.packet.push(...d.comparison) }],
    ['C preview', d => d.shots.C.preview.reverse()],
    ['A packet', d => { delete d.shots.A.packet[0].parent }],
    ['A preview', d => { d.shots.A.preview[0].svg = d.rejected.svg }],
    ['A note', d => { d.shots.A.note.text = d.shots.C.note.text }],
    ['A card', d => { d.shots.A.card.caption = d.shots.B.prompt }],
    ['A prompt', d => { d.shots.A.prompt = d.shots.C.prompt }],
    ['A exit', d => { delete d.shots.A.exit.support }],
    ['B handoff', d => { delete d.shots.B.handoff }],
    ['library', d => { d.library.tied = 'old' }]
  ]) {
    const data = example()
    change(data)
    assert.deepEqual(check(data), [hold], String(change))
  }
})

test('corrected packets have ordered, distinct, digest-bound pictures', () => {
  const data = example()
  assert.deepEqual(check(data), [])
  assert.deepEqual(Object.values(data.shots).map(s => s.preview.map(p => p.id)), [
    ['tied', 'deck'], ['exit', 'tied', 'deck', 'uncovered'], ['uncovered', 'deck']
  ])
  const pictures = [...Object.values(data.gallery), data.rejected]
  assert.equal(new Set(pictures.map(p => p.svg)).size, 5)
  for (const p of pictures) {
    assert.equal(createHash('sha256').update(p.svg).digest('hex'), p.sha256)
    assert.notEqual(p.sha256, p.parent)
  }
})

test('the numbered view follows actual preview bytes, including a bad substitution', () => {
  const data = example()
  data.shots.B.preview[0] = data.rejected
  const images = [...view(data).matchAll(/base64,([^"]+)"><figcaption>(\d+)/g)]
  assert.deepEqual(images.slice(0, 8).map(([, bytes, n]) => [Number(n), Buffer.from(bytes, 'base64').toString()]),
    Object.values(data.shots).flatMap(s => s.preview.map((p, i) => [i + 1, p.svg])))
})
