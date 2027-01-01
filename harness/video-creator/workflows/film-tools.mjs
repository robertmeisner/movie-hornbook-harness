#!/usr/bin/env node
// The environment diagnostic of a film project: the version and the full path of FFmpeg, Blender and the other programs below.
//
//   node film-tools.mjs             lists all of them
//   node film-tools.mjs blender     prints only the path, so "$(node film-tools.mjs blender)" -b scene.blend -f 10 works
//   node film-tools.mjs load        prints how much of the processor time is in use; look before you start a long render
//
// It looks on PATH first and then where the installers put a program. Blender's installers leave PATH alone, so a shell
// says "not found" although Blender is there. This script itself installs and changes nothing.
import { spawnSync } from 'node:child_process';
import { lstatSync, readdirSync, realpathSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// The places start in one of these folders. A "*" stands for a version.
const roots = {
  win32: (env) => [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA],
  darwin: () => ['/Applications', '/opt/homebrew'],
};
const ffmpeg = (name) => ({
  names: [name], ask: '-version', byName: true, // the film scripts start these two by name
  win32: [`Microsoft/WinGet/Links/${name}.exe`, `Microsoft/WinGet/Packages/Gyan.FFmpeg*/ffmpeg*/bin/${name}.exe`, `WinGet/Links/${name}.exe`],
  darwin: [`opt/ffmpeg-full/bin/${name}`, `bin/${name}`],
});
const PROGRAMS = {
  node: {},
  ffmpeg: ffmpeg('ffmpeg'),
  ffprobe: ffmpeg('ffprobe'),
  blender: {
    names: ['blender'], win32: ['Blender Foundation/Blender*/blender.exe', 'Steam/steamapps/common/Blender/blender.exe'],
    darwin: ['Blender.app/Contents/MacOS/Blender'],
  },
  browser: {
    names: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'],
    win32: ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'],
    darwin: ['Google Chrome', 'Chromium', 'Microsoft Edge'].map((name) => `${name}.app/Contents/MacOS/${name}`),
  },
  python: {
    names: ['python3', 'python'],
    win32: ['Programs/Python/Python*/python.exe', 'Python*/python.exe', 'Python/bin/python.exe'], darwin: ['bin/python3'],
  },
  'git-lfs': { names: ['git-lfs'], win32: ['Git LFS/git-lfs.exe', 'Git/cmd/git-lfs.exe'], darwin: ['bin/git-lfs'] },
};

const attempt = (action, otherwise) => { try { return action(); } catch { return otherwise; } };
// Python from the Microsoft Store is a link that only a start can follow, so a link that leads nowhere counts too.
const isThere = (file) => attempt(() => lstatSync(file), null) !== null && !attempt(() => statSync(file).isDirectory(), false);

// The files that a place stands for, the newest version first.
function expand(folder, [part, ...rest]) {
  if (part === undefined) return [folder];
  if (!part.endsWith('*')) return expand(path.join(folder, part), rest);
  return attempt(() => readdirSync(folder), []).filter((name) => name.startsWith(part.slice(0, -1)))
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true })).flatMap((name) => expand(path.join(folder, name), rest));
}

// Ask the program itself. A browser on Windows would open a window instead of answering, so there Windows reads its file.
function answer(program, file, platform) {
  const [command, args] = program === 'browser' && platform === 'win32'
    ? [path.join(process.env.SystemRoot ?? 'C:/Windows', 'System32/WindowsPowerShell/v1.0/powershell.exe'), ['-NoProfile', '-Command', '(Get-Item -LiteralPath $env:FILM_TOOL).VersionInfo | ForEach-Object { "$($_.ProductName) $($_.ProductVersion)" }']]
    : [file, [PROGRAMS[program].ask ?? '--version']];
  // Python's install manager for Windows and mise install a missing version when it is asked for, unless this forbids it.
  const env = { ...process.env, PYTHON_MANAGER_AUTOMATIC_INSTALL: 'false', MISE_AUTO_INSTALL: 'false', FILM_TOOL: file };
  const { status, signal, error, stdout, stderr } = spawnSync(command, args, { env, encoding: 'utf8', timeout: 60000, killSignal: 'SIGKILL', windowsHide: true });
  const lines = `${stdout ?? ''}\n${stderr ?? ''}`.split('\n').map((line) => line.trim()).filter(Boolean);
  const first = status === 0 && lines.find((line) => /\d/.test(line));
  if (first) return { version: first.split(/ Copyright | \(/)[0] };
  return { broken: error?.code ?? [`exit code ${status ?? signal}`, ...lines.slice(0, 1)].join(': ') };
}

// Enumerate existing files in search order without asking any program to start.
export function* candidates(program, { platform = process.platform, env = process.env } = {}) {
  const { names, [platform]: places = [] } = PROGRAMS[program];
  const listed = platform === 'win32' ? env.PATH?.replaceAll('"', '') : env.PATH; // Windows allows quotes around a folder
  const folders = (listed ?? '').split(path.delimiter).filter(Boolean);
  const files = [
    ...names.flatMap((name) => folders.map((folder) => ({ file: path.resolve(folder, platform === 'win32' ? name + '.exe' : name), onPath: true }))),
    ...places.flatMap((place) => roots[platform](env).filter(Boolean).flatMap((root) => expand(root, place.split('/')))).map((file) => ({ file, onPath: false })),
  ];
  for (const candidate of files) {
    if (isThere(candidate.file)) yield candidate;
  }
}

// The first one that answers. One that is there and fails counts only when no other answers, or when a script would start it.
export function find(program, { platform = process.platform, env = process.env } = {}) {
  if (program === 'node') return { file: process.execPath, version: process.version, onPath: true };
  const { byName } = PROGRAMS[program];
  let broken;
  for (const { file, onPath } of candidates(program, { platform, env })) {
    const tool = { file, onPath, ...answer(program, file, platform) };
    // A start by name goes on to the next folder in these two cases, but not on Windows.
    const passed = platform !== 'win32' && ['ENOENT', 'EACCES'].includes(tool.broken);
    if (tool.version || (byName && onPath && !passed)) return tool;
    broken ??= tool;
  }
  return broken;
}

// The share of processor time in use between two readings, in percent, and the number of processors. os.loadavg() is always 0 on Windows.
function load({ cpus = os.cpus, pause = () => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 1500) }) {
  const read = () => cpus().reduce(({ idle, all }, { times }) =>
    ({ idle: idle + times.idle, all: all + Object.values(times).reduce((sum, time) => sum + time, 0) }), { idle: 0, all: 0 });
  const before = read();
  pause();
  const after = read();
  return { share: Math.round(100 * (1 - (after.idle - before.idle) / (after.all - before.all))), count: cpus().length };
}

// The command line; returns the exit code.
export function main(argv, out = console.log, err = console.error, computer = {}) {
  const [program, ...extra] = argv;
  if (program === 'load' && !extra.length) {
    const { share, count } = load(computer);
    if (!Number.isFinite(share)) { err('film-tools: cannot read the processor times of this computer'); return 1; }
    out(`processor time in use: ${share} %, logical processors: ${count}`);
    return 0;
  }
  if (extra.length || (program !== undefined && !Object.hasOwn(PROGRAMS, program))) {
    err(`usage: film-tools.mjs [${Object.keys(PROGRAMS).join('|')}|load]`);
    return 1;
  }
  const state = ({ version, broken, file } = {}) => version ?? (file ? `does not start (${broken})` : 'not found');
  if (program) {
    const tool = find(program, computer);
    if (tool?.version) { out(tool.file); return 0; }
    err(`film-tools: ${program} ${state(tool)}${tool ? `: ${tool.file}` : ''}`);
    return 1;
  }
  let hidden = false;
  for (const name of Object.keys(PROGRAMS)) {
    const tool = find(name, computer);
    out(`${name}: ${state(tool)}${tool ? `, ${tool.file}${tool.onPath ? '' : ' (not on PATH)'}` : ''}`);
    hidden ||= PROGRAMS[name].byName && tool?.onPath === false;
  }
  if (hidden) out('The film scripts call ffmpeg and ffprobe by name. Put their folder on PATH before you start one.');
  return 0;
}

// Node resolves links for the module URL, so compare with the real path of the started file.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
