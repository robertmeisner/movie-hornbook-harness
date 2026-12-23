import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import { preview } from '../harness/video-creator/skills/shot-previsualization/previs-guide.mjs';

const shot = {
  shot: 'Door', reference: 'Clip B', range: [0, 3.5],
  keep: 'Knock before opening. Say exactly “Who is it?”',
  exclude: 'Ignore guide colours and scratch sound.',
  camera: { cue: 'Stay outside.', detail: 'Start on the brass handle.' },
  motion: { cue: 'Lift the latch.', detail: 'Use the left thumb.' },
  timing: { cue: 'Pause for the reply.', detail: 'Hold for one breath.' }
};

test('a new shot defaults to guided and retains essential instructions at every level', () => {
  const results = ['loose', 'guided', 'close'].map(level => preview(shot, ['--level', level]));
  assert.deepEqual(preview(shot), results[1]);
  for (const [i, result] of results.entries()) {
    assert.equal(result.status, 'draft');
    for (const text of ['Clip B', '0–3.5', shot.keep, shot.exclude]) assert.ok(result.prompt.includes(text));
    for (const axis of ['camera', 'motion', 'timing']) {
      assert.equal(result.prompt.includes(shot[axis].cue), i >= 1);
      assert.equal(result.prompt.includes(shot[axis].detail), i === 2);
    }
  }
});

test('one shot can keep the movement close while changing only the camera', () => {
  const plan = { ...shot, level: 'loose', overrides: { motion: 'close', timing: 'guided' } };
  const saved = structuredClone(plan);
  const old = preview(plan);
  const changed = preview(plan, ['--camera', 'close']);
  assert.deepEqual(changed.levels, { camera: 'close', motion: 'close', timing: 'guided' });
  assert.ok(changed.prompt.includes(shot.camera.detail));
  const others = x => x.prompt.split('\n').filter(line => !line.startsWith('Camera:'));
  assert.deepEqual(others(old), others(changed));
  assert.deepEqual(plan, saved);
  assert.deepEqual(preview(plan, ['--level', 'guided', '--motion', 'inherit']).levels,
    { camera: 'guided', motion: 'guided', timing: 'guided' });
});

test('missing constraints, bad windows, ambiguous options and unknown controls fail locally', () => {
  for (const invalid of [null, [], { ...shot, keep: ' ' }, { ...shot, exclude: null }, { ...shot, level: null },
    { ...shot, level: 'strict' }, { ...shot, reference: '' }, { ...shot, range: [2, 1] }, { ...shot, range: [-1, 0] },
    { ...shot, range: [0, Infinity] }, { ...shot, camera: {} }, { ...shot, overrides: { action: 'close' } },
    { ...shot, overrides: { motion: 'hard' } }, { ...shot, overrids: {} }]) assert.throws(() => preview(invalid));
  for (const args of [['--zoom', 'loose'], ['--level'], ['--level', 'inherit'], ['--motion', 'high'],
    ['--camera', 'guided', '--camera', 'loose']]) assert.throws(() => preview(shot, args));
});

test('the installed example supports a mixed direction with no provider settings', () => {
  const demo = new URL('../harness/video-creator/skills/shot-previsualization/lever.json', import.meta.url);
  const input = JSON.parse(readFileSync(demo, 'utf8'));
  const r = preview(input, ['--camera', 'loose', '--motion', 'close']);
  assert.deepEqual(r.levels, { camera: 'loose', motion: 'close', timing: 'guided' });
  assert.ok(r.prompt.includes(input.motion.detail));
  assert.ok(!r.prompt.includes(input.camera.cue));
  assert.deepEqual(Object.keys(r).sort(), ['levels', 'prompt', 'shot', 'status']);
});

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'previs-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, 'scene', 'guides');
  mkdirSync(folder, { recursive: true });
  const manifest = join(folder, 'inputs.json');
  const script = fileURLToPath(new URL('../harness/video-creator/skills/shot-previsualization/previs-guide.mjs', import.meta.url));
  const draft = join(root, 'shot.json');
  writeFileSync(draft, JSON.stringify(shot));
  function media(file, data = file) {
    writeFileSync(join(folder, file), data);
    return { file, sha256: createHash('sha256').update(data).digest('hex') };
  }
  const inputs = {};
  for (const key of ['loose', 'guided', 'close']) {
    inputs[key] = { video: media('../../' + key + '.mp4'), images: [], exclude: 'Ignore ' + key + ' artwork.' };
  }
  inputs.close.images.push(media('door.png'), media('handle.png'));
  writeFileSync(manifest, JSON.stringify(inputs));
  const cli = (...args) => execFileSync(process.execPath, [script, draft, ...args], { encoding: 'utf8' });
  return { manifest, inputs, media, cli };
}

test('CLI separates wording from verified local media and preserves image order', t => {
  const { cli, manifest, inputs } = fixture(t);
  assert.match(cli(), /wording only/i);
  const output = JSON.parse(cli('--motion', 'loose', '--inputs', manifest, '--level', 'close'));
  assert.equal(output.status, 'draft');
  assert.equal(output.level, 'close');
  assert.equal(output.levels.motion, 'loose');
  assert.deepEqual(output.video, inputs.close.video);
  assert.deepEqual(output.images, inputs.close.images);
  assert.ok(output.prompt.includes(inputs.close.exclude));
  assert.ok(!output.prompt.includes(shot.exclude));
  assert.ok(output.prompt.includes(shot.keep) && output.prompt.includes('Clip B (0–3.5 s)'));
  assert.doesNotMatch(output.prompt, /\.mp4|\.png/);
});

test('base alone selects media, even when every axis overrides it', t => {
  const { manifest, inputs } = fixture(t);
  const options = ['--inputs', manifest, '--camera', 'close', '--motion', 'close', '--timing', 'close'];
  assert.deepEqual(preview(shot, options).video, inputs.guided.video);
  assert.deepEqual(preview({ ...shot, level: 'loose' }, options).video, inputs.loose.video);
});

test('reject incomplete, duplicate, remote and changed inputs even outside the selected level', t => {
  const { manifest, inputs, media } = fixture(t);
  const check = () => preview(shot, ['--inputs', manifest]);
  for (const [change, error] of [
    [m => delete m.close, /close/],
    [m => m.extra = {}, /extra/],
    [m => m.close.video = media('copy.mp4', '../../loose.mp4'), /distinct/],
    [m => m.loose.video.file = 'missing.mp4', /loose/],
    [m => m.close.images[0].file = '.', /regular/],
    [m => m.loose.video = media('empty.mp4', ''), /empty/],
    [m => m.close.video.sha256 = 'bogus', /sha256/i],
    [m => m.close.images[1].file = 'https://host/file', /relative/],
    [m => m.loose.video.file = '//host/share/file', /relative/],
    [m => m.loose.video.sha256 = '0'.repeat(64), /mismatch/i],
    [m => m.close.images[0].sha256 = '1'.repeat(64), /mismatch/i],
    [m => m.close.exclude = '', /exclude/],
    [m => m.close.images = null, /images/]
  ]) {
    const copy = structuredClone(inputs);
    change(copy);
    writeFileSync(manifest, JSON.stringify(copy));
    assert.throws(check, error);
  }
});

const scenes = [{ end: 3, action: 'Knock twice.' }, { end: 6.5, action: 'Open the door.' }];

test('all nine combinations select detail and choreography independently', t => {
  const { manifest, inputs } = fixture(t);
  const names = { wireframe: inputs.loose, shaded: inputs.guided, rich: inputs.close };
  const options = ['--inputs', manifest];
  const before = ['loose', 'guided', 'close'].map(key => preview(shot, [...options, '--level', key]));
  names.wireframe = { ...inputs.loose, looseExclude: inputs.loose.exclude, exclude: 'Ignore the lines.' };
  writeFileSync(manifest, JSON.stringify(names));
  assert.equal(preview(shot, options).detail, 'shaded');
  assert.equal(preview(shot, options).choreography, 'guided');
  for (const [i, detail] of Object.keys(names).entries()) {
    for (const [j, choreography] of ['loose', 'guided', 'close'].entries()) {
      const r = preview(shot, [...options, '--detail', detail, '--choreography', choreography]);
      assert.equal(r.detail, detail);
      assert.equal(r.choreography, choreography);
      assert.deepEqual(r.video, names[detail].video);
      assert.deepEqual(r.images, names[detail].images);
      assert.deepEqual(r.levels, before[j].levels);
      assert.ok(r.prompt.includes(names[detail].looseExclude && j === 0 ? inputs.loose.exclude : names[detail].exclude));
      if (i === j) assert.equal(r.prompt, before[j].prompt);
    }
  }
  const loose = [...options, '--level', 'loose'];
  assert.ok(preview(shot, [...loose, '--camera', 'guided']).prompt.includes(names.wireframe.exclude));
  assert.ok(preview({ ...shot, scenes }, loose).prompt.includes(names.wireframe.exclude));
  writeFileSync(manifest, JSON.stringify({ ...names, close: inputs.close }));
  assert.throws(() => preview(shot, options), /inputs/);
  names.wireframe.looseExclude = '';
  writeFileSync(manifest, JSON.stringify(names));
  assert.throws(() => preview(shot, options), /looseExclude/);
});

test('independent controls outrank paired presets and preserve axis overrides', t => {
  const { manifest, inputs } = fixture(t);
  const plan = { ...shot, detail: 'wireframe', choreography: 'close', overrides: { motion: 'guided' } };
  const options = ['--inputs', manifest, '--level', 'guided'];
  const saved = preview(plan, options);
  assert.deepEqual(saved.video, inputs.loose.video);
  assert.deepEqual(saved.levels, { camera: 'close', motion: 'guided', timing: 'close' });
  const changed = preview(plan, ['--detail', 'rich', '--choreography', 'loose', ...options, '--motion', 'inherit']);
  assert.deepEqual(changed.video, inputs.close.video);
  assert.deepEqual(changed.levels, { camera: 'loose', motion: 'loose', timing: 'loose' });
  assert.deepEqual(preview(shot, ['--choreography', 'close']), preview(shot, ['--level', 'close']));
  assert.throws(() => preview(plan), /inputs/);
  assert.throws(() => preview(shot, ['--detail', 'rich']), /inputs/);
  assert.throws(() => preview(shot, [...options, '--detail', 'close']), /wireframe/);
  assert.throws(() => preview(shot, ['--choreography', 'rich']), /guided/);
});

test('fixed output windows retain actions and replace flexible timing independently of source range', () => {
  for (const timing of ['loose', 'guided', 'close']) {
    const { prompt } = preview({ ...shot, scenes }, ['--timing', timing]);
    assert.ok(prompt.includes('Clip B (0–3.5 s)'));
    assert.ok(prompt.endsWith('0–3 s: Knock twice.\n3–6.5 s: Open the door.'));
    assert.ok(!prompt.includes(shot.timing.detail) && !prompt.includes(shot.timing.cue));
    assert.doesNotMatch(prompt, /find its own rhythm/);
  }
  for (const invalid of [null, [], {}, [null], [...scenes, scenes[0]], [scenes[0], scenes[0]],
    ...[0, -1, '2', Infinity, NaN].map(end => [{ end, action: 'Open.' }]),
    [{ end: 2, action: ' ' }], [{ end: 2, action: 'Open.\nClose.' }], [{ ...scenes[0], start: 5 }]]) {
    assert.throws(() => preview({ ...shot, scenes: invalid }), /scene/);
  }
});

test('standalone lighthouse prompts match the offline selector and the three submitted drafts', () => {
  const folder = new URL('../docs/harbour/guidance/', import.meta.url);
  const read = file => readFileSync(new URL(file, folder), 'utf8');
  const browser = {};
  runInNewContext(read('directions.js'), browser);
  const render = browser.lighthousePrompt;
  const plan = JSON.parse(read('shot.json'));
  const manifest = fileURLToPath(new URL('inputs.json', folder));
  const sent = { wireframe: 'loose', shaded: 'guided', rich: 'close' };
  for (const detail of Object.keys(sent)) {
    for (const choreography of Object.values(sent)) {
      const options = ['--inputs', manifest, '--detail', detail, '--choreography', choreography];
      const draft = render(detail, choreography, null);
      assert.equal(draft, preview(plan, options).prompt);
      assert.equal(render(detail, choreography), draft);
      if (sent[detail] === choreography) assert.equal(draft, read(choreography + '.txt').replaceAll('\r\n', '\n').trimEnd());
      for (const cut of [2, 2.75, 3.5]) {
        const scenes = [
          { end: cut, action: 'The red boat pitches alone in open water.' },
          { end: 5, action: 'The keeper grips and pulls the lever. Only then does the beam appear.' }
        ];
        assert.equal(render(detail, choreography, cut), preview({ ...plan, scenes }, options).prompt);
      }
    }
  }
  for (const cut of [1.75, 2.1, 3.75, '3', NaN]) assert.throws(() => render('rich', 'close', cut));
  assert.throws(() => render('close', 'close'));
  assert.throws(() => render('rich', 'rich'));
});
