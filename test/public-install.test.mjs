import test from 'node:test'
import childProcess, { execSync } from 'node:child_process'
import { syncBuiltinESMExports } from 'node:module'
import { pathToFileURL } from 'node:url'
import { copyFileSync, realpathSync } from 'node:fs'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { rules } from './check-movie-policy.mjs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkVoiceGuide, checkRoute, beforeTag, matchClient, readmeSteps, upstreamTag, verifyBuild } from './check-public-install.mjs'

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
  const initial = 'd523ca31488b6104e2132e68e7c856f5c2c8623f'
  const recovery = 'd40f936b9087a9bad1a5423ebda6d4c981f5e75e'
  const releases = initial + '\trefs/tags/0.12.900\n' + recovery + '\trefs/tags/v0.12.906'
  assert.equal(upstreamTag(releases, '0.12.900').commit, initial)
  assert.equal(upstreamTag(releases, 'v0.12.906').commit, recovery)
  assert.throws(() => upstreamTag(releases, '0.12.906'), /No public Hornbook/)
  assert.throws(() => upstreamTag(releases + '\n' + initial + '\trefs/tags/0.12.906'), /Conflicting/)
  assert.throws(() => upstreamTag(releases + '\n' + initial + '\trefs/tags/v0.12.906'), /Conflicting/)
  assert.throws(() => upstreamTag(releases + '^{}'), /No public Hornbook/)
})

test('the film check refuses the wrong release or builder before running the sample', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'film-check-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const film = { ref: 'movie', tag: 'v0.3.1', commit: 'a'.repeat(40) }
  const hb = { ref: 'base', tag: '0.12.1', version: '0.12.1', commit: 'b'.repeat(40) }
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
  const newer = { ref: 'base', tag: 'v0.12.906', version: '0.12.906', commit: 'd40f936b9087a9bad1a5423ebda6d4c981f5e75e' }
  save({ movie: film, base: newer })
  // The README clone is still at 900. Only the verified 906 builder made this build.
  assert.throws(() => verifyBuild(dir, film, newer, installed.commit), /Hornbook CLI.*installed.*0\.12\.906/)
  assert.throws(() => verifyBuild(dir, film, newer), /Hornbook CLI.*installed.*0\.12\.906/)
  assert.doesNotThrow(() => verifyBuild(dir, film, newer, newer.commit))
  const refs = [installed, newer].map(p => p.commit + '\trefs/tags/' + p.tag).join('\n')
  const initial = upstreamTag(refs, installed.tag)
  const steps = readmeSteps(readFileSync(new URL('../README.md', import.meta.url), 'utf8'))
  const run = (base, commands, minimum = 900) => {
    matchClient(command => {
      const [expected, result] = commands.shift()
      assert.equal(command, expected)
      return result
    }, steps, initial, base, refs, minimum)
    assert.deepEqual(commands, [])
  }
  const checks = pin => [
    ['git -C ../hornbook-for-film rev-parse HEAD', pin.commit],
    ['hb --version', 'hb ' + pin.version + ' revision ' + pin.commit],
    ['hb doctor --all', 'drift none']
  ]
  run(installed, checks(installed))
  const recovery = () => [
    ['git -C ../hornbook-for-film fetch https://github.com/robertmeisner/hornbook.git refs/tags/v0.12.906:refs/tags/v0.12.906', ''],
    ['git -C ../hornbook-for-film checkout --detach refs/tags/v0.12.906', ''],
    ...checks(newer)
  ]
  run(newer, recovery(), 906)
  assert.throws(() => run({ ...newer, commit: installed.commit }, []), /Hornbook CLI/)
  assert.throws(() => run(undefined, []), /Missing Hornbook pin/)
  for (const change of [{ commit: newer.commit }, { tag: undefined }, { version: '0.12.906' },
    { tag: 'v0.12.901' }, { tag: '0.13.1' }, { tag: '0.12.900-rc' }, { tag: '0.12.900 & echo' }]) {
    assert.throws(() => run({ ...installed, ...change }, []), /Missing|Unexpected|No public|Hornbook CLI|strictly equal/)
  }
  assert.throws(() => run(installed, [], 906), /downgrade/)
  for (const index of [2, 3, 4]) {
    const commands = recovery()
    commands[index][1] = 'wrong'
    assert.throws(() => run(newer, commands), /strictly equal|drift none/)
  }

  const movie = 'robertmeisner/movie-hornbook-harness'
  const base = 'git:robertmeisner/hornbook@0.12//profiles/default'
  const url = 'https://github.com/robertmeisner/hornbook.git'
  const release = 'f27a4fd9e1e33ff135095c9976e8a4dfcf0b4c74'
  const old = 'd523ca31488b6104e2132e68e7c856f5c2c8623f'
  const builder = 'd40f936b9087a9bad1a5423ebda6d4c981f5e75e'
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const guide = readmeSteps(readme)
  writeFileSync(join(dir, 'README.md'), readme.replace(guide.commit, old).replace(guide.clone,
    'git clone --branch 0.12.900 ' + url + ' hornbook-for-film'))
  mkdirSync(join(dir, 'profiles/movie'), { recursive: true })
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ version: '0.3.59' }))
  writeFileSync(join(dir, 'profiles/movie/hornbook.json'), JSON.stringify({ version: '0.3.59', extends: base }))
  writeFileSync(join(dir, 'harness.lock.json'), JSON.stringify({ bases: {
    ['git:' + movie + '@0.3.59//profiles/movie']: { tag: 'v0.3.59', commit: release },
    [base]: { tag: 'v0.12.906', version: '0.12.906', commit: builder }
  } }))
  // Run the unchanged entry point and stop at the policy probe after build verification.
  mkdirSync(join(dir, 'test'))
  const script = join(dir, 'test/check-public-install.mjs')
  copyFileSync(new URL('./check-public-install.mjs', import.meta.url), script)
  writeFileSync(join(dir, 'test/check-movie-policy.mjs'), 'export function checkPolicy() {}\nexport function checkProjectSpace() { throw Error("Reached policy probe") }')
  writeFileSync(join(dir, 'test/check-platform.mjs'), 'export function rehearse() {}')
  const calls = [
    ['rev-parse HEAD', release],
    ['ls-remote https://github.com/' + movie + ' refs/tags/v0.3.59', release + '\trefs/tags/v0.3.59'],
    ['ls-remote --tags ' + url, old + '\trefs/tags/0.12.900\n' + builder + '\trefs/tags/v0.12.906'],
    ['clone --quiet --depth=1 --branch v0.12.906 ' + url + ' builder', ''],
    ['-C builder rev-parse HEAD', builder]
  ]
  t.mock.method(childProcess, 'execFileSync', (file, args, { cwd }) => {
    if (file === 'git') {
      const [expected, result] = calls.shift()
      assert.equal(args.join(' '), expected)
      return result
    }
    assert.equal(file, process.execPath)
    assert.deepEqual(args, [join(cwd, '../builder/bin/hb.mjs'), 'build', '--json'])
    return JSON.stringify({ dir })
  })
  const argv = process.argv, env = process.env
  try {
    syncBuiltinESMExports()
    process.argv = [process.execPath, realpathSync(script)]
    process.env = { ...env, GITHUB_SHA: release, GITHUB_EVENT_NAME: 'push' }
    await assert.rejects(import(pathToFileURL(process.argv[1])), /Reached policy probe/)
    assert.equal(calls.length, 0)

    // The next release must check the real prior tag before testing itself.
    for (const version of ['0.3.60', '0.3.61', '0.3.62', '0.3.100']) {
      const candidate = join(dir, 'test/candidate-' + version + '.mjs')
      copyFileSync(script, candidate)
      process.argv[1] = realpathSync(candidate)
      process.env.GITHUB_SHA = 'a'.repeat(40)
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ version }))
      writeFileSync(join(dir, 'profiles/movie/hornbook.json'), JSON.stringify({ version, extends: base }))
      calls.push(['rev-parse HEAD', process.env.GITHUB_SHA],
        ['clone --quiet --depth=1 --no-checkout --branch v0.3.59 https://github.com/' + movie + ' prior', ''],
        ['-C prior rev-parse refs/tags/v0.3.59^{commit}', process.env.GITHUB_SHA])
      await assert.rejects(import(pathToFileURL(process.argv[1])), error =>
        error.code === 'ERR_ASSERTION' && error.actual === process.env.GITHUB_SHA && error.expected === release)
      assert.equal(calls.length, 0)
    }
  } finally {
    process.argv = argv
    process.env = env
    t.mock.restoreAll()
    syncBuiltinESMExports()
  }
})

test('the check of a published version takes its steps from README.md', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
  const guide = readmeSteps(readme)
  assert.throws(() => readmeSteps(readme.replace(guide.clone, guide.clone.replace('github.com', 'example.invalid'))),
    /README\.md no longer holds/)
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
