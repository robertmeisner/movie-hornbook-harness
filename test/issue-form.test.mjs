import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

// GitHub puts a form's labels on every issue opened with it, and this label lets an issue into the backlog. Case does not
// tell two labels apart on GitHub.
test('no issue form sets the label hb-intake', () => {
  const forms = new URL('../.github/ISSUE_TEMPLATE/', import.meta.url)
  for (const name of readdirSync(forms))
    assert.doesNotMatch(readFileSync(new URL(name, forms), 'utf8'), /hb-intake/i, name)
})
