import { pathToFileURL } from 'node:url'

export const example = {
  cut: 'switch-v1', contact: [5, 6, 7], generated: [0, 5, 6, 7, 12, 24],
  viewers: ['A', 'B'],
  responses: [
    { cut: 'switch-v1', viewer: 'A', pass: 'first', delivered: [0, 12, 24], verdict: 'inferred' },
    { cut: 'switch-v1', viewer: 'B', pass: 'first', delivered: [0, 6, 12, 24], verdict: 'seen' },
    { cut: 'switch-v1', viewer: 'A', pass: 'revisit', delivered: [4, 5, 6, 7, 8], verdict: 'seen' }
  ]
}

function frames(indices) {
  if (!Array.isArray(indices) || indices.some(i => !Number.isSafeInteger(i) || i < 0))
    throw new Error('Expected zero-based frame indices')
  return [...indices]
}

export function coverage({ cut, contact, generated, viewers, responses }) {
  if (!cut?.trim() || !frames(contact).length) throw new Error('Identify the cut and contact frames')
  const rows = new Map()
  for (const viewer of viewers) {
    if (!viewer.trim() || viewer !== viewer.trim() || rows.has(viewer)) throw new Error('Invalid viewer list')
    rows.set(viewer, { viewer })
  }
  let pending = rows.size
  for (const response of responses) {
    const { viewer, pass, verdict } = response
    const row = rows.get(viewer)
    if (response.cut !== cut) throw new Error('Wrong cut')
    if (!row) throw new Error('Unknown viewer')
    if (pass !== 'first' && pass !== 'revisit') throw new Error('Unknown pass')
    if (row[pass]) throw new Error('Refusing duplicate response')
    if (pass === 'revisit' && pending) throw new Error('Wait for all first reactions')
    if (!['seen', 'inferred', 'unclear'].includes(verdict)) throw new Error('Unknown verdict')
    const delivered = frames(response.delivered)
    if (!delivered.length) throw new Error('Missing delivery evidence')
    const overlap = delivered.filter(i => contact.includes(i))
    if (!overlap.length && verdict === 'seen') throw new Error('Contact was undelivered')
    row[pass] = { delivered, overlap, verdict }
    if (pass === 'first') pending--
  }
  if (pending || !rows.size) throw new Error('Missing first reactions')
  return { cut, contact, generated: frames(generated), viewers: [...rows.values()], normalSpeed: 'open' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(coverage(example), null, 2))
