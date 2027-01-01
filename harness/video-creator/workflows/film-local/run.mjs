// Both the local CLI and the two Archon workflows call this entry point. The local CLI only reads its files.
// The workflows add --workflow --fill, which also fills in the files that are still Git LFS pointers in the run's worktree.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { giveWay } from '../give-way.mjs';
import { preview } from './png.mjs';

const check = (condition, message) => { if (!condition) throw new Error(message); };
const sha = () => createHash('sha256');
const integer = (n, low, high) => Number.isSafeInteger(n) && n >= low && n <= high;

// Walk from a trusted root. Refuse links, junctions and alternate streams even within the packet.
function inside(root, relative, directory = false) {
  check(typeof relative === 'string' && relative.length > 0 && !path.isAbsolute(relative), 'expected a relative path');
  if (directory && (relative === '.' || relative === './' || relative === '.\\')) return root;
  // Accept ordinary ./packet/ spelling without normalizing away a parent segment.
  relative = relative.replace(/^\.[\\/]/, '');
  if (directory) relative = relative.replace(/[\\/]$/, '');
  let current = root;
  for (const part of relative.split(/[\\/]/)) {
    check(!/[:\x00-\x1f]|[. ]$/.test(part) && part.length > 0 &&
      !/^(?:con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/i.test(part), 'invalid path component');
    current = path.join(current, part);
    check(!fs.lstatSync(current).isSymbolicLink(), 'linked input refused');
  }
  const stat = fs.statSync(current);
  check(directory ? stat.isDirectory() : stat.isFile(), relative + ' has the wrong file type');
  return current;
}

// Refuse a Git LFS pointer. With fill, first copy the file from the store of this computer, without a download.
// Git starts at the top of the worktree: a packet's folder can hold Git settings of its own, and those can start programs.
function wholeFile(root, file, fill) {
  const pointer = () => fs.statSync(file).size < 1024 && fs.readFileSync(file, 'latin1').startsWith('version https://git-lfs');
  let said = '';
  if (fill && pointer()) {
    // Anchor the LFS glob at the root and match each metacharacter literally.
    const name = '/' + path.relative(root, file).replace(/\\/g, '/').replace(/[[*?]/g, '[$&]');
    process.env.NoDefaultCurrentDirectoryInExePath = '1'; // else Windows starts a git.exe at the top of the project first
    const { error, stderr, stdout } = spawnSync('git', ['lfs', 'checkout', '--', name], { cwd: root, encoding: 'utf8', windowsHide: true });
    said = (error?.message || stderr || stdout).trim().replace(/\s+/g, ' ');
  }
  check(!pointer(), path.basename(file) + ' is a Git LFS pointer; run git lfs pull where you started this' + (said && '. Git LFS says: ' + said));
}

function clock({ shots, frames, fps }) {
  check(Array.isArray(shots) && integer(shots.length, 1, 120), 'expected 1 to 120 shots');
  const ids = new Set();
  let next = 0;
  const result = shots.map(({ id, frames: length, key = Math.floor(length / 2) }) => {
    check(typeof id === 'string' && id.trim() && !ids.has(id), 'shot IDs must be unique nonempty strings');
    ids.add(id);
    check(integer(length, 1, frames) && integer(key, 0, length - 1), id + ': invalid duration or local key');
    const first = next;
    next += length;
    return { id, first, last: next - 1, key: first + key, inSec: first / fps, outSec: next / fps };
  });
  check(next === frames, 'shot lengths must sum to frames');
  return result;
}

function readFrame(stream) {
  const { fd, buffer, hash } = stream;
  let pos = 0;
  while (pos < buffer.length) {
    const n = fs.readSync(fd, buffer, pos, buffer.length - pos);
    check(n, 'input ended mid-sequence');
    pos += n;
  }
  hash.update(buffer);
  return buffer;
}

function compare(report, frame, before, after, allowed) {
  const active = frame >= report.first && frame <= report.last;
  let permitted = 0, changedInside = 0;
  for (let p = 0, i = 0; p < allowed.length; p++, i += 3) {
    if (allowed[p] !== 0 && (allowed[p] !== 255 || !active)) {
      throw new Error('invalid allowance at frame ' + frame + ', pixel ' + p);
    }
    if (allowed[p]) permitted++;
    if (before[i] === after[i] && before[i+1] === after[i+1] && before[i+2] === after[i+2]) continue;
    if (allowed[p]) {
      changedInside++;
    } else {
      report.changedOutside++;
      report.firstSpill ??= { frame, x: p % report.width, y: Math.floor(p / report.width) };
    }
  }
  report.changedInside += changedInside;
  report.perFrame.push({ frame, allowed: permitted, changedInside });
}

export function run(kind, folder, out, { root = process.cwd(), requirePins = false, fill = false } = {}) {
  const planning = kind === 'film-previs';
  check(planning || kind === 'film-repair-check', 'unknown film workflow');
  root = fs.realpathSync(root);
  const dir = inside(root, folder, true);
  const name = planning ? 'previs.json' : 'repair.json';
  const file = inside(dir, name);
  wholeFile(root, file, fill);
  check(fs.statSync(file).size <= 65536, 'request exceeds 64 KiB');
  const bytes = fs.readFileSync(file);
  const request = JSON.parse(bytes.toString('utf8').replace(/^\uFEFF/, ''));
  check(request && typeof request === 'object' && !Array.isArray(request), 'expected a JSON object');
  const { width, height, frames, fps, first, last } = request;
  const pixels = width * height;
  check(integer(width, 1, 4096) && integer(height, 1, 4096) && pixels <= 4096 * 2160, 'invalid frame dimensions');
  check(integer(frames, 1, 36000) && frames * pixels * 3 <= 8 * 1024 ** 3, 'invalid count or RGB file over 8 GiB');
  check(Number.isFinite(fps) && fps >= 1 && fps <= 240, 'fps must be 1 to 240');
  const report = { kind, width, height, frames, fps, requestSha256: sha().update(bytes).digest('hex'),
    inputs: {}, previews: [], review: 'pending', scope: 'Raw frame data only. Timing supplied by caller.' };
  const samples = new Set();
  if (planning) {
    report.shots = clock(request);
    for (const { first, key, last } of report.shots) samples.add(first).add(key).add(last);
  } else {
    check(integer(first, 0, frames - 1) && integer(last, first, frames - 1), 'invalid inclusive repair interval');
    Object.assign(report, { first, last, changedInside: 0, changedOutside: 0, firstSpill: null, perFrame: [] });
    for (const n of [first - 1, first, Math.floor((first + last) / 2), last, last + 1]) samples.add(n);
  }

  const streams = [];
  try {
    for (const key of planning ? ['source'] : ['before', 'after', 'allowed']) {
      const pin = request[key];
      check(pin && typeof pin.path === 'string', 'missing pin for ' + key);
      if (requirePins || pin.sha256 !== undefined) {
        check(typeof pin.sha256 === 'string' && /^[a-f0-9]{64}$/.test(pin.sha256), key + ': expected SHA-256');
      }
      const length = pixels * (key === 'allowed' ? 1 : 3);
      const input = inside(dir, pin.path);
      wholeFile(root, input, fill);
      const fd = fs.openSync(input, 'r');
      streams.push({ key, fd, hash: sha(), buffer: Buffer.alloc(length) });
      check(fs.fstatSync(fd).size === length * frames, key + ': expected ' + length * frames + ' bytes');
    }

    // Exclusive fresh directory. A failed input check never produces a completed report.
    fs.mkdirSync(out);
    for (let frame = 0; frame < frames; frame++) {
      const [rgb, after, allowed] = streams.map(readFrame);
      if (!planning) compare(report, frame, rgb, after, allowed);
      if (!samples.has(frame) && frame !== report.firstSpill?.frame) continue;
      const image = preview(width, height, rgb, allowed, after);
      const filename = 'frame-' + String(frame).padStart(5, '0') + '.png';
      fs.writeFileSync(path.join(out, filename), image, { flag: 'wx' });
      report.previews.push({ frame, path: filename, sha256: sha().update(image).digest('hex') });
    }
    for (const { key, hash, fd } of streams) {
      check(fs.readSync(fd, Buffer.alloc(1), 0, 1) === 0, key + ': extra input');
      const sha256 = hash.digest('hex');
      if (request[key].sha256 !== undefined) check(request[key].sha256 === sha256, key + ': hash mismatch');
      report.inputs[key] = { path: request[key].path, sha256 };
    }
  } finally {
    for (const { fd } of streams) fs.closeSync(fd);
  }

  const spill = report.firstSpill;
  const reason = spill ? 'protected pixel changed at frame ' + spill.frame + ' (' + spill.x + ', ' + spill.y + ')'
    : report.changedInside === 0 ? 'no target pixels changed' : null;
  report.error = reason;
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  if (reason) throw new Error(reason);
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  giveWay();
  try {
    const [kind, folder, out, ...modes] = process.argv.slice(2);
    check(out && ['', '--workflow', '--workflow --fill'].includes(modes.join(' ')),
      'usage: node run.mjs film-previs|film-repair-check FOLDER NEW_OUTPUT [--workflow [--fill]]');
    const report = run(kind, folder, out, { requirePins: modes.length > 0, fill: modes.length > 1 });
    console.log(kind + ': ' + report.frames + ' frames, ' + report.previews.length + ' previews. Review pending.');
  } catch (error) {
    console.error('film: ' + error.message);
    process.exitCode = 1;
  }
}
