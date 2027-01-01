// Tests for the assembled cut review: joins.mjs, the request kind cut of load.mjs and the cut rules of save.mjs.
//   node --test harness/video-creator/workflows/film-cut-review/joins.test.mjs
// One small film and its sources are made once with ffmpeg in one temporary folder that is removed at the end. Every
// source frame is one plain colour that names its source and frame number. The media cases are skipped when ffmpeg
// or ffprobe is missing. No case uses the network.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = (name) => path.join(here, '..', 'film-output-review', name);
const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'mhh-joins-')));
after(() => fs.rmSync(root, { recursive: true, force: true }));
// Windows looks in this folder first. The scripts must start the installed programs all the same.
if (process.platform === 'win32') for (const name of ['ffmpeg.exe', 'ffprobe.exe']) fs.copyFileSync(path.join(process.env.SystemRoot, 'System32', 'whoami.exe'), path.join(root, name));
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2)); };
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const node = (args, input) => spawnSync(process.execPath, args, { cwd: root, input, encoding: 'utf8', windowsHide: true, env: { ...process.env, NoDefaultCurrentDirectoryInExePath: undefined } });
const ok = (r) => assert.equal(r.status, 0, `expected success, got: ${r.stderr}`);
const refused = (r, ...patterns) => { assert.equal(r.status, 1, `expected refused, got: ${r.stdout}`); for (const p of patterns) assert.match(r.stderr, p); };
const has = (bin) => !spawnSync(bin, ['-version'], { windowsHide: true }).error;
const skip = !(has('ffmpeg') && has('ffprobe')) && 'ffmpeg or ffprobe is not on PATH';

// The skills lie beside the workflows in this repository, and under .agents or .claude in a film project.
const TEMPLATES = ['../../skills', '../../../../.agents/skills', '../../../../.claude/skills'].map((skills) => path.join(here, skills, 'film-framework', 'templates', 'edit-decision-list.csv'));
const COLUMNS = fs.readFileSync(TEMPLATES.find((p) => fs.existsSync(p)) ?? TEMPLATES[0], 'utf8').trim();
const range = (from, to, step = 1) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);
const RED = { A: 40, B: 90, C: 140, D: 190, none: 0 };
function clip(name, frames, fps, ...extra) {
  const size = 32 * 24;
  const input = Buffer.concat(frames.map(([source, n]) => Buffer.alloc(size * 3, Buffer.from([RED[source], n * 3, 255 - n]))));
  const file = path.join(root, name);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '32x24', '-r', String(fps), '-i', '-', '-c:v', 'png', ...extra, file], { input, windowsHide: true });
  assert.equal(r.status, 0, String(r.stderr));
}

// The film at 24 fps, 80 frames, planned frame by frame (never with the formula of joins.mjs).
const FILM = [
  ...range(12, 35).map((n) => ['A', n]), // 0 to 22: trimmed
  ...range(0, 24, 2).map((n) => ['B', n]), // 23 to 34: double speed
  ...range(0, 24).map((n) => ['A', n]), // 35 to 58: on V2, over the end of the double-speed row and the start of the next
  ...[30, 31, 32, 34, 35, 36, 37, 39, 40, 41, 42, 44].map((n) => ['C', n]), // 59 to 70: a 30 fps source
  ...range(71, 77).map(() => ['D', 0]), // 71 to 76: a held still
  ...range(77, 80).map(() => ['none', 0]), // 77 to 79: no row
];
const ROWS = [
  // edit_id, source, source in and out, edit in and out, track
  ['trim', 'A', '0.500', '1.458', '0', '0.958', 'V1'],
  ['fast', 'B', '0', '2.000', '0.958', '1.958', 'V1'],
  ['over', 'A', '0', '1.000', '1.458', '2.458', 'V2'],
  ['slow', 'C', '0.500', '1.500', '1.958', '2.958', 'V1'],
  ['title', 'D', '0', '0', '2.958', '3.208', 'V1'],
  ['voice', 'none', '0', '3.333', '0', '3.333', 'A1'],
];
const SOURCES = { A: 'a.mov', B: 'b.mov', C: 'c.mov', D: 'd.png' };

let built;
function film() {
  if (built) return built;
  fs.mkdirSync(path.join(root, 'cut', 'run'), { recursive: true });
  clip('cut/run/original.mov', FILM, 24);
  clip('a.mov', range(0, 48).map((n) => ['A', n]), 24);
  clip('b.mov', range(0, 48).map((n) => ['B', n]), 24, '-output_ts_offset', '0.5'); // its first frame is not at zero
  clip('c.mov', range(0, 60).map((n) => ['C', n]), 30);
  clip('d.png', [['D', 0]], 24);
  built = path.join(root, 'film');
  attempt('film', ROWS);
  ok(node([script('grid.mjs'), built]));
  return built;
}
// Writes the list and the request, loads them into the artifacts folder and gives it the film's grid.
function attempt(name, rows, change = (csv) => csv) {
  const csv = [COLUMNS, ...rows.map(([id, source, sIn, sOut, eIn, eOut, track]) =>
    [id, 'film', source, SOURCES[source] ? sha(path.join(root, SOURCES[source])) : '0'.repeat(64), sIn, sOut, eIn, eOut, track, '"cut, plain"', '', '', '', ''].join(','))].join('\r\n');
  fs.writeFileSync(path.join(root, `${name}.csv`), change(csv));
  const pin = (p) => ({ path: p, sha256: sha(path.join(root, p)) });
  // The odd key only looks like a place in the list of sources. On Windows its backslashes would lead out of the folder.
  writeJson(path.join(root, 'cut', 'run', 'request.json'), { kind: 'cut', brief: 'Four shots and a title.', 'sources/\\..\\..\\outside': pin(SOURCES.A), edl: pin(`${name}.csv`), sources: Object.values(SOURCES).map(pin) });
  const dir = path.join(root, name);
  ok(node([script('load.mjs'), dir, 'cut']));
  if (built && dir !== built) for (const f of ['manifest.json', 'native-pts.json', 'probe.json']) { fs.mkdirSync(path.join(dir, 'grid'), { recursive: true }); fs.copyFileSync(path.join(built, 'grid', f), path.join(dir, 'grid', f)); }
  return dir;
}
const joins = (dir) => node([path.join(here, 'joins.mjs'), dir]);
const pairs = (join) => join.film.map((f) => [f.frame, ...f.sources.map((s) => `${s.edit_id} ${s.frame}`)]);

test('pairs each film frame at a join with the source frames of every row covering it', { skip }, () => {
  const dir = film();
  ok(joins(dir));
  const record = readJson(path.join(dir, 'joins.json'));
  assert.deepEqual(record.joins.map((j) => [j.id, j.frame, j.ends, j.starts]), [
    ['J001', 23, ['trim'], ['fast']], ['J002', 35, [], ['over']], ['J003', 47, ['fast'], ['slow']],
    ['J004', 59, ['over'], []], ['J005', 71, ['slow'], ['title']], ['J006', 77, ['title'], []],
  ]);
  assert.deepEqual(record.joins.map(pairs), [
    [[20, 'trim 32'], [21, 'trim 33'], [22, 'trim 34'], [23, 'fast 0'], [24, 'fast 2'], [25, 'fast 4']],
    [[32, 'fast 18'], [33, 'fast 20'], [34, 'fast 22'], [35, 'fast 24', 'over 0'], [36, 'fast 26', 'over 1'], [37, 'fast 28', 'over 2']],
    // Film frame 49 falls exactly between source frames 17 and 18 of the 30 fps source: the earlier one is taken.
    [[44, 'fast 42', 'over 9'], [45, 'fast 44', 'over 10'], [46, 'fast 46', 'over 11'], [47, 'over 12', 'slow 15'], [48, 'over 13', 'slow 16'], [49, 'over 14', 'slow 17']],
    [[56, 'over 21', 'slow 26'], [57, 'over 22', 'slow 27'], [58, 'over 23', 'slow 29'], [59, 'slow 30'], [60, 'slow 31'], [61, 'slow 32']],
    [[68, 'slow 41'], [69, 'slow 42'], [70, 'slow 44'], [71, 'title 0'], [72, 'title 0'], [73, 'title 0']],
    [[74, 'title 0'], [75, 'title 0'], [76, 'title 0'], [77], [78], [79]],
  ]);
  assert.deepEqual(record.uncovered.map((u) => [u.firstFrame, u.lastFrame]), [[77, 79]]);
  // The same encoder writes the same bytes for the same pixels.
  for (const f of record.joins.flatMap((j) => j.film).filter((x) => x.sources.length === 1)) {
    assert.deepEqual(fs.readFileSync(f.image), fs.readFileSync(f.sources[0].image), `film frame ${f.frame}`);
  }
  // Every picture is blue and never white, so white and dark pixels on it come from its label. Black fills the first 47
  // columns of a cell, beside the picture. Thin letters stay below full white, but the brightest is whiter than the grey
  // of 235 that FFmpeg 9.1 draws without the line on the matrix.
  let brightest = 0;
  for (const j of record.joins) {
    const [W, H] = [376, 212];
    const pixels = spawnSync('ffmpeg', ['-v', 'error', '-i', j.sheet, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { windowsHide: true, maxBuffer: 1 << 28 }).stdout;
    j.film.forEach((f, x) => [f, ...f.sources].forEach((_, y) => {
      const corner = range(0, 60 * 16).map((n) => ((y * H + 5 + Math.floor(n / 60)) * j.film.length * W + x * W + 50 + n % 60) * 3).map((at) => [...pixels.subarray(at, at + 3)]);
      const light = Math.max(...corner.map((p) => Math.min(...p)));
      brightest = Math.max(brightest, light);
      assert.ok(light > 170 && corner.filter((p) => Math.max(...p) < 100).length > 0.2 * corner.length, `${j.id}: no white letters on a dark box in column ${x + 1}, row ${y + 1}`);
    }));
  }
  assert.ok(brightest > 235, 'the letters are grey, not white');
  const words = fs.readFileSync(path.join(dir, 'joins', 'J001.ass'), 'utf8').split('\n').filter((l) => l.startsWith('Dialogue')).map((l) => l.slice(l.indexOf('}') + 1));
  assert.deepEqual([...words.slice(0, 2), ...words.slice(-2)], ['before film n 20 0.833s', 'V1 trim n 32 1.333s', 'after film n 25 1.042s', 'V1 fast n 4 0.167s']);
  // What this step writes satisfies the save step, too.
  const manifest = readJson(path.join(dir, 'grid', 'manifest.json'));
  ok(node([path.join(here, 'changes.mjs'), dir]));
  const sheets = [...record.joins, ...readJson(path.join(dir, 'changes.json')).places.filter(p => p.sheet)];
  ok(save(dir, review([...manifest.sheets, manifest.first.path, manifest.last.path, ...sheets.map(j => j.sheet)], sheets.map(j => j.id))));
});

test('pairs the frames there are at a film edge, and a film of one shot has no join', { skip }, () => {
  film();
  const edge = attempt('edge', [['first', 'A', '0', '0.042', '0', '0.042', 'V1'], ['rest', 'B', '0', '1', '0.042', '3.333', 'V1']]);
  ok(joins(edge));
  assert.deepEqual(readJson(path.join(edge, 'joins.json')).joins.map((j) => j.film.map((f) => f.frame)), [[0, 1, 2, 3]]);
  const one = attempt('one', [['only', 'D', '0', '0', '0', '3.333', 'V1']]);
  ok(joins(one));
  const record = readJson(path.join(one, 'joins.json'));
  assert.deepEqual([record.joins, record.uncovered], [[], []]);
});

test('refuses a computer without fonts, where FFmpeg writes no label and reports success', { skip }, () => {
  film();
  // Everything runs as usual but the picture that shows whether a label is written: it stays black.
  const standIn = path.join(root, 'no-font.mjs');
  fs.writeFileSync(standIn, `import child from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
const { spawnSync } = child;
child.spawnSync = (bin, args, options) => args.at(-1) === '-' && args.some((a) => a.includes('ass=filename='))
  ? { status: 0, stdout: '\\0'.repeat(376 * 212), stderr: '' } : spawnSync(bin, args, options);
syncBuiltinESMExports();
`);
  refused(node(['--import', pathToFileURL(standIn).href, path.join(here, 'joins.mjs'), attempt('no-font', ROWS)]), /finds no font/);
});

test('refuses a list that does not belong to the film, naming every bad row', { skip }, () => {
  film();
  const refuse = (dir, ...patterns) => { refused(joins(dir), ...patterns); assert.equal(fs.existsSync(path.join(dir, 'joins.json')), false); };
  refuse(attempt('foreign', [['good', 'A', '0', '1', '0', '1', 'V1'], ['unpinned', 'none', '0', '1', '1', '2', 'V1'], ['toolong', 'A', '0', '1', '2', '9', 'V1']]), /unpinned: .*source_sha256/, /toolong: .*film/, /^(?!.*good)/s);
  refuse(attempt('times', [
    ['words', 'A', 'start', '1', '0', '1', 'V1'], ['empty', 'A', '0', '', '0', '1', 'V1'], ['backward', 'A', '1', '0.5', '0', '1', 'V1'],
    ['still', 'D', '0', '0', '1', '1', 'V1'], ['pastsource', 'A', '1', '2.1', '1', '2', 'V1'], ['music', 'A', '0', '1', '0', '1', 'M1'],
  ]), /words: .*source_in_sec/, /empty: .*source_out_sec/, /backward: .*source_out_sec/, /still: .*edit_out_sec/, /pastsource: .*source/, /music: .*track/);
  refuse(attempt('sound', [ROWS.at(-1)]), /no V row/);
});

test('refuses a list that changed, cannot be read or lacks a column, and a request that is not a cut', { skip }, () => {
  film();
  const refuse = (dir, ...patterns) => { refused(joins(dir), ...patterns); assert.equal(fs.existsSync(path.join(dir, 'joins.json')), false); };
  const changed = attempt('changed', ROWS);
  fs.appendFileSync(path.join(root, 'changed.csv'), '\r\n');
  refuse(changed, /changed\.csv.*pin/);
  const load = readJson(path.join(changed, 'load.json'));
  for (const state of ['mismatch', 'missing', 'lfs-pointer', 'unsafe-path']) {
    writeJson(path.join(changed, 'load.json'), { ...load, pinned: load.pinned.map((p) => (p.pointer === '/edl' ? { ...p, state } : p)) });
    refuse(changed, new RegExp(state));
  }
  refuse(attempt('quote', ROWS, (csv) => csv.replace('"cut, plain"', '"cut, plain')), /quote\.csv.*line/);
  refuse(attempt('comma', ROWS, (csv) => csv.replace('"cut, plain"', 'cut, plain')), /trim: .*cells/);
  refuse(attempt('column', ROWS, (csv) => csv.replace('edit_in_sec', 'edit_start')), /no column edit_in_sec/);
  const other = attempt('other', ROWS);
  writeJson(path.join(other, 'load.json'), { ...readJson(path.join(other, 'load.json')), kind: 'render' });
  refuse(other, /cut/);
  const partial = path.join(root, 'cut', 'run', 'request.json');
  writeJson(partial, { kind: 'cut', edl: 'list.csv', sources: [] });
  refused(node([script('load.mjs'), path.join(root, 'partial'), 'cut']), /brief/, /edl/, /sources/);
});

const review = (framesViewed, ids, over = {}) => ({
  verdict: 'PASS_WITH_DISCLOSURES', imagesViewed: true, framesViewed, criteria: ids.map((id) => ({ id, text: 'join', result: 'pass', evidence: 'sheet' })),
  findings: [], denseChecks: [], unwatched: [], unheard: [], listening: '', jev: [], selection: { recommend: 'owner-decision', reason: 'x' }, ...over,
});
const save = (dir, value) => node([script('save.mjs'), dir, 'review'], JSON.stringify(value));

test('save refuses a cut review that skipped a join, or whose join record is missing or does not fit', () => {
  const dir = path.join(root, 'saved');
  const at = (...s) => path.join(dir, ...s).replace(/\\/g, '/');
  const grid = [at('grid/sheet.png'), at('grid/first.png'), at('grid/last.png')];
  const sheets = [at('joins/J001.png'), at('joins/J002.png')];
  const film = { path: 'cut/run/original.mov', sha256: 'f'.repeat(64) }, edl = { path: 'list.csv', sha256: 'e'.repeat(64) };
  writeJson(at('load.json'), { kind: 'cut', pinned: [{ pointer: '/edl', ...edl, state: 'match' }] });
  writeJson(at('grid/manifest.json'), { source: film, sheets: [grid[0]], first: { path: grid[1] }, last: { path: grid[2] } });
  fs.mkdirSync(at('joins'));
  for (const s of sheets) fs.writeFileSync(s, 'png');
  const record = { film, edl, joins: sheets.map((sheet, i) => ({ id: `J00${i + 1}`, sheet })), uncovered: [] };
  writeJson(at('joins.json'), record);
  const place = at('changes/P001.png');
  fs.mkdirSync(at('changes'));
  fs.writeFileSync(place, 'png');
  const changes = { film, edl, places: [{ id: 'P001', sheet: place }], withoutSheet: 0 };
  const full = review([...grid, ...sheets, place], ['J001', 'J002', 'P001']);
  writeJson(at('grid/probe.json'), { streams: [] });
  const otherScan = { film, edl: { ...edl, sha256: 'b'.repeat(64) }, places: [], withoutSheet: 0 };
  const check = () => node([script('save.mjs'), dir, 'review', '--check']);
  for (const verdict of ['PASS', 'PASS_WITH_DISCLOSURES', 'FAIL']) {
    const value = { ...full, verdict };
    refused(save(dir, value), /changes\.json/);
    writeJson(at('changes.json'), { ...changes, film: { ...film, sha256: 'a'.repeat(64) } });
    refused(save(dir, value), /changes\.json/);
    writeJson(at('changes.json'), changes);
    refused(save(dir, { ...value, framesViewed: [...grid, ...sheets] }), /framesViewed.*P001/);
    refused(save(dir, { ...value, criteria: full.criteria.slice(0, 2) }), /criteria.*P001/);
    if (verdict === 'PASS') {
      const place = full.criteria[2];
      for (const invalid of [{ id: 'P001' }, { ...place, result: 'ok' }, { ...place, evidence: '  ' }, { ...place, evidence: undefined }]) {
        refused(save(dir, { ...value, criteria: [...full.criteria.slice(0, 2), invalid] }), /criteria.*P001/);
      }
    }
    ok(save(dir, value));
    if (verdict === 'PASS') {
      ok(check());
      writeJson(at('changes.json'), otherScan);
      refused(check(), /changes\.json/);
    }
    fs.rmSync(at('review.json'));
    writeJson(at('changes.json'), otherScan);
    refused(save(dir, review([...grid, ...sheets], ['J001', 'J002'], { verdict })), /changes\.json/);
    fs.rmSync(at('changes.json'));
  }
  writeJson(at('changes.json'), changes);
  refused(save(dir, { ...full, framesViewed: [...grid, sheets[0]] }), /framesViewed does not list .*J002\.png/);
  refused(save(dir, review([...grid, ...sheets], ['J001'])), /criteria.*J002/);
  for (const broken of [null, { ...record, joins: undefined }, { ...record, film: { ...film, sha256: 'a'.repeat(64) } }, { ...record, edl: { ...edl, sha256: 'a'.repeat(64) } },
    { ...record, joins: [record.joins[0], { ...record.joins[1], id: 'J001' }] }, { ...record, joins: [{ id: 'J001', sheet: at('joins/none.png') }] }]) {
    writeJson(at('joins.json'), broken);
    for (const verdict of ['PASS', 'PASS_WITH_DISCLOSURES', 'FAIL']) refused(save(dir, { ...full, verdict }), /joins\.json/);
  }
  fs.rmSync(at('joins.json'));
  refused(save(dir, full), /joins\.json/);
  assert.equal(fs.existsSync(at('review.json')), false);
  writeJson(at('joins.json'), record);
  const source = path.join(root, 'J002.png');
  fs.writeFileSync(source, 'source');
  const load = readJson(at('load.json'));
  load.pinned.push({ pointer: '/sources/0', path: 'J002.png', state: 'match', sha256: sha(source) });
  writeJson(at('load.json'), load);
  const mixed = { ...full, framesViewed: [...full.framesViewed, source], findings: [{ severity: 'note', text: 'Checked source' }] };
  refused(save(dir, { ...mixed, framesViewed: [...grid, sheets[0], source] }), /framesViewed does not list the join sheets/);
  ok(save(dir, mixed));
  ok(node([script('save.mjs'), dir, 'review', '--check']));
  refused(save(dir, full), /never overwritten/);
  assert.deepEqual(readJson(at('review.json')), { ...full, findings: mixed.findings });
  fs.rmSync(at('review.json'));
  fs.rmSync(at('joins.json'));
  writeJson(at('changes.json'), otherScan);
  ok(save(dir, review([], [], { verdict: 'BLOCKED', imagesViewed: false })));
  ok(check());
});
