// The search uses folders that stand for a computer. Only the host listing and the last test look at the real one.
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, linkSync, lstatSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { candidates, find, main } from './film-tools.mjs';

const ROOT = mkdtempSync(path.join(process.env.HB_TEST_TMP || tmpdir(), 'film tools '));
after(() => rmSync(ROOT, { recursive: true, force: true }));
// Node stands for every program: it starts on each system and answers --version. Windows lets everyone make hard links only.
const COPY = path.join(ROOT, 'node.exe');
if (process.platform === 'win32') copyFileSync(process.execPath, COPY);
const install = (file, works = true) => {
  mkdirSync(path.dirname(file), { recursive: true });
  if (!works) writeFileSync(file, 'no program');
  else if (process.platform === 'win32') linkSync(COPY, file);
  else symlinkSync(process.execPath, file);
  return file;
};
const windows = (name) => {
  const programs = path.join(ROOT, name, 'Program Files');
  return { programs, computer: { platform: 'win32', env: { PATH: '', ProgramFiles: programs } } };
};
const command = (computer, ...argv) => {
  const out = [], err = [];
  return { code: main(argv, (line) => out.push(line), (line) => err.push(line), computer), out, err };
};

test('Blender from the Windows installer is found although PATH does not name it, the newest version first', () => {
  const { programs, computer } = windows('three versions');
  const blender = (version, works) => install(path.join(programs, 'Blender Foundation', `Blender ${version}`, 'blender.exe'), works);
  blender('3.6');
  const older = blender('4.5');
  assert.deepEqual(find('blender', computer), { file: older, onPath: false, version: process.version });
  const newer = blender('4.10');
  assert.deepEqual(command(computer, 'blender'), { code: 0, out: [newer], err: [] });
  blender('5.3', false);
  assert.deepEqual(command(computer, 'blender'), { code: 0, out: [newer], err: [] }, 'a version that does not start is passed over');
});

test('a program on PATH comes before the usual folders, also when its folder stands in quotes', () => {
  const { programs, computer } = windows('on path');
  install(path.join(programs, 'Blender Foundation', 'Blender 5.3', 'blender.exe'));
  const folder = path.join(ROOT, 'on path', 'my tools');
  const mine = install(path.join(folder, 'blender.exe'));
  computer.env.PATH = [path.join(ROOT, 'missing'), `"${folder}"`].join(path.delimiter);
  assert.deepEqual(find('blender', computer), { file: mine, onPath: true, version: process.version });
});

test('a missing program and one that does not start print no path', () => {
  const { programs, computer } = windows('nothing works');
  assert.deepEqual(command(computer, 'blender'), { code: 1, out: [], err: ['film-tools: blender not found'] });
  const file = install(path.join(programs, 'Blender Foundation', 'Blender 5.3', 'blender.exe'), false);
  const { code, out, err } = command(computer, 'blender');
  assert.deepEqual([code, out], [1, []]);
  assert.match(err[0], /^film-tools: blender does not start \(.+\): /);
  assert.ok(err[0].endsWith(file));
});

test('a browser on Windows is not started, because it would open a window', () => {
  const { programs, computer } = windows('browser');
  const chrome = install(path.join(programs, 'Google', 'Chrome', 'Application', 'chrome.exe'));
  const { file, version } = find('browser', computer);
  assert.equal(file, chrome);
  assert.notEqual(version, process.version);
});

test('programs that fail or install something are reported and do no harm', { skip: process.platform === 'win32' && 'the stand-ins are shell scripts' }, (t) => {
  const script = (folder, name, text) => {
    mkdirSync(path.join(ROOT, 'scripts', folder), { recursive: true });
    writeFileSync(path.join(ROOT, 'scripts', folder, name), '#!/bin/sh\n' + text + '\n', { mode: 0o755 });
    return path.join(ROOT, 'scripts', folder, name);
  };
  // reel.mjs would start the first FFmpeg too, so a later one that works must not hide it.
  const first = script('first', 'ffmpeg', 'echo "ffmpeg: error while loading shared libraries: libavutil.so.60" >&2; exit 127');
  if (spawnSync(first).error) return t.skip('the temporary folder does not let programs start');
  script('second', 'ffmpeg', '[ "$1" = -version ] && echo "ffmpeg version 8.0"');
  const env = { PATH: ['first', 'second'].map((folder) => path.join(ROOT, 'scripts', folder)).join(path.delimiter) };
  assert.deepEqual(command({ platform: 'linux', env }, 'ffmpeg'), { code: 1, out: [],
    err: [`film-tools: ffmpeg does not start (exit code 127: ffmpeg: error while loading shared libraries: libavutil.so.60): ${first}`] });
  // Windows starts the first file with the name and never the next one, also when the first is a link that leads nowhere.
  const dead = path.join(ROOT, 'scripts', 'first', 'ffprobe.exe');
  symlinkSync(path.join(ROOT, 'missing'), dead);
  script('second', 'ffprobe.exe', 'echo "ffprobe version 8.0"');
  assert.equal(find('ffprobe', { platform: 'win32', env }).file, dead);
  // Python's install manager for Windows and mise behave like this one when they lack the version.
  const manager = script('first', 'python3.exe', '[ "$PYTHON_MANAGER_AUTOMATIC_INSTALL $MISE_AUTO_INSTALL" = "false false" ] || touch "$0.installed"\necho "No runtimes are installed." >&2; exit 1');
  assert.equal(find('python', { platform: 'win32', env }).broken, 'exit code 1: No runtimes are installed.');
  assert.equal(existsSync(manager + '.installed'), false);
  // No script starts Python by name, so here a later one that works is the answer.
  const python = script('Python314', 'python.exe', 'echo Python 3.14.0');
  env.ProgramFiles = path.join(ROOT, 'scripts');
  assert.equal(find('python', { platform: 'win32', env }).file, python);
});

test('the list says what is not on PATH, and what the film scripts then need', () => {
  const { programs, computer } = windows('list');
  const python = install(path.join(programs, 'Python313', 'python.exe'));
  computer.env.LOCALAPPDATA = path.join(ROOT, 'list', 'AppData');
  const ffmpeg = install(path.join(computer.env.LOCALAPPDATA, 'Microsoft/WinGet/Packages/Gyan.FFmpeg_1/ffmpeg-8.0-full_build/bin/ffmpeg.exe'), false);
  const { code, out } = command(computer);
  assert.equal(code, 0);
  assert.ok(out.includes('blender: not found'), out.join('\n'));
  assert.ok(out.includes(`python: ${process.version}, ${python} (not on PATH)`), out.join('\n'));
  assert.ok(out.some((line) => line.startsWith('ffmpeg: does not start (') && line.endsWith(`, ${ffmpeg} (not on PATH)`)), out.join('\n'));
  assert.match(out.at(-1), /call ffmpeg and ffprobe by name/);
});

test('the linked command lists known files even when a later probe would choose a different Python', () => {
  const linked = path.join(ROOT, 'linked');
  symlinkSync(path.dirname(fileURLToPath(import.meta.url)), linked, process.platform === 'win32' ? 'junction' : 'dir');
  const folder = path.join(ROOT, 'known tools');
  const exe = (name) => path.join(folder, process.platform === 'win32' ? name + '.exe' : name);
  const env = { PATH: folder, SystemRoot: process.env.SystemRoot };
  const first = install(exe('python3'), false);
  const fallback = install(exe('python'));
  const blender = install(exe('blender'));
  const browser = install(exe('chromium'));
  const lfs = install(exe('git-lfs'));
  // Node rejects -version, the argument FFmpeg and ffprobe receive.
  const ffmpeg = install(exe('ffmpeg'));
  const ffprobe = install(exe('ffprobe'));
  const run = (...args) => spawnSync(process.execPath, [path.join(linked, 'film-tools.mjs'), ...args], { env, encoding: 'utf8', windowsHide: true });
  const list = run();
  assert.equal(list.status, 0, list.stderr);
  const lines = list.stdout.trim().split('\n').map((line) => line.trim());
  assert.equal(lines[0], `node: ${process.version}, ${process.execPath}`);
  // Reproduce two different answers without waiting for a real tool to time out.
  rmSync(first);
  install(first);
  assert.equal(find('python', { env }).file, first);
  for (const [name, file] of Object.entries({ ffmpeg, ffprobe, blender, browser, python: fallback, 'git-lfs': lfs })) {
    assert.ok(lstatSync(file));
    const line = lines.find((text) => text.startsWith(name + ': '));
    assert.ok(line?.endsWith(', ' + file), line ?? name);
    if (name === 'ffmpeg' || name === 'ffprobe') assert.match(line, /: does not start \(.+\), /);
    else if (name !== 'browser' || process.platform !== 'win32') assert.equal(line, name + ': ' + process.version + ', ' + file);
  }
  assert.equal(run('node').stdout.trim(), process.execPath);
  assert.equal(run('kettle').status, 1);
});

test('one host listing names existing candidates or reports missing tools', () => {
  const { code, out } = command({});
  assert.equal(code, 0);
  assert.equal(out[0], `node: ${process.version}, ${process.execPath}`);
  for (const name of ['ffmpeg', 'ffprobe', 'blender', 'browser', 'python', 'git-lfs']) {
    const line = out.find((text) => text.startsWith(name + ': '));
    const files = [...candidates(name)];
    if (!files.length) assert.equal(line, name + ': not found');
    else {
      const match = files.find(({ file, onPath }) => line?.endsWith(', ' + file + (onPath ? '' : ' (not on PATH)')));
      assert.ok(match && lstatSync(match.file), line ?? name);
    }
  }
});

test('load prints how much of the processor time other work uses, and of how many processors', () => {
  // The times of 4 processors before and after the pause. Only the difference counts, never the time since the start.
  const reading = (...times) => times.map(([user, nice, sys, idle, irq]) => ({ times: { user, nice, sys, idle, irq } }));
  const before = reading([900, 0, 0, 100, 0], [0, 0, 0, 9000, 0], [50, 50, 50, 50, 50], [0, 0, 0, 0, 0]);
  const load = (...added) => {
    let now = before;
    return command({ cpus: () => now, pause: () => { now = reading(...before.map(({ times }, i) => Object.values(times).map((time, j) => time + added[i][j]))); } }, 'load');
  };
  const line = (share) => ({ code: 0, out: [`processor time in use: ${share} %, logical processors: 4`], err: [] });
  const idle = [0, 0, 0, 1000, 0], busy = [400, 300, 200, 0, 100];
  assert.deepEqual(load(busy, busy, busy, idle), line(75), 'work at a low priority counts as well');
  assert.deepEqual(load(idle, idle, idle, idle), line(0));
  assert.deepEqual(load(busy, busy, busy, busy), line(100));
  // Without a difference nothing was measured, and that is not an idle computer.
  const unknown = { code: 1, out: [], err: ['film-tools: cannot read the processor times of this computer'] };
  assert.deepEqual(load(...before.map(() => [0, 0, 0, 0, 0])), unknown);
  assert.deepEqual(command({ cpus: () => [], pause: () => {} }, 'load'), unknown);
  assert.equal(command({}, 'load', 'blender').code, 1);
});

test('load measures the computer that it runs on', () => {
  const { code, out, err } = command({}, 'load');
  assert.equal(code, 0, err.join('\n'));
  assert.equal(out.length, 1);
  const [, share, count] = out[0].match(/^processor time in use: (\d+) %, logical processors: (\d+)$/).map(Number);
  assert.ok(share <= 100);
  assert.equal(count, cpus().length);
});
