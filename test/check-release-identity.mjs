// Inspect raw Git metadata before either ref leaves this checkout. Never print an address.
import { execFileSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args], { encoding: 'utf8' }).trim()

function identity(line, role) {
  // The maintainer's GitHub account ID and login are public. Reject other identities.
  if (!/ <946465\+robertmeisner@users\.noreply\.github\.com> \d+ [+-]\d{4}$/.test(line)) {
    throw new Error('Unapproved release email for ' + role + '. Stop before pushing. See docs/before-opening.md.')
  }
}

function inspect(kind, ref, roles) {
  if (git('cat-file', '-t', ref) !== kind) throw new Error(kind === 'tag' ? 'Expected an annotated tag' : 'Expected a commit object')
  const header = git('cat-file', '-p', ref).split('\n\n', 1)[0].split('\n')
  for (const role of roles) {
    const lines = header.filter(line => line.startsWith(role + ' '))
    if (lines.length !== 1) throw new Error('Missing or ambiguous ' + role)
    identity(lines[0], role)
  }
  return header
}

export function checkIdentity(args) {
  if (!args.length) {
    identity(git('var', 'GIT_AUTHOR_IDENT'), 'author')
    identity(git('var', 'GIT_COMMITTER_IDENT'), 'committer and tagger')
    return
  }
  const [commit, tag] = args
  if (args.length > 2 || !/^[0-9a-f]{40}$/.test(commit) ||
      (args.length === 2 && !/^v\d+\.\d+\.\d+$/.test(tag))) {
    throw new Error('Expected a full release commit ID and optionally a vX.Y.Z tag')
  }
  inspect('commit', commit, ['author', 'committer'])
  if (tag) {
    const header = inspect('tag', 'refs/tags/' + tag, ['tagger'])
    if (!header.includes('object ' + commit) || !header.includes('type commit') ||
        !header.includes('tag ' + tag)) throw new Error('Tag does not name this release commit')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  checkIdentity(process.argv.slice(2))
  console.log('Release email check passed')
}
