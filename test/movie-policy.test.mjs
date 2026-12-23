import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkBuild, checkPolicy, probeLine, rules } from './check-movie-policy.mjs'

test('the movie profile keeps the viewer goal, all prior rules and safe issue routing', () => {
  assert.deepEqual(rules.map(line => line.split(':')[0]), [
    'Film goals', 'Film authority', 'Film provenance', 'Film sound', 'Film review',
    'Film continuity', 'Film locks and limits', 'Film independence', 'Film harness feedback'
  ])
  for (const phrase of ['robertmeisner/movie-hornbook-harness', 'robertmeisner/hornbook',
    "the film's to the backlog", 'Search open and closed issues first',
    'Only the coordinator files, with owner permission', 'Else, or on security, give the owner a draft',
    'Issues are public: no quotes, story, canon, media, secrets, private paths, emails',
    "anyone's accounts, computer or workday", 'Never edit harness files']) assert.ok(rules.at(-1).includes(phrase), phrase)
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
