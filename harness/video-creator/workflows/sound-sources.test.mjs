import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, credits, main } from './sound-sources.mjs';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'sound-sources.mjs');
const ROOT = mkdtempSync(path.join(tmpdir(), 'hb-sound-sources-'));
after(() => rmSync(ROOT, { recursive: true, force: true }));

const sha = (text) => createHash('sha256').update(text).digest('hex');
let cases = 0;
const folder = (name) => { const dir = path.join(ROOT, `${++cases}-${name}`); mkdirSync(dir); return dir; };
function write(dir, rel, content) {
  mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
  writeFileSync(path.join(dir, rel), content);
}
// Runs the command line in process and keeps what it prints.
function run(...args) {
  const out = [], err = [];
  return { code: main(args, (l) => out.push(l), (l) => err.push(l)), out, err };
}

const SOURCE = {
  downloaded: { url: 'https://sounds.example/rain', author: 'A. Author' },
  bought: { url: 'https://shop.example/door', purchase: '../purchases/door.md' },
  generated: { generator: 'a sound generator', plan: 'a paid plan' },
  recorded: { recordedBy: 'the project crew' },
};

// Writes sounds/<name>.wav, licences/<name>.txt and a complete record of the kind beside the sound,
// after `change` edits it; returns the record. A bought sound is a Git LFS pointer to its content.
function sound(dir, name, kind, change = () => {}) {
  const content = `${name} audio bytes`;
  write(dir, `sounds/${name}.wav`, kind === 'bought' ? `version https://git-lfs.github.com/spec/v1\noid sha256:${sha(content)}\nsize ${content.length}\n` : content);
  write(dir, `licences/${name}.txt`, `${name} licence text`);
  if (kind === 'bought') write(dir, 'purchases/door.md', 'receipt of the purchase');
  const record = {
    file: { path: `${name}.wav`, sha256: sha(content) },
    kind,
    derivedFrom: '',
    source: { url: '', author: '', generator: '', plan: '', purchase: '', recordedBy: '', ...SOURCE[kind] },
    licence: { name: 'CC BY 4.0', textPath: `../licences/${name}.txt`, textSha256: sha(`${name} licence text`), savedOn: '2026-12-19' },
    allows: { commercial: true, modification: true, online: true, film: true },
    credit: { required: true, line: `${name} by ${kind} author` },
  };
  change(record);
  write(dir, `sounds/${name}.wav.source.json`, JSON.stringify(record, null, 2));
  return record;
}

// One record of each kind, the bought one an LFS pointer, and a corrected sound derived from the downloaded one,
// which copies its parent's source, licence and credit.
function complete(name) {
  const dir = folder(name);
  const rain = sound(dir, 'rain', 'downloaded');
  sound(dir, 'door', 'bought');
  sound(dir, 'hum', 'generated');
  sound(dir, 'voice', 'recorded');
  sound(dir, 'rain-corrected', 'downloaded', (r) => { r.derivedFrom = rain.file.sha256; r.credit.line = rain.credit.line; });
  write(dir, 'node_modules/x/broken.source.json', '{ not a record');
  write(dir, '.git/broken.source.json', '{ not a record');
  return dir;
}

const HEAD = 'edit_id,film_id,source_asset_id,source_sha256,source_in_sec,source_out_sec,edit_in_sec,edit_out_sec,track,transform_or_speed,audio_overlap_sec,cue_body_or_handle,review_status,evidence_path';
// Writes an edit decision list of [edit_id, track, source_sha256, transform_or_speed as written in the CSV] rows.
function edl(dir, name, rows) {
  write(dir, name, [HEAD, ...rows.map(([id, track, hash, transform = '"speed 1.0, no transform"']) => `${id},film,asset,${hash},0,1,0,1,${track},${transform},0,body,pending,`)].join('\r\n') + '\r\n');
  return path.join(dir, name);
}

test('complete records of every kind, an LFS pointer and a derived sound pass', () => {
  const dir = complete('complete');
  const result = check(dir);
  assert.deepEqual(result.problems, []);
  assert.equal(result.records.length, 5);
  assert.deepEqual(run('check', dir), { code: 0, out: ['sound-sources: ok, 5 records'], err: [] });
});

test('complete records also pass as a command, which exits 0', () => {
  const dir = complete('complete-command');
  const cmd = spawnSync(process.execPath, [SCRIPT, 'check', dir], { encoding: 'utf8' });
  assert.equal(cmd.status, 0, cmd.stderr);
  assert.equal(cmd.stdout, 'sound-sources: ok, 5 records\n');
});

const REFUSED = [
  ['licence name unknown', 'downloaded', (r) => { r.licence.name = 'unknown'; }, /licence\.name/],
  ['allows.film false', 'downloaded', (r) => { r.allows.film = false; }, /allows\.film is false/],
  ['changed sound bytes', 'downloaded', () => {}, /file\.path "x\.wav" has SHA-256/, (dir) => write(dir, 'sounds/x.wav', 'other bytes')],
  ['changed licence text', 'generated', () => {}, /licence\.textPath .* has SHA-256/, (dir) => write(dir, 'licences/x.txt', 'other terms')],
  ['required credit with an empty line', 'recorded', (r) => { r.credit.line = ''; }, /credit\.line is empty/],
  ['licence text outside the folder', 'downloaded', (r) => { r.licence.textPath = '../../outside.txt'; r.licence.textSha256 = sha('outside'); }, /outside the checked folder/, () => writeFileSync(path.join(ROOT, 'outside.txt'), 'outside')],
  ['absolute sound path', 'downloaded', (r) => { r.file.path = path.join(ROOT, 'x.wav'); }, /is absolute/],
  ['bought without its purchase record', 'bought', (r) => { r.source.purchase = '../purchases/missing.md'; }, /source\.purchase .* does not exist/],
  ['downloaded without an author', 'downloaded', (r) => { r.source.author = ''; }, /source\.author is empty/],
  ['derived sound whose parent has no record', 'downloaded', (r) => { r.derivedFrom = sha('no such parent'); }, /derivedFrom .* no passing record/],
  ['sound hash that is a list', 'downloaded', (r) => { r.file.sha256 = [r.file.sha256]; }, /file\.sha256 is not a SHA-256/],
  ['licence text hash that is a list', 'downloaded', (r) => { r.licence.textSha256 = [r.licence.textSha256]; }, /licence\.textSha256 is not a SHA-256/],
  ['kind that is a list', 'downloaded', (r) => { r.kind = [r.kind]; }, /kind \["downloaded"\] is not downloaded/],
  ['credit line that is a list', 'downloaded', (r) => { r.credit = { required: false, line: ['x'] }; }, /credit\.line is not a string/],
  ['credit line with a line break', 'downloaded', (r) => { r.credit.line = 'first\nsecond'; }, /credit\.line has a line break/],
  ['licence saved in no real month', 'downloaded', (r) => { r.licence.savedOn = '2026-99-99'; }, /licence\.savedOn is not a date/],
  ['licence saved on no real day', 'downloaded', (r) => { r.licence.savedOn = '2026-02-30'; }, /licence\.savedOn is not a date/],
  ['licence date followed by text', 'downloaded', (r) => { r.licence.savedOn = '2026-12-19 10:00'; }, /licence\.savedOn is not a date/],
];

for (const [name, kind, change, reason, then = () => {}] of REFUSED) {
  test(`refused: ${name}`, () => {
    const dir = folder('refused');
    sound(dir, 'x', kind, change);
    then(dir);
    const { problems } = check(dir);
    assert.equal(problems.length, 1, problems.join('\n'));
    assert.match(problems[0], /^sounds\/x\.wav\.source\.json: /);
    assert.match(problems[0], reason);
    assert.equal(run('check', dir).code, 1);
  });
}

test('refused: a sound without film use passes when the film does not need it', () => {
  const dir = folder('refused-uses');
  sound(dir, 'x', 'downloaded', (r) => { r.allows.film = false; });
  assert.equal(run('check', dir).code, 1);
  assert.deepEqual(run('check', dir, '--uses', 'online,commercial,modification'), { code: 0, out: ['sound-sources: ok, 1 records'], err: [] });
});

test('refused: a derived sound whose parent does not allow modification', () => {
  const dir = folder('refused-modification');
  const parent = sound(dir, 'parent', 'downloaded', (r) => { r.allows.modification = false; });
  sound(dir, 'x', 'downloaded', (r) => { r.derivedFrom = parent.file.sha256; });
  const { problems } = check(dir, { uses: ['film', 'online', 'commercial'] });
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /^sounds\/x\.wav\.source\.json: derivedFrom .* does not allow modification/);
});

test('refused: a derived sound when one of two records of its parent does not allow modification', () => {
  const dir = folder('refused-one-parent');
  const parent = sound(dir, 'parent', 'downloaded');
  write(dir, 'sounds/parent-again.source.json', JSON.stringify({ ...parent, allows: { ...parent.allows, modification: false } }));
  sound(dir, 'x', 'downloaded', (r) => { r.derivedFrom = parent.file.sha256; });
  const { problems } = check(dir, { uses: ['film', 'online', 'commercial'] });
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /^sounds\/x\.wav\.source\.json: derivedFrom .* does not allow modification/);
});

test('refused: a derived sound that drops the credit its parent requires; one that carries it passes', () => {
  const dir = folder('refused-credit');
  const parent = sound(dir, 'parent', 'downloaded');
  const derive = (credit) => sound(dir, 'x', 'downloaded', (r) => { r.derivedFrom = parent.file.sha256; r.credit = credit; });
  derive(parent.credit);
  assert.deepEqual(check(dir).problems, []);
  assert.deepEqual(credits(dir).lines, ['- parent by downloaded author']);
  derive({ required: false, line: '' });
  const { problems } = check(dir);
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /^sounds\/x\.wav\.source\.json: derivedFrom .* requires a credit/);
});

test('refused: a record whose file name ends in .Source.JSON is read like any other', () => {
  const dir = folder('refused-letter-case');
  const x = sound(dir, 'x', 'downloaded');
  write(dir, 'sounds/y.wav.Source.JSON', JSON.stringify({ ...x, allows: { ...x.allows, film: false } }));
  const { problems, records } = check(dir);
  assert.equal(records.length, 2);
  assert.equal(problems.length, 1, problems.join('\n'));
  assert.match(problems[0], /^sounds\/y\.wav\.Source\.JSON: allows\.film is false/);
});

for (const command of ['check', 'credits']) {
  for (const [option, value] of [['--edl', ''], ['--uses', ''], ['--uses', ','], ['--uses', ' , ']]) {
    test(`refused: ${command} with ${option} "${value}"`, () => {
      const dir = folder('refused-empty-option');
      sound(dir, 'x', 'downloaded');
      const result = run(command, dir, option, value);
      assert.equal(result.code, 1);
      assert.deepEqual(result.out, []);
      assert.match(result.err.join('\n'), new RegExp(`${option} is empty\nusage: `));
    });
  }
}

test('refused: a folder with no records', () => {
  const dir = folder('refused-empty');
  const result = run('check', dir);
  assert.equal(result.code, 1);
  assert.match(result.err.join('\n'), /no \*\.source\.json record/);
  assert.equal(run('check', dir, '--silent').code, 1);
  const list = edl(dir, 'cut.csv', []);
  assert.equal(run('check', dir, '--edl', list, '--silent').code, 1);
  edl(dir, 'cut.csv', [['picture', 'V1', sha('picture')]]);
  for (const command of ['check', 'credits']) {
    assert.equal(run(command, dir, '--edl', list).code, 1);
    assert.equal(run(command, dir, '--edl', list, '--silent').code, 0);
  }
  assert.deepEqual(run('credits', dir, '--edl', list, '--silent').out, []);
  sound(dir, 'unused', 'recorded', (r) => { r.allows.film = false; });
  assert.match(run('check', dir, '--edl', list, '--silent').err.join('\n'), /allows.film is false/);
});

test('edl: effects alone need a record, cannot stand for narration or count as silence', () => {
  const dir = folder('effects');
  const rows = [['picture', 'V1', sha('picture')], ['wind', 'A1', sha('wind audio bytes')]];
  const list = edl(dir, 'cut.csv', rows);
  const checkCut = (...args) => run('check', dir, '--edl', list, ...args);
  assert.match(checkCut().err.join('\n'), /row wind: no passing/);
  sound(dir, 'wind', 'recorded');
  assert.equal(checkCut().code, 0);
  assert.equal(checkCut('--silent').code, 1);
  edl(dir, 'cut.csv', [...rows, ['narration', 'A2', sha('voice')]]);
  assert.match(checkCut().err.join('\n'), /row narration: no passing/);
  edl(dir, 'cut.csv', rows.slice(0, 1));
  assert.equal(checkCut().code, 1);
  assert.equal(checkCut('--silent').code, 0);
});

test('edl: an A1 row with a passing record and a V1 row without one pass', () => {
  const dir = complete('edl-pass');
  const list = edl(dir, 'cut.csv', [['e1', 'V1', sha('a picture')], ['e2', 'A1', sha('rain audio bytes')]]);
  assert.deepEqual(check(dir, { edl: list }).problems, []);
  assert.equal(run('check', dir, '--edl', list).code, 0);
});

test('edl: an A1 row without a record and rows on other track names are refused by edit_id', () => {
  const dir = complete('edl-refused');
  const list = edl(dir, 'cut.csv', [['e1', 'A1', sha('rain audio bytes')], ['e2', 'A1', sha('unknown sound')], ['e3', 'music', sha('rain audio bytes')], ['e4', 'a1', sha('rain audio bytes')]]);
  const { problems } = check(dir, { edl: list });
  assert.equal(problems.length, 3, problems.join('\n'));
  assert.match(problems[0], /row e2: no passing sound source record/);
  assert.match(problems[1], /row e3: track "music" is not V<n> or A<n>/);
  assert.match(problems[2], /row e4: track "a1" is not V<n> or A<n>/);
  assert.equal(run('check', dir, '--edl', list).code, 1);
});

test('edl: an A1 row whose only record does not pass is refused', () => {
  const dir = folder('edl-failing-record');
  const rain = sound(dir, 'rain', 'downloaded', (r) => { r.allows.film = false; });
  const list = edl(dir, 'cut.csv', [['e1', 'A1', rain.file.sha256]]);
  assert.ok(check(dir, { edl: list }).problems.some((p) => /row e1: no passing sound source record/.test(p)));
});

test('edl: a quoted cell with commas, doubled quotes and a line break passes', () => {
  const dir = complete('edl-quoted');
  const list = edl(dir, 'cut.csv', [['e1', 'V1', sha('a picture'), '"crop 5"" left, then\r\n""hold"""'], ['e2', 'A1', sha('rain audio bytes'), '""']]);
  const { problems, rows } = check(dir, { edl: list });
  assert.deepEqual(problems, []);
  assert.deepEqual(rows.map((r) => r.id), ['e1', 'e2']);
});

test('edl: a quote inside an unquoted cell is plain text, so the rows after it are still checked', () => {
  const dir = complete('edl-inner-quote');
  const list = edl(dir, 'cut.csv', [
    ['e1', 'V1', sha('a picture'), 'crop 5" left'], ['e2', 'A1', sha('rain audio bytes')],
    ['e3', 'A1', sha('unknown sound')], ['e4', 'music', sha('unknown sound')],
  ]);
  const { problems } = check(dir, { edl: list });
  assert.equal(problems.length, 2, problems.join('\n'));
  assert.match(problems[0], /row e3: no passing sound source record/);
  assert.match(problems[1], /row e4: track "music" is not V<n> or A<n>/);
});

for (const [name, transform, reason] of [
  ['a quote that is never closed', '"crop left', /cut\.csv line 3: a quoted cell is never closed/],
  ['text after a closing quote', '"crop" left', /cut\.csv line 3: text after a closing quote/],
]) {
  test(`edl: ${name} is refused by line`, () => {
    const dir = complete('edl-bad-quote');
    const list = edl(dir, 'cut.csv', [['e1', 'V1', sha('a picture'), 'none'], ['e2', 'V1', sha('a picture'), transform], ['e3', 'A1', sha('rain audio bytes'), 'none']]);
    const { problems } = check(dir, { edl: list });
    assert.equal(problems.length, 1, problems.join('\n'));
    assert.match(problems[0], reason);
    for (const command of ['check', 'credits']) assert.equal(run(command, dir, '--edl', list).code, 1);
  });
}

test('credits: each used credit line once, in edit decision list order, from the records', () => {
  const dir = complete('credits');
  const list = edl(dir, 'cut.csv', [
    ['e1', 'A1', sha('voice audio bytes')], ['e2', 'V1', sha('a picture')], ['e3', 'A2', sha('rain-corrected audio bytes')],
    ['e4', 'A1', sha('hum audio bytes')], ['e5', 'A1', sha('rain audio bytes')], ['e6', 'A1', sha('voice audio bytes')],
  ]);
  const used = ['- voice by recorded author', '- rain by downloaded author', '- hum by generated author'];
  assert.deepEqual(credits(dir, { edl: list }), { problems: [], lines: used });
  assert.deepEqual(run('credits', dir, '--edl', list), { code: 0, out: used, err: [] });
  assert.deepEqual(credits(dir).lines, ['- door by bought author', '- hum by generated author', '- rain by downloaded author', '- voice by recorded author']);
});

test('credits: two trims retain distinct upstream lines once and require a permitted original', () => {
  const dir = folder('trims');
  const original = sound(dir, 'wind', 'recorded');
  const first = sound(dir, 'short', 'recorded', (r) => { r.derivedFrom = original.file.sha256; });
  const last = sound(dir, 'final', 'recorded', (r) => { r.derivedFrom = first.file.sha256; });
  const list = edl(dir, 'cut.csv', [['shot', 'V1', sha('shot')], ['effect', 'A1', last.file.sha256]]);
  const print = () => run('credits', dir, '--edl', list, '--uses', 'film');
  const lines = [last, first, original].map((r) => `- ${r.credit.line}`);
  assert.deepEqual(print(), { code: 0, out: lines, err: [] });
  last.credit = first.credit;
  write(dir, 'sounds/final.wav.source.json', JSON.stringify(last));
  assert.deepEqual(print().out, lines.slice(1));
  original.allows.modification = false;
  write(dir, 'sounds/wind.wav.source.json', JSON.stringify(original));
  const refused = print();
  assert.deepEqual(refused.out, []);
  assert.match(refused.err.join('\n'), /does not allow modification/);
  assert.match(refused.err.join('\n'), /final.wav.source.json: derivedFrom .* no passing record/);
});

test('credits: a folder that does not pass the check prints no credit', () => {
  const dir = folder('credits-refused');
  sound(dir, 'x', 'downloaded', (r) => { r.licence.name = ''; });
  const result = run('credits', dir);
  assert.equal(result.code, 1);
  assert.deepEqual(result.out, []);
});
