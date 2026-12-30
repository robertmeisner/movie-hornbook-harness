import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const read = file => readFileSync(new URL(file, skills), 'utf8').replaceAll('\r\n', '\n')
const framework = new URL('film-framework/', skills)
const registry = JSON.parse(read(new URL('skills-registry.json', framework))).skills
const entry = registry.find(skill => skill.id === 'situational-continuity')

test('neighbouring scenes reach the registered skill through staging, rehearsal and review', () => {
  assert.ok(entry, 'missing situational-continuity in the film registry')
  for (const trigger of ['staging', 'splitting', 'joining', 'revising', 'reviewing neighbouring scenes', 'dialogue', 'occlusion']) {
    assert.ok(entry.triggers.some(text => text.includes(trigger)), trigger)
  }
  const target = new URL(entry.file, framework)
  for (const route of ['storyboard-and-continuity/SKILL.md', 'physical-plausibility/SKILL.md',
    'shot-previsualization/SKILL.md', 'film-framework/procedures/video-output-review.md']) {
    const links = [...read(route).matchAll(/\]\(([^)]+)\)/g)]
    assert.ok(links.some(([, href]) => new URL(href, new URL(route, skills)).href === target.href), route)
  }
  const workflow = read('../workflows/film-output-review/film-output-review.yaml')
  const review = workflow.split('  - id: review\n')[1].split('\n  - id: ')[0]
  const prompt = review.match(/^    prompt: \|\n((?:      .*\n|\n)+)/m)[1]
  assert.ok(prompt.includes('.agents/skills/' + entry.id + '/SKILL.md'))
  const cue = prompt.split('\n').find(line => line.includes('/' + entry.id + '/SKILL.md'))
  const description = read(target).match(/^description: ([^.]+)/m)[1]
  for (const subject of ['limb positions', 'wardrobe', 'surroundings']) {
    assert.ok(cue.includes(subject), 'review cue missing ' + subject)
    assert.ok(description.includes(subject), 'discovery missing ' + subject)
  }
})

test('worked joins preserve overlapping supports and distinguish breaks from supported changes', () => {
  assert.ok(entry, 'no registered continuity cases')
  const rows = read(new URL(entry.file, framework)).split('\n').filter(line => line.startsWith('| '))
    .slice(1).map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
  const cases = new Map(rows.map(([id, before, after, evidence, decision]) => [id, { before, after, evidence, decision }]))
  const grip = cases.get('Parcel')
  assert.match(grip.before, /A right/)
  assert.match(grip.evidence, /label B.*A right \+ B left.*A releases/)
  assert.match(grip.after, /B left alone/)
  for (const [id, before, after, basis, outcome] of [
    ['Free arm', /left hand on rail/, /left hand overhead/, /right grip unchanged.*one frame/i, /^Repair/],
    ['Cuff', /wet.*rolled/, /dry.*buttoned/, /no time.*dry/i, /^Repair/],
    ['Door', /door closed/, /door open/, /same arch.*no swing/i, /^Repair/],
    ['Reverse', /screen left/, /screen right/, /same right foot.*drain/i, /^Keep/],
    ['Raincoat', /hood down/, /hood up/, /rain.*pulls/i, /^Keep/],
    ['Hidden foot', /left foot planted/, /feet hidden/, /bench/, /^Unknown.*first reveal/]
  ]) {
    const row = cases.get(id)
    assert.ok(row, id)
    assert.match(row.before, before, id)
    assert.match(row.after, after, id)
    assert.match(row.evidence, basis, id)
    assert.match(row.decision, outcome, id)
  }
  for (const [id, basis, outcome] of [
    ['Blocked detour', /no clearance/, 'Repair'],
    ['Open detour', /behind the load/, 'Keep'],
    ['Paw', /stamp/, 'Repair'],
    ['Reply', /no sight line or audible cue/, 'Repair'],
    ['Scarf', /same knot/, 'Keep'],
    ['Time jump', /departure.*elapsed.*arrival/, 'Keep']
  ]) {
    const row = cases.get(id)
    assert.match(row.evidence, basis, id)
    assert.equal(row.decision.split(' ')[0], outcome, id)
  }
})

function workedRows(header) {
  const skill = new URL(entry.file, framework)
  assert.ok(read(skill).includes('](history.md)'), 'missing linked history and replay cases')
  const table = read(new URL('history.md', skill)).split('\n\n').find(block => block.startsWith('| ' + header + ' |'))
  assert.ok(table, header)
  return table.split('\n').slice(2)
    .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()))
}

test('the opening carries the split into the present and fitting leaves both pieces loose', () => {
  const rows = workedRows('Cut')
  const walk = column => rows.toSorted((a, b) => a[column].localeCompare(b[column]))
    .map(([, , state, condition, base, tip]) => [state, condition, base, tip])
  const story = walk(1)
  assert.deepEqual(story, [
    ['C1', 'intact', 'A', 'attached'],
    ['C2', 'contact', 'A', 'B'],
    ['C3', 'taut', 'A', 'B'],
    ['C4 + T1', 'split', 'A', 'B'],
    ['C5 + T2', 'split', 'A', 'B'],
    ['C6 + T3', 'loose fit', 'A', 'B'],
    ['C7 + T4', 'stitched', 'A', 'A']
  ])
  assert.deepEqual(walk(0), [story[4], ...story.slice(0, 4), ...story.slice(5)])
})

test('the replay turns away after 18 poses and the correction lasts through the reaction', () => {
  const frames = workedRows('Event').flatMap(([event, start, end, source, repeat, fixed, times]) => {
    assert.equal(event, 'R1')
    const offsets = start === end ? [+start] : [+start, +end]
    const clock = origin => offsets.map(n => ((origin + n) / 20).toFixed(2)).join('–')
    assert.equal(times, clock(40) + ' / ' + clock(0))
    return Array.from({ length: Number(end) - Number(start) + 1 }, (_, i) =>
      [Number(start) + i, source, repeat, fixed])
  })
  assert.deepEqual(frames.map(([frame]) => frame), Array.from({ length: 21 }, (_, i) => i))
  const mismatch = (column, span) => span.find(row => row[1] !== row[column])
  assert.deepEqual(mismatch(2, frames), [18, '↶', '↷', '↶'])
  assert.deepEqual(frames[19], [19, '↖', '↗', '↖'])
  assert.deepEqual(frames.at(-1), [20, '←', '→', '←'])
  assert.equal(mismatch(3, frames), undefined)
  assert.equal(mismatch(2, frames.slice(0, 18)), undefined)
})
