import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const plan = JSON.parse(readFileSync(new URL('film-framework/templates/reference-plan.json', skills)))

test('a join separates editorial intent, selected evidence and production bindings', () => {
  assert.ok(plan.handoff, 'missing per-clip handoff')
  assert.equal(plan.handoff.timelineNeighbour, null)
  assert.equal(plan.handoff.storyPredecessor, null)
  assert.deepEqual(plan.handoff.unresolved, [])
  assert.equal(plan.handoff.source.outExclusive, null)
  assert.deepEqual(plan.handoff.samples, [])
  assert.equal(plan.references[0].requestPin, null)
  assert.deepEqual(plan.providerCompilation.actualBindings, [])
})

const has = tool => spawnSync(tool, ['-version'], { windowsHide: true }).status === 0
test('a fresh decode distinguishes the accepted exit from a valid later frame', {
  skip: !(has('ffmpeg') && has('ffprobe')) && 'requires FFmpeg and ffprobe'
}, async t => {
  const { exercise, compare } = await import(new URL('motion-reference-planning/cut-exercise.mjs', skills))
  const { handoff, decoded, providerCompilation, scratchBytes } = exercise()
  t.diagnostic('Temporary clip bytes: ' + scratchBytes)
  assert.deepEqual(providerCompilation.actualBindings, [])
  assert.equal(providerCompilation.actuallySuppliedSettings, null)
  assert.equal(handoff.intent, 'supplementary')
  assert.deepEqual(handoff.samples.map(f => [f.index, f.pts, f.seconds]), [[2, 2500, 0.5], [3, 2750, 0.75]])
  assert.equal(new Set(decoded.frames.map(f => f.extractionSha256)).size, 6)
  compare(handoff, decoded)
  for (const [name, change] of Object.entries({
    path: h => { h.source.path = 'copy.mkv' },
    timeBase: h => { h.source.timeBase = '1/90000' },
    pts: h => { h.samples[0].pts++ },
    count: h => { h.source.nativeFrameCount-- },
    missing: h => h.samples.shift(),
    order: h => h.samples.reverse(),
    seconds: h => { h.samples[1].seconds = 2.75 },
    extraction: h => { h.samples[1].extractionSha256 = h.samples[0].extractionSha256 },
    tail: h => { h.samples[1] = decoded.frames.at(-1) },
    retrim: h => { h.source.outExclusive = 5 }
  })) {
    const changed = structuredClone(handoff)
    change(changed)
    assert.equal(changed.source.sha256, decoded.source.sha256)
    assert.throws(() => compare(changed, decoded), assert.AssertionError, name)
  }
})
