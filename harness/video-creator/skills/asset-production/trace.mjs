// Optional read-only lookup for the small film-library example. No media access.
import { readFileSync } from 'node:fs'

function trace({ items, changes }, id) {
  if (!Array.isArray(items) || !Array.isArray(changes)) throw Error('Expected items and changes arrays')
  const byId = new Map()
  const parents = new Map()
  const revision = new Map()
  const named = value => typeof value === 'string' && value.trim() !== ''

  for (const item of items) {
    if (!named(item?.id) || !named(item.kind)) throw Error('Each item needs an ID and kind')
    if (byId.has(item.id)) throw Error('Duplicate ID ' + item.id)
    byId.set(item.id, item)
    parents.set(item.id, [])
  }
  if (!byId.has(id)) throw Error('Unknown ID ' + id)
  for (const item of items) {
    if (item.uses === undefined) continue
    if (!Array.isArray(item.uses)) throw Error('Expected uses array for ' + item.id)
    for (const child of item.uses) {
      if (!byId.has(child)) throw Error('Missing link from ' + item.id + ' to ' + child)
      parents.get(child).push(item.id)
    }
  }

  for (const change of changes) {
    if (!byId.has(change?.id) || !['when', 'by', 'from', 'to', 'why'].every(k => named(change[k]))) {
      throw Error('Incomplete or unlinked change')
    }
    if (revision.has(change.id) && revision.get(change.id) !== change.from) {
      throw Error('Broken history for ' + change.id)
    }
    revision.set(change.id, change.to)
  }
  for (const [key, latest] of revision) {
    if (byId.get(key).current !== latest) throw Error('Stale current choice for ' + key)
  }

  // Set iteration visits newly discovered neighbours once, even with shared links.
  function walk(next) {
    const found = new Set([id])
    for (const key of found) for (const other of next(key)) found.add(other)
    found.delete(id)
    return [...found].sort()
  }
  return {
    item: byId.get(id),
    uses: walk(key => byId.get(key).uses ?? []).map(key => byId.get(key)),
    scenes: walk(key => parents.get(key)).filter(key => byId.get(key).kind === 'scene'),
    changes: changes.filter(change => change.id === id)
  }
}

function scenePair(registry, previous, next) {
  const a = trace(registry, previous)
  const b = trace(registry, next)
  if (previous === next || a.item.kind !== 'scene' || b.item.kind !== 'scene') {
    throw Error('Expected two different scene IDs in playback order')
  }
  const left = new Set(a.uses.map(item => item.id))
  const right = new Set(b.uses.map(item => item.id))
  return {
    previous: a.item,
    next: b.item,
    shared: a.uses.filter(item => right.has(item.id)),
    previousOnly: a.uses.filter(item => !right.has(item.id)),
    nextOnly: b.uses.filter(item => !left.has(item.id)),
    changes: registry.changes.filter(change => left.has(change.id) || right.has(change.id) ||
      change.id === previous || change.id === next)
  }
}

try {
  const [, , path, id, next] = process.argv
  if (!path || !id || process.argv.length > 5 || next === '') {
    throw Error('Usage: node trace.mjs <registry.json> <id> [next-scene-id]')
  }
  const registry = JSON.parse(readFileSync(path, 'utf8'))
  console.log(JSON.stringify(next ? scenePair(registry, id, next) : trace(registry, id), null, 2))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
