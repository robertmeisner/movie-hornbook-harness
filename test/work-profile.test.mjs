import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'

const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
const root = read('hornbook.json')
const { profiles, allowed, failover } = root.providerProfiles
const work = profiles[allowed[0]]
const model = 'claude/claude-opus-5-6'

test('fresh runs default to the Work subscription', () => {
  assert.equal(allowed[0], 'claude-subscription')
  // Exact equality also rules out an API key on this profile.
  assert.deepEqual(work.accounts, { claude: { claudeConfigDir: '~/.claude-work' } })
  assert.ok(!('modelSet' in work))
})

test('builds and reviews get high effort and routine steps get medium', () => {
  // The builder decides which steps each selector matches. This pins what we ask of it.
  assert.deepEqual(work.mapping, {
    default: model + ' medium',
    'hornbook-task.*': model + ' high',
    'hornbook-conflict.*': model + ' high',
    'hornbook-recheck.*': model + ' high',
    'hornbook-judge.*': model + ' high',
    'hornbook-adjudicate.*': model + ' high',
    'hornbook-groom.grill-*': model + ' high'
  })
})

test('no project-wide setting overrides the exact model', () => {
  assert.equal(root.modelSet, null)
  assert.deepEqual(root.archon, { provider: 'claude', model: 'claude-opus-5-6', effort: 'medium' })
  // Hornbook gives this optional file precedence over the manifest.
  assert.ok(!existsSync(new URL('../workflow-models.yaml', import.meta.url)))
})

test('paid profiles stay behind the default without automatic failover', () => {
  assert.equal(failover, false)
  assert.deepEqual(allowed.slice(1).sort(), ['astra', 'claude-api'])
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
