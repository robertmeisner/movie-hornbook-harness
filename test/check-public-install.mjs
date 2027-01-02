// Run from the canonical checkout, before or after its tag is public. Use fresh, anonymous Git
// clients for the film project, independent of the Actions checkout token.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout } from 'node:timers/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { checkPolicy, checkProjectSpace } from './check-movie-policy.mjs'
import { rehearse } from './check-platform.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const json = path => JSON.parse(readFileSync(path, 'utf8'))
const upstream = 'robertmeisner/hornbook'
const movie = 'robertmeisner/movie-hornbook-harness'

const url = 'https://github.com/' + upstream + '.git'
const number = tag => tag.replace(/^v/, '')

export function upstreamTag(refs, requested) {
  // Match the stable release line used by the movie profile. Prefer the
  // commit behind an annotated tag over the tag object itself.
  const tags = new Map()
  for (const line of refs.trim().split(/\r?\n/)) {
    const m = line.match(/^([0-9a-f]{40})\s+refs\/tags\/(v?0\.12\.(0|[1-9]\d*))(\^\{\})?$/)
    if (!m) continue
    const [, commit, tag, patch, peeled] = m
    if (requested !== undefined && number(tag) !== number(requested)) continue
    assert.ok(Number.isSafeInteger(Number(patch)))
    const entry = tags.get(tag) ?? { tag, patch: Number(patch) }
    const key = peeled ? 'peeled' : 'object'
    if (entry[key]) assert.equal(entry[key], commit, 'Conflicting refs for ' + tag)
    entry[key] = commit
    tags.set(tag, entry)
  }
  assert.ok(tags.size, 'No public Hornbook 0.12 release tag')
  const found = requested === undefined ? [...tags.values()].sort((a, b) => b.patch - a.patch)[0] : tags.get(requested)
  assert.ok(found?.object, 'No public Hornbook tag ' + requested)
  const { tag, patch } = found
  const commit = found.peeled ?? found.object
  for (const other of tags.values()) {
    if (other.patch !== patch) continue
    assert.ok(other.object, 'Missing tag object for ' + other.tag)
    assert.equal(other.peeled ?? other.object, commit, 'Conflicting tags for ' + tag)
  }
  return { tag, patch, commit }
}

export function checkVoiceGuide(skills) {
  const guide = 'audio-production/references/voice-and-captions.md'
  for (const skill of ['audio-production', 'edit-and-conform', 'independent-review', 'release-delivery']) {
    const page = readFileSync(join(skills, skill, 'SKILL.md'), 'utf8')
    const href = skill === 'audio-production' ? 'references/voice-and-captions.md' : '../' + guide
    assert.ok([...page.matchAll(/\[[^\]\n]+\]\(([^)]+)\)/g)].some(([, link]) => link === href),
      skill + ' needs a link to ' + guide)
  }
  assert.ok(readFileSync(join(skills, guide), 'utf8').trim(), guide)
}

function checkClient(base, commit) {
  assert.equal(commit, base.commit,
    `Hornbook CLI ${commit} does not match installed Hornbook ${base.version} (${base.commit}). Check out that tag before running workflows.`)
}

export function verifyBuild(dir, release, hb, client) {
  const bases = json(join(dir, 'harness.lock.json')).bases
  // Hornbook publishes a version as 0.12.N and as v0.12.N. The commit below decides.
  for (const { ref, tag, commit } of [release, hb]) {
    assert.equal(number(bases[ref]?.tag ?? ''), number(tag), 'Unexpected tag for ' + ref)
    assert.equal(bases[ref].commit, commit, 'Unexpected commit for ' + ref)
  }
  checkClient(bases[hb.ref], client)
  assert.equal(bases[hb.ref].version, number(hb.tag), 'Unexpected Hornbook version')
  checkVoiceGuide(join(dir, 'skills'))
  const core = join(dir, 'claude/hb-core')
  checkPolicy(readFileSync(join(core, 'policy.md'), 'utf8'), json(join(core, 'policy-core-parts.json')))
  for (const path of ['skills/film-framework/first-session.md', 'skills/software-recording/SKILL.md',
    'archon/hornbook/film-output-review/font.mjs', 'archon/hornbook/film-output-review/frames.mjs', 'archon/hornbook/film-verify.mjs']) {
    assert.ok(readFileSync(join(dir, path)).length > 0, path)
  }
  return bases[hb.ref]
}

// Before its tag is public (docs/releasing.md, step 3) a version is tested from a local copy that has the tag.
// After its release the public tag must exist. listTag throws when Git cannot read the tags.
export function beforeTag(event, tag, listTag) {
  if (listTag()) return false
  assert.notEqual(event, 'release', tag + ' is released, but its tag is missing')
  return true
}

// The steps of README.md, "Using it", from an empty folder. The commands come from
// that page, so a changed step there stops this check instead of going untested.
export function readmeSteps(readme) {
  const find = pattern => readme.match(pattern)?.[1] ?? assert.fail('README.md no longer holds ' + pattern)
  const typed = command => find(new RegExp('`(' + command.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')`'))
  const route = (name, push) => {
    const commands = [`git remote get-url --all ${name}`, `git remote get-url --push --all ${name}`].map(typed)
    for (const command of commands) assert.ok(readme.indexOf(command) < readme.indexOf(typed(push)), 'Check addresses before ' + push)
    return commands
  }
  return {
    clone: find(/^(git clone --branch 0\.12\.\d+ https:\/\/github\.com\/robertmeisner\/hornbook\.git hornbook-for-film)$/m),
    head: find(/^(git -C hornbook-for-film rev-parse HEAD)$/m),
    commit: find(/^Check for `([0-9a-f]{40})`/m),
    profile: find(/"extends": "(git:robertmeisner\/movie-hornbook-harness@[^"]+)"/),
    hb: typed('node ../hornbook-for-film/bin/hb.mjs'),
    start: ['git config --global user.name "Your Name"', 'git config --global user.email "<your noreply address>"',
      'git init -b main'].map(typed),
    first: typed('git commit --only --allow-empty -m "Start"'),
    shelve: typed('git stash push -m "Before Movie Harness"'),
    restore: typed('git stash apply --index'),
    local: ['git init --bare -b main ../film-private.git', 'git -C ../film-private.git rev-parse --absolute-git-dir',
      'git remote add origin "PRIVATE_PATH"'].map(typed),
    origin: route('origin', 'git push -u origin main'),
    privateRoute: route('hb-private', 'git push -u hb-private main'),
    publish: typed('git push -u origin main'),
    init: typed('hb init --as codex:director'),
    replace: find(/^3\. In `hornbook\.json`, replace `(hb:default)` with the movie profile value above/m),
    disk: typed('"disk": { "runGB": 5 }'),
    apply: typed('hb apply --as codex:director'),
    setup: find(/Follow the “(Setup files to save)” commands in order/),
    save: ['git commit -m "Set up Movie Harness"', 'git push origin HEAD:main'].map(typed),
    check: find(/^5\. Run `(hb doctor --all)` to check the setup/m),
    version: typed('hb --version'),
    result: typed('drift none')
  }
}

export function checkRoute(run, commands, expected) {
  for (const command of commands) {
    assert.equal(run(command).replace(/\r?\n$/, ''), expected, 'unexpected destination for ' + command)
  }
}

function checkVersion(type, steps, pin) {
  assert.equal(type(steps.version).trim(), 'hb ' + number(pin.tag) + ' revision ' + pin.commit)
}

export function matchClient(type, steps, initial, base, refs, minimum) {
  assert.ok(base?.tag && base.version && base.commit, 'Missing Hornbook pin')
  const pin = upstreamTag(refs, base.tag)
  assert.equal(base.version, number(pin.tag))
  checkClient(base, pin.commit)
  assert.ok(pin.patch >= Math.max(minimum, initial.patch), 'Unexpected Hornbook downgrade')
  if (pin.patch === initial.patch) checkClient(base, initial.commit)
  else {
    type('git -C ../hornbook-for-film fetch https://github.com/robertmeisner/hornbook.git refs/tags/' + pin.tag + ':refs/tags/' + pin.tag)
    type('git -C ../hornbook-for-film checkout --detach refs/tags/' + pin.tag)
  }
  assert.equal(type('git -C ../hornbook-for-film rev-parse HEAD').trim(), base.commit)
  checkVersion(type, steps, base)
  assert.ok(type(steps.check).includes(steps.result), steps.check + ' does not say ' + steps.result)
}

// No assistant is installed or signed in where this runs.
function followReadme(cwd, env, release, steps, baseRef, listRefs, minimum) {
  const film = join(cwd, 'my-film')
  mkdirSync(film)
  // Shows progress at once and the whole output: nobody here can repeat a failure on a Mac. A command that hangs
  // ends after ten minutes, before GitHub ends the job without a reason.
  const type = (command, folder = film) => {
    console.log('> ' + command)
    const { status, stdout, error } = spawnSync(command.replace(/^hb(?= )/, steps.hb).replace('<your noreply address>', 'you@example.com'),
      { cwd: folder, env, shell: true, encoding: 'utf8', maxBuffer: 2 ** 26, timeout: 600_000, stdio: ['ignore', 'pipe', 'inherit'] })
    process.stdout.write(stdout ?? '')
    if (error) throw error
    assert.equal(status, 0, command)
    return stdout
  }
  const initial = upstreamTag(listRefs(), steps.clone.split(' ')[3])
  assert.equal(initial.commit, steps.commit)
  type(steps.clone, cwd)
  assert.equal(type(steps.head, cwd).trim(), steps.commit)
  checkVersion(type, steps, initial)
  steps.start.forEach(command => type(command))
  type(steps.first)
  writeFileSync(join(film, 'notes'), 'private')
  type('git add notes')
  type(steps.shelve)
  type(steps.local[0])
  const destination = type(steps.local[1]).trim()
  type(steps.local[2].replace('PRIVATE_PATH', destination))
  checkRoute(type, steps.origin, destination)
  type(steps.publish)
  const remote = 'git -C ../film-private.git ls-tree --name-only main '
  assert.equal(type(remote.trim()), '')
  type(steps.init)
  const settings = join(film, 'hornbook.json')
  const before = readFileSync(settings, 'utf8')
  assert.ok(before.includes(JSON.stringify(steps.replace)), 'hb init no longer writes ' + steps.replace)
  // GitHub promises its machines less than the 20 GB that the movie profile asks for before each run.
  writeFileSync(settings, before.replace(JSON.stringify(steps.replace), JSON.stringify(steps.profile)).replace('{', '{ ' + steps.disk + ','))
  let applied
  // The page says to run the same command again when a download breaks off.
  for (let left = 3; !applied; left--) {
    checkRoute(type, steps.origin, destination)
    try { applied = type(steps.apply) } catch (error) {
      if (left === 1 || error.code === 'ETIMEDOUT') throw error
      console.log('::warning::hb apply failed and is run again. Its message stands above.')
    }
  }
  const saving = applied.split(/\r?\n/).filter(line => /^\s+git (add|rm) /.test(line))
  assert.ok(applied.includes(steps.setup) && saving.length, 'hb apply names no setup files to save')
  for (const line of saving) type(line.trim())
  type(steps.save[0])
  assert.equal(type('git ls-tree HEAD -- notes'), '')
  checkRoute(type, steps.origin, destination)
  type(steps.save[1])
  assert.equal(type(remote + 'notes'), '')
  for (const path of ['hornbook.json', 'hornbook.lock.json']) assert.equal(type(remote + path).trim(), path)
  assert.equal(type('git status --porcelain'), '')
  assert.ok(type(steps.check).includes(steps.result), steps.check + ' does not say ' + steps.result)
  const { bases } = json(join(film, 'hornbook.lock.json'))
  assert.deepEqual([bases[steps.profile].tag, bases[steps.profile].commit], [release.tag, release.commit])
  const base = bases[baseRef]
  checkVersion(type, steps, initial)
  matchClient(type, steps, initial, base, listRefs(), minimum)
  if (!release.tag.startsWith('v0.3.') || Number(release.tag.split('.')[2]) >= 62) {
    for (const [root, folder] of [['.agents', 'board-codex'], ['.claude', 'board-claude']]) {
      mkdirSync(join(cwd, folder))
      const report = type(`node ${root}/skills/local-film-review/scene-board.mjs ../${folder}`)
      assert.ok(report.includes('original: original current, checked original.png + rehearsal.mp4'))
      for (const revision of ['swap', 'trim', 'both']) assert.ok(report.includes(revision + ': original STALE,'))
    }
  }
  for (const folder of ['.agents/skills/film-framework', '.archon/workflows/hornbook', '.hornbook/releases']) {
    assert.ok(type(remote + folder + '/'), folder + ' was not pushed')
  }
  // The one workflow that needs no AI account. It shows that hb starts, runs and checks workflows on this system.
  try {
    const { run } = JSON.parse(type('hb run hornbook-selftest --json --as codex:director'))
    type('hb run --wait ' + run + ' --as codex:director')
  } catch (error) {
    // hb names only the gate that failed. The reason stands in these files, which go with the scratch folder.
    const logs = join(film, '.hornbook')
    for (const name of readdirSync(logs).filter(name => /^last-run-.*\.log$/.test(name))) {
      console.log('> ' + name + '\n' + readFileSync(join(logs, name), 'utf8'))
    }
    throw error
  }
  type(steps.restore)
  assert.equal(type('git diff --cached --name-only').trim(), 'notes')
  assert.equal(type('git show :notes'), 'private')
  console.log('README hornbook-selftest passed without AI:', release.tag, release.commit,
    'initial', initial.tag, initial.commit, 'installed', base.tag, base.commit, 'staged work restored')
}

// On Windows a program of hb that is still ending can hold the folder for a moment. That must not decide the result.
async function removeFolder(folder) {
  // Archon makes its store of workflows read-only, and outside Windows nothing can be removed from such a folder.
  if (process.platform !== 'win32') spawnSync('chmod', ['-R', 'u+w', folder])
  for (let left = 30; left; left--) {
    try { return rmSync(folder, { force: true, recursive: true }) } catch (error) {
      if (left === 1) console.log('::warning::' + folder + ' could not be removed: ' + error.message)
      else await setTimeout(1000)
    }
  }
}

async function checkRelease(previous = false) {
  const version = json(join(root, 'package.json')).version
  assert.match(version, /^\d+\.\d+\.\d+$/)
  if (previous && (!version.startsWith('0.3.') || Number(version.split('.')[2]) < 60)) return
  const tag = 'v' + version
  if (process.env.GITHUB_EVENT_NAME === 'release') assert.equal(process.env.RELEASE_TAG, tag)
  const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  if (process.env.GITHUB_SHA) assert.equal(commit, process.env.GITHUB_SHA)
  const release = { ref: 'git:' + movie + '@' + version + '//profiles/movie', tag, commit }
  const profile = json(join(root, 'profiles/movie/hornbook.json'))
  assert.equal(profile.version, version)
  assert.equal(profile.extends, 'git:' + upstream + '@0.12//profiles/default')

  // The real path, as in a home folder: macOS and the Windows runner name their temp folder by a link or a short name.
  // Keep the name short: on a Mac hb puts a socket into this folder, and the whole path of a socket may have 103 bytes.
  const cwd = realpathSync.native(mkdtempSync(join(tmpdir(), 'hb-')))
  try {
    const env = {
      PATH: process.env.PATH, HOME: cwd, USERPROFILE: cwd, TMPDIR: cwd, TMP: cwd, TEMP: cwd,
      HB_HOME: join(cwd, 'hb-home'), ARCHON_HOME: join(cwd, 'archon-home'),
      GIT_TERMINAL_PROMPT: '0', GIT_CONFIG_GLOBAL: join(cwd, 'empty.gitconfig'),
      GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.longpaths',
      GIT_CONFIG_VALUE_0: 'true'
    }
    for (const key of ['SystemRoot', 'ComSpec', 'PATHEXT', 'ProgramFiles', 'WINDIR']) {
      if (process.env[key]) env[key] = process.env[key]
    }
    const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim()
    const source = 'https://github.com/' + movie
    const listRefs = () => git('ls-remote', '--tags', url)
    if (previous) {
      const prior = { tag: 'v0.3.59', commit: 'f27a4fd9e1e33ff135095c9976e8a4dfcf0b4c74',
        ref: 'git:' + movie + '@0.3.59//profiles/movie' }
      git('clone', '--quiet', '--depth=1', '--no-checkout', '--branch', prior.tag, source, 'prior')
      assert.equal(git('-C', 'prior', 'rev-parse', 'refs/tags/' + prior.tag + '^{commit}'), prior.commit)
      const steps = readmeSteps(git('-C', 'prior', 'show', prior.commit + ':README.md'))
      assert.equal(steps.clone.split(' ')[3], '0.12.900')
      assert.equal(steps.commit, 'd523ca31488b6104e2132e68e7c856f5c2c8623f')
      // The old README's floating movie range would now select the candidate.
      steps.profile = prior.ref
      console.log('Published recovery check', prior.tag, prior.commit)
      followReadme(cwd, env, prior, steps, profile.extends, listRefs, 906)
      return
    }
    if (beforeTag(process.env.GITHUB_EVENT_NAME, tag, () => git('ls-remote', source, 'refs/tags/' + tag))) {
      console.log(tag, 'is not public yet. This commit is tested in its place.')
      git('clone', '--quiet', '--bare', root, 'movie.git')
      git('-C', 'movie.git', 'tag', '--force', tag, commit)
      git('config', '--global', 'url.' + pathToFileURL(join(cwd, 'movie')).href + '.insteadOf', source)
    }
    const refs = listRefs()
    const hb = { ref: profile.extends, ...upstreamTag(refs) }
    git('clone', '--quiet', '--depth=1', '--branch', hb.tag, url, 'builder')
    const builder = git('-C', 'builder', 'rev-parse', 'HEAD')
    assert.equal(builder, hb.commit)
    const film = join(cwd, 'film')
    mkdirSync(film)
    writeFileSync(join(film, 'hornbook.json'), JSON.stringify({
      name: 'first-film', version: '0.0.1', agents: ['claude', 'codex'], extends: release.ref
    }))
    const cli = join(cwd, 'builder/bin/hb.mjs')
    const result = execFileSync(process.execPath, [cli, 'build', '--json'], { cwd: film, env, encoding: 'utf8' })
    const { dir } = JSON.parse(result)
    const steps = readmeSteps(readFileSync(join(root, 'README.md'), 'utf8'))
    const locked = verifyBuild(dir, release, hb, builder)
    assert.equal(upstreamTag(refs, locked.tag).commit, builder)
    checkProjectSpace(dir, film, cli, undefined, env)
    rehearse(dir)
    console.log('Verified Movie Harness', tag, commit, 'with Hornbook', hb.tag, hb.commit)
    followReadme(cwd, env, release, steps, hb.ref, listRefs, 906)
  } finally {
    await removeFolder(cwd)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  await checkRelease(true)
  await checkRelease()
}
