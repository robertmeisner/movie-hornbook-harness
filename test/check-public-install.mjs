// Run from the canonical checkout after a release. Use fresh, anonymous Git
// clients for the film project, independent of the Actions checkout token.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { checkPolicy, checkProjectSpace } from './check-movie-policy.mjs'
import { rehearse } from './check-platform.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const json = path => JSON.parse(readFileSync(path, 'utf8'))
const upstream = 'robertmeisner/hornbook'
const movie = 'robertmeisner/movie-hornbook-harness'

export function upstreamTag(refs) {
  // Match the stable release line used by the movie profile. Prefer the
  // commit behind an annotated tag over the tag object itself.
  const tags = new Map()
  for (const line of refs.trim().split(/\r?\n/)) {
    const m = line.match(/^([0-9a-f]{40})\s+refs\/tags\/(v?0\.12\.(\d+))(\^\{\})?$/)
    if (!m) continue
    const [, commit, tag, patch, peeled] = m
    if (peeled || !tags.has(tag)) tags.set(tag, { tag, commit, patch: Number(patch) })
  }
  assert.ok(tags.size, 'No public Hornbook 0.12 release tag')
  return [...tags.values()].sort((a, b) => b.patch - a.patch)[0]
}

export function verifyBuild(dir, release, hb) {
  const bases = json(join(dir, 'harness.lock.json')).bases
  for (const { ref, tag, commit } of [release, hb]) {
    assert.equal(bases[ref]?.tag, tag, 'Unexpected tag for ' + ref)
    assert.equal(bases[ref].commit, commit, 'Unexpected commit for ' + ref)
  }
  const core = join(dir, 'claude/hb-core')
  checkPolicy(readFileSync(join(core, 'policy.md'), 'utf8'), json(join(core, 'policy-core-parts.json')))
  for (const path of ['skills/film-framework/first-session.md', 'skills/software-recording/SKILL.md',
    'archon/hornbook/film-output-review/font.mjs', 'archon/hornbook/film-output-review/frames.mjs', 'archon/hornbook/film-verify.mjs']) {
    assert.ok(readFileSync(join(dir, path)).length > 0, path)
  }
}

// The steps of README.md, "Using it", from an empty folder. The commands come from
// that page, so a changed step there stops this check instead of going untested.
export function readmeSteps(readme) {
  const find = pattern => readme.match(pattern)?.[1] ?? assert.fail('README.md no longer holds ' + pattern)
  const typed = command => find(new RegExp('`(' + command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')`'))
  return {
    clone: find(/^(git clone --branch \S+ \S+ hornbook-for-film)$/m),
    head: find(/^(git -C hornbook-for-film rev-parse HEAD)$/m),
    commit: find(/^Check for `([0-9a-f]{40})`/m),
    profile: find(/"extends": "(git:robertmeisner\/movie-hornbook-harness@[^"]+)"/),
    hb: typed('node ../hornbook-for-film/bin/hb.mjs'),
    start: ['git config --global user.name "Your Name"', 'git config --global user.email "<your noreply address>"',
      'git init -b main', 'git commit --allow-empty -m "Start"', 'hb init --local-remote --as codex:director'].map(typed),
    apply: typed('hb apply --as codex:director'),
    save: ['git commit -m "Set up Movie Harness"', 'git push origin HEAD:main'].map(typed),
    check: find(/^5\. Run `(hb doctor)` to check the setup/m),
    result: typed('drift none')
  }
}

// No assistant is installed or signed in where this runs.
function followReadme(cwd, env, release) {
  const steps = readmeSteps(readFileSync(join(root, 'README.md'), 'utf8'))
  const film = join(cwd, 'my-film')
  mkdirSync(film)
  // Shows progress at once and the whole output: nobody here can repeat a failure on a Mac.
  const type = (command, folder = film) => {
    console.log('> ' + command)
    const { status, stdout } = spawnSync(command.replace(/^hb(?= )/, steps.hb).replace('<your noreply address>', 'you@example.com'),
      { cwd: folder, env, shell: true, encoding: 'utf8', maxBuffer: 2 ** 26, stdio: ['ignore', 'pipe', 'inherit'] })
    process.stdout.write(stdout ?? '')
    assert.equal(status, 0, command)
    return stdout
  }
  type(steps.clone, cwd)
  assert.equal(type(steps.head, cwd).trim(), steps.commit)
  steps.start.forEach(command => type(command))
  const settings = join(film, 'hornbook.json')
  const before = readFileSync(settings, 'utf8')
  assert.ok(before.includes('"hb:default"'), 'hb init no longer writes hb:default')
  writeFileSync(settings, before.replace('"hb:default"', JSON.stringify(steps.profile)))
  let applied
  // The page says to run the same command again when a download breaks off.
  for (let left = 3; !applied; left--) {
    try { applied = type(steps.apply) } catch (error) {
      if (left === 1) throw error
      console.log('::warning::hb apply failed and is run again. Its message stands above.')
    }
  }
  const saving = applied.split(/\r?\n/).filter(line => /^\s+git (add|rm) /.test(line))
  assert.ok(saving.length, 'hb apply names no setup files to save')
  for (const command of [...saving.map(line => line.trim()), ...steps.save]) type(command)
  assert.equal(type('git status --porcelain'), '')
  assert.ok(type(steps.check).includes(steps.result), 'hb doctor does not say ' + steps.result)
  const { bases } = json(join(film, 'hornbook.lock.json'))
  assert.deepEqual([bases[steps.profile].tag, bases[steps.profile].commit], [release.tag, release.commit])
  for (const folder of ['.agents/skills/film-framework', '.archon/workflows/hornbook', '.hornbook/releases']) {
    assert.ok(type('git ls-tree --name-only origin/main ' + folder + '/'), folder + ' was not pushed')
  }
  console.log('Set up a film as README.md says, with', steps.profile, 'at', release.tag)
}

function checkRelease() {
  const version = json(join(root, 'package.json')).version
  assert.match(version, /^\d+\.\d+\.\d+$/)
  const tag = 'v' + version
  if (process.env.GITHUB_EVENT_NAME === 'release') assert.equal(process.env.RELEASE_TAG, tag)
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  if (process.env.GITHUB_SHA) assert.equal(commit, process.env.GITHUB_SHA)
  const release = { ref: 'git:' + movie + '@' + version + '//profiles/movie', tag, commit }
  const profile = json(join(root, 'profiles/movie/hornbook.json'))
  assert.equal(profile.version, version)
  assert.equal(profile.extends, 'git:' + upstream + '@0.12//profiles/default')

  // The real path, as in a home folder: macOS and the Windows runner name their temp folder by a link or a short name.
  const cwd = realpathSync.native(mkdtempSync(join(tmpdir(), 'film-install-')))
  try {
    const env = {
      PATH: process.env.PATH, HOME: cwd, USERPROFILE: cwd, TMPDIR: cwd, TMP: cwd, TEMP: cwd,
      HB_HOME: join(cwd, 'hb-home'), ARCHON_HOME: join(cwd, 'archon-home'),
      GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_GLOBAL: join(cwd, 'empty.gitconfig'),
      GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.longpaths',
      GIT_CONFIG_VALUE_0: 'true'
    }
    for (const key of ['SystemRoot', 'ComSpec', 'PATHEXT', 'ProgramFiles', 'WINDIR']) {
      if (process.env[key]) env[key] = process.env[key]
    }
    const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
    const url = 'https://github.com/' + upstream + '.git'
    const hb = { ref: profile.extends, ...upstreamTag(git('ls-remote', '--tags', url)) }
    git('clone', '--quiet', '--depth=1', '--branch', hb.tag, url, 'builder')
    assert.equal(git('-C', 'builder', 'rev-parse', 'HEAD'), hb.commit)
    const film = join(cwd, 'film')
    mkdirSync(film)
    writeFileSync(join(film, 'hornbook.json'), JSON.stringify({
      name: 'first-film', version: '0.0.1', agents: ['claude', 'codex'], extends: release.ref
    }))
    const cli = join(cwd, 'builder/bin/hb.mjs')
    const result = execFileSync(process.execPath, [cli, 'build', '--json'], { cwd: film, env, encoding: 'utf8' })
    const { dir } = JSON.parse(result)
    verifyBuild(dir, release, hb)
    checkProjectSpace(dir, film, cli, undefined, env)
    rehearse(dir)
    console.log('Verified public Movie Harness', tag, commit, 'with Hornbook', hb.tag, hb.commit)
    followReadme(cwd, env, release)
  } finally {
    rmSync(cwd, { force: true, recursive: true, maxRetries: 5 })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) checkRelease()
