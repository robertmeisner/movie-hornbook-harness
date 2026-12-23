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

for (const from of ['coded-graphics/SKILL.md', 'software-recording/SKILL.md']) {
  test(from + ' leads to the generated file example', () => {
    const source = new URL(from, skills)
    const links = [...readFileSync(source, 'utf8').matchAll(/\]\(([^)]+)\)/g)]
      .map(([, href]) => new URL(href, source).href)
    assert.ok(links.includes(page.href + '#' + section), from + ' needs a link to #' + section)
  })
}
