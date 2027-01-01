import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { pathToFileURL } from 'node:url'

// Fictional Paper Mill /draw v1, motion mode, exercise sheet 2027-01-01.
const minimum = 400000
const original = {
  width: 400, height: 250,
  frames: [0, 40, 80, 120].map((ms, i) => ({
    ms, pixels: Buffer.from(Uint8Array.from({ length: 100000 }, (_, p) => (p + i * 31) % 251))
  }))
}

function double(frame) {
  const pixels = Buffer.alloc(800 * 500)
  for (let y = 0; y < 500; y++) {
    for (let x = 0; x < 800; x++) {
      pixels[y * 800 + x] = frame.pixels[Math.floor(y / 2) * 400 + Math.floor(x / 2)]
    }
  }
  return { ms: frame.ms, pixels }
}

export function matchesResize(source, copy) {
  if (copy.width !== source.width * 2 || copy.height !== source.height * 2 ||
      copy.frames.length !== source.frames.length) return false
  return source.frames.every(({ ms, pixels }, i) => {
    const frame = copy.frames[i]
    if (frame.ms !== ms || frame.pixels.length !== copy.width * copy.height) return false
    for (let p = 0; p < source.width * source.height; p++) {
      const k = Math.floor(p / source.width) * 2 * copy.width + p % source.width * 2
      for (const offset of [0, 1, copy.width, copy.width + 1]) {
        if (frame.pixels[k + offset] !== pixels[p]) return false
      }
    }
    return true
  })
}

function digest(clip) {
  const hash = createHash('sha256').update(JSON.stringify([clip.width, clip.height, clip.frames.map(f => f.ms)]))
  for (const frame of clip.frames) hash.update(frame.pixels)
  return hash.digest('hex')
}

function attempt(guide, floor, attachments, service) {
  if (floor == null) return { decision: 'unknown rule' }
  if (guide.width * guide.height < floor) return { decision: 'below minimum' }
  if (!matchesResize(original, guide)) return { decision: 'sequence' }
  if (digest(guide) !== service.receipts[1].hash || !isDeepStrictEqual(attachments, service.receipts)) return { decision: 'binding' }

  const { http, state: initial, ids } = service.create(attachments)
  if (initial === 'failed') return { http, state: initial, decision: 'stop' }
  const state = ids.length === 1 ? service.lookup(ids[0]) : 'unknown'
  if (state === 'failed') return { http, state, decision: 'stop' }
  if (state === 'succeeded') return { http, state, decision: 'review output' }
  return { http, state, decision: 'pending' }
}

export function exercise() {
  const frames = original.frames.map(double)
  const resized = { width: 800, height: 500, frames }
  const [a, b, c, d] = frames
  const receipts = [
    { role: 'still', hash: createHash('sha256').update(a.pixels).digest('hex'), id: 'image-1' },
    { role: 'motion', hash: digest(resized), id: 'video-2' }
  ]
  function run({ guide = resized, floor = minimum, attachments = receipts,
    reply = { http: 202, state: 'queued', ids: ['job-7'] } } = {}) {
    const row = { output: '3840x2160', pixels: guide.width * guide.height,
      creates: 0, lookups: [], charge: 'unknown', accepted: false }
    const service = {
      receipts,
      create(packet) {
        row.creates++
        if (!isDeepStrictEqual(packet, receipts)) throw Error('wrong packet')
        return reply
      },
      lookup(id) {
        row.lookups.push(id)
        if (id !== 'job-7') throw Error('wrong job')
        return reply.http === null ? 'queued' : 'succeeded'
      }
    }
    return { ...attempt(guide, floor, attachments, service), ...row }
  }
  const sequence = frames => ({
    ...run({ guide: { ...resized, frames } }),
    timesMs: frames.map(frame => frame.ms)
  })
  const timeout = (...ids) => run({ reply: { http: null, ids } })
  return {
    boundary: run(), small: run({ guide: original }), missing: run({ floor: null }),
    swap: sequence([a, { ...b, pixels: c.pixels }, { ...c, pixels: b.pixels }, d]),
    drop: sequence([a, c, d]),
    drift: sequence([a, b, { ...c, ms: 81 }, d]),
    stale: run({ attachments: [receipts[0], { ...receipts[1], id: 'video-old' }] }),
    reordered: run({ attachments: receipts.toReversed() }),
    failed: run({ reply: { http: 202, state: 'failed' } }),
    timeout: timeout('job-7'), noId: timeout(), ambiguous: timeout('job-7', 'job-8')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.table(exercise())
}
