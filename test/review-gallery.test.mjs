import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

test('World keeps look, support and movement decisions specific to the requested state', () => {
  const file = new URL('../harness/video-creator/skills/local-film-review/scenarios.md', import.meta.url)
  const shot = readFileSync(file, 'utf8').split(/^## \d+\. /m)[4]
  const rows = shot.split('\n').filter(line => line.startsWith('| ')).map(line =>
    line.split('|').slice(1, -1).map(cell => cell.trim()))

  for (const [asset, state, ...expected] of [
    ['Bowl', 'Pier hook, full', 'None', 'Missing', 'Qualified', 'Qualified'],
    ['Bowl', 'Pier hook, low', 'Low close-up', 'Reviewed', 'Missing', 'Missing'],
    ['Bowl', 'Gate ring, full', 'Low close-up', 'Missing', 'Qualified', 'Missing'],
    ['Bowl', 'Gate ring, low', 'Gate still', 'Qualified', 'Qualified', 'Qualified'],
    ['Sail', 'Intact', 'Clean weave', 'Reviewed'],
    ['Sail', 'Torn', 'Rip sketch', 'Missing'],
    ['Sail', 'Temporary fit', 'Mended still', 'Missing'],
    ['Sail', 'Repaired', 'Mended still', 'Qualified']
  ]) {
    const matches = rows.filter(([id, moment]) => id === asset && moment === state)
    assert.deepEqual(matches.map(row => row.slice(2)), [expected], `${asset} at ${state}`)
  }
})
