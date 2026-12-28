import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
const root = read('hornbook.json')
const { profiles, allowed, failover } = root.providerProfiles
const work = profiles[allowed[0]]
const model = 'codex/gpt-6.3-astra'

test('only the appointed coordinator can integrate private main', () => {
  assert.equal(root.workflowRemote, 'hb-private')
  assert.deepEqual(root.integration.allow, [{ target: 'main', actors: ['codex:coordinator'] }])
})

test('only the Codex subscription profile is available, without failover', () => {
  assert.deepEqual(allowed, ['codex-builds'])
  assert.equal(failover, false)
  assert.deepEqual(work.accounts, { codex: { codexHome: '~/.codex' } })
  assert.ok(!('modelSet' in work))
  assert.deepEqual(root.limits, { runUsd: 10, stepUsd: 5, dayUsd: 25 })
})

test('implementation and fixes use medium effort, reviews and other steps use high', () => {
  assert.deepEqual(work.mapping, {
    default: model + ' high',
    'hornbook-task.implement': model + ' medium',
    'hornbook-task.implement-continue': model + ' medium',
    'hornbook-task.fix': model + ' medium'
  })
})

test('no project-wide setting overrides the exact model', () => {
  assert.equal(root.modelSet, null)
  assert.deepEqual(root.archon, { provider: 'codex', model: 'gpt-6.3-astra', effort: 'medium' })
  // Hornbook gives this optional file precedence over the manifest.
  assert.ok(!existsSync(new URL('../workflow-models.yaml', import.meta.url)))
})

test('previous profiles retain their definitions while disabled', () => {
  const previous = profiles['claude-subscription']
  assert.deepEqual(previous.accounts, { claude: { claudeConfigDir: '~/.claude-work' } })
  assert.ok(!('modelSet' in previous))
  const opus = 'claude/claude-opus-5-6'
  assert.deepEqual(previous.mapping, {
    default: opus + ' medium',
    'hornbook-task.*': opus + ' high',
    'hornbook-conflict.*': opus + ' high',
    'hornbook-recheck.*': opus + ' high',
    'hornbook-judge.*': opus + ' high',
    'hornbook-adjudicate.*': opus + ' high',
    'hornbook-groom.grill-*': opus + ' high'
  })
  assert.deepEqual(profiles['claude-api'], {
    modelSet: 'work-claude',
    accounts: { claude: { apiKeyEnv: { anthropic: 'MHH_ANTHROPIC_API_KEY' } } }
  })
  assert.deepEqual(profiles.astra, {
    mapping: { default: 'pi/openai/gpt-6.3-astra medium' },
    accounts: { pi: { apiKeyEnv: { openai: 'OPENAI_API_KEY' } } }
  })
})

test('film projects inherit no account or model choice', () => {
  const movie = read('profiles/movie/hornbook.json')
  for (const key of ['providerProfiles', 'modelSet', 'archon']) assert.ok(!(key in movie), key)
})
