import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkBuild, checkPolicy, probeLine, rules } from './check-movie-policy.mjs'

const profile = JSON.parse(readFileSync(new URL('../profiles/movie/hornbook.json', import.meta.url)))

test('the movie profile keeps the viewer goal, all prior rules and safe issue routing', () => {
  assert.equal(profile.policy.summary, 'short')
  assert.equal(profile.policy.reserveBytes, 400)
  assert.equal(profile.policy.overflow, undefined)
  assert.equal(profile.lfs.runs, 'pointers')
  assert.deepEqual(rules.map(line => line.split(':')[0]), [
    'Film goals', 'Film authority', 'Film provenance', 'Film sound', 'Film review',
    'Film continuity', 'Film locks and limits', 'Film independence', 'Film harness feedback'
  ])
  for (const phrase of ['robertmeisner/movie-hornbook-harness', 'robertmeisner/hornbook',
    "the film's to the backlog", 'Search open and closed issues first',
    'Only the coordinator files, with owner permission', 'Else, or on security, give the owner a draft',
    'Issues are public: no quotes, film content, secrets',
    "anyone's paths, emails, accounts, computer or workday", 'Never edit harness files']) assert.ok(rules.at(-1).includes(phrase), phrase)
})

test('measure a project rule in UTF-8 bytes and detect loss even if the builder reports no omissions', () => {
  const full = rules.join('\n')
  for (const n of [400, 453]) {
    const rule = probeLine(n)
    const text = full + '\n' + rule + '\n'
    assert.equal(checkPolicy(text, { text, omitted: 0 }, [rule]) - Buffer.byteLength(full), n)
    assert.throws(() => checkPolicy(text, { text: full, omitted: 0 }, [rule]), /startup missing Project check/)
    assert.throws(() => checkPolicy(full, { text, omitted: 0 }, [rule]), /policy.md missing Project check/)
  }
  for (const invalid of [-1, 0, NaN, 400.5]) assert.throws(() => probeLine(invalid))
})

test('reject omitted, silently truncated and altered consumer output', () => {
  const full = rules.join('\n')
  const short = rules.slice(0, -1).join('\n')
  const ok = { text: full, omitted: 0 }
  const noGoal = rules.slice(1).join('\n')
  assert.throws(() => checkPolicy(noGoal, ok), /policy.md missing Film goals/)
  assert.throws(() => checkPolicy(full, { ...ok, text: noGoal }), /startup missing Film goals/)
  assert.throws(() => checkPolicy(full, { text: short, omitted: 1 }), /omitted/)
  assert.throws(() => checkPolicy(full, { text: short, omitted: 0 }), /startup missing Film harness feedback/)
  assert.throws(() => checkPolicy(full.replace('owner permission', 'permission'), ok), /policy.md missing/)
  // A builder that can deliver more text does not need a second ceiling here.
  const longer = full + '\n' + 'é'.repeat(5000)
  assert.equal(checkPolicy(longer, { ...ok, text: longer }), Buffer.byteLength(longer))
})

test('the release probe follows the profile reserve unless given an explicit size', t => {
  const root = mkdtempSync(join(process.env.HB_TEST_TMP || tmpdir(), 'film-reserve-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const put = (path, data) => writeFileSync(join(root, path), typeof data === 'string' ? data : JSON.stringify(data))
  const script = join(root, 'test/check-movie-policy.mjs')
  for (const dir of ['profiles/movie', 'test', 'film', 'build/claude/hb-core']) mkdirSync(join(root, dir), { recursive: true })
  copyFileSync(new URL('check-movie-policy.mjs', import.meta.url), script)
  const configure = reserveBytes => put('profiles/movie/hornbook.json', { ...profile, policy: { ...profile.policy, reserveBytes } })
  const full = rules.join('\n')
  put('build/policy.md', full)
  put('build/claude/hb-core/policy.md', full)
  put('build/claude/hb-core/policy-core-parts.json', { text: full, omitted: 0 })
  put('film/hornbook.json', {})
  put('film/hornbook.lock.json', {})
  // Mirror the sibling's actual project line into both startup surfaces.
  put('builder.mjs', `import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
assert.deepEqual(process.argv.slice(2), ['build', '--json'])
const { append } = JSON.parse(readFileSync('hornbook.json')).policy
assert.equal(append.length, 1)
const text = readFileSync('../build/policy.md', 'utf8') + '\\n' + append[0] + '\\n'
mkdirSync('claude/hb-core', { recursive: true })
writeFileSync('policy.md', text)
writeFileSync('claude/hb-core/policy.md', text)
writeFileSync('claude/hb-core/policy-core-parts.json', JSON.stringify({ text, omitted: 0 }))
console.log(JSON.stringify({ dir: process.cwd() }))
`)
  const run = (...args) => spawnSync(process.execPath, [script, 'build', ...args], { cwd: root, encoding: 'utf8' })
  const probe = (...args) => run('film', 'builder.mjs', ...args)
  configure(453)
  const configured = probe()
  assert.equal(configured.status, 0, configured.stderr)
  assert.match(configured.stdout, /453-byte project rule/)
  const override = probe('600')
  assert.equal(override.status, 0, override.stderr)
  assert.match(override.stdout, /600-byte project rule/)
  for (const invalid of [0, undefined]) {
    configure(invalid)
    const result = probe()
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Invalid project rule size/)
  }
  const before = readdirSync(root, { recursive: true })
  const buildOnly = run()
  assert.equal(buildOnly.status, 0, buildOnly.stderr)
  assert.match(buildOnly.stdout, new RegExp(Buffer.byteLength(full) + ' bytes'))
  assert.deepEqual(readdirSync(root, { recursive: true }), before)
  assert.equal(readFileSync(join(root, 'build/policy.md'), 'utf8'), full)
  assert.equal(readFileSync(join(root, 'film/hornbook.json'), 'utf8'), '{}')
})

test('the check of a build notices a film rule that only the text for Codex lacks', () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-policy-'))
  try {
    const full = rules.join('\n')
    const core = join(dir, 'claude', 'hb-core')
    mkdirSync(core, { recursive: true })
    writeFileSync(join(core, 'policy.md'), full)
    writeFileSync(join(core, 'policy-core-parts.json'), JSON.stringify({ text: full, omitted: 0 }))
    const check = codex => {
      writeFileSync(join(dir, 'policy.md'), codex)
      return spawnSync(process.execPath, [fileURLToPath(new URL('check-movie-policy.mjs', import.meta.url)), dir], { encoding: 'utf8' })
    }
    const refused = check(rules.filter(rule => !rule.startsWith('Film sound:')).join('\n'))
    assert.equal(refused.status, 1, 'accepted a build whose Codex text lacks Film sound')
    assert.match(refused.stderr, /Codex.* missing Film sound/)
    const complete = check(full)
    assert.equal(complete.status, 0, complete.stderr)
    assert.match(complete.stdout, /Claude startup message.*Codex/)
    // The extra project rule reached Claude but not Codex.
    const extra = probeLine(400)
    const withExtra = full + '\n' + extra
    writeFileSync(join(core, 'policy.md'), withExtra)
    writeFileSync(join(core, 'policy-core-parts.json'), JSON.stringify({ text: withExtra, omitted: 0 }))
    assert.throws(() => checkBuild(dir, [extra]), /Codex.* missing Project check/)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
