import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const profile = JSON.parse(readFileSync(new URL('../profiles/movie/hornbook.json', import.meta.url)))

test('the movie layer leaves agent routing, effort and budgets to the project and HB', () => {
  for (const key of ['archon', 'limits', 'modelSet', 'providerProfiles', 'mapping', 'modelClass', 'accounts']) {
    assert.ok(!(key in profile), 'Unexpected movie override: ' + key)
  }
  assert.ok(!('authoring' in profile.components), 'Workflow writing tools are optional')
  assert.equal(profile.components['video-creator-skills'].kind, 'skills')
  assert.equal(profile.components['video-creator-workflows'].kind, 'workflows')
  assert.match(profile.checks.verify, /film-verify\.mjs$/)
})

test('all five film workflows use the resolved project settings', () => {
  for (const name of ['film-previs', 'film-repair-check', 'film-request-preflight', 'film-output-review', 'film-cut-review']) {
    const file = new URL(`../harness/video-creator/workflows/${name}/${name}.yaml`, import.meta.url)
    const yaml = readFileSync(file, 'utf8')
    for (const key of ['provider', 'model', 'effort']) {
      assert.deepEqual(yaml.split(/\r?\n/).filter(line => line.startsWith(key + ':')),
        [key + ': {{' + key + '}}'], name)
    }
  }
})
