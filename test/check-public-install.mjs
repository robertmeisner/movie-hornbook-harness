// Run from the canonical checkout after a release. Use fresh, anonymous Git
// clients for the film project, independent of the Actions checkout token.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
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

  const cwd = mkdtempSync(join(tmpdir(), 'film-install-'))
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
  } finally {
    rmSync(cwd, { force: true, recursive: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) checkRelease()
