import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const docs = new URL('../docs/', import.meta.url)

// Encoding a film anew drops the record that the video service wrote into it.
// Programs drew the rehearsals and the guides, so those need no label.
test('every example film that AI made says so in its own file', () => {
  const films = readdirSync(docs, { recursive: true }).filter(name => name.endsWith('.mp4') && !/(rehearsal|-guide)\.mp4$/.test(name))
  assert.ok(films.length > 0)
  assert.deepEqual(films.filter(name => !/c2pa|AI made the realistic pictures/.test(readFileSync(new URL(name, docs), 'latin1'))), [])
})
