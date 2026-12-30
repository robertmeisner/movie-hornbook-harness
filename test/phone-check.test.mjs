import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('a moving card covers the title only while their times and boxes overlap', () => {
  const skill = new URL('../harness/video-creator/skills/edit-and-conform/SKILL.md', import.meta.url)
  const link = readFileSync(skill, 'utf8').match(/\]\((phone-check\.md)\)/)
  assert.ok(link, 'missing route to the worked phone check')
  const page = readFileSync(new URL(link[1], skill), 'utf8')
  const { word, raised, card, lateStart } = JSON.parse(page.split('```json')[1].split('```')[0])

  function crossing([left, top, right, bottom], start = card.start) {
    if (bottom <= card.top || top >= card.bottom) return null
    return [start + (left - card.width) / card.pxPerMs, start + right / card.pxPerMs]
  }
  function obscured(interval) {
    return interval !== null && interval[0] < word.end && interval[1] > word.start
  }

  const original = crossing(word.box)
  assert.deepEqual(original, [1030, 1210])
  assert.ok(word.start < original[0] && original[1] < word.end)
  assert.ok(obscured(original))
  assert.equal(obscured(crossing(raised)), false)
  const late = crossing(word.box, lateStart)
  assert.ok(late[0] > word.end)
  assert.equal(obscured(late), false)
})
