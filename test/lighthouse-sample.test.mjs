import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const kit = fileURLToPath(new URL('../samples/lighthouse/', import.meta.url))
const film = fileURLToPath(new URL('../harness/video-creator/skills/', import.meta.url))
const read = path => readFileSync(join(kit, path), 'utf8')
const pins = JSON.parse(read('checksums.json'))
const digest = file => createHash('sha256').update(readFileSync(file)).digest('hex')
const files = root => readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => !entry.isDirectory()).map(entry => join(entry.parentPath, entry.name)
    .slice(root.length + 1).replaceAll('\\', '/')).sort()

function temporary(t) {
  const parent = mkdtempSync(join(tmpdir(), 'scene-check-'))
  t.after(() => rmSync(parent, { recursive: true, force: true }))
  return parent
}

function prepare(parent, where = kit) {
  return spawnSync(process.execPath, [join(where, 'prepare.mjs')], {
    cwd: parent, encoding: 'utf8', env: { ...process.env, TEMP: parent, TMP: parent, TMPDIR: parent }
  })
}

test('scene one, both trials and the directed project keep their byte identities and links', () => {
  const paths = ['prompt.txt', ...['start', 'results'].flatMap(dir =>
    files(join(kit, dir)).map(path => dir + '/' + path))]
  assert.deepEqual(Object.keys(pins).sort(), paths.sort())
  for (const path of paths) assert.equal(digest(join(kit, path)), pins[path], path)
  for (const path of ['results/agent/powrot.blend', 'results/directed/Watch.blend']) assert.ok(pins[path])
  for (const [prefix, doc] of [['', 'README.md'], ['start/', 'WORLD.md']]) {
    for (const [, path] of read(prefix + doc).matchAll(/\]\(([^)]+)\)/g)) {
      assert.ok(existsSync(join(kit, prefix, path)), path)
    }
  }
  const catalog = JSON.parse(read('start/assets/registry.json'))
  for (const item of catalog.items.filter(item => item.path)) {
    assert.equal(pins['start/' + item.path], item.sha256)
    assert.equal(readFileSync(join(kit, 'start', item.path)).length, item.bytes)
  }
  assert.match(read('start/WORLD.md'), /biały trójkąt/)
  assert.doesNotMatch(read('prompt.txt'), /świat|world|registry|plan|trójkąt|3d|blender|światło|asset/i)
})

test('a fresh project gets only scene one and film skills, and resolves both scenes', t => {
  const run = prepare(temporary(t))
  assert.equal(run.status, 0, run.stderr)
  const project = run.stdout.trim()
  assert.deepEqual(readdirSync(project).sort(), ['.agents', 'WORLD.md', 'assets'])
  assert.deepEqual(readdirSync(join(project, '.agents')), ['skills'])
  const installed = join(project, '.agents/skills')
  assert.deepEqual(files(installed), files(film.replace(/[\\/]$/, '')))
  assert.deepEqual(files(join(project, 'assets')), files(join(kit, 'start/assets')))
  for (const [path, hash] of Object.entries(pins)) {
    if (path.startsWith('start/')) assert.equal(digest(join(project, path.slice(6))), hash)
  }
  const lookup = spawnSync(process.execPath,
    [join(installed, 'asset-production/trace.mjs'), 'assets/registry.json', 'zapalenie', 'powrot'],
    { cwd: project, encoding: 'utf8' })
  assert.equal(lookup.status, 0, lookup.stderr)
  const result = JSON.parse(lookup.stdout)
  assert.deepEqual(result.shared.map(item => item.id).sort(),
    ['dzwignia', 'latarnik', 'noc', 'plan', 'pokoj', 'rysunek', 'soczewka', 'wieza', 'wlaz'])
  assert.deepEqual(result.previousOnly.map(item => item.id).sort(), ['chwyt', 'ruch'])
  assert.deepEqual(result.nextOnly, [])
})

test('a changed world fails before a trial is handed to the next agent', t => {
  const checkout = temporary(t)
  const dest = join(checkout, 'samples/lighthouse')
  mkdirSync(join(dest, 'start'), { recursive: true })
  for (const name of ['prepare.mjs', 'checksums.json']) copyFileSync(join(kit, name), join(dest, name))
  cpSync(join(film, 'film-framework'), join(checkout, 'harness/video-creator/skills/film-framework'), { recursive: true })
  writeFileSync(join(dest, 'start/WORLD.md'), 'Different room')
  const temp = temporary(t)
  const run = prepare(temp, dest)
  assert.notEqual(run.status, 0)
  assert.match(run.stderr, /Changed input start\/WORLD.md/)
  assert.equal(run.stdout, '')
  assert.deepEqual(readdirSync(temp), [])
})
