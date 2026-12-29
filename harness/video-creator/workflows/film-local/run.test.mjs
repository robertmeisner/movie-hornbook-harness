import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { run } from './run.mjs';

const root = mkdtempSync(join(process.env.HB_TEST_TMP || tmpdir(), 'film-local-'));
after(() => rmSync(root, { recursive: true, force: true }));
// Keep the Git of these tests, also the one that run() starts, away from the settings, hooks and repository of the person.
for (const key of Object.keys(process.env)) if (key.startsWith('GIT_')) delete process.env[key];
Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: join(root, 'no-settings'), XDG_CONFIG_HOME: root });
let serial = 0;
const hash = data => createHash('sha256').update(data).digest('hex');
function fixture(kind = 'film-previs') {
  const folder = `case-${serial++}`;
  const dir = join(root, folder);
  mkdirSync(dir);
  const file = (name, data) => { writeFileSync(join(dir, name), data); return { path: name, sha256: hash(data) }; };
  const source = Buffer.alloc(3 * 2 * 3 * 3, 42);
  const before = file('before.rgb', source);
  const after = Buffer.from(source);
  // A moving target changes while a same-coloured neighbour stays protected;
  // its middle frame is occluded and deliberately unchanged.
  after[0] = 90; after[2 * 18 + 3] = 90;
  const mask = Buffer.alloc(18); mask[0] = 255; mask[2 * 6 + 1] = 255;
  const request = kind === 'film-previs'
    ? { width: 3, height: 2, fps: 24, frames: 3, source: before, shots: [{ id: 'a', frames: 1 }, { id: 'b', frames: 2, key: 1 }] }
    : { width: 3, height: 2, fps: 24, frames: 3, before, after: file('after.rgb', after), allowed: file('mask.raw', mask), first: 0, last: 2 };
  const name = kind === 'film-previs' ? 'previs.json' : 'repair.json';
  const save = () => writeFileSync(join(dir, name), JSON.stringify(request));
  save();
  return { folder, dir, request, save, out: join(root, `out-${serial}`), file };
}
const invoke = (kind, f, options = {}) => run(kind, f.folder, f.out, { root, requirePins: true, ...options });

test('previs maps shot clocks and writes PNG previews', () => {
  const f = fixture(); const report = invoke('film-previs', f);
  assert.deepEqual(report.shots.map(({ id, first, last, key }) => ({ id, first, last, key })), [
    { id: 'a', first: 0, last: 0, key: 0 }, { id: 'b', first: 1, last: 2, key: 2 },
  ]);
  assert.deepEqual(report.previews.map(p => p.frame), [0, 1, 2]);
  assert.equal(report.review, 'pending');
  for (const preview of report.previews) {
    const png = readFileSync(join(f.out, preview.path));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(hash(png), preview.sha256);
  }
  assert.equal(JSON.parse(readFileSync(join(f.out, 'report.json'))).kind, 'film-previs');
  assert.throws(() => invoke('film-previs', f));
});

test('previs shows both sides of each cut and each distinct key in timeline order', () => {
  const f = fixture();
  const shots = [
    { id: 'look', frames: 4, key: 0 },
    { id: 'insert', frames: 1 },
    { id: 'point', frames: 5, key: 1 },
    { id: 'target', frames: 3, key: 2 }
  ];
  const rgb = Buffer.from(Array.from({ length: 13 * 3 }, (_, i) => i + 10));
  Object.assign(f.request, { width: 1, height: 1, frames: 13, shots, source: f.file('shots.rgb', rgb) });
  f.save();
  const report = invoke('film-previs', f);
  assert.deepEqual(report.previews.map(p => p.frame), [0, 3, 4, 5, 6, 9, 10, 12]);
  for (const { frame, path, sha256 } of report.previews) {
    assert.equal(path, 'frame-' + String(frame).padStart(5, '0') + '.png');
    const png = readFileSync(join(f.out, path));
    assert.equal(hash(png), sha256);
    assert.deepEqual([...pngRows(png)], [0, ...rgb.subarray(frame * 3, frame * 3 + 3)]);
  }
});

test('repair checks a moving target and preserves protected pixels', () => {
  const f = fixture('film-repair-check'); const report = invoke('film-repair-check', f);
  assert.ok(report.changedInside > 0); assert.equal(report.changedOutside, 0); assert.equal(report.firstSpill, null);
  assert.ok(report.previews.length); assert.equal(JSON.parse(readFileSync(join(f.out, 'report.json'))).kind, 'film-repair-check');
});

test('repair exposes a missed frame and a late partial miss between previews without judging visibility', () => {
  for (const corrected of [false, true]) {
    const f = fixture('film-repair-check');
    const before = Buffer.alloc(9 * 3 * 3, 42);
    const after = Buffer.from(before);
    const mask = Buffer.alloc(9 * 3);
    for (let frame = 1; frame <= 7; frame++) {
      if (frame === 2) continue; // Hidden behind the post.
      mask.fill(255, frame * 3, frame * 3 + 2);
      if (!corrected && frame === 3) continue; // First visible frame missed.
      after.fill(90, frame * 9, frame * 9 + (!corrected && frame === 6 ? 3 : 6));
    }
    Object.assign(f.request, { width: 3, height: 1, frames: 9, first: 1, last: 7,
      before: f.file('source.rgb', before), after: f.file('edit.rgb', after), allowed: f.file('area.raw', mask) });
    f.save();
    invoke('film-repair-check', f);
    const report = JSON.parse(readFileSync(join(f.out, 'report.json')));
    const allowed = [0, 2, 0, 2, 2, 2, 2, 2, 0];
    const changed = corrected ? allowed : [0, 2, 0, 0, 2, 2, 1, 2, 0];
    assert.deepEqual(report.perFrame, allowed.map((count, frame) => ({ frame, allowed: count, changedInside: changed[frame] })));
    assert.deepEqual(report.previews.map(p => p.frame), [0, 1, 4, 7, 8]);
    assert.equal(report.changedInside, corrected ? 12 : 9);
    assert.equal(report.changedOutside, 0);
    assert.equal(report.error, null);
    assert.equal(report.review, 'pending');
  }
});

test('repair reports spill and unchanged footage before failing', () => {
  for (const mode of ['spill', 'outside', 'unchanged']) {
    const f = fixture('film-repair-check');
    const data = readFileSync(join(f.dir, 'before.rgb'));
    if (mode === 'spill') data[3] = 100;
    if (mode === 'outside') { data[0] = 100; f.request.first = 1; f.request.allowed = f.file('new-mask.raw', Buffer.alloc(18)); }
    f.request.after = f.file('new-after.rgb', data); f.save();
    assert.throws(() => invoke('film-repair-check', f));
    const report = JSON.parse(readFileSync(join(f.out, 'report.json')));
    assert.equal(report.perFrame.length, 3);
    assert.equal(report.perFrame[0].changedInside, 0);
    assert.equal(report.review, 'pending');
    if (mode === 'unchanged') assert.equal(report.changedInside, 0);
    else {
      assert.equal(report.changedOutside, 1);
      assert.deepEqual(report.firstSpill, { frame: 0, x: mode === 'spill' ? 1 : 0, y: 0 });
    }
  }
});

test('rejects malformed requests, pins and paths', () => {
  const cases = [
    r => { r.width = 0; }, r => { r.frames = 1e12; }, r => { r.shots[1].id = 'a'; },
    r => { r.shots[0].frames = 2; }, r => { r.shots[0].key = 1; },
    r => { r.source.path = '../escape'; }, r => { r.source.path = join(root, 'absolute'); },
    r => { r.source.path = 'missing'; }, r => { r.source.sha256 = '0'.repeat(64); },
    r => { delete r.source.sha256; },
  ];
  for (const change of cases) { const f = fixture(); change(f.request); f.save(); assert.throws(() => invoke('film-previs', f)); }
  const f = fixture(); f.request.source = f.file('short.rgb', Buffer.alloc(1)); f.save(); assert.throws(() => invoke('film-previs', f));
  const optional = fixture(); delete optional.request.source.sha256; optional.save(); invoke('film-previs', optional, { requirePins: false });
  const step = spawnSync(process.execPath, [fileURLToPath(new URL('run.mjs', import.meta.url)), 'film-previs', optional.folder, optional.out + '-2', '--workflow', '--fill'], { cwd: root, encoding: 'utf8' });
  assert.match(step.stderr, /source: expected SHA-256/, 'the command of a workflow demands pins');
  const wrong = fixture(); wrong.request.source.sha256 = '0'.repeat(64); wrong.save(); assert.throws(() => invoke('film-previs', wrong, { requirePins: false }));
});

test('accepts a packet folder with ordinary relative spelling and rejects malformed JSON', () => {
  const f = fixture();
  const result = run('film-previs', './' + f.folder + '/', f.out, { root, requirePins: true });
  assert.equal(result.shots.length, 2);
  const bad = fixture();
  writeFileSync(join(bad.dir, 'previs.json'), '{');
  assert.throws(() => invoke('film-previs', bad), SyntaxError);
});

test('rejects invalid interval and mask', () => {
  for (const mode of ['interval', 'value', 'outside', 'size']) {
    const f = fixture('film-repair-check');
    if (mode === 'interval') f.request.first = 3;
    else { const mask = Buffer.alloc(mode === 'size' ? 1 : 18); if (mode === 'value') mask[0] = 1; if (mode === 'outside') { mask[0] = 255; f.request.first = 1; } f.request.allowed = f.file('bad-mask.raw', mask); }
    f.save(); assert.throws(() => invoke('film-repair-check', f));
  }
});

test('validates every supplied repair stream hash', () => {
  for (const key of ['before', 'after', 'allowed']) {
    const f = fixture('film-repair-check');
    f.request[key].sha256 = '0'.repeat(64); f.save();
    assert.throws(() => invoke('film-repair-check', f, { requirePins: false }));
  }
});

test('rejects links to outside files and directories', t => {
  const outside = mkdtempSync(join(process.env.HB_TEST_TMP || tmpdir(), 'film-outside-'));
  try {
    writeFileSync(join(outside, 'data.rgb'), Buffer.alloc(54, 42));
    for (const type of ['file', 'dir']) {
      const f = fixture();
      try {
        symlinkSync(type === 'file' ? join(outside, 'data.rgb') : outside, join(f.dir, 'link'), type === 'file' ? 'file' : (process.platform === 'win32' ? 'junction' : 'dir'));
      } catch (error) {
        if (type === 'file' && process.platform === 'win32' && ['EPERM', 'EACCES'].includes(error.code)) { t.diagnostic('File symlink requires Windows privilege; directory junction is still tested.'); continue; }
        throw error;
      }
      f.request.source.path = type === 'file' ? 'link' : 'link/data.rgb'; f.save();
      assert.throws(() => invoke('film-previs', f));
    }
  } finally { rmSync(outside, { recursive: true, force: true }); }
});

// A worktree as a run of a project gets it: every file of the packets that is in Git LFS is a pointer.
function lfsWorktree(name, attributes, packets) {
  const repo = join(root, name), checkout = join(root, name + '-run');
  const git = (cwd, ...args) => execFileSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false',
    '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], { cwd, encoding: 'utf8', env: { ...process.env, GIT_LFS_SKIP_SMUDGE: '1' } });
  mkdirSync(repo);
  git(repo, 'init', '-q');
  git(repo, 'lfs', 'install', '--local', '--skip-repo');
  for (const [folder, { dir }] of Object.entries(packets)) cpSync(dir, join(repo, folder), { recursive: true });
  writeFileSync(join(repo, '.gitattributes'), attributes.map(pattern => pattern + ' filter=lfs diff=lfs merge=lfs -text\n').join(''));
  git(repo, 'add', '.');
  git(repo, 'commit', '-q', '-m', 'Packets');
  git(repo, 'worktree', 'add', '-q', '--detach', checkout);
  const files = git(checkout, 'ls-files', ':(attr:filter=lfs)').trim().split('\n');
  return {
    checkout,
    status: () => git(checkout, 'status', '--porcelain'),
    pointers: () => files.filter(file => readFileSync(join(checkout, file), 'latin1').startsWith('version https://git-lfs')).sort()
  };
}
const noLfs = spawnSync('git', ['lfs', 'version']).status !== 0 && 'Git LFS is not installed';

test('a run fills in the files that are Git LFS pointers and leaves every other file alone', { skip: noLfs }, () => {
  const packets = Object.fromEntries(['film-previs', 'film-repair-check'].map(kind => { const f = fixture(kind); f.file('other.rgb', Buffer.alloc(300, 7)); return [f.folder, { kind, ...f }]; }));
  const { checkout, status, pointers } = lfsWorktree('project', ['*.rgb', '*.raw'], packets);
  mkdirSync(join(checkout, 'films'));
  for (const { kind, folder, request, out } of Object.values(packets)) {
    const before = pointers(), inputs = ['source', 'before', 'after', 'allowed'].flatMap(key => request[key] ? folder + '/' + request[key].path : []);
    assert.throws(() => run(kind, '../' + folder, out, { root: join(checkout, 'films'), requirePins: true, fill: true }), /invalid path/);
    assert.throws(() => run(kind, folder, out, { root: checkout, requirePins: true }), /is a Git LFS pointer; run git lfs pull/);
    assert.deepEqual(pointers(), before, 'a refused folder and the local command change nothing');
    assert.equal(run(kind, folder + '/', out, { root: checkout, requirePins: true, fill: true }).error, null);
    assert.deepEqual(pointers(), before.filter(file => !inputs.includes(file)));
  }
  assert.equal(status(), '');
});

test('a run fills in exactly the named file and never follows Git settings from a packet', { skip: noLfs }, () => {
  const top = fixture(), given = fixture();
  // The name is also a pattern that matches its neighbour, and the folder looks like a Git repository with a program to start.
  const source = given.file('take [v2].rgb', Buffer.alloc(54, 9)); given.file('take 2.rgb', Buffer.alloc(54, 8));
  given.file('take Xv2].rgb', Buffer.alloc(54, 7));
  given.request.source = source; given.save();
  const planted = join(root, 'planted');
  mkdirSync(join(given.dir, 'objects')); mkdirSync(join(given.dir, 'refs'));
  given.file('HEAD', 'ref: refs/heads/main\n'); given.file('objects/keep', ''); given.file('refs/keep', '');
  given.file('config', `[core]\n\trepositoryformatversion = 0\n\tbare = false\n\tworktree = .\n\tfsmonitor = "echo > '${planted.replaceAll('\\', '/')}'; false"\n`);
  const { checkout, pointers } = lfsWorktree('odd', ['*.rgb', 'given/previs.json'], { given, '.': top });
  const neighbours = ['given/take 2.rgb', 'given/take Xv2].rgb'];
  const initial = ['before.rgb', 'given/before.rgb', 'given/previs.json', ...neighbours, 'given/take [v2].rgb'];
  assert.deepEqual(pointers(), initial);

  // The commands themselves: a person's --workflow starts nothing, and only the line in the workflow files fills in.
  const command = (...flags) => spawnSync(process.execPath, [fileURLToPath(new URL('run.mjs', import.meta.url)), 'film-previs', 'given', given.out, ...flags], { cwd: checkout, encoding: 'utf8', env: { ...process.env, NoDefaultCurrentDirectoryInExePath: undefined } });
  assert.match(command('--workflow').stderr, /previs\.json is a Git LFS pointer/);
  assert.ok(pointers().includes('given/previs.json'));
  assert.deepEqual(pointers(), initial);
  for (const kind of ['film-previs', 'film-repair-check']) {
    assert.match(readFileSync(new URL(`../${kind}/${kind}.yaml`, import.meta.url), 'utf8'), /film-local\/run\.mjs .* --workflow --fill$/m);
  }
  // Windows would start a git.exe at the top of the project before the real one.
  if (process.platform === 'win32') cpSync(join(process.env.SystemRoot, 'System32', 'whoami.exe'), join(checkout, 'git.exe'));
  assert.equal(command('--workflow', '--fill').status, 0);
  assert.equal(existsSync(planted), false, 'a program that the packet names was started');
  assert.deepEqual(pointers(), ['before.rgb', 'given/before.rgb', ...neighbours]);
  assert.equal(run('film-previs', '.', top.out, { root: checkout, requirePins: true, fill: true }).error, null);
  assert.deepEqual(pointers(), ['given/before.rgb', ...neighbours]);

  // Content that this computer does not have: the message repeats the reason that Git LFS gives.
  const gone = hash(Buffer.alloc(54, 8));
  rmSync(join(root, 'odd', '.git', 'lfs', 'objects', gone.slice(0, 2), gone.slice(2, 4), gone));
  writeFileSync(join(checkout, 'given', 'previs.json'), JSON.stringify({ ...given.request, source: { path: 'take 2.rgb', sha256: gone } }));
  assert.match(command('--workflow', '--fill').stderr, /take 2\.rgb is a Git LFS pointer; run git lfs pull .* Git LFS says: .*take 2\.rgb/);

  writeFileSync(join(checkout, 'before.rgb'), 'my own change');
  assert.throws(() => run('film-previs', '.', top.out + '-2', { root: checkout, requirePins: true, fill: true }), /expected 54 bytes/);
  assert.equal(readFileSync(join(checkout, 'before.rgb'), 'utf8'), 'my own change');
});

function pngRows(png) {
  const chunks = []; let offset = 8;
  while (offset < png.length) { const size = png.readUInt32BE(offset); if (png.toString('ascii', offset + 4, offset + 8) === 'IDAT') chunks.push(png.subarray(offset + 8, offset + 8 + size)); offset += size + 12; }
  return inflateSync(Buffer.concat(chunks));
}

test('repair preview contains before, mask and after pixels', () => {
  const f = fixture('film-repair-check'); const report = invoke('film-repair-check', f);
  const png = readFileSync(join(f.out, report.previews.find(p => p.frame === 0).path));
  assert.equal(png.readUInt32BE(16), 9); assert.equal(png.readUInt32BE(20), 2);
  const rows = pngRows(png);
  assert.equal(rows[0], 0);
  assert.deepEqual([...rows.subarray(1, 10)], Array(9).fill(42));
  assert.deepEqual([...rows.subarray(10, 19)], [255, 255, 255, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual([...rows.subarray(19, 28)], [90, 42, 42, 42, 42, 42, 42, 42, 42]);
});
