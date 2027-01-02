import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('motion guides hold substituted parents before project validation and recheck the final handoff', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'hb-guides-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const file = name => path.join(cwd, name);
  let written = 0;
  function pin(name, value) {
    const bytes = JSON.stringify(value);
    fs.writeFileSync(file(name), bytes);
    written += Buffer.byteLength(bytes);
    return { path: name, sha256: createHash('sha256').update(bytes).digest('hex') };
  }
  const read = name => JSON.parse(fs.readFileSync(file(name)));
  const run = (script, args, input, failure) => {
    const command = path.resolve(import.meta.dirname, '../harness/video-creator/workflows', script + '.mjs');
    const result = spawnSync(process.execPath, [command, 'out', ...args],
      { cwd, windowsHide: true, encoding: 'utf8', input: JSON.stringify(input) });
    assert.equal(result.status, failure ? 1 : 0, result.stderr || result.error?.message || result.stdout);
    if (failure) assert.match(result.stderr, /motion guide/i);
  };
  const save = (name, verdict, failure = false) => run('film-output-review/save',
    verdict ? [name] : [name, '--check'], verdict && { verdict, findings: [], authority: 'authority.txt' }, failure);
  fs.mkdirSync(file('batch'));
  pin('authority.txt', 'synthetic');
  const bindings = [
    { kind: 'image', slot: 'prop', role: 'authoritative shape', ...pin('prop.png', 'triangle') },
    { kind: 'audio', slot: 'voice', role: 'dialogue', ...pin('voice.wav', 'line') },
  ];
  const attachments = [...bindings];
  bindings.push({ slot: 'v0' }, { slot: 'v1' }, { slot: 'v2' });
  const motionGuides = ['flat', 'flat', 'lit'].map((appearance, i) => {
    const source = pin('source' + i, appearance + i);
    const approved = { guide: 'g' + i, shot: 's' + i, appearance, range: [0, 24], source };
    const approval = pin('approval' + i, { ...approved, reviewer: 'director', approved: true });
    const output = { kind: 'video', slot: 'v' + i, role: 'motion', ...pin('clip' + i, source.sha256) };
    attachments.push(output);
    const item = { ...approved, slot: output.slot, trim: [2, 22], transform: 'crop left 4px' };
    const review = pin('review' + i, { ...item, output, bindings, reviewer: 'viewer', approved: true });
    return { ...item, approval, review };
  });
  const packet = { rehearsal: { exception: 'repair', reason: 'replace guide' }, attachments, motionGuides };
  function preflight(request = packet) {
    pin('batch/request.json', request);
    run('film-output-review/load', ['batch']);
    run('film-request-preflight/preflight', []);
    written += fs.statSync(file('out/load.json')).size + fs.statSync(file('out/preflight.json')).size;
    return read('out/preflight.json');
  }
  function held(request) {
    const result = preflight(request);
    assert.equal(result.ok, false, 'unverified motion guide reached project validation');
    assert.match(result.error, /motion guide/i);
    assert.equal(result.command, undefined);
  }

  pin('package.json', { scripts: { 'film:preflight': 'node -e "require(\'fs\').writeFileSync(\'called\',\'yes\')"' } });
  const wrong = structuredClone(packet);
  for (const i of [1, 0]) {
    const item = wrong.motionGuides[i];
    item.source = pin('editorial' + i, 'shadow' + i);
    const output = wrong.attachments[i + 2];
    Object.assign(output, pin('clip' + i, item.source.sha256));
    item.review = pin('changed' + i, { ...read(item.review.path), source: item.source, output });
    held(wrong);
    assert.equal(fs.existsSync(file('called')), false);
    if (i === 1) {
      save('grill', 'CHANGES');
      save('release', 'HOLD');
      fs.renameSync(file('out'), file('negative'));
    }
  }
  pin('package.json', {});
  for (const i of [1, 0]) {
    pin('clip' + i, motionGuides[i].source.sha256);
    wrong.attachments[i + 2] = attachments[i + 2];
    wrong.motionGuides[i] = motionGuides[i];
    if (i === 1) held(wrong);
  }
  for (const change of [
    p => { p.motionGuides = null; },
    p => p.motionGuides.pop(),
    p => p.motionGuides.push(motionGuides[0]),
    p => { p['attachments/2'] = attachments[2]; },
    p => { p.motionGuides[0].source.path = 'missing'; },
    p => { p.attachments[2].path = 'missing'; },
    p => { delete p.motionGuides[1].review; },
    p => { p.motionGuides[1].trim[0]++; },
    p => { p.motionGuides[0].transform = 'mirror'; },
    p => { p.attachments[1] = { ...bindings[1], ...pin('new.wav', 'new') }; },
    p => p.attachments.shift(),
    p => p.attachments.reverse(),
  ]) {
    const changed = structuredClone(packet);
    change(changed);
    held(changed);
  }

  assert.equal(preflight().motionGuides.stage, 'local');
  const originalReview = read('review1');
  pin('review1', 'changed');
  save('grill', 'READY', true);
  pin('review1', originalReview);
  save('grill', 'READY');
  save('grill', null);
  save('release', 'RELEASE', true);

  const ids = attachments.map(({ slot }, i) => ({ slot, id: 'upload-' + i }));
  const resolved = pin('resolved.json', ids);
  const receipts = pin('receipts.json', attachments.map((attachment, i) => ({ ...ids[i], attachment })));
  held({ ...packet, resolved });
  held({ ...packet, receipts, resolved: pin('old.json', ids.toReversed()) });
  held({ ...packet, receipts, resolved: pin('old.json', ids.with(1, { slot: 'voice', id: 'old' })) });
  assert.equal(preflight({ ...packet, receipts, resolved }).motionGuides.stage, 'final');
  save('grill', null, true);
  save('release', 'RELEASE', true);
  save('release', 'HOLD');
  fs.renameSync(file('out'), file('local'));
  preflight({ ...packet, receipts, resolved });
  save('grill', 'READY');
  pin('clip2', 'different');
  save('release', 'RELEASE', true);
  pin('clip2', motionGuides[2].source.sha256);
  save('release', 'RELEASE');
  save('release', null);
  pin('voice.wav', 'changed');
  save('grill', null, true);
  save('release', null, true);
  pin('voice.wav', 'line');
  pin('receipts.json', []);
  save('release', null, true);
  t.diagnostic('fixture, load and preflight writes ' + written + ' bytes plus verdicts');
});
