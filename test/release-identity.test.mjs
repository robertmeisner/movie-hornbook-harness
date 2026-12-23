import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync, execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const program = fileURLToPath(new URL('check-release-identity.mjs', import.meta.url))

test('inspect the stored author, committer and tagger even when the shell is safe', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'film release '))
  t.after(() => rmSync(cwd, { force: true, recursive: true }))
  const safe = '946465+robertmeisner' + '@users.noreply.github.com'
  const other = 'example' + '@example.invalid'
  const env = {
    HOME: cwd, USERPROFILE: cwd, GIT_CONFIG_GLOBAL: join(cwd, 'empty'), GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Example', GIT_COMMITTER_NAME: 'Example',
    GIT_AUTHOR_EMAIL: safe, GIT_COMMITTER_EMAIL: safe
  }
  for (const key of ['PATH', 'SystemRoot', 'ComSpec', 'PATHEXT', 'WINDIR', 'ProgramFiles', 'TMP', 'TEMP']) {
    if (process.env[key]) env[key] = process.env[key]
  }
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
  const check = (ok, ...args) => {
    const r = spawnSync(process.execPath, [program, ...args], { cwd, env, encoding: 'utf8' })
    assert.equal(r.status, ok ? 0 : 1, r.stderr)
    assert.ok(!(r.stdout + r.stderr).includes(other))
    if (!ok) assert.match(r.stderr, /Unapproved release email|Tag does not name|Expected an annotated tag/)
  }
  git('init', '-q', '-b', 'main')
  check(true)
  for (const role of ['AUTHOR', 'COMMITTER']) {
    const key = 'GIT_' + role + '_EMAIL'
    env[key] = other
    check(false)
    git('commit', '--allow-empty', '-qm', 'Private ' + role)
    env[key] = safe
    check(false, git('rev-parse', 'HEAD'))
  }
  git('commit', '--allow-empty', '-qm', 'Release')
  const good = git('rev-parse', 'HEAD')
  git('tag', '-a', 'v1.0.0', '-m', 'Release')
  check(true, good, 'v1.0.0')
  git('tag', 'v1.0.1')
  check(false, good, 'v1.0.1')
  env.GIT_COMMITTER_EMAIL = other
  git('tag', '-a', 'v1.0.2', '-m', 'Release')
  env.GIT_COMMITTER_EMAIL = safe
  check(false, good, 'v1.0.2')
  git('commit', '--allow-empty', '-qm', 'Later')
  check(false, git('rev-parse', 'HEAD'), 'v1.0.0')
})

test('a check started through a linked folder does its work instead of ending with success', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'film release '))
  t.after(() => rmSync(cwd, { force: true, recursive: true }))
  // Link to a copy, so that the clean-up cannot reach the repository through the link.
  mkdirSync(join(cwd, 'real'))
  copyFileSync(program, join(cwd, 'real', 'check.mjs'))
  symlinkSync(join(cwd, 'real'), join(cwd, 'linked'), 'junction')
  const env = { ...process.env, GIT_AUTHOR_NAME: 'Example', GIT_AUTHOR_EMAIL: 'example' + '@example.invalid' }
  const { status, stderr } = spawnSync(process.execPath, [join(cwd, 'linked', 'check.mjs')], { cwd, env, encoding: 'utf8' })
  assert.match(stderr, /Unapproved release email/)
  assert.equal(status, 1)
})
