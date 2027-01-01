import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const read = path => readFileSync(new URL(path, skills), 'utf8')

function follow(from, to) {
  const [file, fragment] = to.split('#')
  const target = new URL(file, skills)
  const links = [...read(from).matchAll(/\]\(([^)]+)\)/g)]
  assert.ok(links.some(([, href]) => new URL(href, new URL(from, skills)).href === new URL(to, skills).href),
    from + ' needs a working route to ' + to)
  const text = readFileSync(target, 'utf8')
  if (fragment) {
    const headings = [...text.matchAll(/^## (.+)$/gm)].map(([, title]) =>
      title.toLowerCase().trim().replaceAll(' ', '-'))
    assert.ok(headings.includes(fragment), 'Missing section ' + to)
  }
}

test('direct shot routes lead to the local rehearsal and the shipped example', () => {
  const first = 'film-framework/first-session.md'
  for (const skill of ['film-framework', 'production-intake', 'shot-previsualization',
    'shot-technique', 'coded-graphics', 'asset-production', 'prompt-engineering', 'motion-reference-planning']) {
    follow(skill + '/SKILL.md', first + '#first-show-the-action')
  }
  follow(first, 'shot-previsualization/example.md')
  const movement = read(first).split('## First show the action')[1].split('\n## ')[0]
  const steps = movement.split(/^\d+\. /m).slice(1)
  const script = steps.findIndex(step => step.includes('story-check.md#read-the-action)'))
  const board = steps.findIndex(step => step.includes('story-check.md#show-the-whole-board)'))
  const motion = steps.findIndex(step => step.includes('shot-previsualization/example.md)'))
  assert.ok(script >= 0 && script < board && board < motion,
    'Movement needs the isolated script and complete board checks before the moving example')
  follow(first, 'canon-and-script/story-check.md#read-the-action')
  follow(first, 'canon-and-script/story-check.md#show-the-whole-board')
  follow('shot-previsualization/example.md', 'shot-previsualization/previs.cpp')
  for (const skill of ['coded-graphics', 'shot-technique']) {
    follow(skill + '/SKILL.md', first + '#check-local-tools')
  }
  follow('shot-technique/SKILL.md', 'coded-graphics/SKILL.md#combine-tools-when-a-film-needs-both-graphics-and-real-software')
})

test('three shot routes reach the same renderer exercise and its replay', () => {
  const exercise = 'shot-previsualization/renderer-choice.md'
  for (const skill of ['shot-previsualization', 'shot-technique', 'coded-graphics']) {
    follow(skill + '/SKILL.md', exercise)
  }
  follow(exercise, 'shot-previsualization/iteration.md#adapt-the-exercise')
})

for (const route of ['shot-previsualization/handoff.md', 'prompt-engineering/references/seedance-2.5.md']) {
  test(route + ' leads to the clean motion guide', () => {
    const guide = 'shot-previsualization/clean-motion-guide.md'
    follow(route, guide)
    follow(guide, 'shot-previsualization/lever.json')
    follow(guide, 'shot-previsualization/handoff.md#pick-an-available-route-without-spending')
  })
}

test('direct rehearsal and returned video review use the same physical scene check', () => {
  const first = 'film-framework/first-session.md'
  const check = 'film-framework/procedures/physical-plausibility.md#before-the-first-sketch'
  for (const path of [first, 'shot-previsualization/SKILL.md', 'independent-review/SKILL.md',
    'film-framework/procedures/video-output-review.md']) follow(path, check)
  const library = 'film-framework/procedures/film-library.md'
  for (const path of [first, 'asset-production/SKILL.md', 'knowledge-upkeep/SKILL.md',
    'canon-and-script/SKILL.md', 'storyboard-and-continuity/SKILL.md']) follow(path, library)
  for (const path of ['film-framework/procedures/new-film.md', 'creative-development/SKILL.md',
    'canon-and-script/SKILL.md']) follow(path, library + '#draw-it-before-the-dialogue')
  follow(library, 'film-framework/templates/WORLD.md')
  follow(library, 'asset-production/trace.mjs')
  const roles = JSON.parse(read('film-framework/roles/registry.json')).agents
  const owners = path => roles.filter(r => r.owns.includes(path)).map(r => r.id)
  assert.deepEqual(owners('films/*/WORLD.md'), ['lore-steward'])
  assert.deepEqual(owners('assets/registry.json'), ['knowledge-steward'])
})

test('the copyable first request includes physical access before any setup instructions', () => {
  const guide = read('../../../README.md')
  const prompt = guide.match(/```text\r?\n([\s\S]+?)\r?\n```/)[1].replace(/\s+/g, ' ')
  const setup = prompt.indexOf('Then add Movie Harness')
  assert.ok(setup > 0)
  const before = prompt.slice(0, setup)
  assert.match(before, /without AI/)
  assert.match(before, /WORLD\.md.*assets/)
  assert.match(before, /entrance or hatch.*body-width route.*mount.*full swing/)
  assert.match(before, /report unproven clearances/)
  assert.match(before, /playable MP4 or GIF.*editable source/)
})

test('a returning scene can reach the same 3D decision from the first session and direct shot routes', () => {
  const page = 'shot-previsualization/space.md'
  for (const route of ['film-framework/SKILL.md', 'film-framework/first-session.md',
    'shot-previsualization/SKILL.md', 'storyboard-and-continuity/SKILL.md']) {
    follow(route, page + '#pick-up-where-the-last-shot-ends')
    follow(route, page + '#when-to-build-in-3d')
  }
  follow('shot-technique/SKILL.md', page + '#when-to-build-in-3d')
  follow('shot-previsualization/handoff.md', page + '#build-and-check-the-moving-shot')
  follow(page, 'asset-production/trace.mjs')
  follow(page, 'film-framework/procedures/physical-plausibility.md#before-the-first-sketch')
  const prompt = read('../../../README.md').match(/```text\r?\n([\s\S]+?)\r?\n```/)[1].replace(/\s+/g, ' ')
  const before = prompt.split('Then add Movie Harness')[0]
  assert.match(before, /previous scene.*last frame/)
  assert.match(before, /full 3D scene.*camera/)
})

test('a software rehearsal hands off what the viewer could infer at each stage', () => {
  const page = 'explainer-storytelling/SKILL.md'
  const check = page + '#what-the-picture-shows'
  for (const route of ['film-framework/first-session.md', 'shot-previsualization/SKILL.md',
    'shot-previsualization/handoff.md', 'film-framework/templates/storyboard.md']) follow(route, check)
  follow(page, 'film-framework/procedures/viewer-attention.md#test-a-first-watch')
  follow(page, 'software-recording/SKILL.md')
  const steps = read('shot-previsualization/SKILL.md').split(/^## \d+\. /m)
  for (const step of [1, 3]) assert.ok(steps[step].includes('#what-the-picture-shows'))
  const template = read('film-framework/templates/storyboard.md')
  const rehearsal = template.split('## Optional moving rehearsal')[1].split('## Transition audit')[0]
  assert.match(rehearsal, /#what-the-picture-shows.*trigger.*visible result.*untested/)
})

test('a creative handoff can reach the same goal, edit choice and first viewing checks', () => {
  const guide = 'film-framework/procedures/viewer-attention.md'
  for (const route of ['film-framework/SKILL.md', 'film-framework/first-session.md',
    'production-intake/SKILL.md', 'creative-development/SKILL.md', 'shot-previsualization/SKILL.md',
    'software-recording/SKILL.md', 'film-framework/templates/job.md',
    'film-framework/roles/project-manager.md']) follow(route, guide + '#set-a-useful-goal')
  for (const route of ['edit-and-conform/SKILL.md', 'edit-and-conform/rough-cut.md',
    'film-framework/roles/editor.md']) follow(route, guide + '#choose-between-cuts')
  follow(guide, guide + '#compare-two-cuts-blind')
  for (const route of ['film-framework/roles/independent-reviewer.md', 'film-framework/procedures/sightlines.md'])
    follow(route, guide + '#check-what-the-agent-received')
  for (const title of ['Test the words before the pictures', 'Test a first watch', 'Compare two cuts blind']) {
    const section = read(guide).split('## ' + title)[1].split('## ')[0]
    assert.ok(section.includes('](#check-what-the-agent-received)'), title)
  }
  for (const route of ['independent-review/SKILL.md', 'software-recording/SKILL.md',
    'film-framework/roles/independent-reviewer.md',
    'film-framework/templates/review.md', 'film-framework/procedures/video-output-review.md'])
    follow(route, guide + '#test-a-first-watch')
  for (const route of ['canon-and-script/SKILL.md', 'film-framework/procedures/owner-viewing.md',
    'film-framework/procedures/video-output-review.md', 'release-delivery/SKILL.md'])
    follow(route, 'canon-and-script/personal-claims.md')
  const card = 'edit-and-conform/channel-cards.md'
  for (const route of ['edit-and-conform/SKILL.md', 'film-framework/procedures/opening-titles-and-credits.md'])
    follow(route, card)
  follow(card, guide + '#test-a-first-watch')
})

test('whoever writes the lines first decides what the viewer has to know and then tests the words', () => {
  const guide = 'film-framework/procedures/viewer-attention.md'
  for (const route of ['film-framework/SKILL.md', 'canon-and-script/SKILL.md', 'explainer-storytelling/SKILL.md',
    'film-framework/roles/screenwriter.md', 'film-framework/templates/treatment.md'])
    follow(route, guide + '#decide-what-the-viewer-has-to-know')
  for (const route of ['canon-and-script/SKILL.md', 'coded-graphics/explainer.md', 'explainer-storytelling/SKILL.md',
    'film-framework/roles/screenwriter.md'])
    follow(route, guide + '#test-the-words-before-the-pictures')
  follow('audio-production/SKILL.md', 'canon-and-script/SKILL.md#check-the-narration')
})

test('a first rehearsal reaches the rule for how much its viewer has to see', () => {
  const rule = 'shot-previsualization/guidance.md#choose-detail-for-the-first-rehearsal'
  const storyboard = 'film-framework/templates/storyboard.md'
  for (const route of ['film-framework/first-session.md', 'shot-previsualization/SKILL.md', storyboard]) follow(route, rule)
  const question = read(storyboard).split(/\r?\n/).find(line => line.startsWith('Question for the viewer and review hold:'))
  assert.ok(question?.includes('guidance.md#choose-detail-for-the-first-rehearsal'),
    'The storyboard question line needs the link to ' + rule)
})
