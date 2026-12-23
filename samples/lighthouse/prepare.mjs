// Run from the repository. Open only the printed directory in a fresh session.
import { createHash } from 'node:crypto'
import { cpSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '../..')
const source = join(repo, 'harness/video-creator/skills')
const checksums = JSON.parse(readFileSync(join(here, 'checksums.json'), 'utf8'))
const inputs = [
  'WORLD.md', 'assets/registry.json',
  ...['watch.gif', 'watch.py', 'plan.png', 'inspection.png'].map(name => 'assets/sources/latarnia/' + name)
]

function contains(root, child) {
  const path = relative(root, child)
  return !isAbsolute(path) && path !== '..' && !path.startsWith('..' + sep)
}

function ordinary(path) {
  const stat = lstatSync(path)
  if (!stat.isFile() && !stat.isDirectory()) throw Error('Unexpected link or special file in ' + path)
  return true
}

if (process.argv.length > 3) throw Error('Usage: node prepare.mjs [clean HB build skills directory]')
const skills = realpathSync(process.argv[2] ?? source)
const temp = realpathSync(tmpdir())
if (contains(repo, temp) || contains(skills, temp)) throw Error('Choose a system temp folder outside the project and skills')
const registry = JSON.parse(readFileSync(join(source, 'film-framework/skills-registry.json'), 'utf8'))
const ids = ['film-framework', ...registry.skills.map(skill => skill.id)]
if (process.argv[2]) {
  ids.push('ponytail', ...'batch coordinator delivery engineering guide implementer owner po project-shape report review testing'.split(' ').map(name => 'hb-' + name))
}

const trial = mkdtempSync(join(temp, 'film-lab-'))
try {
  for (const path of inputs) {
    const key = 'start/' + path
    const data = readFileSync(join(here, key))
    if (createHash('sha256').update(data).digest('hex') !== checksums[key]) throw Error('Changed input ' + key)
    const out = join(trial, path)
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, data, { flag: 'wx' })
  }
  for (const id of ids) {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) throw Error('Invalid skill name')
    const from = join(skills, id)
    if (!lstatSync(join(from, 'SKILL.md')).isFile()) throw Error('Missing instructions for ' + id)
    cpSync(from, join(trial, '.agents/skills', id), { recursive: true, filter: ordinary })
  }
  console.log(trial)
} catch (error) {
  rmSync(trial, { recursive: true, force: true })
  throw error
}
