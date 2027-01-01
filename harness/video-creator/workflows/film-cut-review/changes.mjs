// Compare every native picture, then draw the strongest places for the cut reviewer.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { giveWay } from '../give-way.mjs';
import { selectExpression } from '../film-output-review/select.mjs';
import { labelFile, writes, NO_FONT } from '../film-output-review/font.mjs';

// The same labels and layout for join comparisons and changes between samples.
export function drawSheet(dest, id, cells, run) {
  const W = 376, H = 212;
  const tiles = cells.map((c, i) => `[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,format=rgb24[t${i}]`);
  const layout = cells.map((c) => `${c.x * W}_${c.y * H}`).join('|');
  // One filter writes all labels, because every ass filter loads the fonts again.
  fs.writeFileSync(path.join(dest, `${id}.ass`), labelFile(W, H, cells));
  // One thread each: thread pools for single images made a sheet about four times slower.
  run('ffmpeg', ['-nostdin', '-filter_complex_threads', '1', ...cells.flatMap((c) => ['-threads', '1', '-i', path.relative(dest, c.image)]),
    '-filter_complex', `${tiles.join(';')};${cells.map((_, i) => `[t${i}]`).join('')}xstack=inputs=${cells.length}:layout=${layout}:fill=black,ass=filename=${id}.ass[out]`, '-map', '[out]', '-frames:v', '1', '-threads', '1', id + '.png'], dest);
}

const settings = {
  width: 192, height: 108, minimum: 1.5, neighbourRatio: 0.5,
  moving: 0.5, radius: 12, minimumMoves: 4, factor: 5, nearbySeconds: 0.5, sheetLimit: 40,
  note: 'First guesses from one film. Judge each place against the intended action.',
};

function difference(a, b) {
  let total = 0;
  for (let i = 0; i < a.length; i++) total += Math.abs(a[i] - b[i]);
  return total / a.length;
}

// A find at n waits for the next twelve differences. Keep only the moving window
// and the three pictures needed to compare a frame with both neighbours.
function detector(times, joins) {
  const listed = new Set(joins.map(j => j.frame));
  const places = [], window = [];
  let previous, older, joinIndex = 0, lastJoin;
  function found(kind, frame, size) {
    const peak = { kind, frame, time: times[frame], size };
    const prior = places.at(-1);
    if (prior?.lastFrame === frame - 1) {
      prior.lastFrame = frame;
      if (size > prior.size) Object.assign(prior, peak);
      return;
    }
    const id = 'P' + String(places.length + 1).padStart(3, '0');
    const place = { id, ...peak, firstFrame: frame, lastFrame: frame, sheet: null };
    while (joinIndex < joins.length && joins[joinIndex].frame < frame) lastJoin = joins[joinIndex++];
    const recent = (prior?.lastFrame ?? -1) > (lastJoin?.frame ?? -1) ? prior : lastJoin;
    if (recent) {
      // Compare on ffprobe's microsecond clock before rounding for display.
      const gap = Math.round((peak.time - times[recent.lastFrame ?? recent.frame]) * 1e6) / 1e6;
      if (gap < settings.nearbySeconds) {
        const rounded = Number(gap.toFixed(3));
        place.near = { id: recent.id, gap: rounded === settings.nearbySeconds ? gap : rounded };
      }
    }
    places.push(place);
  }
  function judge(frame) {
    if (frame < 1) return;
    const change = window.find(c => c.frame === frame);
    if (change.single) return found('single', frame, change.single);
    if (change.used || listed.has(frame) || change.size <= settings.minimum) return;
    const moves = window.filter(c => c !== change && !listed.has(c.frame) && c.size > settings.moving)
      .map(c => c.size).sort((a, b) => a - b);
    const usual = moves.length < settings.minimumMoves ? 0 : moves[Math.floor((moves.length - 1) / 2)];
    if (change.size > settings.factor * usual) found('hop', frame, change.size);
  }
  return {
    add(picture, frame) {
      const change = { frame, size: previous ? difference(picture, previous) : 0 };
      if (older) {
        const before = window.at(-1);
        const size = Math.min(before.size, change.size);
        if (size > settings.minimum && difference(picture, older) < settings.neighbourRatio * size) {
          if (!listed.has(frame - 1) || !listed.has(frame)) before.single = size;
          before.used = change.used = true;
        }
      }
      older = previous;
      previous = picture;
      window.push(change);
      if (window.length > 2 * settings.radius + 1) window.shift();
      judge(frame - settings.radius);
    },
    finish() {
      for (let frame = Math.max(1, times.length - settings.radius); frame < times.length; frame++) {
        if (window[0].frame < frame - settings.radius) window.shift();
        judge(frame);
      }
      return places;
    },
  };
}

async function measure(file, times, joins) {
  const scan = detector(times, joins);
  const { width, height } = settings;
  const args = ['-v', 'error', '-nostdin', '-xerror', '-i', file, '-map', '0:v:0', '-vf', `scale=${width}:${height}`,
    '-fps_mode', 'passthrough', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'];
  const child = spawn('ffmpeg', args, { windowsHide: true });
  let problem = '';
  child.stderr.on('data', chunk => { problem = (problem + chunk).slice(-4096); });
  child.on('error', error => { problem = error.message; });
  const closed = new Promise(resolve => child.on('close', resolve));
  let count = 0, used = 0, picture = Buffer.allocUnsafe(width * height);
  for await (const chunk of child.stdout) {
    for (let offset = 0; offset < chunk.length;) {
      const bytes = chunk.copy(picture, used, offset);
      used += bytes;
      offset += bytes;
      if (used === picture.length) {
        if (count < times.length) scan.add(picture, count);
        count++;
        used = 0;
        picture = Buffer.allocUnsafe(width * height);
      }
    }
  }
  const status = await closed;
  if (status !== 0 || used) throw new Error(`ffmpeg failed: ${problem.trim() || (used ? 'partial frame' : 'exit ' + status)}`);
  if (count !== times.length) throw new Error(`expected ${times.length} pictures from the grid, decoded ${count}`);
  return scan.finish();
}

function sheets(file, dest, times, places) {
  const strongest = [...places].sort((a, b) => b.size - a.size).slice(0, settings.sheetLimit);
  fs.mkdirSync(dest);
  if (!strongest.length) return;
  const run = (bin, args) => {
    const r = spawnSync(bin, ['-v', 'error', ...args], { cwd: dest, windowsHide: true });
    if (r.error || r.status !== 0) throw new Error(`${bin} failed: ${r.error?.message ?? String(r.stderr).trim()}`);
    return r.stdout.toString();
  };
  const wanted = new Set();
  for (const p of strongest) {
    p.sheet = path.join(dest, p.id + '.png').replaceAll(path.sep, '/');
    p.frames = [];
    for (let n = Math.max(0, p.frame - 2); n <= Math.min(times.length - 1, p.frame + 2); n++) {
      wanted.add(n);
      p.frames.push(n);
    }
  }
  const indexes = [...wanted].sort((a, b) => a - b);
  const image = frame => path.join(dest, 'frames', (indexes.indexOf(frame) + 1) + '.png');
  fs.mkdirSync(path.join(dest, 'frames'));
  run('ffmpeg', ['-nostdin', '-xerror', '-i', file, '-map', '0:v:0', '-vf',
    `select=${selectExpression(indexes)},scale=376:212:force_original_aspect_ratio=decrease`, '-fps_mode', 'passthrough', 'frames/%d.png']);
  for (const p of strongest) {
    const cells = p.frames.map((frame, x) => {
      const span = frame === p.frame && p.firstFrame !== p.lastFrame ? ` (${p.firstFrame}-${p.lastFrame})` : '';
      return { x, y: 0, image: image(frame), label: `n ${frame} ${times[frame].toFixed(3)}s${span}` };
    });
    drawSheet(dest, p.id, cells, run);
  }
  if (!writes(args => run('ffmpeg', args), strongest[0].id + '.ass')) throw new Error(NO_FONT);
}

async function verifyFilm(file, expected) {
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  if (hash.digest('hex') !== expected) throw new Error('film SHA-256 differs from the grid');
}

async function main(dir) {
  process.env.NoDefaultCurrentDirectoryInExePath = '1';
  giveWay();
  if (!dir) throw new Error('usage: node changes.mjs <artifactsDir>');
  const read = name => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
  const out = path.join(dir, 'changes.json');
  if (fs.existsSync(out)) throw new Error(`${out} already exists`);
  const { source, nativeFrameCount } = read('grid/manifest.json');
  const { film, edl, joins } = read('joins.json');
  const load = read('load.json');
  if (load.kind !== 'cut' || source.sha256 !== film.sha256 || !Array.isArray(joins)) throw new Error('expected joins.json for this cut');
  const pin = load.pinned?.find(p => p.pointer === '/edl');
  if (pin?.state !== 'match' || typeof edl?.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(edl.sha256) || edl.sha256 !== pin.sha256) {
    throw new Error('joins.json must match the pinned edit decision list');
  }
  const stamps = read('grid/native-pts.json').frames.map(f => Number(f.best_effort_timestamp_time));
  const times = stamps.map(t => t - stamps[0]);
  if (!times.length || times.length !== nativeFrameCount || !times.every((t, i) => Number.isFinite(t) && (!i || t >= times[i - 1]))) {
    throw new Error('invalid grid frame count or timestamps');
  }
  const file = path.resolve(source.path);
  await verifyFilm(file, source.sha256);
  const places = await measure(file, times, joins);
  await verifyFilm(file, source.sha256);
  sheets(file, path.resolve(dir, 'changes'), times, places);
  if (places.length) await verifyFilm(file, source.sha256);
  const withoutSheet = places.filter(p => !p.sheet).length;
  fs.writeFileSync(out, JSON.stringify({ film: source, edl, settings, places, withoutSheet }, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ places: places.length, withoutSheet }));
}

if (process.argv[1] && !path.relative(process.argv[1], fileURLToPath(import.meta.url))) {
  main(process.argv[2]).catch(error => { console.error('changes: ' + error.message); process.exitCode = 1; });
}
