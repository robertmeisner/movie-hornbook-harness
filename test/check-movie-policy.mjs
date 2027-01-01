import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const profile = new URL('../profiles/movie/hornbook.json', import.meta.url)
const { policy } = JSON.parse(readFileSync(profile, 'utf8'))
export const rules = policy.append

function requireRules(name, text, extra) {
  assert.equal(typeof text, 'string', name)
  const lines = text.split(/\r?\n/)
  for (const rule of [...rules, ...extra]) {
    assert.ok(lines.includes(rule), name + ' missing ' + rule.split(':')[0])
  }
}

export function checkPolicy(full, parts, extra = []) {
  assert.equal(parts.omitted, 0, 'Claude startup omitted policy lines')
  requireRules('policy.md', full, extra)
  requireRules('Claude startup', parts.text, extra)
  return Buffer.byteLength(parts.text)
}

export function checkBuild(dir, extra = []) {
  const core = join(dir, 'claude', 'hb-core')
  const read = name => readFileSync(join(core, name), 'utf8')
  // On activation HB copies this file unchanged into .codex/config.toml.
  requireRules('Text for Codex (top-level policy.md)', readFileSync(join(dir, 'policy.md'), 'utf8'), extra)
  return checkPolicy(read('policy.md'), JSON.parse(read('policy-core-parts.json')), extra)
}

// The release check budgets one project line, including HB's two newlines.
// Use multibyte text and verify the actual increase in the built session.
export function probeLine(bytes) {
  const prefix = 'Project check: próbna zasada '
  const fill = bytes - Buffer.byteLength(prefix) - 2
  assert.ok(Number.isSafeInteger(bytes) && fill >= 0, 'Invalid project rule size')
  return prefix + 'x'.repeat(fill)
}

// Only for an empty scratch film. Build the probe beside it so relative
// profile references still work and the original project remains untouched.
export function checkProjectSpace(dir, film, cli, bytes = policy.reserveBytes, env = process.env) {
  const before = checkBuild(dir)
  const rule = probeLine(bytes)
  const manifest = JSON.parse(readFileSync(join(film, 'hornbook.json'), 'utf8'))
  assert.ok(!manifest.policy, 'Use a scratch project without local policy')
  const cwd = mkdtempSync(join(dirname(resolve(film)), 'film-probe-'))
  try {
    manifest.policy = { append: [rule] }
    writeFileSync(join(cwd, 'hornbook.json'), JSON.stringify(manifest))
    copyFileSync(join(film, 'hornbook.lock.json'), join(cwd, 'hornbook.lock.json'))
    const built = execFileSync(process.execPath, [resolve(cli), 'build', '--json'], { cwd, env, encoding: 'utf8' })
    const after = checkBuild(JSON.parse(built).dir, [rule])
    assert.equal(after - before, bytes, 'Unexpected change to the startup message')
    console.log(rules.length + ' film rules delivered to Claude and Codex with a ' + bytes + '-byte project rule including separators')
  } finally {
    rmSync(cwd, { force: true, recursive: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const [, , dir, film, cli, bytes] = process.argv
  assert.ok(dir && [3, 5, 6].includes(process.argv.length), 'Pass build-dir [scratch-film trusted-hb.mjs [reserve-bytes]]')
  if (film) checkProjectSpace(dir, film, cli, bytes === undefined ? undefined : Number(bytes))
  else console.log(rules.length + ' film rules delivered in a Claude startup message of ' + checkBuild(dir) + ' bytes and in the text for Codex')
}
