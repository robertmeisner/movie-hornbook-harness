// film-output-review frames step: the kind's own frame check, from the records the attempt folder already holds.
// - generated: frames.json is { kind } only.
// - render: compares the ffmpeg framemd5 lists of the lossless frames of the render (load.json pin /framemd5) and of a
//   second render (/rerender/framemd5). reproduced is true only when both pins still match and name two distinct files, both valid lists hold exactly the
//   frameRange count with the same hashes in order, and both renderer strings are the same; null without a rerender.
// - recording: hashes every frame of the original with ffmpeg framemd5 and extracts the first frame of each distinct
//   hash into frames/distinct/, refusing above maxDistinct distinct frames.
// It renders or records nothing and writes only frames.json and frames/ in the artifacts folder. Run it from the
// repository root. Usage: node frames.mjs <artifactsDir> [maxDistinct]   (maxDistinct default 120)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { giveWay } from '../give-way.mjs';
import { selectExpression } from './select.mjs';

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // else Windows starts an ffmpeg.exe of the film project before the installed one
giveWay();

const [outDir, maxArg = '120'] = process.argv.slice(2);
const die = (m) => { console.error(`frames: ${m}`); process.exit(1); };
if (!outDir) die('usage: node frames.mjs <artifactsDir> [maxDistinct]');
// 120 is about the number of full-size frames one reviewer can honestly open.
const maxDistinct = Number(maxArg);
if (!Number.isInteger(maxDistinct) || maxDistinct < 1) die(`maxDistinct must be a whole number above 0, not ${maxArg}`);
const outFile = path.join(outDir, 'frames.json');
if (fs.existsSync(outFile)) die(`${outFile} already exists`);
const load = JSON.parse(fs.readFileSync(path.join(outDir, 'load.json'), 'utf8'));
const kind = load.kind ?? 'generated';
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const write = (v) => { fs.writeFileSync(outFile, JSON.stringify(v, null, 2) + '\n'); console.log(JSON.stringify({ kind, reproduced: v.reproduced, distinct: v.distinct?.length })); };

// Compare the frame digest, never arbitrary trailing text. Timestamps can start
// before zero. Only one video stream belongs in a lossless render pass.
function parseFrameList(text) {
  const hashes = [];
  for (const [index, raw] of text.split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line) continue;
    const invalid = { reason: 'invalid framemd5 at line ' + (index + 1) };
    if (line.startsWith('#')) {
      if (/^#hash\b/i.test(line) && !/^#hash:\s*MD5$/i.test(line)) return invalid;
      if (/^#media_type\b/i.test(line) && !/^#media_type\s+0:\s*video$/i.test(line)) return invalid;
      continue;
    }
    const fields = line.split(',').map((field) => field.trim());
    const [stream, dts, pts, duration, size, hash] = fields;
    if (fields.length !== 6 || stream !== '0' || !/^-?\d+$/.test(dts) || !/^-?\d+$/.test(pts)
      || !/^\d+$/.test(duration) || !/^[1-9]\d*$/.test(size) || !/^[a-f0-9]{32}$/i.test(hash)) return invalid;
    hashes.push(hash.toLowerCase());
  }
  return hashes.length ? { hashes } : { reason: 'empty framemd5 list' };
}

// The earlier load step checked these paths. Check the bytes we actually parse
// and identify hard links using the file opened for this pass.
function readPass(pin) {
  if (pin.state !== 'match') return { state: pin.state };
  let fd;
  try {
    fd = fs.openSync(path.resolve(pin.path), 'r');
    const { dev, ino } = fs.fstatSync(fd, { bigint: true });
    const data = fs.readFileSync(fd);
    if (crypto.createHash('sha256').update(data).digest('hex') !== pin.sha256) return { state: 'mismatch' };
    return { state: 'match', identity: ino ? String(dev) + ':' + ino : null, ...parseFrameList(data.toString('utf8')) };
  } catch (e) {
    if (e.code === 'ENOENT') return { state: 'missing' };
    throw e;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

if (kind === 'generated') {
  write({ kind });
} else if (kind === 'render') {
  // The request load.json checked; its renderer strings and frame range decide the comparison.
  const requestAbs = path.resolve(load.request);
  if (sha(requestAbs) !== load.requestSha256) die(`${load.request} changed after load.json was written`);
  const request = JSON.parse(fs.readFileSync(requestAbs, 'utf8'));
  const expected = request.frameRange.last - request.frameRange.first + 1;
  const pinAt = (pointer) => load.pinned.find((p) => p.pointer === pointer);
  const lists = [['/framemd5', request.renderer], ['/rerender/framemd5', request.rerender?.renderer]].map(([pointer, renderer]) => {
    const p = pinAt(pointer);
    return p && { pointer, path: p.path, renderer, ...readPass(p) };
  });
  const [first, second] = lists;
  const base = { kind, frameRange: request.frameRange, expectedFrames: expected, lists: lists.filter(Boolean).map(({ hashes: h, identity, ...l }) => ({ ...l, frames: h?.length ?? null })) };
  if (!first) die('load.json has no pin at /framemd5; run load.mjs on the render request again');
  if (!request.rerender || !second) {
    write({ ...base, reproduced: null, reason: 'the request has no rerender: no second render on the same renderer was compared', differing: [] });
  } else {
    const reasons = [];
    for (const l of lists) if (l.state !== 'match') reasons.push(`${l.path} (${l.pointer}) is ${l.state}, not match`);
    for (const l of lists) if (l.reason) reasons.push(l.pointer + ': ' + l.reason);
    if (path.resolve(first.path) === path.resolve(second.path) || (first.identity && first.identity === second.identity)) reasons.push(`both pins name the same file ${first.path}, so no second render was compared`);
    for (const l of lists) if (l.hashes && l.hashes.length !== expected) reasons.push(`${l.path} holds ${l.hashes.length} frames, but frameRange ${request.frameRange.first} to ${request.frameRange.last} has ${expected}`);
    let differing = [];
    if (first.hashes && second.hashes) {
      for (let i = 0; i < Math.max(first.hashes.length, second.hashes.length); i++) if (first.hashes[i] !== second.hashes[i]) differing.push(i);
      if (differing.length) reasons.push(`${differing.length} frames differ, at list indices ${differing.join(', ')}`);
    }
    if (first.renderer !== second.renderer) reasons.push(`the renderer differs: ${JSON.stringify(first.renderer)} against ${JSON.stringify(second.renderer)}, so the second render is no reproduction`);
    write({ ...base, reproduced: reasons.length === 0, ...(reasons.length ? { reason: reasons.join('; ') } : {}), differing });
  }
} else if (kind === 'recording') {
  const original = load.originals.find((o) => /\.(mp4|mov|webm)$/i.test(o.path));
  if (!original) die('load.json names no returned video original (original.mp4, .mov or .webm) for this recording');
  if (original.lfsPointer) die(`${original.path} is still an LFS pointer; the load step could not restore it`);
  const source = path.resolve(original.path);
  const dest = path.resolve(outDir, 'frames');
  if (fs.existsSync(dest)) die(`${dest} already exists`);
  const calls = [];
  const run = (args) => {
    calls.push({ bin: 'ffmpeg', args });
    const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', ...args], { encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
    if (r.error || r.status !== 0) die(`ffmpeg failed: ${r.error?.message ?? r.stderr}`);
    return r.stdout;
  };
  // passthrough: every decoded frame is hashed once, none dropped or repeated by a frame-rate conversion.
  const list = run(['-i', source, '-map', '0:v:0', '-fps_mode', 'passthrough', '-f', 'framemd5', '-']);
  const tb = (list.match(/^#tb 0: (\d+)\/(\d+)/m) ?? []).slice(1).map(Number);
  const frames = list.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#')).map((l, index) => { const c = l.split(',').map((x) => x.trim()); return { index, pts: Number(c[2]), hash: c.at(-1) }; });
  if (!frames.length) die(`${original.path} decoded to no video frames`);
  const byHash = new Map();
  for (const f of frames) { const d = byHash.get(f.hash); if (d) d.count++; else byHash.set(f.hash, { ...f, count: 1 }); }
  const distinct = [...byHash.values()];
  if (distinct.length > maxDistinct) die(`${original.path} has ${distinct.length} distinct frames, more than ${maxDistinct} one reviewer can open; split the recording into shorter attempts, each reviewed on its own`);
  fs.mkdirSync(path.join(dest, 'distinct'), { recursive: true });
  const f = (...s) => path.join(dest, ...s).replace(/\\/g, '/');
  run(['-i', source, '-map', '0:v:0', '-vf', `select=${selectExpression(distinct.map((d) => d.index))}`, '-fps_mode', 'passthrough', f('distinct', 'distinct-%04d.png')]);
  const written = fs.readdirSync(f('distinct')).filter((n) => /^distinct-\d{4}\.png$/.test(n)).sort();
  if (written.length !== distinct.length) die(`expected ${distinct.length} distinct frames, ffmpeg wrote ${written.length}`);
  write({
    kind,
    source: { path: original.path, sha256: sha(source) },
    method: 'ffmpeg framemd5 of every decoded frame of the first video stream; the first frame of each distinct hash is extracted, and count is the number of frames that share its hash.',
    nativeFrameCount: frames.length, maxDistinct,
    distinct: distinct.map((d, i) => ({ index: d.index, pts: d.pts, time: tb.length ? (d.pts * tb[0]) / tb[1] : null, path: f('distinct', written[i]), count: d.count, md5: d.hash })),
    calls,
  });
} else {
  die(`load.json kind ${JSON.stringify(kind)} is not generated, render or recording`);
}
