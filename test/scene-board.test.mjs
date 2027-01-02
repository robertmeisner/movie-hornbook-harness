import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const exercise = new URL('../harness/video-creator/skills/local-film-review/scene-board.mjs', import.meta.url)

test('the scene board follows the resolved pictures, contact and actual clip', async t => {
  const { build, current } = await import(exercise)
  const root = mkdtempSync(join(tmpdir(), 'hb-board-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const read = name => readFileSync(join(root, name))
  const json = name => JSON.parse(read(name))
  const media = (tool, ...args) => execFileSync(tool, ['-v', 'error', ...args], { cwd: root, maxBuffer: 2 ** 21, timeout: 10000 })
  const pixels = (name, time = 0) => media('ffmpeg', '-ss', String(time), '-i', name,
    '-frames:v', '1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-')
  assert.doesNotThrow(() => build(root))
  assert.throws(() => build(root), /empty/)
  // Render the expected captions in one column, independently of board layout and metadata.
  const captions = ['Motion  3s', 'Motion  2s', '1  Robot', '2  Dock', '1  Dock', '2  Robot',
    '3  Red stop', '4  Entry', '5  Eye']
  writeFileSync(join(root, 'expected.ass'), [
    '[Script Info]', 'ScriptType: v4.00+', 'YCbCr Matrix: None', 'PlayResX: 320', 'PlayResY: 540',
    '[V4+ Styles]', 'Format: Name, Fontname, Fontsize, Bold, Alignment, PrimaryColour',
    'Style: Default,sans-serif,40,-1,7,&H00FFFFFF',
    '[Events]', 'Format: Start, End, Style, Text',
    ...captions.map((text, i) => `Dialogue: 0:00:00.00,0:00:01.00,Default,{\\pos(16,${10 + 60 * i})}${text}`)
  ].join('\n'))
  const reference = media('ffmpeg', '-f', 'lavfi', '-i', 'color=0x091b29:s=320x540,format=rgb24',
    '-vf', 'ass=expected.ass', '-frames:v', '1', '-f', 'rawvideo', '-')
  const original = json('original.json')
  const { request, handoff } = original
  const fresh = () => current(root, original, request, handoff)
  assert.ok(fresh())
  for (const edit of [
    r => r.images.reverse(),
    r => r.images[0].role = 'other',
    r => r.trim[1]--,
    r => r.prompt += ' Wait.'
  ]) {
    const changed = structuredClone(request)
    edit(changed)
    assert.equal(current(root, original, changed, handoff), false)
  }
  assert.equal(current(root, original, request, { ...handoff, take: 'B' }), false)
  const pictures = ['robot.png', 'dock.png', 'stop.png', 'exit.png', 'robot.png']
  const sources = pictures.map(name => pixels(name))
  assert.equal(new Set(sources.map(p => p.toString('base64'))).size, 4)
  for (const [id, swapped, seconds] of [
    ['original', false, 3], ['swap', true, 3], ['trim', false, 2], ['both', true, 2]
  ]) {
    const preview = json(id + '.json')
    const r = preview.request
    assert.ok(current(root, preview, r, handoff))
    assert.equal(current(root, original, r, handoff), id === 'original')
    const order = swapped ? [1, 0, 2, 3, 4] : [0, 1, 2, 3, 4]
    assert.deepEqual(r.images.map(i => i.file), order.map(i => pictures[i]))
    assert.deepEqual(Object.keys(r).sort(), ['clip', 'images', 'prompt', 'trim'])
    assert.ok(!JSON.stringify(r).includes('board'))
    assert.ok(r.prompt.includes(`robot @Image${swapped ? 2 : 1} at dock @Image${swapped ? 1 : 2}`))
    assert.deepEqual(r.trim, [0, seconds])
    assert.equal(r.clip, seconds === 3 ? 'rehearsal.mp4' : 'short.mp4')
    assert.equal(Number(media('ffprobe', '-show_entries', 'format=duration', '-of', 'csv=p=0', r.clip)), seconds)
    const board = pixels(preview.board)
    assert.equal(board.length, 640 * 720 * 3)
    const expected = [pixels(r.clip, 1.5), ...order.map(i => sources[i])]
    const labels = [seconds === 3 ? 0 : 1, ...(swapped ? [4, 5] : [2, 3]), 6, 7, 8]
    for (const [i, picture] of expected.entries()) {
      const start = (Math.floor(i / 2) * 240 + 60) * 640 + i % 2 * 320
      const strip = labels[i] * 60 * 960
      assert.ok(reference.subarray(strip, strip + 60 * 960).includes(255), 'missing caption ink')
      for (let y = 0; y < 60; y++) {
        const offset = (start + (y - 60) * 640) * 3
        const row = strip + y * 960
        assert.ok(board.subarray(offset, offset + 960).equals(reference.subarray(row, row + 960)),
          id + ' caption ' + captions[labels[i]] + ' row ' + y)
      }
      for (let y = 0; y < 180; y++) {
        const offset = (start + y * 640) * 3
        assert.ok(board.subarray(offset, offset + 960).equals(picture.subarray(y * 960, y * 960 + 960)), id + ' tile ' + i)
      }
    }
  }
  let written = readdirSync(root).reduce((sum, name) => sum + read(name).length, 0)
  for (const name of ['robot.png', 'exit.png', request.clip, original.board]) {
    const bytes = read(name)
    writeFileSync(join(root, name), 'changed')
    assert.equal(fresh(), false, name)
    writeFileSync(join(root, name), bytes)
    written += 7 + bytes.length
  }
  assert.ok(fresh())
  t.diagnostic(written + ' bytes written')
})
