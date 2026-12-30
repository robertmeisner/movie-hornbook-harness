// A silent three-second contact study. All scene ranges are half-open.
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // Use installed FFmpeg even from a film folder on Windows.

const fps = 8, trim = 8, count = 24, width = 160, height = 90;
const size = `${width}x${height}`, bytes = width * height * 3;

function picture(n, grip, speaking, pan) {
  const frame = Buffer.alloc(bytes, 32);
  function box(x, y, w, h, colour) {
    for (let row = y; row < y + h; row++) {
      const start = (width * row + x) * 3;
      frame.fill(Buffer.from(colour), start, start + w * 3);
    }
  }
  const gold = [255, 190, 60], teal = [42, 215, 190], white = [230, 240, 250];
  box(12 + pan, 10, 22, 21, gold);
  box(26 + pan, 15, 3, 3, [0, 0, 0]);
  box(21 + pan, 22, 9, speaking ? 5 : 1, [0, 0, 0]);
  box(10 + pan, 32, 26, 40, teal);
  // A spring switch moves in four pixels, then returns. The lamp stays on.
  const press = Math.max(0, Math.min(4, (n - 16) * 2, (20 - n) * 2));
  box(104 + pan, 31, 24, 41, white);
  box(94 + pan + press, 41, 10 - press, 12, gold);
  box(108 + pan, 10, 16, 16, n >= 18 ? gold : [80, 80, 80]);
  const reach = 94 + press - Math.min(48, Math.max(0, 16 - n, n - 20) * 8);
  const end = reach + pan - (grip ? 0 : 6);
  box(34 + pan, 44, end - 34 - pan, 6, teal);
  box(end - 10, 40, 10, 14, teal);
  for (let i = 0; i < count; i++) {
    box(8 + i * 6, 80, 4, i % fps ? 3 : 7, i === n - trim ? gold : white);
  }
  return frame;
}

export function render({ contact = [16, 20], fixed = false, input, camera, prop, scene, timing, caption } = {}, prior) {
  const [start, end] = contact;
  if (contact.length !== 2 || !Number.isInteger(start) || !Number.isInteger(end) ||
      start < trim || start >= end || end > trim + count) throw Error('Invalid scene range');
  const shared = JSON.stringify([input, camera, prop, scene, timing, caption]);
  const cue = { start: 0, end: 0.75, text: 'Ready' };
  const drawn = [], keys = [];
  const frames = Array.from({ length: count }, (_, i) => {
    const n = trim + i;
    const grip = n < 16 || n >= 20 || (fixed && n >= start && n < end);
    keys.push(grip);
    if (prior?.shared === shared && prior.keys[i] === grip) return prior.frames[i];
    drawn.push(n);
    const speaking = n >= trim + cue.start * fps && n < trim + cue.end * fps;
    return picture(n, grip, speaking, camera === 'v2' ? 5 : 0);
  });
  return { shared, keys, frames, drawn, caption: cue };
}

function ffmpeg(stage, args, input) {
  const { status, error, stderr, stdout } = spawnSync('ffmpeg',
    ['-nostdin', '-v', 'error', '-xerror', ...args],
    { input, windowsHide: true, maxBuffer: bytes * (count + 1), timeout: 15000 });
  if (error || status !== 0) throw Error(stage + ' failed: ' + (error?.message ?? String(stderr)));
  return { stdout, stderr };
}

export function encode(id, file, frames) {
  ffmpeg('encode', ['-n', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', size,
    '-framerate', String(fps), '-i', '-', '-c:v', 'libx264rgb', '-threads', '1',
    '-crf', '0', '-preset', 'ultrafast', file], Buffer.concat(frames));
  writeFileSync(file + '.done', id, { flag: 'wx' });
  return 0;
}

export function decode(file) {
  const { stdout: pixels, stderr } = ffmpeg('decode', ['-v', 'info', '-nostats', '-copyts',
    '-i', file, '-map', '0:v:0', '-vf', 'showinfo=checksum=0', '-fps_mode', 'passthrough',
    '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']);
  const log = String(stderr);
  const frames = log.split(/\r?\n/).filter(line => /^\[Parsed_showinfo_.*\] n:\s*\d+/.test(line));
  if (frames.length !== count || pixels.length !== count * bytes) {
    throw Error('Wrong decoded frame count or size');
  }
  // Use integer presentation ticks, including the last frame's duration.
  const bases = [...log.matchAll(/^\[Parsed_showinfo_.*\] config in time_base:\s*(\d+)\/(\d+)/gm)];
  const ticks = Number(bases[0]?.[2]) / Number(bases[0]?.[1]) / fps;
  for (const [i, line] of frames.entries()) {
    if (line.match(/\bs:(\d+x\d+)/)?.[1] !== size) throw Error('Wrong decoded dimensions');
    if (bases.length !== 1 || !Number.isSafeInteger(ticks) || ticks <= 0 ||
        Number(line.match(/\bpts:\s*(-?\d+)/)?.[1]) !== i * ticks ||
        Number(line.match(/\bduration:\s*(\d+)/)?.[1]) !== ticks) throw Error('Wrong decoded clock');
  }
  return pixels;
}

function makeCurrent(dir, attempt) {
  renameSync(join(dir, attempt + '.json'), join(dir, 'current.json'));
}

export function publish(dir, frames, writer = encode, promote = true) {
  const attempt = randomUUID();
  const file = attempt + '.mp4';
  const path = join(dir, file);
  if (writer(attempt, path, frames) !== 0) throw Error('Export failed');
  const marker = path + '.done';
  if (!statSync(marker, { throwIfNoEntry: false })?.isFile() || readFileSync(marker, 'utf8') !== attempt) {
    throw Error('Missing or stale completion');
  }
  if (!decode(path).equals(Buffer.concat(frames))) throw Error('Decoded pictures differ');
  const record = { attempt, file };
  const receipt = join(dir, attempt + '.json');
  writeFileSync(receipt, JSON.stringify(record), { flag: 'wx' });
  if (promote) makeCurrent(dir, attempt);
  return record;
}

export function exercise(dir, draw = render) {
  function run(options, prior, promote) {
    const start = performance.now();
    const draft = draw(options, prior);
    const record = publish(dir, draft.frames, encode, promote);
    return { draft, report: { ...record, drawn: draft.drawn, reused: count - draft.drawn.length,
      elapsedMs: performance.now() - start, caption: draft.caption } };
  }
  const first = run({}, undefined, true);
  const edit = { fixed: true, contact: [16, 20] };
  const revisionStart = performance.now();
  const second = run(edit, first.draft, false);
  const clean = run(edit, undefined, false);
  if (!Buffer.concat(second.draft.frames).equals(Buffer.concat(clean.draft.frames))) {
    throw Error('Replay differs from clean render');
  }
  makeCurrent(dir, second.report.attempt);
  second.report.elapsedMs = performance.now() - revisionStart;
  const shared = run({ ...edit, camera: 'v2' }, second.draft, false);
  return { before: first.report, after: second.report, clean: clean.report, shared: shared.report };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2];
  if (!dir || process.argv.length !== 3) throw Error('Usage: node iteration.mjs NEW_FOLDER');
  mkdirSync(dir);
  const report = exercise(dir);
  writeFileSync(join(dir, 'comparison.json'), JSON.stringify(report, null, 2), { flag: 'wx' });
  console.log(JSON.stringify(report, null, 2));
}
