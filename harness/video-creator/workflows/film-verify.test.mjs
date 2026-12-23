import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verify, MAX_PLAIN_BYTES } from './film-verify.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// Keep the Git of these tests away from the settings, hooks and repository of the person who runs them.
for (const key of Object.keys(process.env)) if (key.startsWith('GIT_')) delete process.env[key];
Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(HERE, 'no-settings') });
const POINTER = `version https://git-lfs.github.com/spec/v1\noid sha256:${'a'.repeat(64)}\nsize 12\n`;

// A throwaway repository whose index holds exactly the given blobs, staged without filters (no Git LFS needed).
// A value [mode, content] stages another mode, such as a symlink (120000).
function repo(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'film-verify-'));
  const git = (args, input) => execFileSync('git', args, { cwd: root, input }).toString().trim();
  git(['init', '-q']);
  for (const [name, value] of Object.entries(files)) {
    const [mode, content] = Array.isArray(value) ? value : ['100644', value];
    const oid = git(['hash-object', '-w', '--stdin'], content);
    git(['update-index', '--add', '--cacheinfo', `${mode},${oid},${name}`]);
  }
  return root;
}

function check(files, worktree = {}) {
  const root = repo(files);
  try {
    for (const [name, content] of Object.entries(worktree)) writeFileSync(path.join(root, name), content);
    return verify(root).problems;
  } finally { rmSync(root, { recursive: true, force: true }); }
}

test('an empty repository passes', () => assert.deepEqual(check({}), []));

test('LFS pointers, pointers with ext- lines and empty LFS files pass', () => {
  const ext = POINTER.replace('\noid', '\next-0-foo sha256:' + 'b'.repeat(64) + '\noid');
  assert.deepEqual(check({ '.gitattributes': '*.mp4 filter=lfs diff=lfs merge=lfs -text\n', 'a.mp4': POINTER, 'b.mp4': ext, 'c.mp4': '' }), []);
});

test('plain content under an LFS pattern fails', () => {
  const problems = check({ '.gitattributes': '*.mov filter=lfs -text\r\n', 'clip.mov': 'not a pointer' });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^clip\.mov: marked for Git LFS but stored as plain content/);
});

test('a .gitattributes that is not staged does not count', () => {
  assert.deepEqual(check({ 'clip.mov': 'plain bytes' }, { '.gitattributes': '*.mov filter=lfs -text\n' }), []);
});

test('a plain file over the limit fails', () => {
  const problems = check({ 'big.bin': Buffer.alloc(MAX_PLAIN_BYTES + 1) });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^big\.bin: \d+ bytes stored in Git itself/);
});

test('broken JSON fails; valid JSON, JSON with a byte-order mark and symlinks pass', () => {
  const problems = check({
    'ok.json': '{"a":1}', 'bom.json': '﻿{"a":1}', 'bad.json': '{"a":',
    '.gitattributes': '*.mp4 filter=lfs -text\n', 'link.json': ['120000', 'ok.json'], 'link.mp4': ['120000', 'a.mp4'],
  });
  assert.deepEqual(problems.map((p) => p.split(':')[0]), ['bad.json']);
  assert.match(problems[0], /^bad\.json: not valid JSON/);
});

test('the command fails on a problem also when started through a linked folder', () => {
  const root = repo({ 'bad.json': '{' });
  const link = path.join(root, 'linked');
  try {
    symlinkSync(HERE, link, 'junction'); // a junction on Windows, a symlink elsewhere
    // Windows looks in this folder first. The command must start the installed Git all the same.
    if (process.platform === 'win32') copyFileSync(path.join(process.env.SystemRoot, 'System32', 'whoami.exe'), path.join(root, 'git.exe'));
    for (const dir of [HERE, link]) {
      const run = spawnSync(process.execPath, [path.join(dir, 'film-verify.mjs')], { cwd: root, encoding: 'utf8', env: { ...process.env, NoDefaultCurrentDirectoryInExePath: undefined } });
      assert.equal(run.status, 1, `started from ${dir === HERE ? 'its folder' : 'a link'}`);
      assert.match(run.stderr, /bad\.json: not valid JSON/);
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
