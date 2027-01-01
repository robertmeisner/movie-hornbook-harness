// film-output-review grid step: the deterministic 0.5-second frame grid of the returned original named by load.json.
// For each half-second target it takes the first decoded native frame whose best-effort PTS is at or after the target,
// and keeps the first and last native frames separately. A still original (png, jpg, jpeg) has no time grid: its one
// decoded image is both the first and the last frame. It writes only under <artifactsDir>/grid.
// Usage: node grid.mjs <artifactsDir>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { giveWay } from '../give-way.mjs';
import { selectExpression } from './select.mjs';
import { artifact, inside } from './paths.mjs';
import { labelFile, writes, NO_FONT } from './font.mjs';

giveWay();
const [outDir] = process.argv.slice(2);
const die = (m) => { console.error(`grid: ${m}`); process.exit(1); };
if (!outDir) die('usage: node grid.mjs <artifactsDir>');
const load = JSON.parse(fs.readFileSync(artifact(outDir, 'load.json'), 'utf8'));
const VIDEO = /\.(mp4|mov|webm)$/i;
const STILL = /\.(png|jpe?g)$/i;
const original = load.originals.find((o) => VIDEO.test(o.path)) ?? load.originals.find((o) => STILL.test(o.path));
if (!original) die('load.json names no returned video or still original (original.mp4, .mov, .webm, .png, .jpg or .jpeg); an audio original needs a listening review');
if (original.lfsPointer) die(`${original.path} is still an LFS pointer; the load step could not restore it`);
const still = !VIDEO.test(original.path);
const source = inside(original.path) ?? die('unsafe original path or link');
// Absolute, so every path in manifest.json names the same file whatever the reader's working folder.
const dest = artifact(outDir, 'grid');
if (fs.existsSync(dest)) die(`${dest} already exists`);
for (const sub of ['', 'samples', 'labels', 'tiles', 'sheets']) fs.mkdirSync(path.join(dest, sub), { recursive: true });

const NO_TEXT = ': it has no ass filter, which writes the time on each picture. Use an FFmpeg build that has it';
const noText = (r) => r.stderr?.includes("No such filter: 'ass'");
const calls = [];
// FFmpeg runs in the folder of the grid and gets short names: it would read a % in the name of a folder above as part of a pattern such as native-%04d.png.
const run = (bin, args) => {
  calls.push({ bin, args, cwd: dest });
  const r = spawnSync(bin, args, { cwd: dest, encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
  if (r.error || r.status !== 0) { fs.writeFileSync(path.join(dest, 'error.json'), JSON.stringify({ bin, args, status: r.status, error: r.error?.message, stderr: r.stderr }, null, 2)); die(`${bin} failed${noText(r) ? NO_TEXT : ''}; see grid/error.json`); }
  return r.stdout;
};
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const f = (...s) => path.join(dest, ...s).replace(/\\/g, '/');

const meta = JSON.parse(run('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', source]));
fs.writeFileSync(f('probe.json'), JSON.stringify(meta, null, 2) + '\n');
const stream = meta.streams.find((s) => s.codec_type === 'video');
if (!stream) die(still ? 'the original has no image stream' : 'the original has no video stream');

if (still) {
  // An animated image is not a still: only a png or jpeg image stream is treated as one frame.
  if (!['png', 'mjpeg'].includes(stream.codec_name)) die(`${original.path} decodes as ${stream.codec_name}, not a still png or jpeg image`);
  run('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', '-i', source, '-map', '0:v:0', '-frames:v', '1', 'samples/native-0001.png']);
  fs.copyFileSync(f('samples', 'native-0001.png'), f('first-native.png'));
  fs.copyFileSync(f('samples', 'native-0001.png'), f('last-native.png'));
  const frame = (p) => ({ index: 0, pts: null, time: null, sample: f('samples', 'native-0001.png'), path: p, sha256: sha(p) });
  const manifest = {
    kind: 'still image',
    source: { path: original.path, bytes: fs.statSync(source).size, sha256: sha(source) },
    method: 'Still image: its one decoded image is both the first and the last frame. There is no time grid, no tiles and no sheets. Review it with the still-image procedure. Audio is not reviewed here.',
    width: stream.width, height: stream.height, timeBase: null, nativeFrameCount: 1,
    first: frame(f('first-native.png')), last: frame(f('last-native.png')),
    grid: [], sheets: [], calls,
  };
  fs.writeFileSync(f('manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  console.log(JSON.stringify({ kind: manifest.kind, source: manifest.source, frames: 1, grid: 0, sheets: 0 }));
  process.exit(0);
}

const framesJson = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'frame=best_effort_timestamp,best_effort_timestamp_time', '-of', 'json', source]);
fs.writeFileSync(f('native-pts.json'), framesJson);
const frames = JSON.parse(framesJson).frames.map((x, index) => ({ index, pts: x.best_effort_timestamp, time: Number(x.best_effort_timestamp_time) }));
if (!frames.length || !frames.every((x) => Number.isFinite(x.time))) die('frames without a usable timestamp');
for (let i = 1; i < frames.length; i++) if (frames[i].time < frames[i - 1].time) die('non-monotonic timestamps need an explicit investigation');

const grid = [];
for (let half = 0; frames[0].time + half / 2 <= frames.at(-1).time; half++) {
  const target = frames[0].time + half / 2;
  const found = frames.find((x) => x.time >= target);
  if (found) grid.push({ targetSeconds: target, ...found });
}
const selected = [...new Set([0, ...grid.map((x) => x.index), frames.length - 1])].sort((a, b) => a - b);
if (selected.length >= 1000) die('more than 999 sampled frames; extract in chunks');
run('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', '-i', source, '-map', '0:v:0', '-vf', `select=${selectExpression(selected)}`, '-fps_mode', 'passthrough', 'samples/native-%04d.png']);
const sampled = fs.readdirSync(f('samples')).filter((n) => /^native-\d+\.png$/.test(n)).sort();
if (sampled.length !== selected.length) die(`expected ${selected.length} sampled frames, found ${sampled.length}`);
const paths = new Map(selected.map((n, i) => [n, f('samples', sampled[i])]));
fs.copyFileSync(paths.get(0), f('first-native.png'));
fs.copyFileSync(paths.get(frames.length - 1), f('last-native.png'));

// One process per sheet. Give repeated samples separate inputs so each target gets its own label.
const perSheet = 4 * 3;
for (let start = 0; start < grid.length; start += perSheet) {
  const inputs = [], outputs = [];
  grid.slice(start, start + perSheet).forEach((g, i) => {
    g.sourceImage = paths.get(g.index);
    g.sha256 = sha(g.sourceImage);
    const name = `tile-${String(start + i + 1).padStart(4, '0')}`;
    const label = `grid ${g.targetSeconds.toFixed(1)}s / PTS ${g.time.toFixed(6)}s / n ${g.index}`;
    fs.writeFileSync(f('labels', `${name}.ass`), labelFile(376, 212, [{ x: 0, y: 0, label }]));
    inputs.push('-threads', '1', '-i', path.relative(dest, g.sourceImage));
    outputs.push('-map', `${i}:v:0`, '-vf', `scale=376:212:force_original_aspect_ratio=decrease,pad=376:212:(ow-iw)/2:(oh-ih)/2,ass=filename=labels/${name}.ass:alpha=1`,
      '-frames:v', '1', '-threads', '1', `tiles/${name}.png`);
  });
  run('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', '-filter_threads', '1', ...inputs, ...outputs]);
}
if (!writes((args) => run('ffmpeg', ['-hide_banner', '-v', 'error', ...args]), 'labels/tile-0001.ass')) die(NO_FONT);
run('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', '-framerate', '2', '-i', 'tiles/tile-%04d.png', '-vf', 'tile=4x3', '-fps_mode', 'passthrough', 'sheets/sheet-%03d.png']);
const manifest = {
  kind: 'video',
  source: { path: original.path, bytes: fs.statSync(source).size, sha256: sha(source) },
  method: 'First decoded native frame with best-effort PTS at or after each half-second target; native first and last frames kept separately. Empty cells after the last target are padding. Audio is not reviewed here.',
  timeBase: stream.time_base, nativeFrameCount: frames.length,
  first: { ...frames[0], path: f('first-native.png'), sha256: sha(f('first-native.png')) },
  last: { ...frames.at(-1), path: f('last-native.png'), sha256: sha(f('last-native.png')) },
  grid, sheets: fs.readdirSync(f('sheets')).sort().map((n) => f('sheets', n)), calls,
};
fs.writeFileSync(f('manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(JSON.stringify({ kind: manifest.kind, source: manifest.source, frames: frames.length, grid: grid.length, sheets: manifest.sheets.length }));
