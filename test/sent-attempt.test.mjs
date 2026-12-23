import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const from = new URL('asset-production/SKILL.md', skills)
const recovery = new URL('video-provider-selection/SKILL.md', skills)
const section = 'verify-the-request-and-recover-the-take'

test('the step that sends a paid request leads to the recovery rule for an open attempt', () => {
  const step = readFileSync(from, 'utf8').match(/^4\. .+$/m)[0]
  const links = [...step.matchAll(/\]\(([^)]+)\)/g)].map(([, href]) => new URL(href, from).href)
  assert.ok(links.includes(recovery.href + '#' + section), 'asset-production step 4 needs a link to #' + section)
  const headings = [...readFileSync(recovery, 'utf8').matchAll(/^## (.+)$/gm)]
    .map(([, title]) => title.toLowerCase().trim().replaceAll(' ', '-'))
  assert.ok(headings.includes(section), 'video-provider-selection needs the section #' + section)
})
