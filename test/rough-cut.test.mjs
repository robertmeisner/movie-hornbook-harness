import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../harness/video-creator/skills/edit-and-conform/rough-cut.mjs', import.meta.url));
const missing = ['ffmpeg', 'ffprobe'].find(tool => spawnSync(tool, ['-version']).error?.code === 'ENOENT');

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // these tests start FFmpeg in the same folder as the tool

function workspace(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'rough cut-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true }));
  mkdirSync(join(cwd, 'plans'));
  // Windows looks in this folder first. The tool must start the installed programs all the same.
  if (process.platform === 'win32') for (const name of ['ffmpeg.exe', 'ffprobe.exe']) copyFileSync(join(process.env.SystemRoot, 'System32', 'whoami.exe'), join(cwd, name));
  const save = (name, cuts) => writeFileSync(join(cwd, name), JSON.stringify({ cuts }));
  function run(args, failure) {
    const { status, stderr, stdout } = spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8',
      env: { ...process.env, NoDefaultCurrentDirectoryInExePath: undefined } });
    if (failure) {
      assert.equal(status, 1, stderr + stdout);
      assert.match(stderr, failure);
      assert.equal(stdout, '');
      return;
    }
    assert.equal(status, 0, stderr + stdout);
    return JSON.parse(stdout);
  }
  function clip(id, color, rate = 24, extra = []) {
    const file = id + '.mp4';
    execFileSync('ffmpeg', ['-v', 'error', '-n', '-f', 'lavfi', '-i', 'color=' + color + ':s=64x48:r=' + rate,
      '-f', 'lavfi', '-i', 'sine', '-t', '0.5', '-c:v', 'libx264', '-threads', '1', '-c:a', 'aac', ...extra, file], { cwd });
    const sha256 = createHash('sha256').update(readFileSync(join(cwd, file))).digest('hex');
    return { id, file: '../' + file, sha256, in: 1, out: 5, why: 'Keep the pause.' };
  }
  return { cwd, save, run, clip };
}

test('bad plans and external media fail before rendering', t => {
  const { save, run } = workspace(t);
  const cut = { id: 'one', file: 'missing.mp4', sha256: 'a'.repeat(64), in: 0, out: 4, why: 'Action.' };
  for (const [cuts, error] of [
    [[], /cuts/i], [[cut, cut], /duplicate/i], [[{ ...cut, out: 0 }], /range/i],
    [[{ ...cut, in: 0.1 }], /range/i], [[{ ...cut, why: ' ' }], /why/i],
    [[{ ...cut, file: 'https://example.invalid/a.mp4' }], /relative/i],
    [[{ ...cut, file: '//server/share/x.mp4' }], /relative/i],
    [[{ ...cut, sha256: 'x' }], /sha256/i], [[cut], /file/i]
  ]) {
    save('plan.json', cuts);
    run(['plan.json'], error);
  }
  run(['plan.json', '--preview'], /option/i);
  run(['plan.json', '--preview', 'a', '--preview', 'b'], /option/i);
});

const media = { skip: missing && (missing + ' unavailable') };
test('two actual sources render in order and report revisions separately from ripple shifts', media, t => {
  const { cwd, save, run, clip } = workspace(t);
  const red = clip('red', 'red'), blue = clip('blue', 'blue');
  const end = { ...red, id: 'end', in: 5, out: 7 };
  save('plans/a.json', [red, blue, end]);
  save('plans/b.json', [{ ...red, out: 4, why: 'Earlier cut.' }, blue, end]);
  const args = ['plans/b.json', '--preview', 'new edit', '--compare', 'plans/a.json'];
  const report = run(args);
  assert.deepEqual(report.comparison, { added: [], removed: [], reordered: [], shifted: ['blue', 'end'],
    changed: [{ id: 'red', fields: ['out', 'why'] }] });
  assert.equal(report.frames, 9);
  assert.deepEqual(report.cuts[1], { ...blue, start: 3, end: 7 });
  assert.deepEqual(report.preview, { file: 'preview.mp4', silent: true });
  const result = join(cwd, 'new edit', 'preview.mp4');
  assert.deepEqual(JSON.parse(readFileSync(join(cwd, 'new edit', 'review.json'))), report);
  const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries',
    'stream=codec_type,width,height,nb_frames,r_frame_rate', '-of', 'json', result])).streams;
  assert.deepEqual(streams, [{ codec_type: 'video', width: 64, height: 48, nb_frames: '9', r_frame_rate: '24/1' }]);
  const pixels = execFileSync('ffmpeg', ['-v', 'error', '-i', result, '-vf', 'scale=1:1', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-']);
  assert.equal(Array.from({ length: 9 }, (_, i) => pixels[i*3] > pixels[i*3+2] ? 'R' : 'B').join(''), 'RRRBBBBRR');
  run(args, /folder/i);
  run(['plans/b.json', '--preview', 'plans/../red.mp4'], /folder/i);
  save('plans/c.json', [blue, red, { ...end, id: 'new' }]);
  const diff = run(['plans/c.json', '--compare', 'plans/a.json']).comparison;
  assert.deepEqual(diff.added, ['new']);
  assert.deepEqual(diff.removed, ['end']);
  assert.deepEqual(diff.reordered.sort(), ['blue', 'red']);
});

test('reject stale aliases, bad footage, VFR, rotation, mixed clocks and oversized cuts', media, t => {
  const { cwd, save, run, clip } = workspace(t);
  const a = clip('a', 'red', 25), b = clip('b', 'green');
  save('plans/a.json', [a]);
  assert.equal(run(['plans/a.json', '--preview', '25fps']).fps, 25);
  save('plans/other-rate.json', [b]);
  run(['plans/a.json', '--compare', 'plans/other-rate.json'], /rate/i);
  const fractional = clip('ntsc', 'yellow', '30000/1001');
  save('plans/fractional.json', [fractional, { ...fractional, id: 'repeat', in: 6, out: 9 }]);
  const result = run(['plans/fractional.json', '--preview', 'ntsc']);
  assert.equal(result.rate, '30000/1001');
  assert.equal(result.frames, 7);
  const alternate = clip('other', 'green', 25, ['-video_track_timescale', '25000']);
  const vfr = clip('vfr', 'blue', 24, ['-vf', 'select=not(eq(n\\,4))', '-fps_mode', 'vfr']);
  execFileSync('ffmpeg', ['-v', 'error', '-display_rotation', '90', '-i', 'a.mp4', '-c', 'copy', 'rotated.mp4'], { cwd });
  const local = file => ({ ...a, file: '../' + file, sha256: createHash('sha256').update(readFileSync(join(cwd, file))).digest('hex') });
  writeFileSync(join(cwd, 'bad.mp4'), 'not a video');
  for (const [cuts, error] of [
    [[a, b], /match|incompatible/i], [[a, alternate], /match|incompatible/i], [[{ ...a, out: 100 }], /range/i],
    [[a, { ...a, id: 'alias', file: '.././a.mp4', sha256: b.sha256 }], /sha256/i],
    [[vfr], /clock|rate/i], [[local('rotated.mp4')], /rotat/i], [[local('bad.mp4')], /ffprobe/i]
  ]) {
    save('plans/b.json', cuts);
    run(['plans/b.json'], error);
  }
  save('plans/b.json', [{ ...a, sha256: b.sha256 }]);
  run(['plans/a.json', '--compare', 'plans/b.json'], /sha256/i);
});
