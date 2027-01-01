import test from 'node:test'
import { execSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { rules } from './check-movie-policy.mjs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkVoiceGuide, checkRoute, beforeTag, readmeSteps, upstreamTag, verifyBuild } from './check-public-install.mjs'

test('the four film skills link to one voice and caption guide', () => {
  checkVoiceGuide(join(import.meta.dirname, '../harness/video-creator/skills'))
})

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
  assert.throws(() => verifyBuild(dir, film, hb, hb.commit), /Unexpected tag for movie/)
  save({ movie: { ...film, commit: 'c'.repeat(40) }, base: hb })
  assert.throws(() => verifyBuild(dir, film, hb, hb.commit), /Unexpected commit for movie/)
  save({ movie: film, base: { ...hb, commit: 'd'.repeat(40) } })
  assert.throws(() => verifyBuild(dir, film, hb, hb.commit), /Unexpected commit for base/)
  // The version passes under its other tag name, so only the missing files of this empty build stop the check.
  save({ movie: film, base: { ...hb, tag: 'v0.12.1' } })
  assert.throws(() => verifyBuild(dir, film, hb, hb.commit), /ENOENT/)
  save({ movie: film })
  assert.throws(() => verifyBuild(dir, film, hb, hb.commit), /Unexpected tag for base/)
  const installed = { ref: 'base', tag: 'v0.12.900', version: '0.12.900', commit: 'd523ca31488b6104e2132e68e7c856f5c2c8623f' }
  save({ movie: film, base: installed })
  const put = (path, text) => {
    mkdirSync(join(dir, path, '..'), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  const text = rules.join('\n')
  put('claude/hb-core/policy.md', text)
  put('claude/hb-core/policy-core-parts.json', JSON.stringify({ omitted: 0, text }))
  for (const skill of ['audio-production', 'edit-and-conform', 'independent-review', 'release-delivery']) {
    put('skills/' + skill + '/SKILL.md', readFileSync(new URL('../harness/video-creator/skills/' + skill + '/SKILL.md', import.meta.url)))
  }
  for (const path of ['skills/audio-production/references/voice-and-captions.md', 'skills/film-framework/first-session.md',
    'skills/software-recording/SKILL.md', 'archon/hornbook/film-output-review/font.mjs',
    'archon/hornbook/film-output-review/frames.mjs', 'archon/hornbook/film-verify.mjs']) put(path, 'present')
  verifyBuild(dir, film, installed, installed.commit)
  assert.throws(() => verifyBuild(dir, film, installed, '1c912882114549977391eedd552a95bb5d173ad0'),
    /Hornbook CLI.*installed.*0\.12\.900/)
})

test('the check of a published version takes its steps from README.md', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const guide = readmeSteps(readme)
  const manifest = file => JSON.parse(readFileSync(new URL('../' + file, import.meta.url)))
  const project = manifest('hornbook.json')
  const movie = manifest('profiles/movie/hornbook.json')
  assert.equal(movie.version, project.version)
  assert.equal(manifest('package.json').version, project.version)
  const form = readFileSync(new URL('../.github/ISSUE_TEMPLATE/report.yml', import.meta.url), 'utf8')
  const version = form.split(/^  - type:/m).find(field => /^    id: version\s*$/m.test(field))
  assert.equal(version?.match(/^      placeholder: (\S+)\s*$/m)?.[1], project.version)
  assert.equal(movie.extends, 'git:robertmeisner/hornbook@0.12//profiles/default')
  const base = manifest('hornbook.lock.json').bases[project.extends]
  assert.equal(guide.commit, base.commit)
  assert.equal(guide.clone.split(' ')[3], base.version)
  assert.equal(guide.check, 'hb doctor --all')
  const steps = Object.values(guide).flat()
  for (const command of ['git -C hornbook-for-film rev-parse HEAD', 'node ../hornbook-for-film/bin/hb.mjs',
    'git config --global user.email "<your noreply address>"', 'hb:default', '"disk": { "runGB": 5 }', 'Setup files to save', 'drift none']) assert.ok(steps.includes(command), command)
  for (const step of steps) {
    assert.throws(() => readmeSteps(readme.replaceAll(step, 'something else')), /README\.md no longer holds/, step)
  }
})

test('README pushes only setup to the intended private repository', t => {
  const steps = readmeSteps(readFileSync(new URL('../README.md', import.meta.url), 'utf8'))
  const cwd = mkdtempSync(join(tmpdir(), 'hb-film-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const env = { HOME: cwd, USERPROFILE: cwd, GIT_CONFIG_NOSYSTEM: '1',
    GIT_CONFIG_GLOBAL: join(cwd, 'empty'), GIT_ALLOW_PROTOCOL: 'file' }
  for (const key of ['PATH', 'SystemRoot', 'ComSpec', 'PATHEXT', 'WINDIR', 'ProgramFiles', 'TMP', 'TEMP']) {
    if (process.env[key]) env[key] = process.env[key]
  }
  const run = command => execSync(command, { cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  run('git init -b main')
  run('git config user.name Tester')
  run('git config user.email test@example.invalid')
  run('git config maintenance.auto false')
  run('git config gc.auto 0')
  run('git init --bare -b main private.git')
  run('git init --bare -b main wrong.git')
  run('git remote add origin private.git')
  writeFileSync(join(cwd, 'notes'), 'private')
  run('git add notes')
  run(steps.first)
  assert.equal(run('git ls-tree --name-only HEAD'), '')
  assert.equal(run('git show :notes'), 'private')
  assert.equal(run('git log -1 --format=%an'), 'Tester')
  run(steps.shelve)
  writeFileSync(join(cwd, 'hornbook.json'), '{}')
  run('git add hornbook.json')
  run(steps.save[0])
  assert.equal(run('git ls-tree --name-only HEAD'), 'hornbook.json')
  run('git config url.wrong.git.pushInsteadOf private.git')
  assert.throws(() => checkRoute(run, steps.origin, 'private.git'), /unexpected destination/)
  assert.equal(run('git -C private.git for-each-ref'), '')
  run('git config --unset url.wrong.git.pushInsteadOf')
  run('git remote set-url --add --push origin private.git')
  run('git remote set-url --add --push origin wrong.git')
  assert.throws(() => checkRoute(run, steps.origin, 'private.git'), /unexpected destination/)
  run('git config --unset-all remote.origin.pushurl')
  run('git remote add hb-private fetch-alias')
  run('git remote set-url --push hb-private private.git')
  run('git config url.wrong.git.insteadOf fetch-alias')
  assert.equal(run(steps.privateRoute[1]), 'private.git')
  assert.throws(() => checkRoute(run, steps.privateRoute, 'private.git'), /unexpected destination/)
  run('git config --unset url.wrong.git.insteadOf')
  run('git remote set-url hb-private private.git')
  checkRoute(run, steps.privateRoute, 'private.git')
  checkRoute(run, steps.origin, 'private.git')
  run(steps.save[1])
  assert.equal(run('git -C private.git ls-tree --name-only main'), 'hornbook.json')
  assert.equal(run('git -C wrong.git for-each-ref'), '')
  run(steps.restore)
  assert.equal(run('git diff --cached --name-only'), 'notes')
  assert.equal(run('git show :notes'), 'private')
})

test('a version without a public tag is tested from a local copy, but never after its release', () => {
  const found = () => 'a'.repeat(40) + '\trefs/tags/v0.3.1', missing = () => ''
  assert.equal(beforeTag('push', 'v0.3.1', missing), true)
  assert.equal(beforeTag('push', 'v0.3.1', found), false)
  assert.equal(beforeTag('release', 'v0.3.1', found), false)
  assert.throws(() => beforeTag('release', 'v0.3.1', missing), /v0\.3\.1 is released, but its tag is missing/)
  assert.throws(() => beforeTag('push', 'v0.3.1', () => { throw Error('no answer') }), /no answer/)
})
