// film-cut-review joins step: for every join of an assembled film, the film's frames beside the source frames its edit
// decision list names. It reads load.json and the grid step's records, and writes joins.json and joins/ (one labelled
// sheet per join and the full-size frames) in the artifacts folder. It judges nothing: the reviewer compares the pairs.
// Times count from the first native frame of the film and of each source. A time means the native frame nearest to it,
// the earlier one on a tie. A row holds its in frame and stops before its out frame, in the film and in the source.
// Run it from the repository root, after load.mjs and grid.mjs. Usage: node joins.mjs <artifactsDir>
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { selectExpression } from '../film-output-review/select.mjs';
import { labelFile, writes, NO_FONT } from '../film-output-review/font.mjs';
import { parseCsv } from '../sound-sources.mjs';

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // else Windows starts an ffmpeg.exe of the film project before the installed one

const [outDir] = process.argv.slice(2);
const die = (m) => { console.error(`joins: ${m}`); process.exit(1); };
if (!outDir) die('usage: node joins.mjs <artifactsDir>');
const readJson = (...s) => JSON.parse(fs.readFileSync(path.join(outDir, ...s), 'utf8'));
const load = readJson('load.json');
if (load.kind !== 'cut') die(`the request is of kind ${load.kind}, not cut`);
const manifest = readJson('grid', 'manifest.json');
if (manifest.kind !== 'video') die(`a cut needs an assembled film (original.mp4, .mov or .webm); ${manifest.source.path} is a ${manifest.kind}`);
const dest = path.resolve(outDir, 'joins');
const outFile = path.join(outDir, 'joins.json');
if (fs.existsSync(dest) || fs.existsSync(outFile)) die(`${dest} or ${outFile} already exists`);

// The list: exactly the bytes the request pins.
const edl = load.pinned.find((p) => p.pointer === '/edl');
if (edl?.state !== 'match') die(`the edit decision list ${edl?.path} is ${edl?.state}; it must match its pin`);
const bytes = fs.readFileSync(path.resolve(edl.path));
if (crypto.createHash('sha256').update(bytes).digest('hex') !== edl.sha256) die(`the edit decision list ${edl.path} no longer matches its pin`);
let table;
try { table = parseCsv(bytes.toString('utf8').replace(/^\uFEFF/, '')); } catch (e) { die(`${edl.path} ${e.message}`); }
const [head = [], ...lines] = table;
const columns = head.map((h) => h.trim());
const TIMES = ['source_in_sec', 'source_out_sec', 'edit_in_sec', 'edit_out_sec'];
const absent = ['edit_id', 'track', 'source_sha256', ...TIMES].filter((c) => !columns.includes(c));
if (absent.length) die(`${edl.path}: no column ${absent.join(', ')}`);

const EPS = 1e-5; // ffprobe prints timestamps in whole microseconds
const run = (bin, args, cwd) => {
  const r = spawnSync(bin, ['-v', 'error', ...args], { cwd, encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
  if (r.error || r.status !== 0) throw new Error(`${bin} failed: ${r.error?.message ?? r.stderr.trim()}`);
  return r.stdout;
};
// Native frame times from the first frame, the mean frame length and the end of the last frame.
function clock(frames, duration, single = 0) {
  const stamps = frames.map((f) => Number(f.best_effort_timestamp_time));
  if (!stamps.length || !stamps.every((t, i) => Number.isFinite(t) && (!i || t >= stamps[i - 1]))) throw new Error('no video frames with usable timestamps');
  const times = stamps.map((t) => t - stamps[0]);
  const step = times.length > 1 ? times.at(-1) / (times.length - 1) : single;
  return { times, step, end: Math.max(times.at(-1) + step, Number(duration) || 0) };
}
const nearest = (times, t) => times.reduce((best, x, i) => (Math.abs(x - t) < Math.abs(times[best] - t) - EPS ? i : best), 0);
const film = clock(readJson('grid', 'native-pts.json').frames, readJson('grid', 'probe.json').streams.find((s) => s.codec_type === 'video').duration);
const filmEdges = [...film.times, film.end];

const probed = new Map();
function source(pin) {
  if (/\.(png|jpe?g)$/i.test(pin.path)) return { still: true };
  if (!probed.has(pin.path)) {
    let result;
    try {
      const { frames, streams } = JSON.parse(run('ffprobe', ['-select_streams', 'v:0', '-show_entries', 'stream=duration:frame=best_effort_timestamp_time', '-of', 'json', path.resolve(pin.path)]));
      result = clock(frames ?? [], streams?.[0]?.duration, film.step);
    } catch (e) { result = { problem: e.message }; }
    probed.set(pin.path, result);
  }
  return probed.get(pin.path);
}

const bad = [];
const rows = [];
lines.forEach((cells, i) => {
  const cell = (name) => (cells[columns.indexOf(name)] ?? '').trim();
  const problems = [];
  const track = cell('track');
  if (cells.length > head.length) problems.push(`${cells.length} cells for ${head.length} columns; put a cell with a comma in quotes`);
  if (!/^[VA]\d+$/.test(track)) problems.push(`track ${JSON.stringify(track)} is not V<n> or A<n>`);
  else if (track.startsWith('V')) {
    const row = { edit_id: cell('edit_id'), track, source_asset_id: cell('source_asset_id') };
    const pin = load.pinned.find((p) => /^\/sources\/\d+$/.test(p.pointer) && p.state === 'match' && p.sha256 === cell('source_sha256').toLowerCase());
    if (!pin) problems.push(`source_sha256 ${cell('source_sha256') || '(empty)'} matches no pinned source in state match`);
    const [sourceIn, sourceOut, editIn, editOut] = TIMES.map((name) => {
      const value = cell(name) === '' ? NaN : Number(cell(name));
      if (!Number.isFinite(value)) problems.push(`${name} ${JSON.stringify(cell(name))} is no number`);
      return value;
    });
    const beyond = (from, to, { step, end }) => from < -step - EPS || to > end + step + EPS;
    row.from = nearest(filmEdges, editIn);
    row.to = nearest(filmEdges, editOut);
    if (beyond(editIn, editOut, film)) problems.push(`${editIn} to ${editOut} s is beyond the film, which runs from 0 to ${film.end.toFixed(3)} s`);
    else if (editOut <= editIn || row.to <= row.from) problems.push('edit_out_sec is not at least one film frame after edit_in_sec');
    const media = pin && source(pin);
    if (media?.problem) problems.push(`source ${pin.path}: ${media.problem}`);
    // A still has no clock: its source times must be numbers but are not used.
    else if (media && !media.still) {
      if (sourceOut <= sourceIn) problems.push('source_out_sec is not after source_in_sec');
      if (beyond(sourceIn, sourceOut, media)) problems.push(`${sourceIn} to ${sourceOut} s is beyond its source ${pin.path}, which runs from 0 to ${media.end.toFixed(3)} s`);
      row.first = nearest(media.times, sourceIn);
      row.last = Math.max(row.first, nearest([...media.times, media.end], sourceOut) - 1);
      row.frameAt = (time) => {
        const wanted = sourceIn + (time - film.times[row.from]) * ((sourceOut - sourceIn) / (editOut - editIn));
        return Math.min(row.last, Math.max(row.first, nearest(media.times, wanted)));
      };
    }
    rows.push(Object.assign(row, { pin, media }));
  }
  if (problems.length) bad.push(`${cell('edit_id') || `(row ${i + 1}, no edit_id)`}: ${problems.join('; ')}`);
});
if (bad.length) die(`${edl.path} does not belong to this film; correct these rows:\n  ${bad.join('\n  ')}`);
if (!rows.length) die(`${edl.path} has no V row, so there is no picture to compare`);

// Every frame that a join needs, once per file.
const wanted = new Map();
const want = (key, file, index) => {
  if (!wanted.has(key)) wanted.set(key, { file, indexes: new Set() });
  wanted.get(key).indexes.add(index);
  return path.join(dest, 'frames', `${key}-${String(index).padStart(6, '0')}.png`).replace(/\\/g, '/');
};
const count = film.times.length;
const cuts = [...new Set(rows.flatMap((r) => [r.from, r.to]))].filter((i) => i > 0 && i < count).sort((a, b) => a - b);
const joins = cuts.map((at, n) => {
  const id = `J${String(n + 1).padStart(3, '0')}`;
  const frames = [];
  for (let i = Math.max(0, at - 3); i < Math.min(count, at + 3); i++) {
    frames.push({
      frame: i, time: film.times[i], image: want('film', manifest.source.path, i),
      sources: rows.filter((r) => r.from <= i && i < r.to).map((r) => {
        const frame = r.media.still ? 0 : r.frameAt(film.times[i]);
        return { edit_id: r.edit_id, track: r.track, source_asset_id: r.source_asset_id, path: r.pin.path, frame, time: r.media.still ? null : r.media.times[frame], image: want(`source${r.pin.pointer.split('/')[2]}`, r.pin.path, frame) };
      }),
    });
  }
  return { id, frame: at, time: film.times[at], ends: rows.filter((r) => r.to === at).map((r) => r.edit_id), starts: rows.filter((r) => r.from === at).map((r) => r.edit_id), sheet: path.join(dest, `${id}.png`).replace(/\\/g, '/'), film: frames };
});

// Stretches without a V row; like every time here they are taken to half a frame, so one frame is not a stretch.
const uncovered = [];
for (let i = 0; i < count; i++) {
  if (rows.some((r) => r.from <= i && i < r.to)) continue;
  const open = uncovered.at(-1);
  if (open?.lastFrame === i - 1) open.lastFrame = i; else uncovered.push({ firstFrame: i, lastFrame: i });
}
const longGaps = uncovered.map((u) => ({ from: film.times[u.firstFrame], to: filmEdges[u.lastFrame + 1], ...u })).filter((u) => u.to - u.from > 1.5 * film.step);

fs.mkdirSync(path.join(dest, 'frames'), { recursive: true });
try {
  for (const [key, { file, indexes }] of wanted) {
    const sorted = [...indexes].sort((a, b) => a - b);
    // shortcut: one select per file fits a Windows command line up to about 2,000 frames (330 joins), split it above that
    run('ffmpeg', ['-nostdin', '-i', path.resolve(file), '-map', '0:v:0', '-vf', `select=${selectExpression(sorted)}`, '-fps_mode', 'passthrough', `frames/${key}-n%06d.png`], dest);
    const made = fs.readdirSync(path.join(dest, 'frames')).filter((n) => n.startsWith(`${key}-n`)).sort();
    if (made.length !== sorted.length) throw new Error(`${file}: expected ${sorted.length} frames, found ${made.length}`);
    made.forEach((n, i) => fs.renameSync(path.join(dest, 'frames', n), want(key, file, sorted[i])));
  }
  for (const join of joins) sheet(join);
  if (joins.length && !writes((args) => run('ffmpeg', args, dest), `${joins[0].id}.ass`)) throw new Error(NO_FONT);
} catch (e) { die(e.message); }

// The film's frames in one row, each above the source frames of the edit rows covering it.
function sheet(join) {
  const at = (f) => `n ${f.frame}${f.time === null ? ' still' : ` ${f.time.toFixed(3)}s`}`;
  const cells = join.film.flatMap((f, x) => [
    { x, y: 0, image: f.image, label: `${f.frame < join.frame ? 'before' : 'after'} film ${at(f)}` },
    ...f.sources.map((s, y) => ({ x, y: y + 1, image: s.image, label: `${s.track} ${s.edit_id.replace(/[^\w -]/g, '_').slice(0, 20)} ${at(s)}` })),
  ]);
  const W = 376, H = 212;
  const tiles = cells.map((c, i) => `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,format=rgb24[t${i}]`);
  const layout = cells.map((c) => `${c.x * W}_${c.y * H}`).join('|');
  // One filter writes all labels, because every ass filter loads the fonts again.
  fs.writeFileSync(path.join(dest, `${join.id}.ass`), labelFile(W, H, cells));
  // One thread each: thread pools for single images made a sheet about four times slower.
  run('ffmpeg', ['-nostdin', '-filter_complex_threads', '1', ...cells.flatMap((c) => ['-threads', '1', '-i', path.relative(dest, c.image)]),
    '-filter_complex', `${tiles.join(';')};${cells.map((_, i) => `[t${i}]`).join('')}xstack=inputs=${cells.length}:layout=${layout}:fill=black,ass=filename=${join.id}.ass[out]`, '-map', '[out]', '-frames:v', '1', '-threads', '1', path.basename(join.sheet)], dest);
}

const record = {
  film: { path: manifest.source.path, sha256: manifest.source.sha256, frames: count, seconds: film.end }, edl: { path: edl.path, sha256: edl.sha256 },
  method: 'Times in seconds from the first native frame of the film and of each source; frame indexes from 0. Each film frame is paired with the native source frame nearest to source_in + (time - edit_in) x (source length / edit length), the earlier one on a tie, for every V row covering it. A still source is one image without a time.',
  joins, uncovered: longGaps,
};
fs.writeFileSync(outFile, JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify({ film: record.film, joins: joins.length, uncovered: longGaps.length }));
