import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const workflows = new URL('../harness/video-creator/workflows/', import.meta.url);

test('preflight warns about generated frames independently of the project validator', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-pictures-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const write = (name, value) => fs.writeFileSync(path.join(cwd, name), JSON.stringify(value));
  const run = (script, ...args) => execFileSync(process.execPath,
    [fileURLToPath(new URL(script, workflows)), 'out', ...args], { cwd, windowsHide: true });
  const pin = name => {
    fs.writeFileSync(path.join(cwd, name), name);
    return { path: name, sha256: createHash('sha256').update(name).digest('hex') };
  };
  fs.mkdirSync(path.join(cwd, 'shot'));
  const inputs = [pin('frame.png'), pin('art.png')];
  const frame = { pin: '/inputs/0', role: 'continuity', source: 'take 2 frame 18',
    generations: 2, width: 640, height: 480, transforms: ['crop', 'warm grade'] };
  const art = { ...frame, pin: '/inputs/1', source: 'approved portrait', generations: 0, transforms: [] };
  function check(referencePictures, extra = {}) {
    write('shot/request.json', { inputs, referencePictures, ...extra });
    run('film-output-review/load.mjs', 'shot');
    run('film-request-preflight/preflight.mjs');
    return JSON.parse(fs.readFileSync(path.join(cwd, 'out/preflight.json')));
  }

  const bare = check([frame]);
  assert.match(bare.referencePictures?.warning ?? '', /all declared pictures.*generated clips/i);
  assert.equal(bare.referencePictures.status, 'derived-only');
  assert.equal(bare.declared, false);
  assert.equal(bare.ok, undefined);
  assert.equal(check([art]).referencePictures.status, 'originals');
  assert.equal(check([frame, art]).referencePictures.status, 'mixed');
  assert.equal(check([]).referencePictures.status, 'empty');
  assert.equal(check(undefined).referencePictures, undefined);
  const partial = check([frame, { ...art, generations: null }, null]).referencePictures;
  assert.equal(partial.status, 'incomplete');
  assert.deepEqual(partial.unverified, [1, 2]);
  assert.equal(partial.warning, undefined);
  const missing = check([{ ...frame, pin: '/missing' }], { missing: { ...inputs[0], path: 'gone' } });
  assert.equal(missing.referencePictures.status, 'incomplete');
  assert.ok(missing.referencePictures.warning);
  assert.equal(check([{ ...frame, width: 0 }]).referencePictures.status, 'incomplete');

  for (const code of [0, 3]) {
    write('package.json', { scripts: { 'film:preflight': 'node -e "process.exit(' + code + ')"' } });
    const result = check([frame]);
    assert.deepEqual(result.referencePictures, bare.referencePictures);
    assert.deepEqual([result.declared, result.ok, result.exitCode], [true, code === 0, code]);
  }
  const unsafe = check([frame], { other: { ...inputs[0], path: '../outside' } });
  assert.match(unsafe.error, /unsafe-path/);
  assert.equal(unsafe.command, undefined);
  assert.equal(unsafe.ok, false);
});
