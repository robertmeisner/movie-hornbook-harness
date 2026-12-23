#!/usr/bin/env node
// The film harness's integrity gate: hb runs it as the check `verify` in every project that has no `verify` of its own.
// It reads what is staged in Git (the index), so it judges exactly what a commit would hold.
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const MAX_PLAIN_BYTES = 50 * 1024 * 1024; // GitHub warns from 50 MiB; larger files belong in Git LFS
const POINTER = /^version https:\/\/git-lfs\.github\.com\/spec\/v1\n(?:ext-[^\n]*\n)*oid sha256:[0-9a-f]{64}\nsize \d+\n/;

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // else Windows starts a git.exe of the film project before the installed one
const git = (root, args, input) => execFileSync('git', args, { cwd: root, input, maxBuffer: 1 << 30 });

// Reads many blobs with one `git cat-file --batch`; its output is "<oid> blob <size>\n<bytes>\n" per object.
function readBlobs(root, oids) {
  const out = new Map();
  if (!oids.length) return out;
  const buf = git(root, ['cat-file', '--batch'], oids.join('\n') + '\n');
  for (let at = 0; at < buf.length;) {
    const eol = buf.indexOf(10, at);
    const [oid, , size] = buf.subarray(at, eol).toString().split(' ');
    out.set(oid, buf.subarray(eol + 1, eol + 1 + Number(size)).toString());
    at = eol + 2 + Number(size);
  }
  return out;
}

export function verify(root = process.cwd()) {
  const problems = [];
  const staged = git(root, ['ls-files', '-s', '-z']).toString().split('\0').filter(Boolean)
    .map((l) => { const [meta, path] = l.split('\t'); const [mode, oid] = meta.split(' '); return { mode, oid, path }; })
    .filter((f) => f.mode !== '160000' && f.mode !== '120000'); // submodules hold no blob; Git LFS never filters symlinks
  if (!staged.length) return { files: 0, problems };
  const lfs = new Set(git(root, ['check-attr', '--cached', '-z', 'filter', '--stdin'], staged.map((f) => f.path).join('\0'))
    .toString().split('\0').reduce((out, v, i, a) => (i % 3 === 2 && v === 'lfs' ? out.concat(a[i - 2]) : out), []));
  const sizes = new Map(git(root, ['cat-file', '--batch-check=%(objectname) %(objectsize)'], staged.map((f) => f.oid).join('\n') + '\n')
    .toString().trim().split('\n').map((l) => l.split(' ')).map(([oid, size]) => [oid, Number(size)]));
  const toRead = staged.filter((f) => (lfs.has(f.path) ? sizes.get(f.oid) <= 1024 : f.path.endsWith('.json') && sizes.get(f.oid) <= MAX_PLAIN_BYTES));
  const blobs = readBlobs(root, [...new Set(toRead.map((f) => f.oid))]);
  for (const f of staged) {
    const size = sizes.get(f.oid);
    if (lfs.has(f.path)) {
      if (size === 0) continue;
      if (!POINTER.test(blobs.get(f.oid) ?? '')) problems.push(`${f.path}: marked for Git LFS but stored as plain content (run: git lfs install, then git add --renormalize -- "${f.path}")`);
    } else if (size > MAX_PLAIN_BYTES) {
      problems.push(`${f.path}: ${size} bytes stored in Git itself; keep files over ${MAX_PLAIN_BYTES} bytes in Git LFS`);
    } else if (f.path.endsWith('.json')) {
      try { JSON.parse(blobs.get(f.oid).replace(/^﻿/, '')); } // editors on Windows often write a byte-order mark
      catch (e) { problems.push(`${f.path}: not valid JSON (${e.message})`); }
    }
  }
  return { files: staged.length, problems };
}

// Node resolves links for the module URL, so compare with the real path of the started file.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const { files, problems } = verify();
  for (const p of problems) console.error(`verify: ${p}`);
  if (problems.length) process.exit(1);
  console.log(`verify: ok (${files} staged files)`);
}
