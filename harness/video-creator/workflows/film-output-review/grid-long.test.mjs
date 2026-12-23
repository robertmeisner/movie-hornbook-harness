import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const has = (bin) => !spawnSync(bin, ['-version'], { windowsHide: true }).error;
const skip = !(has('ffmpeg') && has('ffprobe')) && 'ffmpeg or ffprobe is not on PATH';

test('grid extracts 101 half-second samples and builds nine sheets with a label on every picture', { skip }, (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-grid-long-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const options = { cwd, encoding: 'utf8', windowsHide: true };
  const clip = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-f', 'lavfi', '-i', 'color=gray:size=64x36:rate=2:duration=50.5', 'clip.mp4'], options);
  assert.equal(clip.status, 0, clip.stderr);
  fs.writeFileSync(path.join(cwd, 'load.json'), JSON.stringify({ originals: [{ path: 'clip.mp4' }] }));

  const result = spawnSync(process.execPath, [path.join(import.meta.dirname, 'grid.mjs'), '.'], options);
  assert.equal(result.status, 0, result.stderr);
  const grid = path.join(cwd, 'grid');
  const manifest = JSON.parse(fs.readFileSync(path.join(grid, 'manifest.json'), 'utf8'));
  assert.equal(manifest.grid.length, 101);
  assert.equal(fs.readdirSync(path.join(grid, 'samples')).length, 101);
  assert.equal(manifest.sheets.length, 9);

  // The clip is grey all over, so white and dark pixels at the top left of a picture come from its label.
  const [W, H] = [376, 212];
  const pixels = Buffer.concat(manifest.sheets.map((sheet) =>
    spawnSync('ffmpeg', ['-v', 'error', '-i', sheet, '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], { windowsHide: true, maxBuffer: 1 << 28 }).stdout));
  manifest.grid.forEach((_, i) => {
    const corner = Array.from({ length: 200 * 16 }, (_, n) => pixels[((Math.floor(i / 4) * H + 5 + Math.floor(n / 200)) * 4 + i % 4) * W + 5 + n % 200]);
    assert.ok(corner.some((v) => v > 235) && corner.filter((v) => v < 70).length > 0.4 * corner.length, `no white letters on a dark box on picture ${i + 1}`);
    const label = fs.readFileSync(path.join(grid, 'labels', `tile-${String(i + 1).padStart(4, '0')}.ass`), 'utf8');
    assert.match(label, new RegExp(`}grid ${(i / 2).toFixed(1)}s / PTS ${(i / 2).toFixed(6)}s / n ${i}\n$`));
  });
});

test('the label can be read on a clip with a transparent ground, also in a folder with a % in its name', { skip }, (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-grid 100%done-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const run = (bin, ...args) => { const r = spawnSync(bin, args, { cwd, windowsHide: true }); assert.equal(r.status, 0, String(r.stderr)); return r.stdout; };
  run('ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'color=black@0:size=64x36:rate=2:duration=0.5,format=rgba', '-c:v', 'png', 'clip.mov');
  fs.writeFileSync(path.join(cwd, 'load.json'), JSON.stringify({ originals: [{ path: 'clip.mov' }] }));
  run(process.execPath, path.join(import.meta.dirname, 'grid.mjs'), '.');
  const pixels = run('ffmpeg', '-v', 'error', '-i', 'grid/tiles/tile-0001.png', '-vf', 'crop=200:16:5:5', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-');
  assert.ok(pixels.some((v, i) => i % 4 === 3 && v > 250), 'the label is transparent');
});
