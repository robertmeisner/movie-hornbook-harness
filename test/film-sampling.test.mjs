// The review workflow's grid.mjs picks one picture for every half second of a clip. This runs it on the invented clip
// in fixtures/sampling-clip, whose README.md says how the clip was made.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const grid = fileURLToPath(new URL('../harness/video-creator/workflows/film-output-review/grid.mjs', import.meta.url))
const fixture = name => fileURLToPath(new URL('fixtures/sampling-clip/' + name, import.meta.url))
const expected = JSON.parse(readFileSync(fixture('expected.json'), 'utf8'))
const has = bin => !spawnSync(bin, ['-version'], { windowsHide: true }).error
const tools = has('ffmpeg') && has('ffprobe')
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex')

test('grid: the invented clip gives the expected samples, their exact pictures and the same result twice', { skip: !tools && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'film-sampling-'))
  try {
    const clip = join(dir, 'original.mp4')
    copyFileSync(fixture('clip.mp4'), clip)
    const sample = name => {
      const out = join(dir, name)
      mkdirSync(out)
      writeFileSync(join(out, 'load.json'), JSON.stringify({ originals: [{ path: 'original.mp4', lfsPointer: false }] }))
      const r = spawnSync(process.execPath, [grid, out], { cwd: dir, encoding: 'utf8', windowsHide: true })
      assert.equal(r.status, 0, r.stderr)
      return { at: join(out, 'grid'), manifest: JSON.parse(readFileSync(join(out, 'grid', 'manifest.json'), 'utf8')) }
    }
    const { at, manifest } = sample('one')

    const when = ({ index, pts, time }) => ({ index, pts, time })
    assert.deepEqual({
      sha256: manifest.source.sha256, nativeFrameCount: manifest.nativeFrameCount, timeBase: manifest.timeBase,
      sheetCount: manifest.sheets.length, first: when(manifest.first), last: when(manifest.last),
      grid: manifest.grid.map(g => ({ targetSeconds: g.targetSeconds, ...when(g) }))
    }, expected)

    // Each picture must show the frame its record names, by a full decode with the same ffmpeg.
    const pixels = path => {
      const r = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-i', path, '-map', '0:v', '-fps_mode', 'passthrough', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], { windowsHide: true, maxBuffer: 16 * 1024 * 1024 })
      assert.equal(r.status, 0, String(r.stderr))
      return r.stdout
    }
    const size = 160 * 90 * 3
    const all = pixels(clip)
    assert.equal(all.length, expected.nativeFrameCount * size)
    for (const [path, { index }] of [
      ...manifest.grid.map(g => [g.sourceImage, g]), [manifest.first.path, manifest.first], [manifest.last.path, manifest.last]
    ]) assert.ok(pixels(path).equals(all.subarray(index * size, (index + 1) * size)), path + ' does not show frame ' + index)

    const again = sample('two')
    const pictures = root => readdirSync(root, { recursive: true }).filter(name => name.endsWith('.png')).sort()
    const names = pictures(at)
    // Six samples (five targets and the last frame), five tiles, one sheet, first and last.
    assert.equal(names.length, 14)
    assert.deepEqual(pictures(again.at), names)
    for (const name of names) assert.equal(sha(join(again.at, name)), sha(join(at, name)), name)
    // The dropped fields hold absolute output paths.
    const pathFree = ({ calls, sheets, first, last, grid, ...rest }) => ({
      ...rest, sheets: sheets.length, first: { ...first, path: null }, last: { ...last, path: null },
      grid: grid.map(g => ({ ...g, sourceImage: null }))
    })
    assert.deepEqual(pathFree(again.manifest), pathFree(manifest))
    assert.equal(sha(clip), expected.sha256, 'the clip changed')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
