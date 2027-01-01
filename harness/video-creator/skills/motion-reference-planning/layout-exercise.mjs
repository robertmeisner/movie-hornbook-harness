import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'

const map = ['porter', 'platform'].map(role => ({
  filename: role + '.png',
  digest: createHash('sha256').update('synthetic image of ' + role).digest('hex'),
  role
}))

// Same camera at the cut. Signed horizontal positions of gate, post and lamp.
export const scene = {
  layout: [-3, 0, 2],
  guide: [-3, 0, 2],
  overhead: { from: -2, to: 2, depth: 1.5 },
  attachments: map.map(image => image.digest),
  bindings: map.map(image => image.digest),
  wording: map.map(image => image.role)
}

// Fixed square post and translating square footprints, in metres. Touch counts.
function clearance(path, halfWidth) {
  if (!path || ![path.from, path.to, path.depth].every(Number.isFinite)) return 'unresolved'
  const reach = 0.1 + halfWidth
  return Math.abs(path.depth) <= reach &&
    Math.min(path.from, path.to) <= reach && Math.max(path.from, path.to) >= -reach
    ? 'hit' : 'clear'
}

export function check({ layout, guide, overhead, attachments, bindings, wording }) {
  const aligned = sign => guide.length === layout.length &&
    layout.every((x, i) => guide[i] === sign * x)
  const covered = [attachments, bindings, wording].every(list => list.length === map.length) &&
    map.every(({ digest, role }) => {
      const slot = attachments.indexOf(digest)
      return slot >= 0 && bindings[slot] === digest && wording[slot] === role
    })
  return {
    guide: aligned(1) ? 'match' : aligned(-1) ? 'mirrored' : 'changed',
    person: clearance(overhead, 0.25),
    load: clearance(overhead, 1),
    images: covered ? 'match' : 'hold'
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const attachments = [...scene.attachments].reverse()
  const bindings = [...scene.bindings].reverse()
  const wording = [...scene.wording].reverse()
  const examples = {
    control: {},
    reflection: { guide: [3, 0, -2] },
    hidden: { overhead: null },
    crossing: { overhead: { ...scene.overhead, depth: 0.8 } },
    swapped: { attachments },
    staleWords: { attachments, bindings },
    revised: { attachments, bindings, wording }
  }
  for (const [name, changes] of Object.entries(examples)) {
    console.log(name, check({ ...scene, ...changes }))
  }
}
