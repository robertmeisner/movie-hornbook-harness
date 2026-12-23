// Offline wording preview for one planned motion reference. No service is contacted.
import { closeSync, openSync, readFileSync, readSync, realpathSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const free = {
  camera: 'Choose a natural angle and camera movement.',
  motion: 'Let the performers find their own gestures and paths.',
  timing: 'Let the action find its own rhythm.'
};
const axes = Object.keys(free);
const presets = { loose: 'wireframe', guided: 'shaded', close: 'rich' };
const details = Object.values(presets);
const withinScenes = {
  loose: 'Vary the pace within each fixed scene window.',
  guided: 'Follow the broad rhythm within each fixed scene window.',
  close: 'Match the rehearsal beats closely within each fixed scene window.'
};

function fields(value, allowed, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error(`Expected an object for ${name}`);
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) throw Error(`Unknown ${name} field: ${key}`);
  }
}

function line(value, name) {
  if (typeof value !== 'string' || !value.trim() || /[\r\n]/.test(value)) throw Error(`Write one line for ${name}`);
  return value;
}

function level(value) {
  if (!['loose', 'guided', 'close'].includes(value)) throw Error('Choose loose, guided or close');
  return value;
}

function localJson(file, name) {
  // Allow a drive prefix on Windows, but reject URLs and network shares.
  if (!file || /^[\\/]{2}/.test(file) || file.replace(/^[a-z]:[\\/]/i, '').includes(':')) {
    throw Error('Expected a local ' + name + ' file');
  }
  try {
    if (statSync(file).isFile()) return JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    // Do not echo file contents, potentially signed paths or parse excerpts.
  }
  throw Error('Expected readable local JSON for ' + name);
}

function verifyMedia(folder, entry, name) {
  fields(entry, ['file', 'sha256'], name);
  const file = line(entry.file, name + '.file');
  if (/^[\\/]|[:\0]/.test(file)) throw Error(name + ' requires a relative local file');
  if (typeof entry.sha256 !== 'string' || !/^[a-f0-9]{64}$/i.test(entry.sha256)) {
    throw Error(name + ' requires a SHA256 hash');
  }
  const path = resolve(folder, file);
  const hash = createHash('sha256');
  try {
    const stat = statSync(path);
    if (!stat.isFile() || !stat.size) throw Error();
    const fd = openSync(path, 'r');
    try {
      const buffer = Buffer.allocUnsafe(64 * 1024);
      let n;
      while ((n = readSync(fd, buffer)) > 0) hash.update(buffer.subarray(0, n));
    } finally {
      closeSync(fd);
    }
  } catch {
    throw Error(name + ' requires a readable, nonempty regular file');
  }
  const sha256 = hash.digest('hex');
  if (sha256 !== entry.sha256.toLowerCase()) throw Error(name + ' SHA256 mismatch');
  return { file, sha256 };
}

function detailName(value) {
  if (!details.includes(value)) throw Error('Choose wireframe, shaded or rich');
  return value;
}

function sceneLines(scenes) {
  if (scenes === undefined) return [];
  if (!Array.isArray(scenes) || !scenes.length) throw Error('Expected a nonempty scenes array');
  let start = 0;
  const lines = [];
  for (const scene of scenes) {
    fields(scene, ['end', 'action'], 'scene');
    if (!Number.isFinite(scene.end) || scene.end <= start) throw Error('Use increasing positive scene ends in seconds');
    lines.push(`${start}–${scene.end} s: ${line(scene.action, 'scene action')}`);
    start = scene.end;
  }
  return lines;
}

function selectInputs(file, detail) {
  const manifest = localJson(file, 'inputs');
  const named = details.some(key => Object.hasOwn(manifest ?? {}, key));
  const names = named ? details : Object.keys(presets);
  fields(manifest, names, 'inputs');
  const folder = dirname(resolve(file));
  const hashes = new Set();
  let selected;
  for (const key of names) {
    const entry = manifest[key];
    fields(entry, ['video', 'images', 'exclude', 'looseExclude'], key);
    const video = verifyMedia(folder, entry.video, key + '.video');
    if (hashes.has(video.sha256)) throw Error('Use three distinct guide videos');
    hashes.add(video.sha256);
    if (!Array.isArray(entry.images)) throw Error(key + '.images must be an array');
    const images = entry.images.map((image, i) => verifyMedia(folder, image, key + '.images[' + i + ']'));
    const exclude = line(entry.exclude, key + '.exclude');
    const looseExclude = entry.looseExclude === undefined ? exclude : line(entry.looseExclude, key + '.looseExclude');
    if ((named ? key : presets[key]) === detail) selected = { video, images, exclude, looseExclude };
  }
  return selected;
}

export function preview(plan, args = []) {
  fields(plan, ['shot', 'reference', 'range', 'keep', 'exclude', 'level', 'overrides',
    'detail', 'choreography', 'scenes', ...axes], 'shot');
  for (const key of ['shot', 'reference', 'keep', 'exclude']) line(plan[key], key);
  const { range, overrides = {} } = plan;
  if (!Array.isArray(range) || range.length !== 2 || !range.every(Number.isFinite) ||
      range[0] < 0 || range[1] <= range[0]) throw Error('Use an increasing range in seconds, starting at or after zero');

  fields(overrides, axes, 'overrides');
  for (const value of Object.values(overrides)) level(value);
  let base = level(plan.level === undefined ? 'guided' : plan.level);
  let detail = plan.detail === undefined ? undefined : detailName(plan.detail);
  let choreography = plan.choreography === undefined ? undefined : level(plan.choreography);
  const windows = sceneLines(plan.scenes);
  const choices = { ...overrides };
  const seen = new Set();
  let manifest;
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i], value = args[i+1];
    if (!['--level', '--detail', '--choreography', '--camera', '--motion', '--timing', '--inputs'].includes(flag) || seen.has(flag)) {
      throw Error(`Unknown or repeated option: ${flag}`);
    }
    seen.add(flag);
    if (flag === '--inputs') manifest = line(value, 'inputs file');
    else if (flag === '--level') base = level(value);
    else if (flag === '--detail') detail = detailName(value);
    else if (flag === '--choreography') choreography = level(value);
    else if (value === 'inherit') delete choices[flag.slice(2)];
    else choices[flag.slice(2)] = level(value);
  }

  if (detail && !manifest) throw Error('Choosing detail requires --inputs');
  detail ??= presets[base];
  choreography ??= base;
  const levels = Object.fromEntries(axes.map(axis => [axis, choices[axis] ?? choreography]));
  const unrestricted = !windows.length && axes.every(axis => levels[axis] === 'loose');
  const selected = manifest && selectInputs(manifest, detail);
  const lines = [
    `Use ${plan.reference} (${range[0]}–${range[1]} s) as a rehearsal. The following requirements take priority.`,
    plan.keep, selected ? (unrestricted ? selected.looseExclude : selected.exclude) : plan.exclude
  ];
  for (const axis of axes) {
    const notes = plan[axis];
    fields(notes, ['cue', 'detail'], axis);
    const cue = line(notes.cue, axis + '.cue');
    const extra = line(notes.detail, axis + '.detail');
    const text = windows.length && axis === 'timing' ? withinScenes[levels.timing] : {
      loose: free[axis],
      guided: `Follow the broad idea. ${cue}`,
      close: `Follow the rehearsal closely. ${cue} ${extra}`
    }[levels[axis]];
    lines.push(axis[0].toUpperCase() + axis.slice(1) + ': ' + text);
  }
  lines.push(...windows);
  const draft = { status: 'draft', shot: plan.shot, levels, prompt: lines.join('\n') };
  if (!selected) return draft;
  return { ...draft, level: base, detail, choreography, video: selected.video, images: selected.images };
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  try {
    const [, , file, ...args] = process.argv;
    if (!file) throw Error('Usage: node previs-guide.mjs lever.json [--inputs inputs.json [--detail wireframe|shaded|rich]] [--level loose|guided|close] [--choreography loose|guided|close] [--camera ...] [--motion ...] [--timing ...]');
    const result = preview(localJson(file, 'shot'), args);
    if (result.video) console.log(JSON.stringify(result, null, 2));
    else {
      const settings = axes.map(k => k + '=' + result.levels[k]).join(' ');
      console.log(`Draft only · wording only, no files selected · ${result.shot} · ${settings}\n\n${result.prompt}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
