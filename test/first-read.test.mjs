import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { check, fingerprint, viewerLine } from '../harness/video-creator/skills/canon-and-script/first-read.mjs'

const script = { title: 'The bell', lines: [
  { speaker: 'secret', name: '', words: 'Who rang?', reveals: [] },
  { speaker: 'keeper', name: 'Jo', words: 'I did.', reveals: ['Jo learns someone heard the bell.'] }
] }
const exposure = { handoff: 'no', rememberedAnswer: 'no', revealingInstructions: 'no', priorCut: 'no' }
const receipt = {
  exposure,
  id: 'a', reader: 'r1', script: fingerprint(script), kind: 'first-read', source: 'agent',
  context: 'unbriefed', answers: ['Someone asks about a bell.', 'Jo claims responsibility.'],
  firstUnclear: { line: 1, gap: 'I cannot tell who is asking.' }
}
const pending = result => assert.equal(result.status, 'pending', JSON.stringify(result))

test('recheck the original receipt against the current ordered script and reveals', () => {
  const valid = check(script, [receipt], 'a')
  assert.equal(valid.status, 'recorded')
  assert.equal(valid.evidence, 'agent prediction')
  assert.deepEqual(valid.firstUnclear, receipt.firstUnclear)
  assert.deepEqual(check(script, [receipt], 'a'), valid)
  for (const change of [
    s => s.title = '', s => s.lines.reverse(), s => s.lines[0].words += ' ',
    s => s.lines[1].speaker = 'friend', s => s.lines[0].name = 'Cal',
    s => s.lines[1].reveals.push('Jo learns why.')
  ]) {
    const next = structuredClone(script)
    change(next)
    pending(check(next, [receipt], 'a'))
  }
})

test('prior exposure includes partial attempts, across revisions and within one revision', () => {
  const next = { ...script, title: 'The tower' }
  const b = { ...receipt, id: 'b', script: fingerprint(next), source: 'human', firstUnclear: 'none' }
  pending(check(next, [receipt, b], 'b'))
  const partial = { ...b, id: 'p', answers: ['A question.'] }
  pending(check(next, [partial, b], 'b'))
  const fresh = { ...b, reader: 'r2' }
  const legacy = { ...receipt }
  delete legacy.exposure
  pending(check(next, [legacy, b], 'b'))
  assert.equal(check(next, [legacy, fresh], 'b').status, 'recorded')
  const informed = { ...fresh, id: 'c', kind: 'informed', context: 'briefed', reason: 'Compare pacing',
    exposure: { ...exposure, priorCut: 'yes' } }
  const history = [receipt, partial, fresh, informed]
  const result = check(next, history, 'b')
  assert.equal(result.status, 'recorded')
  assert.equal(result.evidence, 'human response')
  assert.equal(result.firstUnclear, 'none')
  assert.deepEqual(check(next, history, 'b'), result)
  pending(check(next, history, 'c'))
  assert.match(check(next, history, 'c').reason, /Compare pacing/)
  assert.match(check(next, [{ ...informed, reason: ' ' }], 'c').reason, /reason/)
  const outcomes = Object.keys(exposure).map((key, i) => {
    const agent = { ...receipt, reader: 'new-' + i, assignment: 'Read one line at a time.',
      exposure: { ...exposure, [key]: 'yes' } }
    return check(script, [agent], 'a').status
  })
  assert.deepEqual(outcomes, ['pending', 'pending', 'pending', 'pending'])
})

test('missing, ambiguous and non-first evidence leaves a draft pending', () => {
  pending(check(script, [], 'a'))
  pending(check(script, [receipt, receipt], 'a'))
  for (const patch of [
    { context: 'briefed' }, { context: 'inherited' }, { context: 'unknown' }, { context: undefined },
    { reader: '' }, { source: 'unknown' }, { kind: 'first-watch' }, { kind: 'technical' },
    { answers: ['partial'] }, { answers: [' ', 'answer'] }, { firstUnclear: null },
    { firstUnclear: { line: 3, gap: 'Missing line' } }, { firstUnclear: { line: 1, gap: '' } }
  ]) pending(check(script, [{ ...receipt, ...patch }], 'a'))
  const absent = { ...receipt }
  delete absent.exposure
  const incomplete = { ...exposure }
  delete incomplete.handoff
  const invalid = [incomplete, { ...exposure, priorCut: 'unknown' }, { ...exposure, handoff: 'invalid' },
    null, ['no', 'no', 'no', 'no'], { ...exposure, extra: 'invalid' }]
  const rows = [absent, ...invalid.map(exposure => ({ ...receipt, exposure }))]
  assert.deepEqual(rows.map(row => check(script, [row], 'a')), rows.map(() => ({
    status: 'pending', reason: 'Need four explicit no answers about prior exposure.'
  })))
})

test('the installed file works alone and only shows the requested viewer input', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'first-read-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  copyFileSync(new URL('../harness/video-creator/skills/canon-and-script/first-read.mjs', import.meta.url),
    join(cwd, 'first-read.mjs'))
  const guide = readFileSync(new URL('../harness/video-creator/skills/canon-and-script/SKILL.md',
    import.meta.url), 'utf8')
  const [example, history] = [...guide.matchAll(/```json\r?\n([^]*?)```/g)].map(match => match[1])
  writeFileSync(join(cwd, 'script.json'), example)
  writeFileSync(join(cwd, 'history.json'), history)
  function run(...args) {
    const { status, stdout, stderr } = spawnSync(process.execPath, ['first-read.mjs', 'script.json', ...args],
      { cwd, encoding: 'utf8' })
    assert.equal(status, 0, stdout + stderr)
    return JSON.parse(stdout)
  }
  assert.deepEqual(run('line', '1'), { title: 'The bell', words: 'Who rang?' })
  assert.deepEqual(viewerLine(script, 2), { name: 'Jo', words: 'I did.' })
  assert.equal(run().script, receipt.script)
  assert.deepEqual(run('history.json', 'a'), check(script, [receipt], 'a'))
  const original = JSON.parse(history)
  delete original[0].exposure
  writeFileSync(join(cwd, 'history.json'), JSON.stringify(original))
  const incomplete = spawnSync(process.execPath, ['first-read.mjs', 'script.json', 'history.json', 'a'],
    { cwd, encoding: 'utf8' })
  assert.equal(incomplete.status, 1, incomplete.stdout + incomplete.stderr)
  pending(JSON.parse(incomplete.stdout))
  const missing = spawnSync(process.execPath, ['first-read.mjs', 'script.json', 'missing.json', 'a'],
    { cwd, encoding: 'utf8' })
  assert.equal(missing.status, 1)
  pending(JSON.parse(missing.stdout))
})
