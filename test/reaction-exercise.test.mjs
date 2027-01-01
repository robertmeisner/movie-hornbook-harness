import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const cases = new URL('physical-plausibility/contact-cases.md', skills)
const script = new URL('reaction-exercise.mjs', cases)

test('three routes reach the same direction, timing choices and review record', () => {
  for (const route of ['prompt-engineering/SKILL.md', 'physical-plausibility/SKILL.md',
    'film-framework/procedures/video-output-review.md']) {
    const page = new URL(route, skills)
    const links = [...readFileSync(page, 'utf8').matchAll(/\]\(([^)]+)\)/g)]
    assert.ok(links.some(([, href]) => new URL(href, page).href === cases.href + '#the-signal'), route)
  }
  const example = readFileSync(cases, 'utf8').split('## The signal')[1]
  assert.match(example, /\]\(reaction-exercise\.mjs\)/)
  assert.match(example, /bell.*grip.*“Clear\.”.*second bell/i)
  assert.match(example, /glance before.*glance during.*keep/i)
  assert.match(example, /before the first bell.*repair/i)
  assert.match(example, /Guide.*normal speed.*approach.*release/i)
  assert.match(example, /Finished take.*Observation.*Director.*keep/i)
})

test('one pose leaves both causes possible until approach and release are visible', async () => {
  assert.ok(existsSync(script), 'physical skill must ship the offline exercise')
  const { sequences } = await import(script)
  const { A, B } = sequences
  const pose = { hand: 'grip', screen: 'low', catch: 'open', spring: 'free', signal: 'hidden' }
  for (const frames of [A, B]) {
    assert.deepEqual(frames[(frames.length - 1) / 2], pose)
    assert.deepEqual(frames.map(f => f.signal),
      frames.map(f => f.screen === 'top' ? 'visible' : 'hidden'))
    for (const frame of frames) assert.deepEqual(Object.keys(frame).sort(), Object.keys(pose).sort())
  }
  const motion = frames => frames.map(f => [f.hand, f.screen, f.catch, f.spring].join(' '))
  assert.deepEqual(motion(A), [
    'aside top shut free', 'aside top open free', 'aside midway open free', 'reaching low open free',
    'grip low open free', 'grip midway open free', 'grip top open free', 'grip top shut free', 'aside top shut free'
  ])
  assert.deepEqual(motion(B), [
    'aside top shut free', 'grip top shut free', 'grip top open free', 'grip midway open free',
    'grip low open free', 'grip bottom open compressed', 'aside bottom open compressed',
    'aside midway open free', 'aside top shut free'
  ])
  const run = (...args) => execFileSync(process.execPath, [fileURLToPath(script), ...args], { encoding: 'utf8' })
  const blind = run()
  assert.deepEqual(JSON.parse(blind), sequences)
  const revealed = run('--reveal')
  assert.ok(revealed.startsWith(blind))
  assert.match(revealed.slice(blind.length), /A:.*screen.*hand.*lifts.*solves.*\s+B:.*hand.*pulls.*release.*spring.*rebounds/i)
})
