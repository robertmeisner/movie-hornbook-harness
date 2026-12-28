import { createHash } from 'node:crypto'
import { readFileSync, realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const text = value => typeof value === 'string' && value.trim() !== ''
const label = value => text(value) && /^[a-z0-9_-]+$/.test(value)
const pending = reason => ({ status: 'pending', reason })

export function fingerprint({ title, lines }) {
  if (typeof title !== 'string' || !Array.isArray(lines) || !lines.length)
    throw Error('Supply a title (empty if unseen) and the ordered lines.')
  const ordered = lines.map(({ speaker, name, words, reveals }, i) => {
    if (!text(speaker) || typeof name !== 'string' || !text(words) ||
        !Array.isArray(reveals) || !reveals.every(text))
      throw Error('Check speaker, name, words and reveals on line ' + (i + 1))
    return [speaker, name, words, reveals]
  })
  return createHash('sha256').update(JSON.stringify([title, ordered])).digest('hex')
}

export function viewerLine({ title, lines }, number) {
  if (!Number.isInteger(number) || number < 1 || number > lines.length)
    throw Error('Choose a line from 1 to ' + lines.length)
  const { name, words } = lines[number - 1]
  return { ...(number === 1 && title && { title }), ...(name && { name }), words }
}

export function check(script, history, id) {
  const current = fingerprint(script)
  if (!Array.isArray(history) || history.some(row => !label(row?.reader) || !label(row.id)) ||
      new Set(history.map(row => row.id)).size !== history.length)
    return pending('Check reader labels and unique receipt IDs throughout the history.')
  const index = history.findIndex(row => row.id === id)
  if (index < 0) return pending('No receipt. Keep the script as a draft.')
  const row = history[index]
  if (row.kind === 'informed')
    return pending(text(row.reason) ? 'Informed comparison: ' + row.reason : 'Give a reason for informed review.')
  if (row.kind !== 'first-read' || row.context !== 'unbriefed')
    return pending('Need an unbriefed first reading without inherited context.')
  if (history.slice(0, index).some(earlier => earlier.reader === row.reader))
    return pending('This reader already knows some of the project.')
  const { exposure } = row
  const categories = ['handoff', 'rememberedAnswer', 'revealingInstructions', 'priorCut']
  if (!exposure || typeof exposure !== 'object' || Array.isArray(exposure) ||
      Object.keys(exposure).length !== categories.length ||
      !categories.every(key => Object.hasOwn(exposure, key) && exposure[key] === 'no'))
    return pending('Need four explicit no answers about prior exposure.')
  if (row.script !== current) return pending('Script changed or missing. Try a new reader.')
  if (!['agent', 'human'].includes(row.source)) return pending('Identify agent or human.')
  if (!Array.isArray(row.answers) || row.answers.length !== script.lines.length || !row.answers.every(text))
    return pending('Need one account per line.')
  const first = row.firstUnclear
  if (first !== 'none' && !(Number.isInteger(first?.line) && first.line >= 1 &&
      first.line <= script.lines.length && text(first.gap)))
    return pending('Give the first unclear line and gap or explicit none.')
  return { status: 'recorded', script: current, id, firstUnclear: first,
    evidence: row.source === 'agent' ? 'agent prediction' : 'human response' }
}

function read(path) {
  try {
    return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    throw Error('Check that the file exists and contains valid UTF-8 JSON: ' + path)
  }
}

function run([file, history, id, ...extra]) {
  if (!file || extra.length || (history && !id))
    throw Error('Use node first-read.mjs script.json [line NUMBER | history.json ID]')
  const script = read(file)
  if (history && history !== 'line') return check(script, read(history), id)
  const hash = fingerprint(script)
  return history ? viewerLine(script, Number(id)) : { script: hash }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const result = run(process.argv.slice(2))
    console.log(JSON.stringify(result))
    if (result.status === 'pending') process.exitCode = 1
  } catch (error) {
    console.log(JSON.stringify(pending(error.message)))
    process.exitCode = 1
  }
}
