import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const sha = bytes => createHash('sha256').update(bytes).digest('hex')

// This exercise asks for the last two frames of the accepted range.
export function compare({ source, samples }, decoded) {
  const { in: start, outExclusive: end, ...identity } = source
  assert.deepEqual(identity, decoded.source)
  assert.ok(Number.isInteger(start) && Number.isInteger(end) &&
    start >= 0 && end - start >= 2 && end <= decoded.frames.length)
  assert.deepEqual(samples, decoded.frames.slice(end - 2, end))
}

export function exercise() {
  const cwd = mkdtempSync(join(tmpdir(), 'hb-cut-'))
  const run = (tool, args) => execFileSync(tool, ['-v', 'error', ...args], { cwd, windowsHide: true, timeout: 10000 })
  const path = 'pattern.mkv'
  const digest = () => sha(readFileSync(join(cwd, path)))
  const pixels = filters => run('ffmpeg', ['-nostdin', '-i', path, ...filters, '-fps_mode', 'passthrough',
    '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'])
  try {
    run('ffmpeg', ['-nostdin', '-f', 'lavfi', '-i', 'testsrc=size=32x32:rate=4',
      '-frames:v', '6', '-vf', 'setpts=PTS+2/TB', '-c:v', 'ffv1', path])
    const size = 32 * 32 * 3
    const selected = pixels(['-vf', 'select=between(n\\,2\\,3)'])
    assert.equal(selected.length, 2 * size)
    const plan = JSON.parse(readFileSync(new URL('../film-framework/templates/reference-plan.json', import.meta.url)))
    const { handoff, providerCompilation } = plan
    Object.assign(handoff, {
      clip: 'B', timelineNeighbour: 'A', storyPredecessor: 'A',
      source: { path, sha256: digest(), timeBase: '1/1000', nativeFrameCount: 6, in: 1, outExclusive: 4 },
      samples: [2, 3].map((index, i) => ({
        index, pts: 2000 + index * 250, seconds: index / 4,
        extractionSha256: sha(selected.subarray(i * size, (i + 1) * size))
      })),
      intent: 'supplementary', scope: 'pattern phase only', reason: 'same view, no fixed endpoint',
      stateToCarry: ['phase at exit'], unresolved: ['practice only, no production qualification']
    })

    const { streams, frames } = JSON.parse(run('ffprobe', ['-select_streams', 'v:0',
      '-show_entries', 'stream=time_base:frame=pts', '-of', 'json', path]))
    const timeBase = streams[0].time_base
    const [num, den] = timeBase.split('/').map(Number)
    const all = pixels([])
    assert.equal(all.length, frames.length * size)
    const decoded = {
      source: { path, sha256: digest(), timeBase, nativeFrameCount: frames.length },
      frames: frames.map(({ pts }, index) => ({
        index, pts, seconds: (pts - frames[0].pts) * num / den,
        extractionSha256: sha(all.subarray(index * size, (index + 1) * size))
      }))
    }
    compare(handoff, decoded)
    return { handoff, decoded, providerCompilation, scratchBytes: statSync(join(cwd, path)).size }
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { handoff, decoded, providerCompilation } = exercise()
  console.log(JSON.stringify({ handoff, fileTail: decoded.frames.at(-1), actualBindings: providerCompilation.actualBindings }, null, 2))
}
