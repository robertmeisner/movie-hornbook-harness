import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const skills = new URL('../harness/video-creator/skills/', import.meta.url)
const read = path => readFileSync(new URL(path, skills), 'utf8')
const lookup = fileURLToPath(new URL('asset-production/trace.mjs', skills))
const example = () => JSON.parse(read('film-framework/procedures/film-library.md').split('```json')[1].split('```')[0])

function run(t, catalog, id, rejection) {
  const dir = mkdtempSync(join(tmpdir(), 'film-library-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'registry.json')
  const before = JSON.stringify(catalog)
  writeFileSync(file, before)
  const result = spawnSync(process.execPath, [lookup, file, ...[id].flat()], { cwd: dir, encoding: 'utf8' })
  assert.ifError(result.error)
  assert.deepEqual(readdirSync(dir), ['registry.json'])
  assert.equal(readFileSync(file, 'utf8'), before)
  if (rejection) {
    assert.equal(result.status, 1)
    assert.match(result.stderr, rejection)
    assert.equal(result.stdout, '')
    return
  }
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('the published example finds shared references once and keeps scene-specific views separate', t => {
  const scene = run(t, example(), 'ignite')
  const refs = scene.uses.filter(item => item.kind === 'reference')
  assert.deepEqual(refs.map(item => item.id), ['coat', 'layout', 'plan', 'side', 'squall'])
  assert.equal(refs.find(item => item.id === 'side').current, 'side-B')
  const other = run(t, example(), 'reset')
  assert.deepEqual(other.uses.filter(item => item.kind === 'reference').map(item => item.id), ['coat', 'plan', 'side'])
  assert.deepEqual(run(t, example(), 'plan').scenes, ['ignite', 'reset'])
})

test('a later choice retains the earlier decision and points to both scenes for recheck', t => {
  const catalog = example()
  const ref = catalog.items.find(item => item.id === 'side')
  ref.current = 'side-C'
  catalog.changes.push({ ...catalog.changes[0], from: 'side-B', to: 'side-C', why: 'Clearer pivot' })
  const changed = run(t, catalog, ref.id)
  assert.deepEqual(changed.scenes, ['ignite', 'reset'])
  assert.equal(changed.item.current, 'side-C')
  assert.deepEqual(changed.changes.map(c => c.from), ['side-A', 'side-B'])
})

test('a missing or ambiguous link and inconsistent history cannot silently pass', t => {
  run(t, example(), 'typo', /Unknown ID/)
  const catalog = example()
  catalog.items.push(catalog.items[0])
  run(t, catalog, 'lever', /Duplicate ID/)
  catalog.items.pop()
  const change = catalog.changes[0]
  catalog.changes.push({ ...change, from: 'unrelated' })
  run(t, catalog, 'side', /Broken history/)
  catalog.changes.pop()
  change.to = 'wrong'
  run(t, catalog, 'side', /Stale current/)
  catalog.items.pop()
  run(t, catalog, 'side', /Missing link/)
})

test('a scene pair separates shared references from the previous ending and new views', t => {
  const book = example()
  book.items.push({ id: 'exit-plan', kind: 'reference', path: 'assets/sources/exit.svg' })
  book.items.find(item => item.id === 'reset').uses.push('exit-plan')
  const pair = run(t, book, ['ignite', 'reset'])
  assert.deepEqual(pair.shared.map(r => r.id), ['coat', 'keeper', 'lever', 'plan', 'room', 'side', 'tower'])
  assert.deepEqual(pair.previousOnly.map(r => r.id), ['layout', 'squall', 'storm'])
  assert.deepEqual(pair.nextOnly.map(r => r.id), ['exit-plan'])
  assert.equal(pair.changes[0].from, 'side-A')
  assert.equal(pair.shared.find(item => item.id === 'side').current, 'side-B')
  const reversed = run(t, book, ['reset', 'ignite'])
  assert.deepEqual(reversed.previousOnly, pair.nextOnly)
  assert.deepEqual(reversed.nextOnly, pair.previousOnly)
  assert.deepEqual(reversed.shared, pair.shared)
})

test('the scene comparison refuses invalid and incomplete handoffs without writing', t => {
  const book = example()
  run(t, book, ['ignite', 'side'], /two different scene IDs/)
  run(t, book, ['reset', 'reset'], /two different scene IDs/)
  run(t, book, ['reset', 'unknown'], /Unknown ID/)
  run(t, book, ['reset', ''], /Usage/)
  book.items.find(item => item.id === 'lever').uses.push('missing-view')
  run(t, book, ['ignite', 'reset'], /Missing link/)
})
