import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = new URL('../harness/video-creator/skills/shot-previsualization/iteration.mjs', import.meta.url);

test('one contact changes only the selected frames and the trim keeps six speaking poses', async () => {
  const { render } = await import(source);
  const first = render();
  const next = render({ fixed: true }, first);
  assert.deepEqual(next.drawn, [16, 17, 18, 19]);
  assert.equal(first.drawn.length, 24);
  assert.deepEqual(render({ fixed: true, contact: [17, 19] }, first).drawn, [17, 18]);
  for (const [i, frame] of next.frames.entries()) {
    const changed = i >= 8 && i < 12;
    assert.equal(frame === first.frames[i], !changed);
    assert.equal(frame.equals(first.frames[i]), !changed);
  }
  assert.deepEqual(next.caption, { start: 0, end: 0.75, text: 'Ready' });
  assert.deepEqual(next.frames.map(frame => frame[(23 * 160 + 22) * 3] === 0)
    .flatMap((open, i) => open ? [8 + i] : []), [8, 9, 10, 11, 12, 13]);
  for (const key of ['input', 'camera', 'prop', 'scene', 'timing', 'caption']) {
    assert.equal(render({ [key]: 'v2' }, first).drawn.length, 24, key);
  }
  assert.throws(() => render({ contact: [20, 16] }, first), /range/);
});

process.env.NoDefaultCurrentDirectoryInExePath = '1';
const missing = spawnSync('ffmpeg', ['-version']).error?.code === 'ENOENT';
test('a clean comparison mismatch leaves the first draft current and playable',
  { skip: missing && 'FFmpeg unavailable' }, async t => {
    const { exercise, render, decode } = await import(source);
    const dir = mkdtempSync(join(tmpdir(), 'hb-iteration-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const pointer = () => readFileSync(join(dir, 'current.json'), 'utf8');
    let first;
    assert.throws(() => exercise(dir, (options, prior) => {
      if (prior) first = pointer();
      const draft = render(options, prior);
      if (options.fixed && !prior) draft.frames[0][0] ^= 1;
      return draft;
    }), /Replay differs from clean render/);
    assert.equal(pointer(), first);
    assert.ok(decode(join(dir, JSON.parse(first).file)).equals(Buffer.concat(render().frames)));
    t.diagnostic('Scratch bytes retained until cleanup ' + readdirSync(dir)
      .reduce((n, file) => n + statSync(join(dir, file)).size, 0));
  });

test('decoded replay matches clean through both joins and incomplete attempts cannot replace it',
  { skip: missing && 'FFmpeg unavailable' }, async t => {
    const { publish, encode, decode } = await import(source);
    const cwd = mkdtempSync(join(tmpdir(), 'hb-iteration-'));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    if (process.platform === 'win32') writeFileSync(join(cwd, 'ffmpeg.exe'), '');
    const result = spawnSync(process.execPath, [fileURLToPath(source), 'take'], {
      cwd, encoding: 'utf8', windowsHide: true, timeout: 30000,
      env: { ...process.env, NoDefaultCurrentDirectoryInExePath: undefined }
    });
    assert.equal(result.status, 0, result.error?.message ?? result.stderr + result.stdout);
    const dir = join(cwd, 'take');
    const { before, after, clean, shared } = JSON.parse(readFileSync(join(dir, 'comparison.json')));
    t.diagnostic(JSON.stringify({ before, after, shared }));
    assert.equal(before.reused, 0);
    assert.equal(after.reused, 20);
    assert.equal(shared.reused, 0);
    const current = () => JSON.parse(readFileSync(join(dir, 'current.json')));
    assert.equal(current().file, after.file);
    const good = decode(join(dir, after.file));
    assert.ok(good.equals(decode(join(dir, clean.file))));
    assert.ok(!good.equals(decode(join(dir, before.file))));
    const frames = Array.from({ length: 24 }, (_, i) => good.subarray(i * 43200, (i + 1) * 43200));
    function reject(writer, reason) {
      assert.throws(() => publish(dir, frames, writer), reason);
      assert.equal(current().file, after.file);
    }
    reject((id, file) => {
      writeFileSync(file, 'partial');
      throw Error('interrupted');
    }, /interrupted/);
    for (const stale of [false, true]) {
      reject((id, file) => {
        copyFileSync(join(dir, after.file), file);
        if (stale) writeFileSync(file + '.done', after.attempt);
        return 0;
      }, /completion/);
    }
    reject((id, file) => {
      writeFileSync(file, 'invalid');
      writeFileSync(file + '.done', id);
      return 0;
    }, /decode/);
    reject((id, file) => encode(id, file, frames.slice(1)), /frame count/);
    for (const [size, rate, reason] of [['160x90', 16, /clock/], ['90x160', 8, /dimensions/]]) {
      reject((id, file) => {
        const result = spawnSync('ffmpeg', ['-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
          '-s', size, '-framerate', String(rate), '-i', '-', '-c:v', 'libx264rgb',
          '-threads', '1', '-crf', '0', '-preset', 'ultrafast', file], { input: good, timeout: 15000 });
        assert.equal(result.status, 0, result.error?.message ?? String(result.stderr));
        writeFileSync(file + '.done', id);
        return result.status;
      }, reason);
    }
    assert.ok(good.equals(decode(join(dir, current().file))));
    t.diagnostic('Scratch bytes retained until cleanup ' + readdirSync(dir)
      .reduce((n, file) => n + statSync(join(dir, file)).size, 0));
  });
