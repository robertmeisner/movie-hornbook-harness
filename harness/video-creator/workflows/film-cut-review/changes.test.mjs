// Real, lossless grey films. Only the records consumed by changes are needed here.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mhh-changes-'));
after(() => fs.rmSync(root, { recursive: true, force: true }));
const skip = !!spawnSync('ffmpeg', ['-version'], { windowsHide: true }).error && 'ffmpeg is not on PATH';
const script = fileURLToPath(new URL('./changes.mjs', import.meta.url));
function ffmpeg(args, input) {
  const result = spawnSync('ffmpeg', ['-v', 'error', ...args], { input, windowsHide: true });
  assert.equal(result.status, 0, String(result.stderr));
  return result.stdout;
}

function film(name, grey, count = 240, fps = 24) {
  const file = path.join(root, name + '.mov');
  const input = Buffer.alloc(count * 32 * 18);
  for (let i = 0; i < input.length; i++) input[i] = grey(Math.floor(i / (32 * 18)), i % 32);
  ffmpeg(['-f', 'rawvideo', '-pix_fmt', 'gray', '-s', '32x18', '-r', String(fps), '-i', '-', '-c:v', 'png', file], input);
  return { file, count, fps };
}

let run = 0;
function measure({ file, count, fps, pinned = file, stamps, listHash }, cuts = [], error) {
  const dir = path.join(root, String(++run));
  fs.mkdirSync(path.join(dir, 'grid'), { recursive: true });
  const put = (p, value) => fs.writeFileSync(path.join(dir, p), JSON.stringify(value));
  const source = { path: file, sha256: crypto.createHash('sha256').update(fs.readFileSync(pinned)).digest('hex') };
  const edl = { path: 'list.csv', sha256: crypto.createHash('sha256').update(JSON.stringify(cuts)).digest('hex') };
  put('load.json', { kind: 'cut', pinned: [{ pointer: '/edl', ...edl, sha256: listHash ?? edl.sha256, state: 'match' }] });
  put('grid/manifest.json', { source, kind: 'video', nativeFrameCount: count });
  put('grid/native-pts.json', { frames: Array.from({ length: count }, (_, n) => ({ best_effort_timestamp_time: stamps?.[n] ?? String(n / fps + 1) })) });
  put('joins.json', { edl, film: { ...source, frames: count }, joins: cuts.map((frame, i) => ({ id: 'J00' + (i + 1), frame, time: frame / fps })) });
  const result = spawnSync(process.execPath, [script, dir], { encoding: 'utf8', windowsHide: true });
  const record = path.join(dir, 'changes.json');
  if (error) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, error);
    assert.equal(fs.existsSync(record), false);
    return;
  }
  assert.equal(result.status, 0, result.stderr);
  const changes = JSON.parse(fs.readFileSync(record));
  assert.equal(changes.film.sha256, source.sha256);
  assert.deepEqual(changes.edl, edl);
  return { ...changes, summary: JSON.parse(result.stdout), dir };
}

const list = ({ places }) => places.map(p => [p.kind, p.frame, p.time.toFixed(3)]);
const labels = p => fs.readFileSync(p.sheet.replace(/\.png$/, '.ass'), 'utf8').split('\n').filter(l => l.startsWith('Dialogue')).map(l => l.split('}').at(-1));
const stills = n => n < 120 ? 100 : 130;

test('names a white frame between samples and an unlisted cut, with labelled neighbours up to the film edges', { skip }, () => {
  const record = measure(film('flash', n => n === 89 ? 255 : stills(n)));
  assert.deepEqual(list(record), [['single', 89, '3.708'], ['hop', 120, '5.000']]);
  const [flash] = record.places;
  assert.deepEqual(labels(flash), ['n 87 3.625s', 'n 88 3.667s', 'n 89 3.708s', 'n 90 3.750s', 'n 91 3.792s']);
  const pixels = ffmpeg(['-i', flash.sheet, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']);
  assert.equal(pixels.length, 5 * 376 * 212);
  for (let x = 0; x < 5; x++) {
    assert.ok(Math.abs(pixels[100 * 5 * 376 + x * 376 + 188] - (x === 2 ? 255 : 100)) < 3);
    assert.ok(pixels.subarray(12 * 5 * 376 + x * 376, 12 * 5 * 376 + x * 376 + 100).some(v => v < 80));
  }
  const edge = film('edge', n => n === 1 ? 255 : 100, 8);
  assert.deepEqual(labels(measure(edge).places[0]), ['n 0 0.000s', 'n 1 0.042s', 'n 2 0.083s', 'n 3 0.125s']);
  assert.deepEqual(list(measure(edge, [1, 2])), []);
  measure({ ...edge, count: 9 }, [], /expected 9.*decoded 8/);
  fs.writeFileSync(edge.file, 'bad movie');
  measure(edge, [], /ffmpeg failed/);
});

test('rejects a replacement of the same duration after the grid pinned the film', { skip }, () => {
  const cut = film('pinned', n => n < 24 ? 100 : 180, 48);
  const still = film('replacement', () => 100, 48);
  measure({ ...cut, listHash: 'b'.repeat(64) }, [24], /edit decision list/);
  measure({ ...still, pinned: cut.file }, [], /SHA-256/);
});

test('near stops exactly at half a second on the native microsecond clock', { skip }, () => {
  const clip = film('threshold', n => n < 13 ? 100 : n < 25 ? 150 : 100, 48);
  const stamps = Array.from({ length: 48 }, (_, n) => (n / 24).toFixed(6));
  const exact = measure({ ...clip, stamps });
  assert.deepEqual(exact.places.map(p => p.frame), [13, 25]);
  assert.equal(exact.places[1].near, undefined);
  stamps[25] = '1.041666';
  assert.deepEqual(measure({ ...clip, stamps }, [13]).places[0].near, { id: 'J001', gap: 0.499999 });
});

test('excludes listed cuts but retains a single beside one and a nearby shift', { skip }, () => {
  assert.deepEqual(list(measure(film('plain', stills), [120])), []);
  assert.deepEqual(list(measure(film('black', n => n === 119 ? 0 : stills(n)), [120])), [['single', 119, '4.958']]);
  const shift = film('shift', (n, x) => n < 120 ? 100 : x < (n < 125 ? 16 : 20) ? 160 : 120);
  const marked = measure(shift, [120]);
  assert.deepEqual(list(marked), [['hop', 125, '5.208']]);
  assert.deepEqual(marked.places[0].near, { id: 'J001', gap: 0.208 });
  const both = measure(shift);
  assert.deepEqual(list(both), [['hop', 120, '5.000'], ['hop', 125, '5.208']]);
  assert.deepEqual(both.places[1].near, { id: 'P001', gap: 0.208 });
});

test('ignores a still, a fade, steady motion and motion with repeated pictures', { skip }, () => {
  const pan = (n, x) => (n + x) % 32 < 16 ? 60 : 180;
  for (const clip of [film('still', () => 120), film('fade', n => 10 + Math.min(24, n) * 8), film('pan', pan),
    film('repeat', (n, x) => pan(Math.floor(n * 24 / 60), x), 600, 60)]) assert.deepEqual(list(measure(clip)), [], clip.file);
});

test('groups consecutive finds and gives sheets to the strongest forty in film order', { skip }, () => {
  const burst = measure(film('burst', n => n >= 61 && n <= 99 && n % 2 ? 255 : 100));
  assert.deepEqual(burst.places.map(p => [p.firstFrame, p.lastFrame]), [[61, 99]]);
  assert.match(labels(burst.places[0]).join(' '), /61-99/);
  const many = measure(film('cuts', n => {
    const second = Math.floor(n / 24);
    return second % 2 ? 121 + second : 119 - second;
  }, 1200));
  assert.equal(many.places.length, 49);
  assert.equal(many.withoutSheet, 9);
  assert.equal(many.summary.withoutSheet, 9);
  assert.equal(fs.readdirSync(path.join(many.dir, 'changes')).filter(f => f.endsWith('.png')).length, 40);
  many.places.forEach((p, i) => {
    assert.equal(p.frame, (i + 1) * 24);
    if (i < 9) assert.equal(p.sheet, null);
    else assert.ok(fs.statSync(p.sheet).isFile());
  });
});
