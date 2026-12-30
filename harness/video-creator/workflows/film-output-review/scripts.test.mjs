// Tests for the film workflow scripts: save.mjs, load.mjs, grid.mjs and ../film-request-preflight/preflight.mjs.
// Run from the repository root: node --test harness/video-creator/workflows/film-output-review/scripts.test.mjs
// Every case works in its own temporary folder. The video cases are skipped when ffmpeg or ffprobe is missing.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SAVE = path.join(here, 'save.mjs');
const LOAD = path.join(here, 'load.mjs');
const GRID = path.join(here, 'grid.mjs');
const PREFLIGHT = path.join(here, '..', 'film-request-preflight', 'preflight.mjs');
// The same four levels lead to the repository root from harness/video-creator/workflows/film-output-review and from
// the installed .archon/workflows/hornbook/film-output-review.
const ROOT = path.resolve(here, '..', '..', '..', '..');

const base = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'mhh-scripts-')));
after(() => fs.rmSync(base, { recursive: true, force: true }));
let n = 0;
const tmp = (label) => { const d = path.join(base, `${String(++n).padStart(3, '0')}-${label}`); fs.mkdirSync(d, { recursive: true }); return d; };
const writeJson = (p, v) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v, null, 2)); };
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const node = (args, { cwd = ROOT, input } = {}) => spawnSync(process.execPath, args, { cwd, input, encoding: 'utf8', windowsHide: true });
const ff = (args, cwd) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-nostdin', ...args], { cwd, encoding: 'utf8', windowsHide: true }); assert.equal(r.status, 0, r.stderr); };
const has = (bin) => !spawnSync(bin, ['-version'], { windowsHide: true }).error;
const ffmpeg = has('ffmpeg') && has('ffprobe');

// ---- save.mjs ----

// An artifacts folder as the review step finds it: load.json, a grid manifest with two sheets, and a probe of a video
// without sound (audio: true adds an aac stream; probe: null leaves probe.json out).
function reviewDir(label, { pins = ['match'], jev = true, audio = false, probe } = {}) {
  const dir = tmp(label);
  const g = (...s) => path.join(dir, 'grid', ...s).replace(/\\/g, '/');
  writeJson(path.join(dir, 'load.json'), { pinned: pins.map((state, i) => ({ path: `in/${i}.png`, sha256: 'a'.repeat(64), state })), jev: { enabled: jev } });
  writeJson(path.join(dir, 'grid', 'manifest.json'), { kind: 'video', sheets: [g('sheets', 'sheet-001.png'), g('sheets', 'sheet-002.png')], first: { path: g('first-native.png') }, last: { path: g('last-native.png') }, grid: [] });
  const streams = [{ index: 0, codec_type: 'video', codec_name: 'h264' }, ...(audio ? [{ index: 1, codec_type: 'audio', codec_name: 'aac' }] : [])];
  if (probe !== null) writeJson(path.join(dir, 'grid', 'probe.json'), probe ?? { streams });
  const all = [g('sheets', 'sheet-001.png'), g('sheets', 'sheet-002.png'), g('first-native.png'), g('last-native.png')];
  return { dir, all, g };
}
const review = (over = {}, all = []) => ({ verdict: 'PASS', imagesViewed: true, framesViewed: all, criteria: [], findings: [], denseChecks: [], unwatched: [], unheard: [], listening: '', jev: [], selection: { recommend: 'select', reason: 'x' }, ...over });
const finding = (severity) => ({ id: 'F1', severity, time: '1.0', text: 'x' });
// save.mjs checks cited records against its working folder, the repository root; cwd stands in for it.
const save = (dir, kind, value, { cwd } = {}) => node([SAVE, dir, kind], { cwd, input: typeof value === 'string' ? value : JSON.stringify(value) });
// A stand-in repository holding one listening record and one owner authority record.
const records = tmp('records-repo');
writeJson(path.join(records, 'reports', 'clip', 'attempt-02', 'listening.json'), { listener: 'owner', heard: ['line 1'] });
writeJson(path.join(records, 'reports', 'clip', 'owner-authority.json'), { owner: 'owner', call: 'exact' });
const saved = (r) => assert.equal(r.status, 0, `expected saved, got: ${r.stderr}`);
const refused = (r, re) => { assert.equal(r.status, 1, `expected refused, got: ${r.stdout}`); if (re) assert.match(r.stderr, re); };

test('save: a reviewer that did not view the frames can only return BLOCKED', () => {
  for (const verdict of ['PASS', 'PASS_WITH_DISCLOSURES', 'FAIL']) {
    const { dir, all } = reviewDir(`not-viewed-${verdict}`);
    refused(save(dir, 'review', review({ verdict, imagesViewed: false }, all)), /can only return BLOCKED/);
    assert.equal(fs.existsSync(path.join(dir, 'review.json')), false);
  }
  const { dir } = reviewDir('blocked');
  saved(save(dir, 'review', review({ verdict: 'BLOCKED', imagesViewed: false, framesViewed: [], findings: [finding('blocker')] })));
});

test('save: matched sources stay separate from run images for every verdict', () => {
  const cwd = tmp('source-repo');
  const source = path.join(cwd, 'refs', 'first-native.png');
  writeJson(source, 'source');
  const pin = { path: 'refs/first-native.png', state: 'match', sha256: sha(source), actualSha256: sha(source) };
  for (const verdict of ['PASS', 'FAIL', 'BLOCKED', 'PASS_WITH_DISCLOSURES']) {
    const { dir, all } = reviewDir(verdict);
    writeJson(path.join(dir, 'load.json'), { kind: 'recording', pinned: [pin] });
    writeJson(path.join(dir, 'frames.json'), { kind: 'recording', distinct: [{ path: 'distinct.png' }] });
    writeJson(path.join(dir, 'sound/report.json'), { audio: true, pictures: ['sound/waveform.png'] });
    const run = [...all, 'distinct.png', 'sound/waveform.png'];
    for (const p of run) writeJson(path.resolve(dir, p), 'image');
    const value = review({ verdict, findings: [finding('note')], selection: { recommend: 'reject', reason: 'x' } }, [...run, source]);
    const submit = framesViewed => save(dir, 'review', { ...value, framesViewed }, { cwd });
    if (verdict === 'FAIL') {
      for (const drop of [all[2], 'distinct.png', 'sound/waveform.png']) {
        refused(submit(value.framesViewed.filter(p => p !== drop)), /framesViewed does not list/);
      }
    }
    const result = submit(value.framesViewed);
    saved(result);
    assert.match(result.stderr, /omitted.*source/i);
    const file = path.join(dir, 'review.json');
    const check = () => node([SAVE, dir, 'review', '--check'], { cwd });
    saved(check());
    refused(save(dir, 'review', { ...value, findings: [] }, { cwd }), /never overwritten/);
    assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { ...value, framesViewed: run });
    writeJson(file, value);
    refused(check(), /unsafe artifact/);
  }
});

test('save: the source exception rejects untrusted citations even when BLOCKED', () => {
  const cwd = tmp('unsafe-repo');
  const { dir } = reviewDir('unsafe-source');
  const source = path.join(cwd, 'refs', 'a.png');
  writeJson(source, 'source');
  fs.symlinkSync(path.dirname(source), path.join(cwd, 'alias'), 'junction');
  fs.linkSync(source, path.join(cwd, 'linked.png'));
  const pin = { path: 'refs/a.png', state: 'match', sha256: sha(source) };
  writeJson(path.join(dir, 'load.json'), { pinned: [pin] });
  const blocked = citation => save(dir, 'review', review({ verdict: 'BLOCKED', selection: {}, framesViewed: [citation] }), { cwd });
  refused(blocked(source), /unsafe artifact/);
  fs.unlinkSync(path.join(cwd, 'linked.png'));
  for (const [citation, change] of [
    [source, { path: 'other.png' }], [source, { state: 'mismatch' }],
    [source, { actualSha256: '0'.repeat(64) }],
    [path.join(cwd, 'alias/a.png'), { path: 'alias/a.png' }],
    [cwd + '/refs/../refs/a.png', {}], [source + '/.', {}],
    [cwd + '/refs', { path: 'refs' }], [cwd + '/missing', { path: 'missing' }],
    ...(path.sep === '/' ? [[cwd + '/refs\\a.png', {}], [source, { path: 'refs\\a.png' }]] : []),
  ]) {
    writeJson(path.join(dir, 'load.json'), { pinned: [{ ...pin, ...change }] });
    refused(blocked(citation), /unsafe artifact/);
  }
  assert.equal(fs.existsSync(path.join(dir, 'review.json')), false);
  writeJson(path.join(dir, 'load.json'), { pinned: [pin] });
  saved(blocked(source));
});

test('save: shape refusals', () => {
  const { dir, all } = reviewDir('shape');
  refused(save(dir, 'review', review({ imagesViewed: undefined }, all)), /imagesViewed must say/);
  refused(save(dir, 'review', review({ imagesViewed: 'true' }, all)), /imagesViewed must say/);
  refused(save(dir, 'review', review({ verdict: 'APPROVE' }, all)), /verdict must be one of/);
  refused(save(dir, 'review', review({ verdict: 'FAIL', findings: [finding('should')] }, all)), /each finding needs a severity/);
  refused(save(dir, 'review', 'not json'), /output is not JSON/);
  refused(save(dir, 'review', '[]'), /output is not an object/);
  refused(save(dir, 'review', review({ criteria: undefined }, all)), /must be arrays/);
  refused(save(dir, 'review', review({ framesViewed: undefined }, all)), /must be arrays/);
  refused(save(dir, 'review', review({ denseChecks: undefined }, all)), /must be arrays/);
  refused(save(dir, 'review', review({ listening: undefined }, all)), /listening must be/);
  refused(save(dir, 'review', review({ listening: 0 }, all)), /listening must be/);
  refused(node([SAVE, dir, 'approval']), /usage/);
  assert.equal(fs.existsSync(path.join(dir, 'review.json')), false);
});

test('save: a PASS carries no blocker or major finding', () => {
  const { dir, all } = reviewDir('pass-serious');
  refused(save(dir, 'review', review({ findings: [finding('major')] }, all)), /cannot carry a blocker or major/);
  refused(save(dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES', findings: [finding('blocker')] }, all)), /cannot carry a blocker or major/);
  saved(save(dir, 'review', review({ findings: [finding('minor')] }, all)));
});

test('save: a PASS needs an empty unheard list and every pin matching', () => {
  const a = reviewDir('pass-unheard');
  refused(save(a.dir, 'review', review({ unheard: ['line 1', 'NO BACKGROUND MUSIC'] }, a.all)), /empty unheard list/);
  saved(save(a.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES', unheard: ['line 1', 'NO BACKGROUND MUSIC'] }, a.all)));
  for (const state of ['mismatch', 'missing', 'lfs-pointer', 'unsafe-path']) {
    const b = reviewDir(`pass-pin-${state}`, { pins: ['match', state] });
    refused(save(b.dir, 'review', review({}, b.all)), new RegExp(`in/1.png is ${state}`));
    refused(save(b.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES' }, b.all)), /select/);
    saved(save(b.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES', selection: { recommend: 'reject', reason: state } }, b.all)));
  }
});

test('save: selection requires a readable pin list even with disclosures', () => {
  const { dir, all } = reviewDir('selection', { pins: [] });
  const load = path.join(dir, 'load.json');
  const record = path.join(dir, 'review.json');
  const value = review({ verdict: 'PASS_WITH_DISCLOSURES' }, all);
  const check = () => node([SAVE, dir, 'review', '--check']);
  saved(save(dir, 'review', value));
  saved(check());
  fs.unlinkSync(load);
  refused(check(), /load\.json.*pinned/);
  fs.unlinkSync(record);
  for (const data of [null, '{', '{}', '{"pinned":{}}']) {
    if (data !== null) fs.writeFileSync(load, data);
    refused(save(dir, 'review', value), /load\.json.*pinned/);
    assert.equal(fs.existsSync(record), false);
  }
  saved(save(dir, 'review', review({ verdict: 'BLOCKED', selection: { recommend: 'reject', reason: 'invalid load' } })));
});

test('save: framesViewed must cover every sheet and the first and last frames', () => {
  const a = reviewDir('coverage');
  for (const drop of a.all) {
    for (const verdict of ['PASS', 'PASS_WITH_DISCLOSURES', 'FAIL']) {
      refused(save(a.dir, 'review', review({ verdict, framesViewed: a.all.filter((p) => p !== drop) })), /framesViewed does not list/);
    }
  }
  refused(save(a.dir, 'review', review({ verdict: 'FAIL', framesViewed: [] })), /framesViewed does not list/);
  // The same files written relative to the artifacts folder count, and an extra sample does no harm.
  saved(save(a.dir, 'review', review({ framesViewed: ['grid/sheets/sheet-001.png', 'grid/sheets/sheet-002.png', 'grid/first-native.png', 'grid/last-native.png', 'grid/samples/native-0003.png'] })));
  const b = reviewDir('coverage-no-manifest');
  fs.rmSync(path.join(b.dir, 'grid'), { recursive: true });
  refused(save(b.dir, 'review', review({}, b.all)), /grid\/manifest.json is missing/);
  saved(save(b.dir, 'review', review({ verdict: 'BLOCKED', imagesViewed: false, framesViewed: [] })));
});

test('save: denseChecks frames must exist', () => {
  const a = reviewDir('dense');
  const frame = path.join(a.dir, 'dense', 'cut-0001.png');
  fs.symlinkSync(records, path.join(a.dir, 'linked'), 'junction');
  refused(save(a.dir, 'review', review({ denseChecks: [{ range: '3.0-3.5', paths: [frame], checked: 'cut' }] }, a.all)), /do not exist/);
  refused(save(a.dir, 'review', review({ denseChecks: [{ range: '3.0-3.5', paths: [], checked: 'cut' }] }, a.all)), /each denseChecks entry/);
  fs.mkdirSync(path.dirname(frame), { recursive: true });
  fs.writeFileSync(frame, 'png');
  for (const citation of [a.dir + '/linked/../dense/cut-0001.png', 'linked/' + AUTHORITY]) {
    refused(save(a.dir, 'review', review({ denseChecks: [{ range: '3.0-3.5', paths: [citation], checked: 'cut' }] }, a.all)), /unsafe|link/);
  }
  refused(save(a.dir, 'review', review({ verdict: 'BLOCKED', framesViewed: ['linked/' + AUTHORITY] })), /unsafe artifact/);
  saved(save(a.dir, 'review', review({ denseChecks: [{ range: '3.0-3.5', paths: [frame, 'dense/cut-0001.png'], checked: 'hand contact at the cut' }] }, a.all)));
});

test('save: Jev answers only where Jev is enabled, each about one native sample', () => {
  const j = (image) => ({ question: 'q', image, answer: 'true', probability: '0.9', request: 'jev/r.json' });
  const off = reviewDir('jev-off', { jev: false });
  refused(save(off.dir, 'review', review({ jev: [j(off.g('samples', 'native-0001.png'))] }, off.all)), /has not enabled Jev/);
  saved(save(off.dir, 'review', review({}, off.all)));
  const on = reviewDir('jev-on');
  fs.symlinkSync(records, path.join(on.dir, 'alias'), 'junction');
  const direct = path.join(on.dir, 'jev/r.json');
  writeJson(direct, {});
  for (const request of [on.dir + '/alias/../jev/r.json', on.dir + '\\alias\\..\\jev\\r.json', '../other-run/r.json', 'alias/' + AUTHORITY, 'jev/missing.json']) {
    const judgment = { ...j('grid/samples/native-0007.png'), request };
    refused(save(on.dir, 'review', review({ jev: [judgment] }, on.all)), /unsafe artifact|Jev request/);
  }
  refused(save(on.dir, 'review', review({ jev: [j(on.g('tiles', 'tile-0001.png'))] }, on.all)), /never a tile or sheet/);
  refused(save(on.dir, 'review', review({ jev: [j(on.g('sheets', 'sheet-001.png'))] }, on.all)), /never a tile or sheet/);
  refused(save(on.dir, 'review', review({ jev: [j(path.join(on.dir, 'jev', 'small.png'))] }, on.all)), /never a tile or sheet/);
  saved(save(on.dir, 'review', review({ jev: [{ ...j(on.g('samples', 'native-0007.png')), request: direct }, j('grid/samples/native-0008.png')] }, on.all)));
});

test('save: a saved record is never overwritten, and --check applies the same rules', () => {
  const a = reviewDir('overwrite');
  saved(save(a.dir, 'review', review({ verdict: 'BLOCKED', imagesViewed: false, framesViewed: [] })));
  const before = sha(path.join(a.dir, 'review.json'));
  refused(save(a.dir, 'review', review({}, a.all)), /never overwritten/);
  assert.equal(sha(path.join(a.dir, 'review.json')), before);
  saved(node([SAVE, a.dir, 'review', '--check']));
  const b = reviewDir('check');
  refused(node([SAVE, b.dir, 'review', '--check']), /was not saved/);
  writeJson(path.join(b.dir, 'review.json'), review({ imagesViewed: false }, b.all));
  refused(node([SAVE, b.dir, 'review', '--check']), /can only return BLOCKED/);
  const c = reviewDir('check-coverage');
  writeJson(path.join(c.dir, 'review.json'), review({ framesViewed: c.all.slice(1) }));
  refused(node([SAVE, c.dir, 'review', '--check']), /framesViewed does not list/);
});

test('save: READY carries no blocker or major finding', () => {
  const dir = releaseDir('grill', { grill: null });
  const grill = (findings) => ({ verdict: 'READY', findings, checked: [], notChecked: [] });
  refused(save(dir, 'grill', grill([{ id: 'G1', severity: 'major', where: 'x', text: 'x' }])), /READY cannot carry/);
  refused(save(dir, 'grill', grill([{ id: 'G1', severity: 'blocker', where: 'x', text: 'x' }])), /READY cannot carry/);
  saved(save(dir, 'grill', grill([{ id: 'G1', severity: 'note', where: 'x', text: 'x' }]), { cwd: records }));
});

// An artifacts folder as the release step finds it.
function releaseDir(label, { grill = 'READY', preflight = { declared: true, ok: true }, pins = ['match'], cwd = records } = {}) {
  const dir = tmp(label);
  const request = 'request.json';
  writeJson(path.join(cwd, request), { rehearsal: { exception: 'flat-graphic', reason: 'Only the title card lettering changes.' } });
  writeJson(path.join(dir, 'load.json'), { request, requestSha256: sha(path.join(cwd, request)), pinned: pins.map((state, i) => ({ path: `in/${i}.png`, sha256: 'a'.repeat(64), state })), jev: { enabled: true } });
  if (preflight) writeJson(path.join(dir, 'preflight.json'), preflight);
  if (grill) writeJson(path.join(dir, 'grill.json'), { verdict: grill, findings: [], checked: [], notChecked: [] });
  return dir;
}
const AUTHORITY = 'reports/clip/owner-authority.json';
const release = (over = {}) => ({ verdict: 'RELEASE', findings: [], authority: AUTHORITY, checked: [], notChecked: [], ...over });
const saveRelease = (dir, value) => save(dir, 'release', value, { cwd: records });

test('save: generated rehearsal gates READY and RELEASE on save and recheck without a project script', () => {
  const cwd = scratchRepo('rehearsal');
  writeJson(path.join(cwd, AUTHORITY), { call: 'one' });
  const request = path.join(cwd, 'att/run/request.json');
  const plan = path.join(cwd, 'plan.txt');
  fs.writeFileSync(plan, 'Camera at 2 m above a 1 m wall.');
  const proof = { path: 'plan.txt', sha256: sha(plan), question: 'Can we see across?', result: 'The lens clears the wall.', reviewer: 'editor' };
  const exception = { exception: 'no-scene', reason: 'Standalone dialogue for the radio track.' };
  const ready = { verdict: 'READY', findings: [] };
  const decisions = [['grill', ready], ['release', release()]];
  function prepare(value) {
    const dir = tmp('preflight');
    writeJson(request, value);
    saved(node([LOAD, dir, 'att'], { cwd }));
    saved(node([PREFLIGHT, dir], { cwd }));
    return dir;
  }
  const check = (dir, name) => node([SAVE, dir, name, '--check'], { cwd });
  const old = prepare({ inputs: [] });
  for (const [name, value] of decisions) {
    refused(save(old, name, value, { cwd }), /rehearsal/);
    writeJson(path.join(old, name + '.json'), value);
    refused(check(old, name), /rehearsal/);
  }
  for (const verdict of ['CHANGES', 'BLOCKED']) {
    const dir = prepare({});
    saved(save(dir, 'grill', { verdict, findings: [] }, { cwd }));
    saved(save(dir, 'release', release({ verdict: 'HOLD' }), { cwd }));
    for (const [name] of decisions) saved(check(dir, name));
  }
  for (const rehearsal of [null, { ...exception, exception: 'other' }, { ...exception, reason: ' ' },
    { ...proof, ...exception }, { ...proof, reviewer: false }, { ...proof, result: '' }, { ...proof, question: [] },
    { ...proof, sha256: '0'.repeat(64) }, { ...proof, path: '../plan.txt' }]) {
    refused(save(prepare({ kind: 'generated', rehearsal }), 'grill', ready, { cwd }), /rehearsal/);
  }
  for (const rehearsal of [exception, proof]) {
    const dir = prepare({ kind: 'generated', rehearsal });
    for (const [name, value] of decisions) {
      saved(save(dir, name, value, { cwd }));
      saved(check(dir, name));
    }
    if (rehearsal === proof) {
      const file = path.join(dir, 'load.json');
      const load = JSON.parse(fs.readFileSync(file));
      const [pin] = load.pinned;
      for (const change of [{ pointer: '/inputs/0' }, { path: 'elsewhere' }, { actualSha256: '0'.repeat(64) }]) {
        writeJson(file, { ...load, pinned: [{ ...pin, ...change }] });
        refused(check(dir, 'grill'), /rehearsal/);
      }
      writeJson(file, load);
      fs.appendFileSync(plan, ' changed');
    } else fs.appendFileSync(request, ' ');
    for (const [name, value] of decisions) {
      refused(check(dir, name), /rehearsal/);
      fs.unlinkSync(path.join(dir, name + '.json'));
      refused(save(dir, name, value, { cwd }), /rehearsal/);
      writeJson(path.join(dir, name + '.json'), value);
    }
  }
});

test('save: duplicate rehearsal or kind keys invalidate positive decisions', () => {
  const cwd = scratchRepo('duplicate-keys');
  writeJson(path.join(cwd, AUTHORITY), { call: 'one' });
  const fields = '"exception":"no-scene","reason":"Standalone dialogue for the radio track."';
  const row = `"rehearsal":{${fields}}`;
  const control = JSON.stringify({
    notes: [{ kind: 'one', rehearsal: null }, { kind: 'two', rehearsal: '}"rehearsal":{' }],
    rehearsal: JSON.parse(`{${fields}}`),
  });
  for (const raw of [
    `{"rehearsal":null,${row}}`,
    `{"rehears\\u0061l":null,${row}}`,
    `{"rehearsal":{"exception":"other",${fields}}}`,
    `{"rehearsal":{"reason":"",${fields}}}`,
    `{"kind":"render","kind":"generated",${row}}`,
    control,
  ]) {
    const dir = tmp('duplicate-keys');
    fs.writeFileSync(path.join(cwd, 'att/run/request.json'), raw);
    saved(node([LOAD, dir, 'att'], { cwd }));
    saved(node([PREFLIGHT, dir], { cwd }));
    const expect = raw === control ? saved : result => refused(result, /rehearsal/);
    for (const [name, value] of [['grill', { verdict: 'READY', findings: [] }], ['release', release()]]) {
      expect(save(dir, name, value, { cwd }));
      if (raw !== control) writeJson(path.join(dir, name + '.json'), value);
      expect(node([SAVE, dir, name, '--check'], { cwd }));
    }
  }
});

test('save: RELEASE needs authority, a READY Grill, a passing or undeclared preflight and every pin matching', () => {
  const ok = releaseDir('release-ok');
  refused(saveRelease(ok, release({ findings: [{ id: 'R1', severity: 'blocker', where: 'x', text: 'x' }] })), /cannot carry a blocker or major/);
  refused(saveRelease(ok, release({ findings: [{ id: 'R1', severity: 'major', where: 'x', text: 'x' }] })), /cannot carry a blocker or major/);
  for (const authority of ['none found', 'None found.', '"none found"', 'none', '', '   ', undefined]) {
    refused(saveRelease(ok, release({ authority })), /existing owner authority record/);
  }
  refused(saveRelease(releaseDir('release-no-grill', { grill: null }), release()), /grill.json with verdict READY \(found none\)/);
  refused(saveRelease(releaseDir('release-grill-changes', { grill: 'CHANGES' }), release()), /found CHANGES/);
  refused(saveRelease(releaseDir('release-grill-blocked', { grill: 'BLOCKED' }), release()), /found BLOCKED/);
  refused(saveRelease(releaseDir('release-preflight-fail', { preflight: { declared: true, ok: false, exitCode: 3 } }), release()), /preflight ok or not declared/);
  refused(saveRelease(releaseDir('release-preflight-missing', { preflight: null }), release()), /preflight ok or not declared/);
  refused(saveRelease(releaseDir('release-pin', { pins: ['match', 'mismatch'] }), release()), /in\/1.png is mismatch/);
  saved(saveRelease(releaseDir('release-undeclared', { preflight: { declared: false } }), release()));
  saved(saveRelease(ok, release()));
  saved(node([SAVE, ok, 'release', '--check'], { cwd: records }));
  // HOLD is always possible, whatever the Grill, preflight, pins or authority say.
  saved(saveRelease(releaseDir('hold', { grill: 'CHANGES', preflight: { declared: true, ok: false }, pins: ['missing'] }), release({ verdict: 'HOLD', authority: 'none found', findings: [{ id: 'R1', severity: 'blocker', where: 'x', text: 'x' }] })));
});

test('save: a RELEASE authority must be the repository path of an existing file', () => {
  const outside = path.join(base, 'outside-authority.json');
  writeJson(outside, { owner: 'owner' });
  const bad = [
    'No authority record found', 'none found', 'the owner said yes in chat', `${AUTHORITY} (owner words)`,
    'reports/clip/missing-authority.json', 'reports/clip', 'reports', '.', path.join(records, AUTHORITY), path.join(records, AUTHORITY).replace(/\\/g, '/'),
    path.relative(records, outside).replace(/\\/g, '/'), `reports/../${path.relative(records, outside).replace(/\\/g, '/')}`, 'C:relative.json', 42, null,
  ];
  for (const authority of bad) refused(saveRelease(releaseDir('authority-bad'), release({ authority })), /existing owner authority record/);
  // The same record from another working folder does not exist there, so the release holds.
  refused(save(releaseDir('authority-other-checkout'), 'release', release(), { cwd: tmp('empty-checkout') }), /existing owner authority record/);
  saved(saveRelease(releaseDir('authority-ok'), release()));
  saved(saveRelease(releaseDir('authority-ok-backslash'), release({ authority: AUTHORITY.replace(/\//g, '\\') })));
  saved(saveRelease(releaseDir('authority-ok-spaces'), release({ authority: `  ${AUTHORITY}  ` })));
});

test('save: a PASS for an original with sound needs an existing attributed listening record', () => {
  const LISTENING = 'reports/clip/attempt-02/listening.json';
  const a = reviewDir('listening-audio', { audio: true });
  refused(save(a.dir, 'review', review({}, a.all), { cwd: records }), /audio stream, so a PASS needs listening/);
  for (const listening of ['reports/clip/attempt-02/missing.json', 'reports/clip/attempt-02', 'heard by the owner', path.join(records, LISTENING)]) {
    refused(save(a.dir, 'review', review({ listening }, a.all), { cwd: records }), /audio stream, so a PASS needs listening/);
  }
  refused(save(a.dir, 'review', review({ listening: undefined }, a.all), { cwd: records }), /listening must be/);
  refused(save(a.dir, 'review', review({ listening: null }, a.all), { cwd: records }), /listening must be/);
  saved(save(a.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES', unheard: ['line 1'] }, a.all), { cwd: records }));
  const b = reviewDir('listening-audio-ok', { audio: true });
  saved(save(b.dir, 'review', review({ listening: LISTENING }, b.all), { cwd: records }));
  // No audio stream: no listening record is needed.
  const c = reviewDir('listening-silent');
  refused(save(c.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES', listening: '../other-film/listening.json' }, c.all), { cwd: records }), /listening/);
  saved(save(c.dir, 'review', review({}, c.all), { cwd: records }));
  // No probe: whether there is sound is unknown, so PASS is refused and PASS_WITH_DISCLOSURES remains.
  const d = reviewDir('listening-no-probe', { probe: null });
  refused(save(d.dir, 'review', review({}, d.all)), /grid\/probe.json/);
  saved(save(d.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES' }, d.all)));
});

test('review prompt: dense frames go into a folder created first and are listed file by file; Jev rows name the native sample', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const yaml = fs.readFileSync(path.join(here, 'film-output-review.yaml'), 'utf8');
  assert.match(yaml, /first create the folder \$ARTIFACTS_DIR\/dense\//);
  assert.match(yaml, /the path of every file ffmpeg actually wrote \(never the %04d pattern or a glob/);
  // Hornbook puts this line in place of the Jev line in a film project without Jev; here it still has its #hb-nojev marker.
  if (!/^ *This project has not enabled Jev/m.test(yaml)) {
    assert.match(yaml, /Record that native sample's grid\/samples\/ path as image, even when you sent a downscaled copy/);
    assert.match(yaml, /first create the folder \$ARTIFACTS_DIR\/jev\//);
  }
  // The prompt's own dense-frame command, with its placeholders filled, run on a 3-second clip.
  const cmd = yaml.match(/ffmpeg -hide_banner -v error -nostdin -i <original> [^.]*?dense\/<label>-%04d\.png/)[0];
  const a = reviewDir('dense-prompt');
  const clip = path.join(a.dir, 'clip.mp4');
  ff(['-f', 'lavfi', '-i', 'testsrc=size=320x240:rate=12', '-t', '3', '-pix_fmt', 'yuv420p', clip], a.dir);
  const args = cmd.split(' ').slice(1).map((w) => w.replace('<original>', clip).replace('<from>', '1.0').replace('<to>', '1.5').replace('$ARTIFACTS_DIR', a.dir).replace('<label>', 'cut'));
  assert.notEqual(spawnSync('ffmpeg', args, { windowsHide: true }).status, 0, 'the command should fail before dense/ exists');
  fs.mkdirSync(path.join(a.dir, 'dense'));
  assert.equal(spawnSync('ffmpeg', args, { windowsHide: true }).status, 0);
  const written = fs.readdirSync(path.join(a.dir, 'dense')).sort().map((n) => path.join(a.dir, 'dense', n));
  assert.ok(written.length >= 5, `expected several frames, got ${written.length}`);
  refused(save(a.dir, 'review', review({ denseChecks: [{ range: '1.0-1.5', paths: [path.join(a.dir, 'dense', 'cut-%04d.png')], checked: 'cut' }] }, a.all)), /never a %04d pattern or a glob/);
  refused(save(a.dir, 'review', review({ denseChecks: [{ range: '1.0-1.5', paths: [path.join(a.dir, 'dense', 'cut-*.png')], checked: 'cut' }] }, a.all)), /never a %04d pattern or a glob/);
  saved(save(a.dir, 'review', review({ denseChecks: [{ range: '1.0-1.5', paths: written, checked: 'the hand stays on the rail across the cut' }] }, a.all)));
  // A frame over 1568 pixels: the copy under jev/ is what was sent, the native sample is the image.
  const b = reviewDir('jev-downscaled');
  const sample = b.g('samples', 'native-0004.png');
  const copy = path.join(b.dir, 'jev', 'native-0004-1568.png');
  const j = (image) => ({ question: 'q', image, answer: 'true', probability: '0.9', request: 'jev/native-0004-request.json' });
  refused(save(b.dir, 'review', review({ jev: [j(copy)] }, b.all)), /even when a downscaled copy under jev\/ was sent/);
  writeJson(path.join(b.dir, j(sample).request), {});
  saved(save(b.dir, 'review', review({ jev: [j(sample)] }, b.all)));
});

test('save: stored citations name exactly the checked records, including on read-only recheck', () => {
  const cwd = tmp('citations');
  const other = tmp('other-records');
  fs.symlinkSync(other, path.join(cwd, ' reports'), 'junction');
  const { dir, all } = reviewDir('heard', { audio: true });
  for (const [kind, field, out, value] of [
    ['release', 'authority', releaseDir('owner', { cwd }), release()],
    ['review', 'listening', dir, review({}, all)],
  ]) {
    const rel = `reports/./clip/${field} record.json`;
    writeJson(path.join(cwd, rel), { field });
    writeJson(path.join(other, rel.slice('reports/'.length)), { other: true });
    const check = () => node([SAVE, out, kind, '--check'], { cwd });
    const file = path.join(out, kind + '.json');
    saved(save(out, kind, { ...value, [field]: ' ' + rel.replaceAll('/', '\\') + ' ' }, { cwd }));
    const stored = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(stored[field], rel);
    saved(check());
    writeJson(file, { ...stored, [field]: ' ' + rel });
    const before = sha(file);
    refused(check(), new RegExp(field));
    assert.equal(sha(file), before);
    fs.unlinkSync(file);
    refused(save(out, kind, { ...value, [field]: rel + '/.' }, { cwd }), new RegExp(field));
  }
});

test('save: literal backslashes cannot redirect POSIX evidence on save or recheck', { skip: path.sep !== '/' }, () => {
  const { dir, all } = reviewDir('literal');
  const image = 'grid/samples/native-0001.png';
  const request = 'jev/request.json';
  const dense = 'dense/frame.png';
  const viewed = 'grid/first-native.png';
  const literal = p => p.replace('/', '\\');
  for (const p of [dense, viewed, image, request]) {
    writeJson(path.join(dir, p), {});
    const link = path.join(dir, literal(p));
    fs.mkdirSync(path.dirname(link), { recursive: true });
    fs.symlinkSync(path.join(records, AUTHORITY), link);
  }
  const judgment = { image, request, question: 'q', answer: 'true', probability: '0.9' };
  const file = path.join(dir, 'review.json');
  for (const bad of [
    { denseChecks: [{ range: '0-1', paths: [literal(dense)], checked: 'cut' }] },
    { framesViewed: [...all.slice(0, 2), literal(viewed), all[3]] },
    { jev: [{ ...judgment, request: literal(request) }] },
    { jev: [{ ...judgment, image: literal(image) }] },
  ]) {
    const value = review(bad, all);
    refused(save(dir, 'review', value), /unsafe artifact/);
    writeJson(file, value);
    refused(node([SAVE, dir, 'review', '--check']), /unsafe artifact/);
    fs.unlinkSync(file);
  }
});

test('save: directory suffixes cannot stand for viewed, dense or Jev files', () => {
  const { dir, all, g } = reviewDir('suffix');
  const image = g('samples', 'native-0001.png');
  const request = 'jev/request.json';
  for (const file of [...all, image, path.join(dir, request)]) writeJson(file, {});
  const judgment = { image, request, question: 'q', answer: 'true', probability: '0.9' };
  const dense = p => [{ range: '0-1', paths: [p], checked: 'cut' }];
  for (const bad of [
    { framesViewed: [all[0] + '/.', ...all.slice(1)] },
    { denseChecks: dense(image + '\\.') },
    { jev: [{ ...judgment, request: request + '\\' }] },
    { jev: [{ ...judgment, image: image + '/' }] },
  ]) refused(save(dir, 'review', review(bad, all)), /unsafe artifact/);
  saved(save(dir, 'review', review({ jev: [judgment], denseChecks: dense(image) }, all)));
});

test('load: directory suffixes are valid for packet folders only', () => {
  const cwd = scratchRepo('suffix');
  const out = tmp('suffix-out');
  const file = 'docs/input.txt';
  fs.writeFileSync(path.join(cwd, file), 'input');
  const sha256 = sha(path.join(cwd, file));
  const inputs = ['/', '/.', '\\', '\\.'].map(suffix => ({ path: file + suffix, sha256 }));
  writeJson(path.join(cwd, 'att/run/request.json'), { inputs });
  refused(node([LOAD, out, 'att/ ' + file + '\\.'], { cwd }), /unsafe|criteria/);
  saved(node([LOAD, out, 'att/. ' + file], { cwd }));
  const { pinned } = JSON.parse(fs.readFileSync(path.join(out, 'load.json'), 'utf8'));
  assert.deepEqual(pinned.map(p => p.state), inputs.map(() => 'unsafe-path'));
  for (const pin of pinned) assert.equal(pin.actualSha256, undefined);
});

// ---- load.mjs ----

// A stand-in repository (not a git repository) with one attempt folder.
function scratchRepo(label, request = { inputs: [] }) {
  const root = tmp(label);
  writeJson(path.join(root, 'att', 'run', 'request.json'), request);
  fs.mkdirSync(path.join(root, 'docs'));
  return root;
}

test('load: refuses a folder or criteria file outside the repository, and writes no load.json', () => {
  const root = scratchRepo('load-bad');
  const B = '\\';
  const messages = ['', 'C:/Windows', `C:${B}Windows`, '/etc', `${B}${B}server${B}share${B}x`, '../outside', 'att/../../x', `att${B}..${B}..${B}x`, '.', 'no-such-folder', 'docs',
    'att ../secret.json', 'att C:/Windows/win.ini', 'att /etc/hosts', 'att no-such-criteria.json'];
  for (const [i, m] of messages.entries()) {
    const out = path.join(root, '..', `${path.basename(root)}-out-${i}`);
    const r = node([LOAD, out, m], { cwd: root });
    assert.equal(r.status, 1, `message ${JSON.stringify(m)} was accepted`);
    assert.equal(fs.existsSync(path.join(out, 'load.json')), false, `message ${JSON.stringify(m)} wrote load.json`);
  }
});

test('load: pinned paths outside the repository are unsafe and never read; states and the Jev setting are recorded', () => {
  const outside = path.join(base, 'outside-secret.txt');
  fs.writeFileSync(outside, 'secret');
  const root = scratchRepo('load-pins');
  fs.writeFileSync(path.join(root, 'ok.txt'), 'ok');
  const okSha = sha(path.join(root, 'ok.txt'));
  const rel = path.relative(root, outside).replace(/\\/g, '/');
  const request = { inputs: [
    { path: 'ok.txt', sha256: okSha }, { path: 'ok.txt', sha256: 'b'.repeat(64) }, { path: 'missing.txt', sha256: 'c'.repeat(64) },
    { path: rel, sha256: sha(outside) }, { path: outside.replace(/\\/g, '/'), sha256: sha(outside) }, { path: rel.replace(/\//g, '\\'), sha256: sha(outside) }, { path: '/etc/hosts', sha256: 'd'.repeat(64) },
  ], nested: { deep: [{ ref: { path: 'ok.txt', sha256: okSha } }] } };
  writeJson(path.join(root, 'att', 'run', 'request.json'), request);
  const out = tmp('load-pins-out');
  const r = node([LOAD, out, 'att'], { cwd: root });
  assert.equal(r.status, 0, r.stderr);
  const load = JSON.parse(fs.readFileSync(path.join(out, 'load.json'), 'utf8'));
  assert.deepEqual(load.pinned.map((p) => p.state), ['match', 'mismatch', 'missing', 'unsafe-path', 'unsafe-path', 'unsafe-path', 'unsafe-path', 'match']);
  for (const p of load.pinned.filter((x) => x.state === 'unsafe-path')) assert.equal(p.actualSha256, undefined);
  assert.deepEqual(load.jev, { enabled: false, marker: '.archon/workflows/hornbook/.shared/jev.json' });
  writeJson(path.join(root, '.archon', 'workflows', 'hornbook', '.shared', 'jev.json'), { enabled: true });
  const out2 = tmp('load-pins-out-jev');
  assert.equal(node([LOAD, out2, 'att'], { cwd: root }).status, 0);
  assert.equal(JSON.parse(fs.readFileSync(path.join(out2, 'load.json'), 'utf8')).jev.enabled, true);
});

// ---- grid.mjs ----


test('grid: a still original is one frame, its first and last, with no time grid, and a review of it can be saved', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  for (const ext of ['png', 'jpg']) {
    const root = scratchRepo(`still-${ext}`);
    writeJson(path.join(root, '.archon', 'workflows', 'hornbook', '.shared', 'jev.json'), { enabled: true });
    ff(['-f', 'lavfi', '-i', 'testsrc=size=640x360:rate=1', '-frames:v', '1', `att/run/original.${ext}`], root);
    const out = tmp(`still-${ext}-out`);
    assert.equal(node([LOAD, out, 'att'], { cwd: root }).status, 0);
    const r = node([GRID, out], { cwd: root });
    assert.equal(r.status, 0, r.stderr);
    const m = JSON.parse(fs.readFileSync(path.join(out, 'grid', 'manifest.json'), 'utf8'));
    assert.equal(m.kind, 'still image');
    assert.match(m.method, /still image/i);
    assert.deepEqual([m.grid, m.sheets, m.nativeFrameCount, m.width, m.height], [[], [], 1, 640, 360]);
    assert.equal(m.source.sha256, sha(path.join(root, 'att', 'run', `original.${ext}`)));
    assert.equal(m.first.sha256, m.last.sha256);
    assert.equal(m.first.sha256, sha(path.join(out, 'grid', 'samples', 'native-0001.png')));
    assert.deepEqual(fs.readdirSync(path.join(out, 'grid', 'tiles')), []);
    const g = (...s) => path.join(out, 'grid', ...s).replace(/\\/g, '/');
    writeJson(path.join(out, 'jev/r.json'), {});
    refused(save(out, 'review', review({ framesViewed: [m.first.path] })), /framesViewed does not list/);
    saved(save(out, 'review', review({ framesViewed: [m.first.path, m.last.path], jev: [{ question: 'q', image: g('samples', 'native-0001.png'), answer: 'true', probability: '0.9', request: 'jev/r.json' }] })));
  }
});

test('grid: refuses an audio-only original and a second run into the same folder', { skip: !ffmpeg && 'ffmpeg or ffprobe is not on PATH' }, () => {
  const root = scratchRepo('audio-only');
  ff(['-f', 'lavfi', '-i', 'sine=duration=1', 'att/run/original.wav'], root);
  const out = tmp('audio-only-out');
  assert.equal(node([LOAD, out, 'att'], { cwd: root }).status, 0);
  refused(node([GRID, out], { cwd: root }), /no returned video or still original/);
  const still = scratchRepo('twice');
  ff(['-f', 'lavfi', '-i', 'testsrc=size=320x320:rate=1', '-frames:v', '1', 'att/run/original.png'], still);
  const out2 = tmp('twice-out');
  assert.equal(node([LOAD, out2, 'att'], { cwd: still }).status, 0);
  assert.equal(node([GRID, out2], { cwd: still }).status, 0);
  refused(node([GRID, out2], { cwd: still }), /already exists/);
});

// Runs grid.mjs on a clip of one frame with an FFmpeg that answers `stderr` when it has to write text, or that writes
// none and reports success. Windows cannot start a script named ffmpeg, so the stand-in replaces spawnSync inside grid.mjs.
function gridThatCannotWrite(label, stderr) {
  const out = tmp(label);
  writeJson(path.join(out, 'load.json'), { originals: [{ path: 'original.mp4' }] });
  const standIn = path.join(out, 'stand-in.mjs');
  fs.writeFileSync(standIn, `import fs from 'node:fs';
import path from 'node:path';
import child from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
const ok = (value) => ({ status: 0, stdout: value ? JSON.stringify(value) : '', stderr: '' });
child.spawnSync = (bin, args, { cwd }) => {
  if (bin === 'ffprobe' && args.includes('-show_streams')) return ok({ streams: [{ codec_type: 'video', codec_name: 'h264' }] });
  if (bin === 'ffprobe' && args.includes('-show_entries')) return ok({ frames: [{ best_effort_timestamp: 0, best_effort_timestamp_time: '0.000000' }] });
  if (${!!stderr} && bin === 'ffmpeg' && args.some((a) => a.includes('ass=filename='))) return { status: 8, stdout: '', stderr: ${JSON.stringify(stderr)} };
  if (bin === 'ffmpeg' && args.at(-1).endsWith('.png')) { fs.writeFileSync(path.resolve(cwd, args.at(-1).replace('%04d', '0001')), 'picture'); return ok(); }
  if (bin === 'ffmpeg' && args.at(-1) === '-') return { status: 0, stdout: '\\0'.repeat(376 * 212), stderr: '' };
  throw Error('unexpected call: ' + bin + ' ' + args);
};
syncBuiltinESMExports();
`);
  const r = node(['--import', pathToFileURL(standIn).href, GRID, out]);
  assert.equal(r.status, 1, r.stderr);
  if (stderr) {
    const error = JSON.parse(fs.readFileSync(path.join(out, 'grid', 'error.json'), 'utf8'));
    assert.deepEqual([error.bin, error.status, error.stderr], ['ffmpeg', 8, stderr]);
  }
  return r.stderr;
}

test('grid: an FFmpeg without the ass filter is named as the problem, with what to do', () => {
  const message = gridThatCannotWrite('no-ass', "[AVFilterGraph @ 0x1] No such filter: 'ass'\nError opening output files: Filter not found\n");
  assert.match(message, /^grid: .*ass filter.*Use an FFmpeg build that has it.*grid\/error\.json\n$/);
});

test('grid: another failure while FFmpeg writes text is not blamed on a missing filter', () => {
  // FFmpeg puts the name of the failing filter in front, so the word ass alone proves nothing.
  const message = gridThatCannotWrite('no-libass', '[Parsed_ass_2 @ 0x1] Could not initialize libass.\n[AVFilterGraph @ 0x1] Error initializing filters\n');
  assert.equal(message, 'grid: ffmpeg failed; see grid/error.json\n');
});

test('grid: an FFmpeg that writes no text and reports success, as on a computer without fonts, is refused', () => {
  assert.match(gridThatCannotWrite('no-font', ''), /^grid: ffmpeg finds no font/);
});

// ---- preflight.mjs ----

function preflightProject(label, folder) {
  const root = tmp(label);
  writeJson(path.join(root, 'package.json'), { name: 'scratch', private: true, scripts: { 'film:preflight': 'node argv.cjs' } });
  fs.writeFileSync(path.join(root, 'argv.cjs'), "process.stdout.write(JSON.stringify({ argv: process.argv.slice(2), request: process.env.FILM_REQUEST }));\nprocess.exit(String(process.env.FILM_REQUEST).includes('fail') ? 3 : 0);\n");
  writeJson(path.join(root, folder, 'run', 'request.json'), { inputs: [] });
  return root;
}
const npmCheck = spawnSync('npm --version', { shell: true, windowsHide: true });
const npm = !npmCheck.error && npmCheck.status === 0;

test('preflight: the request path reaches the project script only through FILM_REQUEST, so a folder named x&whoami& runs no command', { skip: !npm && 'npm is not on PATH' }, () => {
  const folder = 'x&whoami&';
  const root = preflightProject('preflight-inject', folder);
  const out = tmp('preflight-inject-out');
  const l = node([LOAD, out, folder], { cwd: root });
  assert.equal(l.status, 0, l.stderr);
  const r = node([PREFLIGHT, out], { cwd: root });
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stderr, /DEP0190/);
  const rec = JSON.parse(fs.readFileSync(path.join(out, 'preflight.json'), 'utf8'));
  assert.deepEqual([rec.declared, rec.ok, rec.exitCode, rec.command], [true, true, 0, 'npm run --silent film:preflight']);
  // The script's whole output is its own one line: no argument came through and nothing else ran.
  assert.deepEqual(JSON.parse(rec.stdout), { argv: [], request: `${folder}/run/request.json` });
});

test('preflight: a failing script is recorded, and a project without the script is not declared', { skip: !npm && 'npm is not on PATH' }, () => {
  const root = preflightProject('preflight-fail', 'fail');
  const file = path.join(root, 'package.json');
  fs.writeFileSync(file, '\uFEFF' + fs.readFileSync(file, 'utf8'));
  const out = tmp('preflight-fail-out');
  assert.equal(node([LOAD, out, 'fail'], { cwd: root }).status, 0);
  assert.equal(node([PREFLIGHT, out], { cwd: root }).status, 0);
  const rec = JSON.parse(fs.readFileSync(path.join(out, 'preflight.json'), 'utf8'));
  assert.deepEqual([rec.declared, rec.ok, rec.exitCode], [true, false, 3]);
  writeJson(file, { scripts: {} });
  saved(node([PREFLIGHT, out], { cwd: root }));
  assert.equal(JSON.parse(fs.readFileSync(path.join(out, 'preflight.json'))).declared, false);
  const bare = scratchRepo('preflight-undeclared');
  const out2 = tmp('preflight-undeclared-out');
  assert.equal(node([LOAD, out2, 'att'], { cwd: bare }).status, 0);
  assert.equal(node([PREFLIGHT, out2], { cwd: bare }).status, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(out2, 'preflight.json'), 'utf8')), { declared: false, request: 'att/run/request.json' });
});
test('load: literal backslashes cannot redirect a POSIX validator to a linked pin', { skip: path.sep !== '/' }, () => {
  const cwd = scratchRepo('literal-pin');
  const out = tmp('literal-out');
  const file = path.join(cwd, 'docs/input.txt');
  fs.writeFileSync(file, 'input');
  const pin = { path: 'docs\\input.txt', sha256: sha(file) };
  fs.symlinkSync(path.join(records, AUTHORITY), path.join(cwd, pin.path));
  writeJson(path.join(cwd, 'att/run/request.json'), { pin });
  writeJson(path.join(cwd, 'package.json'), { scripts: { 'film:preflight': 'node validator.cjs' } });
  fs.writeFileSync(path.join(cwd, 'validator.cjs'), "require('node:fs').writeFileSync('called', 'yes')");
  saved(node([LOAD, out, 'att'], { cwd }));
  saved(node([PREFLIGHT, out], { cwd }));
  assert.equal(fs.existsSync(path.join(cwd, 'called')), false, 'validator ran with a literal backslash pin');
  const load = JSON.parse(fs.readFileSync(path.join(out, 'load.json')));
  assert.equal(load.pinned[0].state, 'unsafe-path');
  assert.equal(load.pinned[0].actualSha256, undefined);
  assert.deepEqual(load.restored, []);
  assert.match(JSON.parse(fs.readFileSync(path.join(out, 'preflight.json'))).error, /unsafe-path/);
});

test('load: linked packet, controller, original, criterion, marker and pins stay inside the project', () => {
  const other = scratchRepo('other');
  writeJson(path.join(other, 'evidence.json'), {});
  writeJson(path.join(other, 'workflows/hornbook/.shared/jev.json'), { enabled: true });
  const root = scratchRepo('links', { pin: { path: 'linked/evidence.json', sha256: 'a'.repeat(64) } });
  const link = (target, rel) => fs.symlinkSync(path.join(other, target), path.join(root, rel), 'junction');
  link('.', 'linked');
  link('att', 'packet');
  link('att/run', 'docs/run');
  const load = message => node([LOAD, tmp('out'), message], { cwd: root });
  for (const message of ['packet', 'docs', 'att linked/evidence.json']) refused(load(message), /outside|unsafe|link/i);
  const out = tmp('pin');
  saved(node([LOAD, out, './att/'], { cwd: root }));
  const [pin] = JSON.parse(fs.readFileSync(path.join(out, 'load.json'))).pinned;
  assert.equal(pin.state, 'unsafe-path');
  assert.equal(pin.actualSha256, undefined);
  writeJson(path.join(root, 'package.json'), { scripts: { 'film:preflight': 'node validator.cjs' } });
  fs.writeFileSync(path.join(root, 'validator.cjs'), "require('node:fs').writeFileSync('called', 'yes')");
  saved(node([PREFLIGHT, out], { cwd: root }));
  assert.equal(fs.existsSync(path.join(root, 'called')), false, 'validator ran with an unsafe pin');
  const result = JSON.parse(fs.readFileSync(path.join(out, 'preflight.json')));
  assert.deepEqual([result.declared, result.ok], [true, false]);
  assert.match(result.error, /unsafe-path/);
  link('.', '.archon');
  refused(load('att'), /outside|unsafe|link/i);
  fs.unlinkSync(path.join(root, '.archon'));
  link('.', 'att/run/original.mp4');
  refused(load('att'), /outside|unsafe|link/i);
});

test('file links cannot supply a request, original, validator or cited evidence', t => {
  const root = scratchRepo('file-links');
  const target = path.join(tmp('other'), 'record.json');
  writeJson(target, {});
  const link = rel => fs.symlinkSync(target, path.join(root, rel), 'file');
  try { link('record.json'); } catch (e) {
    if (e.code === 'EPERM') return t.skip('file symlink privilege unavailable');
    throw e;
  }
  refused(save(releaseDir('link'), 'release', release({ authority: 'record.json' }), { cwd: root }), /authority/);
  const a = reviewDir('link', { audio: true });
  refused(save(a.dir, 'review', review({ listening: 'record.json' }, a.all), { cwd: root }), /listening/);
  link('docs/request.json');
  refused(node([LOAD, tmp('out'), 'docs'], { cwd: root }), /outside|unsafe|link/i);
  link('att/run/original.png');
  refused(node([LOAD, tmp('out'), 'att'], { cwd: root }), /outside|unsafe|link/i);
  link('package.json');
  checkBadManifest(root);
});

test('save: linked parents cannot supply owner or listening records', () => {
  const root = tmp('linked-records');
  fs.symlinkSync(records, path.join(root, 'alias'), 'junction');
  refused(save(releaseDir('link'), 'release', release({ authority: 'alias/' + AUTHORITY }), { cwd: root }), /authority/);
  const a = reviewDir('link', { audio: true });
  refused(save(a.dir, 'review', review({ listening: 'alias/reports/clip/attempt-02/listening.json' }, a.all), { cwd: root }), /listening/);
  refused(save(a.dir, 'review', review({ verdict: 'PASS_WITH_DISCLOSURES', listening: 'alias/reports/clip/attempt-02/listening.json' }, a.all), { cwd: root }), /listening/);
});

test('load: ambiguous LFS paths never reach checkout or pull', () => {
  const root = scratchRepo('patterns');
  const spy = path.join(root, 'spy.mjs');
  fs.writeFileSync(spy, `import child from 'node:child_process';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
child.spawnSync = (bin, args) => fs.appendFileSync('calls', JSON.stringify([bin, ...args]));
syncBuiltinESMExports();`);
  for (const name of ['a,b', 'a[bc]', 'a]', '!a', ' a']) {
    fs.writeFileSync(path.join(root, name), 'version https://git-lfs.github.com/spec/v1\n');
    writeJson(path.join(root, 'att/run/request.json'), { pin: { path: name, sha256: 'a'.repeat(64) } });
    const result = node(['--import', pathToFileURL(spy).href, LOAD, tmp('out'), 'att'], { cwd: root });
    assert.equal(fs.existsSync(path.join(root, 'calls')), false, name);
    refused(result, /LFS/);
  }
});

test('grid: first, middle and last pixels come from v:0 despite a larger default track', { skip: !ffmpeg }, () => {
  const root = scratchRepo('tracks');
  ff(['-f', 'lavfi', '-i', 'color=red:s=64x36:r=2:d=1.5', '-f', 'lavfi', '-i', 'color=blue:s=128x72:r=2:d=1.5',
    '-map', '0:v', '-map', '1:v', '-disposition:v:0', '0', '-disposition:v:1', 'default', 'att/run/original.mp4'], root);
  const out = tmp('tracks-out');
  saved(node([LOAD, out, 'att'], { cwd: root }));
  saved(node([GRID, out], { cwd: root }));
  const m = JSON.parse(fs.readFileSync(path.join(out, 'grid/manifest.json')));
  assert.deepEqual(m.grid.map(g => g.index), [0, 1, 2]);
  for (const image of [m.first.path, m.grid[1].sourceImage, m.last.path]) {
    const p = spawnSync('ffmpeg', ['-v', 'error', '-i', image, '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], { windowsHide: true });
    assert.equal(p.status, 0, String(p.stderr));
    assert.ok(p.stdout[0] > 240 && p.stdout[2] < 15, 'expected red v:0 pixels');
    assert.equal(p.stdout.length, 64 * 36 * 3);
  }
});

function checkBadManifest(root) {
  const out = releaseDir('bad-manifest', { preflight: null });
  writeJson(path.join(out, 'load.json'), { request: 'att/run/request.json', pinned: [] });
  saved(node([PREFLIGHT, out], { cwd: root }));
  const rec = JSON.parse(fs.readFileSync(path.join(out, 'preflight.json')));
  refused(saveRelease(out, release()), /preflight/);
  assert.equal(rec.ok, false);
  assert.match(rec.error, /package.json/);
}

test('preflight: malformed, unreadable and invalid declarations block release', () => {
  const root = scratchRepo('manifest');
  const file = path.join(root, 'package.json');
  const badKey = Buffer.from('{"scr\xffpts":{"film:preflight":"node argv.cjs"}}', 'latin1');
  for (const text of [badKey, '{', 'null', '[]', '{"scripts":null}', '{"scripts":{"film:preflight":false}}', '{"scripts":{"film:preflight":"  "}}']) {
    fs.writeFileSync(file, text);
    checkBadManifest(root);
  }
  fs.unlinkSync(file);
  fs.mkdirSync(file);
  checkBadManifest(root);
});
