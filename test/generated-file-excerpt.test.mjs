import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const page = new URL('coded-graphics/explainer.md', skills)
const section = 'show-a-setting-reaching-a-generated-file'

test('the generated file example has a section to link to', () => {
  const headings = [...readFileSync(page, 'utf8').matchAll(/^## (.+)$/gm)]
    .map(([, title]) => title.toLowerCase().trim().replaceAll(' ', '-'))
  assert.ok(headings.includes(section), 'explainer.md needs the section #' + section)
})

const landing = [new URL('coded-graphics/shots-in-3d.md', skills), 'land-on-a-real-software-page']
for (const [from, to, heading] of [
  ['coded-graphics/SKILL.md', page, section],
  ['software-recording/SKILL.md', page, section],
  ['shot-technique/SKILL.md', ...landing],
  ['coded-graphics/explainer.md', ...landing],
  ['software-recording/SKILL.md', ...landing],
  ['coded-graphics/SKILL.md', ...landing],
  ['film-framework/procedures/coded-and-recorded-output-review.md', ...landing],
]) {
  test(from + ' leads to #' + heading, () => {
    const source = new URL(from, skills)
    const links = [...readFileSync(source, 'utf8').matchAll(/\]\(([^)]+)\)/g)]
      .map(([, href]) => new URL(href, source).href)
    assert.ok(links.includes(to.href + '#' + heading), from + ' needs a link to #' + heading)
  })
}
