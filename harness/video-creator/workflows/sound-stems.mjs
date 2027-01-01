// Run from the film root. FFmpeg returns window statistics, never the film's samples.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { inside } from './film-output-review/paths.mjs';
import { giveWay } from './give-way.mjs';

// First guesses from one film.
const defaults = {
  musicSpeechDb: 15, musicPauseDb: 5, effectsSpeechDb: 15, effectsPauseDb: 7,
  holdSeconds: 1.3, holeDb: 15, holeSeconds: 0.5, toleranceDb: 3
};
const sounds = db => db > -60;
const object = value => value && typeof value === 'object' && !Array.isArray(value);

function file(name, rel, root) {
  const full = typeof rel === 'string' && inside(rel, root);
  if (!full || !fs.statSync(full, { throwIfNoEntry: false })?.isFile()) {
    throw Error(`${name} needs a file inside the project`);
  }
  return full;
}

function readStem(name, full) {
  const filter = 'aresample=48000,asetnsamples=n=4800:p=0,' +
    'astats=metadata=1:reset=1:measure_perchannel=RMS_level:measure_overall=RMS_level+Number_of_samples,' +
    'ametadata=print:file=-';
  // Only the named file has passed the project path checks. Refuse demuxers that open other files.
  const r = spawnSync('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-protocol_whitelist', 'file',
    '-format_whitelist', 'wav,aiff,flac,mp3,aac', '-i', full, '-map', '0:a:0', '-af', filter, '-f', 'null', '-'],
  { encoding: 'utf8', windowsHide: true, maxBuffer: 128 * 1024 * 1024 });
  if (r.error) throw Error(`${name}: ${r.error.message}`);
  if (r.status !== 0) throw Error(`${name}: use WAV, AIFF, FLAC, MP3 or raw AAC. ${r.stderr.trim() || 'ffmpeg failed'}`);
  // Overall RMS averages energy across channels, so opposite phases cannot cancel.
  const db = [];
  let channels, count = 0, samples = 0;
  for (const line of r.stdout.split(/\r?\n/)) {
    if (/^lavfi\.astats\.\d+\.RMS_level=/.test(line)) count++;
    if (line.startsWith('lavfi.astats.Overall.RMS_level=')) {
      channels ??= count;
      if (!count || channels !== count) throw Error(`${name}: inconsistent channels`);
      count = 0;
      const value = line.split('=')[1];
      db.push(value === '-inf' ? -Infinity : Number(value));
    }
    if (line.startsWith('lavfi.astats.Overall.Number_of_samples=')) samples += Number(line.split('=')[1]);
  }
  if (!samples || db.length !== Math.ceil(samples / 4800) || db.some(Number.isNaN)) {
    throw Error(`${name}: missing or invalid window levels`);
  }
  if (!db.some(sounds)) throw Error(`${name} is silent throughout`);
  return { name, db, channels, samples };
}

function average(windows) {
  return 10 * Math.log10(windows.reduce((sum, db) => sum + 10 ** (db / 10), 0) / windows.length);
}

function distances(voice, music, effects, settings) {
  const floor = voice.db.reduce((a, b) => Math.max(a, b)) - 25;
  const speech = [], short = [], long = [];
  let last = -1;
  for (const [i, db] of voice.db.entries()) {
    if (db <= floor) continue;
    if (last >= 0) {
      const gap = (i - last - 1) / 10;
      const state = gap < 0.3 ? speech : gap < settings.holdSeconds ? short : long;
      for (let j = last + 1; j < i; j++) state.push(j);
    }
    speech.push(i);
    last = i;
  }
  const reference = average(speech.map(i => voice.db[i]));
  const lines = [`Voice during speech ${reference.toFixed(1)} dBFS`];
  for (const [label, indices] of [['speech', speech], ['short pause', short], ['long pause', long]]) {
    for (const stem of [music, effects]) {
      if (!stem) continue;
      const prefix = `${label} ${stem.name}`;
      const windows = indices.map(i => stem.db[i]).filter(sounds);
      if (!windows.length) {
        lines.push(`${prefix} ${indices.length ? 'silent' : 'no windows'}`);
        continue;
      }
      const target = stem === music
        ? (indices === long ? settings.musicPauseDb : settings.musicSpeechDb)
        : (indices === speech ? settings.effectsSpeechDb : settings.effectsPauseDb);
      const distance = reference - average(windows);
      const warning = distance < target - settings.toleranceDb ? ' louder' : '';
      lines.push(`${prefix} ${distance.toFixed(1)} dB under voice (starting ${target} dB)${warning}`);
    }
  }
  return lines;
}

function seconds(time) {
  const value = Number(time.toFixed(6));
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}

function holes(music, pauses, { holeDb, holeSeconds }, lines) {
  const sorted = music.db.filter(sounds).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median = (sorted[mid] + sorted[sorted.length - 1 - mid]) / 2;
  const planned = [...pauses].sort((a, b) => a.start - b.start);
  let code = 0;
  function remainder(start, end) {
    if (end > start && end - start + 1e-9 >= holeSeconds) {
      lines.push(`Music hole not planned ${seconds(start)}-${seconds(end)} s`);
      code = 1;
    }
  }
  for (let i = 0; i < music.db.length;) {
    if (music.db[i] >= median - holeDb) { i++; continue; }
    let start = i / 10;
    while (music.db[i] < median - holeDb) i++;
    const end = Math.min(i / 10, music.samples / 48000);
    if (end - start + 1e-9 < holeSeconds) continue;
    for (const pause of planned) {
      const left = Math.max(start, pause.start - 0.25);
      const right = Math.min(end, pause.end + 0.25);
      if (left >= right) continue;
      remainder(start, left);
      lines.push(`Music hole planned ${seconds(left)}-${seconds(right)} s`);
      start = right;
    }
    remainder(start, end);
  }
  if (!code) lines.push('No unplanned music holes');
  return code;
}

export function measure(plan, root = process.cwd()) {
  if (!object(plan)) throw Error('Expected a plan object');
  const { musicPauses, settings = {} } = plan;
  if (!Array.isArray(musicPauses) || musicPauses.some(p => !object(p) ||
      !Number.isFinite(p.start) || p.start < 0 || !Number.isFinite(p.end) || p.end <= p.start ||
      typeof p.reason !== 'string' || !p.reason.trim())) {
    throw Error('musicPauses needs forward intervals in seconds and a reason for each');
  }
  if (!object(settings)) throw Error('Expected settings object');
  for (const [key, value] of Object.entries(settings)) {
    if (!Object.hasOwn(defaults, key) || !Number.isFinite(value) || value < 0 ||
        (value === 0 && ['holdSeconds', 'holeSeconds', 'holeDb'].includes(key))) {
      throw Error(`Invalid settings key or value: ${key}`);
    }
  }
  const options = { ...defaults, ...settings };
  const names = ['music', 'voice', 'effects'];
  const files = names.map(name => name !== 'music' && plan[name] === null ? null : file(name, plan[name], root));
  // Windows must not prefer an ffmpeg.exe in the film project over the installed one.
  process.env.NoDefaultCurrentDirectoryInExePath = '1';
  const stems = files.map((full, i) => full && readStem(names[i], full));
  const [music, voice, effects] = stems;
  const present = stems.filter(Boolean);
  for (const stem of present) {
    if (stem.channels !== music.channels) throw Error(`${stem.name} and music have different channel counts`);
    for (const other of present) {
      // Half a second at 48 kHz is exactly 24,000 samples, even at fractional durations.
      if (stem.samples - other.samples > 24000) throw Error(`${stem.name} and ${other.name} differ by over 0.5 s`);
    }
  }
  const lines = voice ? distances(voice, music, effects, options) : ['No voice, checking music holes only'];
  return { code: holes(music, musicPauses, options, lines), lines };
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  giveWay();
  try {
    if (process.argv.length !== 3) throw Error('Usage: node sound-stems.mjs <plan.json>');
    const plan = JSON.parse(fs.readFileSync(file('plan', process.argv[2], process.cwd()), 'utf8'));
    const { code, lines } = measure(plan);
    console.log(lines.join('\n'));
    process.exitCode = code;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
