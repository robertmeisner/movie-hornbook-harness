// The film tools with long work let other programs on the computer go first. No case needs FFmpeg.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const harness = fileURLToPath(new URL('../harness/video-creator/', import.meta.url));
const root = mkdtempSync(join(process.env.HB_TEST_TMP || tmpdir(), 'hb-give-way-'));
after(() => rmSync(root, { recursive: true, force: true }));

const save = (name, value) => {
  mkdirSync(dirname(join(root, name)), { recursive: true });
  writeFileSync(join(root, name), typeof value === 'string' ? value : JSON.stringify(value));
};
const sha = text => createHash('sha256').update(text).digest('hex');

// The stand-in reports the priority at each write and at each start of a program. It answers every FFmpeg call with a
// failure, which ends the tool or its current measurement. A computer that is full holds back what really runs at a low
// priority, for minutes at worst. So the priority is only a number here, and one case below asks the real system.
const spy = setup => `import child from 'node:child_process';
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import os from 'node:os';
const { spawnSync } = child, { writeFileSync } = fs;
const report = () => fs.writeSync(1, 'own ' + os.getPriority() + '\\n');
fs.writeFileSync = (...args) => { report(); return writeFileSync(...args); };
child.spawnSync = () => { report(); return { status: 1, stdout: '', stderr: 'stand-in' }; };
child.spawn = (bin, args) => {
  if (bin !== 'ffmpeg' || !args.includes('rawvideo')) throw Error('unexpected decode');
  report();
  throw Error('stand-in decode');
};
${setup}
syncBuiltinESMExports();
`;
const starts = priority => `let priority = ${priority}; os.getPriority = () => priority; os.setPriority = value => { priority = value; };`;
save('normal.mjs', spy(starts(0)));
save('lowest.mjs', spy(starts(19)));
save('refused.mjs', spy("os.getPriority = () => 0; os.setPriority = () => { throw Error('EACCES'); };"));
// Here the tool starts Node instead of FFmpeg.
save('real.mjs', spy(`child.spawnSync = () => {
  report();
  spawnSync(process.execPath, ['-p', "'started ' + os.getPriority()"], { stdio: 'inherit', windowsHide: true });
  return { status: 1, stdout: '', stderr: 'stand-in' };
};`));

save('film.mp4', 'a film');
save('grid/load.json', { originals: [{ path: 'film.mp4' }] });
save('frames/load.json', { kind: 'recording', originals: [{ path: 'film.mp4' }] });
save('sound/load.json', { originals: [{ path: 'film.mp4' }] });
save('sound/grid/probe.json', { streams: [{ codec_type: 'audio' }] });
const edl = 'edit_id,track,source_sha256,source_in_sec,source_out_sec,edit_in_sec,edit_out_sec\none,V1,' + sha('a film') + ',0,1,0,1\n';
save('edl.csv', edl);
save('joins/load.json', { kind: 'cut', pinned: [{ pointer: '/edl', path: 'edl.csv', state: 'match', sha256: sha(edl) },
  { pointer: '/sources/0', path: 'film.mp4', state: 'match', sha256: sha('a film') }] });
save('joins/grid/manifest.json', { kind: 'video', source: { path: 'film.mp4' } });
save('joins/grid/native-pts.json', { frames: [{ best_effort_timestamp_time: '0' }, { best_effort_timestamp_time: '1' }] });
save('joins/grid/probe.json', { streams: [{ codec_type: 'video' }] });
const film = { path: 'film.mp4', sha256: sha('a film') };
const list = { path: 'edl.csv', sha256: sha(edl) };
save('changes/load.json', { kind: 'cut', pinned: [{ pointer: '/edl', ...list, state: 'match' }] });
save('changes/joins.json', { film, edl: list, joins: [] });
save('changes/grid/manifest.json', { source: film, nativeFrameCount: 2 });
save('changes/grid/native-pts.json', { frames: [{ best_effort_timestamp_time: '0' }, { best_effort_timestamp_time: '1' }] });
save('music.wav', 'music');
save('plan.json', { music: 'music.wav', voice: null, effects: null, musicPauses: [] });
save('shots/frame.rgb', 'rgb');
save('shots/previs.json', { width: 1, height: 1, frames: 1, fps: 24, shots: [{ id: 'a', frames: 1 }], source: { path: 'frame.rgb' } });
save('cuts.json', { cuts: [{ id: 'one', file: 'film.mp4', sha256: sha('a film'), in: 0, out: 1, why: 'Test.' }] });
save('reel.json', [{ seconds: 1, title: 'Test.' }]);

const local = out => ['workflows/film-local/run.mjs', 'film-previs', 'shots', out];
const frames = ['workflows/film-output-review/frames.mjs', 'frames'];
const roughCut = ['skills/edit-and-conform/rough-cut.mjs', 'cuts.json'];
const reel = ['skills/shot-previsualization/reel.mjs', 'reel.json', 'reel.mp4'];
function work([tool, ...args], standIn) {
  const { status, stdout, stderr } = spawnSync(process.execPath, ['--import', pathToFileURL(join(root, standIn)).href, join(harness, tool), ...args],
    { cwd: root, encoding: 'utf8', windowsHide: true, env: { ...process.env, TEMP: root, TMP: root, TMPDIR: root } });
  const read = who => [...stdout.matchAll(RegExp('^' + who + ' (-?\\d+)$', 'gm'))].map(match => Number(match[1]));
  const own = read('own');
  assert.ok(own.length, tool + ' did no work: ' + stderr);
  return { status, stderr, own, started: read('started') };
}

for (const command of [
  ['workflows/film-output-review/grid.mjs', 'grid'],
  frames,
  ['workflows/film-output-review/sound.mjs', 'sound'],
  ['workflows/film-cut-review/joins.mjs', 'joins'],
  ['workflows/film-cut-review/changes.mjs', 'changes'],
  ['workflows/sound-stems.mjs', 'plan.json'],
  local('normal'), roughCut, reel,
]) {
  test(command[0] + ' works at a low priority', () => {
    const { own, stderr } = work(command, 'normal.mjs');
    if (command[1] === 'changes') assert.match(stderr, /stand-in decode/);
    if (command[1] === 'plan.json') assert.match(stderr, /stand-in/);
    assert.ok(own.every(priority => priority === 10), 'priorities ' + own);
  });
}

test('the system gives the tool and the program it starts the low priority', () => {
  const { own, started } = work(frames, 'real.mjs');
  assert.equal(started.length, 1);
  // The checks themselves may run at a lower priority still.
  assert.ok([...own, ...started].every(priority => priority >= 10), 'priorities ' + [...own, ...started]);
});

// One row for each place that holds the statement.
test('a tool that starts at a lower priority keeps it', () => {
  for (const command of [local('lowest'), roughCut, reel]) {
    const { own } = work(command, 'lowest.mjs');
    assert.ok(own.every(priority => priority === 19), command[0] + ': ' + own);
  }
});

test('a tool whose change of priority is refused goes on with its work', () => {
  const { status, stderr } = work(local('refused'), 'refused.mjs');
  assert.equal(status, 0, stderr);
  assert.ok(existsSync(join(root, 'refused', 'report.json')));
  // These two get as far as FFmpeg, which the stand-in replaces.
  for (const command of [roughCut, reel]) assert.match(work(command, 'refused.mjs').stderr, /stand-in/, command[0]);
});
