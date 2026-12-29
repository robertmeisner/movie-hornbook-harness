import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const tmp = process.env.HB_TEST_TMP || (fs.existsSync('/dev/shm') ? '/dev/shm' : os.tmpdir());
const cwd = fs.mkdtempSync(path.join(tmp, 'hb-sound-'));
after(() => fs.rmSync(cwd, { recursive: true, force: true }));
const write = (name, data) => fs.writeFileSync(path.join(cwd, name), JSON.stringify(data));
const run = (bin, args, options) => spawnSync(bin, args, { cwd, encoding: 'utf8', ...options });
function ok(r) {
  assert.equal(r.status, 0, `${r.error ?? ''} ${r.stdout} ${r.stderr}`);
  return r.stdout;
}
const skip = ['ffmpeg', 'ffprobe'].some(bin => run(bin, ['-version']).status !== 0) && 'needs ffmpeg and ffprobe';
const probe = file => JSON.parse(ok(run('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file])));
const sound = path.join(import.meta.dirname, 'sound.mjs');
function measure(dir, file, model, metadata = probe(file)) {
  fs.mkdirSync(path.join(cwd, dir, 'grid'), { recursive: true });
  write(`${dir}/load.json`, { originals: [{ path: file }] });
  write(`${dir}/grid/probe.json`, metadata);
  ok(run(process.execPath, [sound, dir], { env: { ...process.env, FILM_WHISPER_MODEL: model } }));
  return JSON.parse(fs.readFileSync(path.join(cwd, dir, 'sound/report.json')));
}
let report;
function planted() {
  if (!fs.existsSync(path.join(cwd, 'tone.mov'))) {
    ok(run('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=size=32x32:rate=1:duration=6',
      '-f', 'lavfi', '-i', 'aevalsrc=sin(2*PI*440*t)*if(lt(t\\,2)\\,0.5\\,if(lt(t\\,4)\\,0\\,2)):s=48000:d=6',
      '-c:a', 'pcm_s16le', 'tone.mov', '-an', 'mute.mov']));
  }
  return report ??= measure('default', 'tone.mov');
}
function faults(r) {
  assert.equal(r.silences.length, 1);
  const [gap] = r.silences;
  assert.ok(Math.abs(gap.start - 2) < .05 && Math.abs(gap.end - 4) < .05 && Math.abs(gap.duration - 2) < .05);
  assert.ok(r.clipping.windows.length > 0);
  for (const w of r.clipping.windows) assert.ok(w.start >= 4 && w.end <= 6 && w.end - w.start === .5 && w.samples > 0);
}
test('planted faults', { skip }, () => faults(planted()));
test('trailing silence ends at EOF; a missing original records failures without stopping review', { skip }, () => {
  ok(run('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=d=1:r=48000', '-c:a', 'pcm_s16le', 'gap.mov']));
  const r = measure('gap', 'gap.mov');
  assert.deepEqual(r.silences, [{ start: 0, end: 1, duration: 1 }]);
  const failed = measure('missing', 'gone.mov', undefined, probe('gap.mov'));
  assert.deepEqual(failed.pictures, []);
  for (const key of ['loudness', 'silences', 'clipping', 'waveform', 'spectrogram']) {
    assert.equal(failed[key].status, 'failed');
    assert.ok(failed[key].error);
  }
});
test('pictures only for audio', { skip }, () => {
  assert.deepEqual(planted().pictures, ['sound/waveform.png', 'sound/spectrogram.png']);
  for (const file of report.pictures) assert.equal(probe(`default/${file}`).streams[0].codec_name, 'png');
  assert.equal(measure('silent', 'mute.mov').audio, false);
  assert.deepEqual(fs.readdirSync(path.join(cwd, 'silent/sound')), ['report.json']);
  assert.notEqual(run(process.execPath, [sound, 'silent']).status, 0);
});
test('settings and transcript', { skip }, () => {
  const r = planted();
  assert.deepEqual(r.targets, { integratedLufs: 'no project target', truePeakDbtp: 'no project target' });
  assert.equal(r.transcript.status, 'not run');
  assert.match(r.transcript.reason, /FILM_WHISPER_MODEL/);
  assert.ok(!JSON.stringify(r.calls).includes('whisper'));
  write('film-sound.json', { integratedLufs: -14, truePeakDbtp: -1, silenceSeconds: 3 });
  try {
    const s = measure('configured', 'tone.mov');
    assert.ok(s.integratedLufs > -13 && s.truePeakDbtp > -1);
    assert.deepEqual(s.targets.integratedLufs, { target: -14, measured: s.integratedLufs, status: 'above' });
    assert.deepEqual(s.targets.truePeakDbtp, { target: -1, measured: s.truePeakDbtp, status: 'over' });
    assert.deepEqual(s.silences, []);
  } finally { fs.unlinkSync(path.join(cwd, 'film-sound.json')); }
});
test('linked sound settings cannot supply targets or change silence detection', { skip }, t => {
  const defaults = planted();
  write('other.json', { integratedLufs: -27, silenceSeconds: 3 });
  const link = path.join(cwd, 'film-sound.json');
  try {
    fs.symlinkSync('other.json', link, 'file');
  } catch (e) {
    if (['EPERM', 'ENOSYS', 'ENOTSUP', 'EOPNOTSUPP'].includes(e.code)) return t.skip('file links unavailable');
    throw e;
  }
  try {
    const r = measure('linked', 'tone.mov');
    assert.equal(r.settings.status, 'failed');
    assert.match(r.settings.error, /film-sound\.json/);
    assert.deepEqual(r.targets, defaults.targets);
    assert.deepEqual(r.silences, defaults.silences);
    fs.unlinkSync(path.join(cwd, 'other.json'));
    assert.equal(measure('dangling', 'tone.mov').settings.status, 'failed');
  } finally { fs.unlinkSync(link); }
});
test('settings and transcript: bad local model', { skip }, t => {
  if (!/\bwhisper\b/.test(ok(run('ffmpeg', ['-hide_banner', '-filters'])))) return t.skip('ffmpeg lacks whisper');
  planted();
  write('bad model.bin', 'not a model');
  const r = measure('invalid', 'tone.mov', path.join(cwd, 'bad model.bin'));
  assert.equal(r.transcript.status, 'failed');
  assert.match(r.transcript.error, /bad magic|failed to load.*model|invalid model/i);
  assert.equal(r.integratedLufs, report.integratedLufs);
  faults(r);
});
test('save requires each available sound picture', () => {
  fs.mkdirSync(path.join(cwd, 'grid'));
  fs.mkdirSync(path.join(cwd, 'sound'));
  write('grid/manifest.json', { sheets: [], first: { path: 'first' }, last: { path: 'last' } });
  const pictures = ['sound/waveform.png', 'sound/spectrogram.png'];
  write('sound/report.json', { audio: true, pictures });
  const save = viewed => run(process.execPath, [path.join(import.meta.dirname, 'save.mjs'), '.', 'review'], {
    input: JSON.stringify({ verdict: 'PASS_WITH_DISCLOSURES', imagesViewed: true, framesViewed: ['first', 'last', ...viewed],
      findings: [], criteria: [], denseChecks: [], unheard: ['voice'], unwatched: [], jev: [], listening: '' }),
  });
  for (const picture of pictures) {
    const r = save(pictures.filter(p => p !== picture));
    assert.equal(r.status, 1);
    assert.ok(r.stderr.includes(picture));
  }
  ok(save(pictures));
  fs.unlinkSync(path.join(cwd, 'review.json'));
  write('sound/report.json', { audio: true, pictures: pictures.slice(1) });
  ok(save(pictures.slice(1)));
});
