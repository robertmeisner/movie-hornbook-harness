import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import childProcess, { spawnSync } from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';

const tmp = process.env.HB_TEST_TMP || (fs.existsSync('/dev/shm') ? '/dev/shm' : os.tmpdir());
const cwd = fs.mkdtempSync(path.join(tmp, 'hb-stems-'));
after(() => fs.rmSync(cwd, { recursive: true, force: true }));
process.env.NoDefaultCurrentDirectoryInExePath = '1';
const run = (bin, args) => spawnSync(bin, args, { cwd, encoding: 'utf8', windowsHide: true });
const skip = run('ffmpeg', ['-version']).status !== 0 && 'needs ffmpeg';
const plan = { voice: 'voice.wav', music: 'gap.wav', effects: 'effect.wav', musicPauses: [] };
const pause = end => ({ start: 5, end, reason: 'leave room for the bell' });
const levels = { voice: 'room.wav', music: 'bed.wav', effects: 'loud.wav' };
let writes = 0;
function ff(...args) {
  const r = run('ffmpeg', ['-hide_banner', '-nostdin', ...args]);
  assert.equal(r.status, 0, `${r.error ?? ''} ${r.stdout} ${r.stderr}`);
  return r.stderr;
}
before(() => {
  if (skip) return;
  const tone = '0.2*sin(2*PI*400*t)';
  const gap = 'gte(t,5)*lt(t,6)';
  const speech = 'between(t,1,2)+between(t,2.8,3.8)+between(t,5.8,6.8)';
  const sounds = [
    ['voice', tone], ['gap', `${tone}*(1-${gap})`], ['effect', `${tone}*${gap}`],
    ['dip', `${tone}*(1-0.5*${gap})`], ['mute', '0'], ['stereo', `${tone}|-${tone}`],
    ['room', `${tone}*(${speech})+0.0045*sin(2*PI*120*t)`, 12],
    ['bed', `${tone}*if(lt(t,3.8)+gte(t,5.8),0.125,0.5)`, 12],
    ['loud', tone, 12], ['edges', `${tone}*gte(t,0.5)*lt(t,9.5)`],
    ['short', tone, 7.8, 48000], ['limit', tone, 8.3, 48000], ['over', tone, 8.300021, 48000]
  ];
  ff(...sounds.flatMap(([, expr, duration = 10, rate = 8000]) =>
    ['-f', 'lavfi', '-i', `aevalsrc='${expr}':s=${rate}:d=${duration}`]),
  ...sounds.flatMap(([name], i) => ['-map', `${i}:a`, name + '.wav']));
  fs.writeFileSync(path.join(cwd, 'list.ffconcat'), 'ffconcat version 1.0\nfile voice.wav\n');
  for (const file of fs.readdirSync(cwd)) writes += fs.statSync(path.join(cwd, file)).size;
});

function cli(changes, expected) {
  const data = JSON.stringify({ ...plan, ...changes });
  writes += Buffer.byteLength(data);
  fs.writeFileSync(path.join(cwd, 'plan.json'), data);
  const r = run(process.execPath, [path.join(import.meta.dirname, 'sound-stems.mjs'), 'plan.json']);
  assert.equal(r.status, expected, `${r.error ?? ''} ${r.stdout} ${r.stderr}`);
  return r.stdout + r.stderr;
}

async function check(changes, expected) {
  const { measure } = await import('./sound-stems.mjs');
  const { code, lines } = measure({ ...plan, ...changes }, cwd);
  assert.equal(code, expected, lines.join('\n'));
  return lines.join('\n');
}

test('the mix hides a missing second of music, even with no narration to compare', { skip }, async () => {
  const log = ff('-i', plan.voice, '-i', plan.music, '-i', plan.effects, '-filter_complex',
    'amix=inputs=3,silencedetect=noise=-50dB:d=0.5', '-f', 'null', '-');
  assert.doesNotMatch(log, /silence_start/);
  assert.match(cli({}, 1), /not planned 5\.0-6\.0 s/);
  const out = await check({ voice: null }, 1);
  assert.match(out, /not planned 5\.0-6\.0 s/);
  assert.match(out, /music holes only/);
});

test('subtract only the planned interval and its margins, including at the edges', { skip }, async () => {
  const full = cli({ musicPauses: [pause(6)] }, 0);
  assert.match(full, /hole planned 5\.0-6\.0 s/);
  assert.match(full, /short pause.*no windows/);
  const part = await check({ musicPauses: [pause(5.2)] }, 1);
  assert.deepEqual(part.match(/not planned .*/g), ['not planned 5.45-6.0 s']);
  const edges = await check({ music: 'edges.wav', effects: null }, 1);
  assert.match(edges, /not planned 0\.0-0\.5 s/);
  assert.match(edges, /not planned 9\.5-10\.0 s/);
});

test('a six dB dip and a gap below the chosen duration pass', { skip }, async () => {
  assert.doesNotMatch(await check({ music: 'dip.wav' }, 0), /hole (not )?planned/);
  assert.doesNotMatch(await check({ settings: { holeSeconds: 1.5 } }, 0), /hole (not )?planned/);
});

test('room tone leaves speech, short pauses and long pauses distinct', { skip }, async () => {
  const out = await check({ ...levels, settings: { effectsPauseDb: 9 } }, 0);
  for (const [state, expected, target, effects] of [
    ['speech', 18, 15, 15], ['short pause', 18, 15, 9], ['long pause', 6, 5, 9]
  ]) {
    for (const [stem, db, start] of [['music', expected, target], ['effects', 0, effects]]) {
      const row = out.split('\n').find(line => line.startsWith(`${state} ${stem} `));
      assert.ok(row, out);
      assert.ok(Math.abs(parseFloat(row.slice(state.length + stem.length + 2)) - db) < 1, row);
      assert.ok(row.includes(`starting ${start} dB`), row);
      assert.equal(row.includes('louder'), stem === 'effects', row);
    }
  }
});

test('accept exactly half a second of length difference but reject one more sample', { skip }, async () => {
  const pair = { music: 'short.wav', voice: 'limit.wav', effects: null };
  await check(pair, 0);
  const { measure } = await import('./sound-stems.mjs');
  assert.throws(() => measure({ ...plan, ...pair, voice: 'over.wav' }, cwd), /differ by over 0\.5 s/);
});

test('imported measurement excludes the current directory from Windows FFmpeg lookup', { skip }, async t => {
  const key = 'NoDefaultCurrentDirectoryInExePath';
  const previous = process.env[key];
  const original = childProcess.spawnSync;
  const observed = [];
  const spy = t.mock.method(childProcess, 'spawnSync', (bin, ...args) => {
    if (bin === 'ffmpeg') observed.push(process.env[key]);
    return original(bin, ...args);
  });
  syncBuiltinESMExports();
  try {
    delete process.env[key];
    await check({}, 1);
    assert.deepEqual(observed, ['1', '1', '1']);
  } finally {
    spy.mock.restore();
    syncBuiltinESMExports();
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
});

test('reject a playlist even when its only entry is a local WAV', { skip }, async () => {
  const { measure } = await import('./sound-stems.mjs');
  assert.throws(() => measure({ ...plan, music: 'list.ffconcat' }, cwd), /music.*WAV.*AIFF.*FLAC.*MP3.*AAC/);
});

test('refuse unusable settings, pauses and stems by name', { skip }, async t => {
  assert.match(cli({ settings: { holeSec: 1 } }, 2), /holeSec/);
  const { measure } = await import('./sound-stems.mjs');
  for (const [key, value] of [
    ['music', 'mute.wav'], ['voice', 'mute.wav'], ['effects', 'missing.wav'],
    ['music', '../outside.wav'], ['effects', undefined], ['voice', 'room.wav'],
    ['effects', 'stereo.wav'], ['musicPauses', [pause(4)]], ['musicPauses', [pause('6')]],
    ['musicPauses', [{ ...pause(6), reason: ' ' }]], ['settings', { holeSeconds: 0 }]
  ]) assert.throws(() => measure({ ...plan, [key]: value }, cwd), new RegExp(key));
  t.diagnostic(`Fixture and plan writes: ${writes} bytes`);
});
