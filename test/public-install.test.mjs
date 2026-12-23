import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readmeSteps, upstreamTag, verifyBuild } from './check-public-install.mjs'

test('the public film check follows a stable 0.12 release and verifies its commit', () => {
  const sha = 'a'.repeat(40)
  const target = 'b'.repeat(40)
  const refs = [
    sha + '\trefs/tags/0.12.9',
    sha + '\trefs/tags/v0.12.10',
    target + '\trefs/tags/v0.12.10^{}',
    sha + '\trefs/tags/v0.12.11-rc1',
    sha + '\trefs/tags/0.13.1'
  ]
  assert.deepEqual(upstreamTag(refs.join('\n')), { tag: 'v0.12.10', commit: target, patch: 10 })
  assert.equal(upstreamTag(refs[0]).commit, sha)
  assert.throws(() => upstreamTag(refs.slice(3).join('\r\n')), /No public Hornbook/)
})

test('the film check refuses the wrong release or builder before running the sample', t => {
  const dir = mkdtempSync(join(tmpdir(), 'film-check-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const film = { ref: 'movie', tag: 'v0.3.1', commit: 'a'.repeat(40) }
  const hb = { ref: 'base', tag: '0.12.1', commit: 'b'.repeat(40) }
  const save = bases => writeFileSync(join(dir, 'harness.lock.json'), JSON.stringify({ bases }))
  save({ movie: { ...film, tag: 'v0.3.2' }, base: hb })
  assert.throws(() => verifyBuild(dir, film, hb), /Unexpected tag for movie/)
  save({ movie: { ...film, commit: 'c'.repeat(40) }, base: hb })
  assert.throws(() => verifyBuild(dir, film, hb), /Unexpected commit for movie/)
  save({ movie: film, base: { ...hb, commit: 'd'.repeat(40) } })
  assert.throws(() => verifyBuild(dir, film, hb), /Unexpected commit for base/)
  save({ movie: film })
  assert.throws(() => verifyBuild(dir, film, hb), /Unexpected tag for base/)
})

test('the check of a published version takes its steps from README.md', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const steps = Object.values(readmeSteps(readme)).flat()
  for (const command of ['git -C hornbook-for-film rev-parse HEAD', 'node ../hornbook-for-film/bin/hb.mjs',
    'git config --global user.email "<your noreply address>"', 'drift none']) assert.ok(steps.includes(command), command)
  for (const step of steps) {
    assert.throws(() => readmeSteps(readme.replaceAll(step, 'something else')), /README\.md no longer holds/, step)
  }
})
