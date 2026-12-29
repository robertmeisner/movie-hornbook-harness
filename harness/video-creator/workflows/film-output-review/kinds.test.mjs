// Tests for the request kinds of film-output-review: generated, render and recording, across load.mjs, frames.mjs
// and save.mjs. Run from the repository root:
//   node --test harness/video-creator/workflows/film-output-review/kinds.test.mjs
// Every case works in its own folder under one temporary folder that is removed at the end. The recording cases make
// their media with ffmpeg and are skipped when ffmpeg or ffprobe is missing. No case uses the network.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SAVE = path.join(here, 'save.mjs');
const LOAD = path.join(here, 'load.mjs');
const FRAMES = path.join(here, 'frames.mjs');

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'mhh-kinds-'));
after(() => fs.rmSync(base, { recursive: true, force: true }));
Object.assign(process.env, { GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(base, 'no-settings') });
let n = 0;
const tmp = (label) => { const d = path.join(base, `${String(++n).padStart(3, '0')}-${label}`); fs.mkdirSync(d, { recursive: true }); return d; };
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2)); };
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const node = (args, { cwd, input } = {}) => spawnSync(process.execPath, args, { cwd, input, encoding: 'utf8', windowsHide: true, env: { ...process.env, NoDefaultCurrentDirectoryInExePath: undefined } });
const has = (bin) => !spawnSync(bin, ['-version'], { windowsHide: true }).error;
const ffmpeg = has('ffmpeg') && has('ffprobe');
const ok = (r) => assert.equal(r.status, 0, `expected success, got: ${r.stderr}`);
const refused = (r, re) => { assert.equal(r.status, 1, `expected refused, got: ${r.stdout}`); if (re) assert.match(r.stderr, re); };

// A stand-in repository (not a git repository) with one attempt folder att/ holding run/request.json and the files
// that files names (relative path -> text). Returns the repository root and a pin maker for files written there.
function repo(label, files = {}) {
  const root = tmp(label);
  for (const [rel, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), text); }
  const pin = (rel) => ({ path: rel, sha256: sha(path.join(root, rel)) });
  const request = (v) => writeJson(path.join(root, 'att', 'run', 'request.json'), v);
  const load = (out) => node([LOAD, out, 'att'], { cwd: root });
  return { root, pin, request, load };
}

// An ffmpeg framemd5 list of count frames; change maps a frame index to another hash.
const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
const framemd5 = (count, change = {}) => ['#format: frame checksums', '#version: 2', '#hash: MD5', '#tb 0: 1/24', '#media_type 0: video', '#codec_id 0: rawvideo', '#dimensions 0: 64x64', '#sar 0: 1/1', '#stream#, dts,        pts, duration,     size, hash',
  ...Array.from({ length: count }, (_, i) => `0, ${String(i).padStart(10)}, ${String(i).padStart(10)},        1,    12288, ${change[i] ?? md5(`frame ${i}`)}`)].join('\n') + '\n';

const GPU = 'ANGLE (Intel, Intel(R) UHD Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)';
const SOFT = 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)';
// A complete render request whose framemd5 list is att/run/frames.framemd5 (frames 0 to 23).
const renderRequest = (pin, over = {}) => ({
  kind: 'render', brief: 'A cube turns once on a grey ground.', source: { commit: 'a'.repeat(40) },
  tools: [{ name: 'chrome', version: '159.0' }], renderer: GPU, inputs: [pin('att/scene.html')], seed: null, fps: 24,
  size: { width: 64, height: 64 }, frameRange: { first: 0, last: 23 }, framemd5: pin('att/run/frames.framemd5'), ...over,
});
const recordingRequest = (pin, over = {}) => ({
  kind: 'recording', brief: 'Open the demo project in the editor.', software: [{ name: 'editor', version: '1.2.3' }],
  script: pin('att/capture.mjs'), data: 'the public demo project', fps: 10, size: { width: 160, height: 120 }, ...over,
});

// ---- load.mjs ----

test('load: an old request without kind loads as generated, and complete render and recording records load with their kind', () => {
  const old = repo('load-old', { 'att/run/original.png': 'x' });
  old.request({ inputs: [] });
  const out = tmp('load-old-out');
  ok(old.load(out));
  assert.equal(readJson(path.join(out, 'load.json')).kind, 'generated');

  const r = repo('load-render', { 'att/scene.html': '<canvas>', 'att/run/frames.framemd5': framemd5(24) });
  r.request(renderRequest(r.pin, { rerender: { framemd5: r.pin('att/run/frames.framemd5'), renderer: GPU } }));
  const rOut = tmp('load-render-out');
  ok(r.load(rOut));
  const rLoad = readJson(path.join(rOut, 'load.json'));
  assert.equal(rLoad.kind, 'render');
  assert.deepEqual(rLoad.pinned.map((p) => p.pointer), ['/inputs/0', '/framemd5', '/rerender/framemd5']);

  const c = repo('load-recording', { 'att/capture.mjs': '// capture', 'att/run/terminal.txt': '$ ls\n' });
  c.request(recordingRequest(c.pin, { text: c.pin('att/run/terminal.txt') }));
  const cOut = tmp('load-recording-out');
  ok(c.load(cOut));
  assert.equal(readJson(path.join(cOut, 'load.json')).kind, 'recording');
});

test('load: an unknown kind is refused and writes no load.json', () => {
  for (const kind of ['film', null, 'Render']) {
    const r = repo('load-unknown');
    r.request({ kind, inputs: [] });
    const out = tmp('load-unknown-out');
    refused(r.load(out), /kind/);
    assert.equal(fs.existsSync(path.join(out, 'load.json')), false, `kind ${JSON.stringify(kind)} wrote load.json`);
  }
});

test('load: a render or recording with fields missing or in the wrong form is refused, every field named in one message', () => {
  const r = repo('load-render-bad', { 'att/scene.html': '<canvas>', 'att/run/frames.framemd5': framemd5(24) });
  const request = renderRequest(r.pin, { framemd5: { path: 'att/run/frames.framemd5' } });
  delete request.renderer;
  r.request(request);
  const out = tmp('load-render-bad-out');
  const res = r.load(out);
  refused(res, /renderer/);
  assert.match(res.stderr, /framemd5/);
  assert.equal(res.stderr.trim().split('\n').length, 1, 'one message');
  assert.equal(fs.existsSync(path.join(out, 'load.json')), false);

  // Each field in the wrong form is named; a seed of null is allowed and is not named.
  const forms = repo('load-render-forms', { 'att/scene.html': '<canvas>', 'att/run/frames.framemd5': framemd5(24) });
  forms.request(renderRequest(forms.pin, { brief: '', source: { commit: 'abc' }, tools: [], inputs: [{ path: 'att/scene.html' }], fps: 0, size: { width: 64 }, frameRange: { first: 5, last: 1 }, rerender: { renderer: GPU } }));
  const formsOut = tmp('load-render-forms-out');
  const f = forms.load(formsOut);
  refused(f);
  for (const field of ['brief', 'source.commit', 'tools', 'inputs', 'fps', 'size', 'frameRange', 'rerender']) assert.match(f.stderr, new RegExp(`\\b${field.replace('.', '\\.')}\\b`), `${field} not named`);
  assert.doesNotMatch(f.stderr, /\bseed\b/);
  assert.equal(fs.existsSync(path.join(formsOut, 'load.json')), false);

  const c = repo('load-recording-bad', { 'att/capture.mjs': '// capture' });
  c.request({ kind: 'recording', brief: 'x', software: [{ name: 'editor' }], fps: 10, size: { width: 160, height: 120 }, text: 'plain words' });
  const cOut = tmp('load-recording-bad-out');
  const cr = c.load(cOut);
  refused(cr);
  for (const field of ['software', 'script', 'data', 'text']) assert.match(cr.stderr, new RegExp(`\\b${field}\\b`), `${field} not named`);
  assert.equal(fs.existsSync(path.join(cOut, 'load.json')), false);
});

const noLfs = spawnSync('git', ['lfs', 'version'], { windowsHide: true }).status !== 0 && 'Git LFS is not installed';
test('load: the installed Git restores a pinned LFS file, not a git.exe of the film project', { skip: noLfs }, () => {
  const r = repo('load-lfs', { 'same.mjs': 'root', 'att/same.mjs': 'nested', 'att/capture.mjs': '// capture', '.gitattributes': '*.mjs filter=lfs diff=lfs merge=lfs -text\n' });
  const git = (...args) => {
    const g = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args], { cwd: r.root, encoding: 'utf8', windowsHide: true });
    assert.equal(g.status, 0, g.stderr);
    return g.stdout;
  };
  r.request({ ...recordingRequest(r.pin), extra: r.pin('same.mjs') });
  git('init', '-q');
  git('lfs', 'install', '--local', '--skip-repo');
  git('add', '.');
  git('commit', '-q', '-m', 'Attempt');
  fs.writeFileSync(path.join(r.root, 'att/capture.mjs'), git('show', ':att/capture.mjs')); // the pointer, as in a copy without media
  for (const name of ['same.mjs', 'att/same.mjs']) fs.writeFileSync(path.join(r.root, name), git('show', ':' + name));
  const untouched = git('show', ':att/same.mjs');
  // Windows looks in this folder first. load.mjs must start the installed Git all the same.
  if (process.platform === 'win32') fs.copyFileSync(path.join(process.env.SystemRoot, 'System32', 'whoami.exe'), path.join(r.root, 'git.exe'));
  const out = tmp('load-lfs-out');
  ok(r.load(out));
  assert.deepEqual(readJson(path.join(out, 'load.json')).restored, [{ path: 'att/capture.mjs', restored: true }, { path: 'same.mjs', restored: true }]);
  assert.equal(fs.readFileSync(path.join(r.root, 'same.mjs'), 'utf8'), 'root');
  assert.equal(fs.readFileSync(path.join(r.root, 'att/same.mjs'), 'utf8'), untouched);
  assert.equal(fs.readFileSync(path.join(r.root, 'att/capture.mjs'), 'utf8'), '// capture');
});

// ---- frames.mjs ----

// A render attempt loaded by load.mjs: the first list is frames.framemd5, the second (when given) rerender.framemd5.
function renderRun(label, { first = framemd5(24), second, renderer = GPU, rerenderer = GPU, over = {} } = {}) {
  const files = { 'att/scene.html': '<canvas>', 'att/run/frames.framemd5': first };
  if (second !== undefined) files['att/run/rerender.framemd5'] = second;
  const r = repo(label, files);
  const extra = second === undefined ? {} : { rerender: { framemd5: r.pin('att/run/rerender.framemd5'), renderer: rerenderer } };
  r.request(renderRequest(r.pin, { renderer, ...extra, ...over }));
  const out = tmp(`${label}-out`);
  ok(r.load(out));
  return { ...r, out, frames: () => node([FRAMES, out], { cwd: r.root }), result: () => readJson(path.join(out, 'frames.json')) };
}

test('frames: generated writes only its kind', () => {
  const r = repo('frames-generated', { 'att/run/original.png': 'x' });
  r.request({ inputs: [] });
  const out = tmp('frames-generated-out');
  ok(r.load(out));
  ok(node([FRAMES, out], { cwd: r.root }));
  assert.deepEqual(readJson(path.join(out, 'frames.json')), { kind: 'generated' });
  assert.equal(fs.existsSync(path.join(out, 'frames')), false);
});

test('frames: render with identical lists on the same renderer is reproduced', () => {
  const run = renderRun('render-same', { second: framemd5(24) });
  ok(run.frames());
  const f = run.result();
  assert.equal(f.kind, 'render');
  assert.equal(f.reproduced, true);
  assert.deepEqual(f.differing, []);
});

test('frames: matching invalid lists never prove a second render', () => {
  const valid = framemd5(1);
  const cases = [
    ['error text', 'oops'],
    ['bad digest', framemd5(1, { 0: 'z'.repeat(32) })],
    ['digest only', md5('frame 0')],
    ['invalid timestamp', valid.replace('0,          0,', '0, invalid,')],
    ['missing size', valid.replace('12288', '')],
    ['not MD5', valid.replace('#hash: MD5', '#hash: SHA256')],
    ['wrong media', valid.replace('#media_type 0: video', '#media_type 0: audio')],
    ['other stream', valid.replace(/\n0,/, '\n1,')],
    ['extra field', valid.trimEnd() + ', ' + md5('frame 0')],
    ['empty list', '# comments only\n'],
  ];
  for (const [label, text] of cases) {
    assert.notEqual(text, valid, label);
    const run = renderRun('render-invalid', { first: text, second: text, over: { frameRange: { first: 3, last: 3 } } });
    ok(run.frames());
    const report = run.result();
    assert.equal(report.reproduced, false, label);
    assert.match(report.reason, /framemd5/i, label);
    assert.doesNotMatch(report.reason, /oops/);
  }
});

test('frames: a list changed after load cannot turn a failed comparison into a match', () => {
  for (const pass of ['frames', 'rerender']) {
    const changed = framemd5(24, { 7: md5('flash') });
    const run = renderRun('render-stale', { second: changed });
    fs.writeFileSync(path.join(run.root, 'att/run/' + pass + '.framemd5'), pass === 'frames' ? changed : framemd5(24));
    ok(run.frames());
    const report = run.result();
    assert.equal(report.reproduced, false);
    assert.match(report.reason, /mismatch|changed/);
  }
});

test('frames: losing a list between load and comparison reports missing evidence', () => {
  const run = renderRun('render-lost', { second: framemd5(24) });
  fs.unlinkSync(path.join(run.root, 'att/run/rerender.framemd5'));
  ok(run.frames());
  assert.equal(run.result().reproduced, false);
  assert.match(run.result().reason, /missing/);
});

test('frames: two different paths to one frame list are not two passes', t => {
  const run = renderRun('render-alias', { second: framemd5(24) });
  const dir = path.join(run.root, 'att/run');
  fs.unlinkSync(path.join(dir, 'rerender.framemd5'));
  try {
    fs.linkSync(path.join(dir, 'frames.framemd5'), path.join(dir, 'rerender.framemd5'));
  } catch (e) {
    if (['EPERM', 'ENOSYS', 'ENOTSUP', 'EOPNOTSUPP'].includes(e.code)) return t.skip('hard links unavailable');
    throw e;
  }
  ok(run.frames());
  assert.equal(run.result().reproduced, false);
  assert.match(run.result().reason, /same file/);
});

test('frames: separate genuine FFmpeg video lists tolerate comments and CRLF', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const pass = () => {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-f', 'lavfi', '-i', 'testsrc2=s=64x64:r=24',
      '-frames:v', '24', '-threads', '1', '-f', 'framemd5', '-'], { encoding: 'utf8', windowsHide: true });
    ok(r);
    return r.stdout;
  };
  const run = renderRun('render-ffmpeg', { first: pass(), second: '# another pass\r\n\r\n' + pass().replace(/\r?\n/g, '\r\n') });
  ok(run.frames());
  assert.equal(run.result().reproduced, true);
});

test('frames: render with one changed hash is not reproduced and names that frame', () => {
  const run = renderRun('render-changed', { second: framemd5(24, { 7: md5('flash') }) });
  ok(run.frames());
  const f = run.result();
  assert.equal(f.reproduced, false);
  assert.deepEqual(f.differing, [7]);
  assert.match(f.reason, /\b7\b/);
});

test('frames: render with both lists one frame shorter than frameRange is not reproduced', () => {
  const run = renderRun('render-short', { first: framemd5(23), second: framemd5(23) });
  ok(run.frames());
  const f = run.result();
  assert.equal(f.reproduced, false);
  assert.match(f.reason, /23/);
  assert.match(f.reason, /24/);
});

test('frames: render on a different renderer is not reproduced', () => {
  const run = renderRun('render-other', { second: framemd5(24), rerenderer: SOFT });
  ok(run.frames());
  const f = run.result();
  assert.equal(f.reproduced, false);
  assert.match(f.reason, /renderer/);
});

test('frames: render whose list does not match its pin is not reproduced', () => {
  const run = renderRun('render-pin', { second: framemd5(24) });
  // The second list changes after it was pinned; a new load records its pin as mismatch.
  fs.appendFileSync(path.join(run.root, 'att', 'run', 'rerender.framemd5'), '\n');
  const out = tmp('render-pin-reload');
  ok(run.load(out));
  ok(node([FRAMES, out], { cwd: run.root }));
  const f = readJson(path.join(out, 'frames.json'));
  assert.equal(f.reproduced, false);
  assert.match(f.reason, /mismatch/);
});

test('frames: render whose two pins name the same list is not reproduced', () => {
  const run = renderRun('render-same-file');
  // A fresh request whose rerender pins the first list again, so nothing was rendered a second time.
  run.request(renderRequest(run.pin, { rerender: { framemd5: run.pin('att/run/frames.framemd5'), renderer: GPU } }));
  const out = tmp('render-same-file-reload');
  ok(run.load(out));
  ok(node([FRAMES, out], { cwd: run.root }));
  const f = readJson(path.join(out, 'frames.json'));
  assert.equal(f.reproduced, false);
  assert.match(f.reason, /same file/);
});

test('frames: render without rerender has reproduced null with a reason', () => {
  const run = renderRun('render-none');
  ok(run.frames());
  const f = run.result();
  assert.equal(f.reproduced, null);
  assert.match(f.reason, /rerender/);
});

test('frames: a second run into the same artifacts folder is refused', () => {
  const run = renderRun('render-twice', { second: framemd5(24) });
  ok(run.frames());
  refused(run.frames(), /already exists/);
});

// A recording attempt: 2 s of a still picture then 1 s of motion at 10 fps, encoded losslessly so that repeated
// frames decode identically.
// With many set, it is instead 12 s whose every frame differs (luma 2 x frame number), 120 distinct frames.
function recordingRun(label, { many = false } = {}) {
  const r = repo(label, { 'att/capture.mjs': '// capture' });
  fs.mkdirSync(path.join(r.root, 'att', 'run'), { recursive: true });
  const media = many
    ? ['-f', 'lavfi', '-i', "color=c=black:size=64x48:rate=10:duration=12,geq=lum='2*N':cb=128:cr=128,format=yuv420p"]
    : ['-f', 'lavfi', '-i', 'color=c=blue:size=160x120:rate=10:duration=2', '-f', 'lavfi', '-i', 'testsrc=size=160x120:rate=10:duration=1', '-filter_complex', '[0:v][1:v]concat=n=2:v=1,format=yuv420p'];
  const made = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', ...media, '-c:v', 'libx264', '-qp', '0', 'att/run/original.mp4'], { cwd: r.root, encoding: 'utf8', windowsHide: true });
  assert.equal(made.status, 0, made.stderr);
  // Windows looks in this folder first. frames.mjs must start the installed FFmpeg all the same.
  if (process.platform === 'win32') fs.copyFileSync(path.join(process.env.SystemRoot, 'System32', 'whoami.exe'), path.join(r.root, 'ffmpeg.exe'));
  r.request(recordingRequest(r.pin));
  const out = tmp(`${label}-out`);
  ok(r.load(out));
  return { ...r, out };
}

test('frames: recording lists every distinct frame once, with how many frames share it', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const run = recordingRun('recording');
  ok(node([FRAMES, run.out], { cwd: run.root }));
  const f = readJson(path.join(run.out, 'frames.json'));
  assert.equal(f.kind, 'recording');
  assert.equal(f.distinct.length, 11);
  for (const d of f.distinct) assert.ok(fs.existsSync(path.resolve(run.out, d.path)), `${d.path} is missing`);
  assert.deepEqual(f.distinct.map((d) => path.basename(d.path)), Array.from({ length: 11 }, (_, i) => `distinct-${String(i + 1).padStart(4, '0')}.png`));
  assert.deepEqual(f.distinct.map((d) => d.index), [0, ...Array.from({ length: 10 }, (_, i) => 20 + i)]);
  assert.equal(f.distinct[0].count, 20);
  assert.equal(f.distinct.reduce((s, d) => s + d.count, 0), 30);
  assert.ok(f.distinct.every((d) => Number.isInteger(d.pts)));
});

test('frames: recording with exactly the default limit of 120 distinct frames extracts every one', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const run = recordingRun('recording-120', { many: true });
  const r = node([FRAMES, run.out], { cwd: run.root });
  ok(r);
  const f = readJson(path.join(run.out, 'frames.json'));
  assert.equal(f.distinct.length, 120);
  assert.deepEqual(f.distinct.map((d) => d.index), Array.from({ length: 120 }, (_, i) => i));
  for (const d of f.distinct) assert.ok(fs.existsSync(path.resolve(run.out, d.path)), `${d.path} is missing`);
});

test('frames: recording above maxDistinct is refused and writes no frames.json', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const run = recordingRun('recording-many');
  const r = node([FRAMES, run.out, '5'], { cwd: run.root });
  refused(r, /11/);
  assert.match(r.stderr, /split/);
  assert.equal(fs.existsSync(path.join(run.out, 'frames.json')), false);
});

// ---- save.mjs ----

// An artifacts folder as the review step finds it: load.json of the given kind (none: no kind field), a grid manifest
// with one sheet, a probe of a video without sound and, when given, frames.json.
function reviewDir(label, { kind, frames } = {}) {
  const dir = tmp(label);
  const g = (...s) => path.join(dir, 'grid', ...s).replace(/\\/g, '/');
  writeJson(path.join(dir, 'load.json'), { ...(kind ? { kind } : {}), pinned: [{ path: 'in/0.png', sha256: 'a'.repeat(64), state: 'match' }], jev: { enabled: false } });
  writeJson(path.join(dir, 'grid', 'manifest.json'), { kind: 'video', sheets: [g('sheets', 'sheet-001.png')], first: { path: g('first-native.png') }, last: { path: g('last-native.png') }, grid: [] });
  writeJson(path.join(dir, 'grid', 'probe.json'), { streams: [{ index: 0, codec_type: 'video', codec_name: 'h264' }] });
  if (frames) writeJson(path.join(dir, 'frames.json'), frames);
  return { dir, all: [g('sheets', 'sheet-001.png'), g('first-native.png'), g('last-native.png')] };
}
const review = (over = {}, all = []) => ({ verdict: 'PASS', imagesViewed: true, framesViewed: all, criteria: [], findings: [], denseChecks: [], unwatched: [], unheard: [], listening: '', jev: [], selection: { recommend: 'select', reason: 'x' }, ...over });
const save = (dir, value) => node([SAVE, dir, 'review'], { input: JSON.stringify(value) });

test('linked terminal text and render inputs cannot support selection', { skip: !ffmpeg }, t => {
  const recording = recordingRun('safe-video');
  const render = renderRun('safe-lists', { second: framemd5(24) });
  for (const [run, pointer] of [[recording, '/text'], [render, '/inputs/0']]) {
    const pin = { path: 'att/linked.txt', sha256: 'a'.repeat(64) };
    try {
      fs.symlinkSync(path.join(base, 'outside.txt'), path.join(run.root, pin.path), 'file');
    } catch (e) {
      if (['EPERM', 'ENOSYS', 'ENOTSUP', 'EOPNOTSUPP'].includes(e.code)) return t.skip('file links unavailable');
      throw e;
    }
    const request = readJson(path.join(run.root, 'att/run/request.json'));
    if (run === recording) request.text = pin;
    else request.inputs = [pin];
    run.request(request);
    const { dir, all } = reviewDir('linked-pin');
    fs.unlinkSync(path.join(dir, 'load.json'));
    ok(run.load(dir));
    const load = readJson(path.join(dir, 'load.json'));
    assert.deepEqual(load.pinned.find(p => p.pointer === pointer), { ...pin, pointer, bytes: null, state: 'unsafe-path' });
    ok(node([FRAMES, dir], { cwd: run.root }));
    const frames = readJson(path.join(dir, 'frames.json'));
    if (run === recording) all.push(...frames.distinct.map(d => d.path));
    else assert.equal(frames.reproduced, true);
    refused(save(dir, review({}, all)), /unsafe-path/);
    refused(save(dir, review({ verdict: 'BLOCKED' }, all)), /select/);
    ok(save(dir, review({ verdict: 'BLOCKED', unwatched: [pointer], selection: { recommend: 'reject', reason: 'unsafe-path' } }, all)));
  }
});

test('save: a render passes only when frames.json shows it reproduced', () => {
  for (const frames of [{ kind: 'render', reproduced: null, reason: 'no rerender' }, { kind: 'render', reproduced: false, reason: 'renderer differs', differing: [] }, undefined]) {
    const a = reviewDir('save-render', { kind: 'render', frames });
    refused(save(a.dir, review({}, a.all)), /render/);
    assert.equal(fs.existsSync(path.join(a.dir, 'review.json')), false);
    ok(save(a.dir, review({ verdict: 'PASS_WITH_DISCLOSURES' }, a.all)));
  }
  const b = reviewDir('save-render-ok', { kind: 'render', frames: { kind: 'render', reproduced: true, differing: [] } });
  ok(save(b.dir, review({}, b.all)));
});

test('save: a recording needs every distinct frame in framesViewed, unless BLOCKED', () => {
  const frames = (dir) => ({ kind: 'recording', distinct: [1, 2, 3].map((i) => ({ index: i, pts: i, path: path.join(dir, 'frames', 'distinct', `distinct-000${i}.png`).replace(/\\/g, '/'), count: 1 })) });
  for (const verdict of ['PASS', 'PASS_WITH_DISCLOSURES', 'FAIL']) {
    const a = reviewDir(`save-recording-${verdict}`, { kind: 'recording' });
    const f = frames(a.dir);
    writeJson(path.join(a.dir, 'frames.json'), f);
    refused(save(a.dir, review({ verdict }, [...a.all, ...f.distinct.slice(1).map((d) => d.path)])), /distinct-0001\.png/);
    assert.equal(fs.existsSync(path.join(a.dir, 'review.json')), false);
  }
  const b = reviewDir('save-recording-ok', { kind: 'recording' });
  const f = frames(b.dir);
  writeJson(path.join(b.dir, 'frames.json'), f);
  // Paths relative to the artifacts folder count, as for sheets.
  ok(save(b.dir, review({}, [...b.all, ...f.distinct.map((d) => path.relative(b.dir, d.path))])));
  const c = reviewDir('save-recording-blocked', { kind: 'recording' });
  ok(save(c.dir, review({ verdict: 'BLOCKED', imagesViewed: false, framesViewed: [] })));
});

test('save: a generated review needs no frames.json and is saved as before', () => {
  const a = reviewDir('save-generated-old');
  ok(save(a.dir, review({}, a.all)));
  const b = reviewDir('save-generated', { kind: 'generated' });
  ok(save(b.dir, review({}, b.all)));
});
