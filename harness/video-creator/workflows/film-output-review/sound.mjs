// node sound.mjs <artifactsDir>, from the film repository root.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { giveWay } from '../give-way.mjs';
import { inside } from './paths.mjs';

giveWay();
const dir = process.argv[2];
if (!dir) throw new Error('usage: node sound.mjs <artifactsDir>');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const { originals } = read(path.join(dir, 'load.json'));
const original = originals.find(o => /\.(mp4|mov|webm)$/i.test(o.path)) ?? originals.find(o => /\.(png|jpe?g)$/i.test(o.path));
const stream = read(path.join(dir, 'grid/probe.json')).streams.find(s => s.codec_type === 'audio');
const dest = path.resolve(dir, 'sound');
fs.mkdirSync(dest); // Refuse even an empty previous run.
const report = { audio: !!stream };
if (stream) measure();
fs.writeFileSync(path.join(dest, 'report.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });

// Calls run inside sound/, so output names need no drive letters or filter syntax.
function ff(...args) {
  args.unshift('-hide_banner', '-nostdin', '-nostats', '-n');
  report.calls.push({ bin: 'ffmpeg', args });
  const r = spawnSync('ffmpeg', args, { cwd: dest, windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(r.stderr.toString().trim() || `ffmpeg exited ${r.status}`);
  return r;
}
function attempt(name, run) {
  try { run(); } catch (e) { report[name] = { status: 'failed', error: e.message }; }
}
function measure() {
  Object.assign(report, { calls: [], pictures: [] });
  const input = ['-i', path.resolve(original.path)];
  const audio = [...input, '-map', '0:a:0'];
  const filter = graph => ff(...audio, '-af', graph, '-f', 'null', '-').stderr.toString();
  const settings = { toleranceLu: 1, silenceDb: -50, silenceSeconds: .5 };
  attempt('settings', () => {
    const file = inside('film-sound.json');
    if (!file) throw new Error('Unsafe link at film-sound.json');
    const stat = fs.statSync(file, { throwIfNoEntry: false });
    if (!stat) return;
    if (!stat.isFile()) throw new Error('Expected a regular film-sound.json file');
    const config = read(file);
    if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Expected a settings object');
    for (const [key, value] of Object.entries(config)) {
      if (!Number.isFinite(value) || (key === 'toleranceLu' && value < 0) || (key === 'silenceSeconds' && value <= 0)) throw new Error(`Invalid ${key}`);
    }
    Object.assign(settings, config);
  });
  const { integratedLufs, truePeakDbtp, toleranceLu, silenceDb, silenceSeconds } = settings;
  report.settings ??= settings;
  attempt('loudness', () => {
    const summary = filter('ebur128=peak=true:framelog=verbose').split('Summary:').at(-1);
    const value = label => {
      const text = summary.match(new RegExp(`${label}:\\s*(\\S+)`))?.[1];
      if (text === '-inf') return text;
      if (!Number.isFinite(Number(text))) throw new Error(`No ${label} in ebur128 summary`);
      return Number(text);
    };
    report.integratedLufs = value('I');
    report.rangeLu = value('LRA');
    report.truePeakDbtp = value('Peak');
    const delta = report.integratedLufs - integratedLufs;
    report.targets = {
      integratedLufs: integratedLufs === undefined ? 'no project target' : { target: integratedLufs, measured: report.integratedLufs,
        status: delta > toleranceLu ? 'above' : delta < -toleranceLu ? 'below' : 'within' },
      truePeakDbtp: truePeakDbtp === undefined ? 'no project target' : { target: truePeakDbtp, measured: report.truePeakDbtp,
        status: report.truePeakDbtp > truePeakDbtp ? 'over' : 'within' },
    };
  });
  attempt('clipping', () => {
    const pcm = ff(...audio, '-f', 'f32le', '-').stdout;
    const rate = Number(stream.sample_rate), channels = stream.channels;
    if (!(rate > 0 && channels > 0 && pcm.length)) throw new Error('Missing audio samples or format');
    const windows = [];
    let samples = 0;
    for (let i = 0; i < pcm.length / 4; i++) {
      if (Math.abs(pcm.readFloatLE(i * 4)) < .999) continue;
      const start = Math.floor(2 * Math.floor(i / channels) / rate) / 2;
      if (windows.at(-1)?.start !== start) windows.push({ start, end: Math.min(start + .5, pcm.length / 4 / channels / rate), samples: 0 });
      windows.at(-1).samples++;
      samples++;
    }
    report.clipping = { samples, windows };
  });
  attempt('silences', () => {
    // Reset timestamps to the same decoded sample origin as clipping. silencedetect closes a trailing gap at EOF.
    const log = filter(`asetpts=N/SR/TB,silencedetect=n=${silenceDb}dB:d=${silenceSeconds}`);
    const gaps = [];
    let start;
    for (const [, event, time] of log.matchAll(/silence_(start|end):\s*([\d.e+-]+)/g)) {
      if (event === 'start') start = Number(time);
      else {
        gaps.push({ start, end: Number(time), duration: Number(time) - start });
        start = undefined;
      }
    }
    if (start !== undefined) throw new Error('Missing end of silence');
    report.silences = gaps;
  });
  for (const [name, graph] of [['waveform', 'showwavespic'], ['spectrogram', 'showspectrumpic']]) {
    attempt(name, () => {
      ff(...input, '-filter_complex', `[0:a:0]${graph}=s=1280x480[v]`, '-map', '[v]', '-frames:v', '1', `${name}.png`);
      if (!fs.statSync(path.join(dest, `${name}.png`)).size) throw new Error(`Empty ${name}`);
      report.pictures.push(`sound/${name}.png`);
    });
  }
  attempt('transcript', () => {
    const model = process.env.FILM_WHISPER_MODEL;
    if (!model || !fs.statSync(model, { throwIfNoEntry: false })?.isFile()) {
      report.transcript = { status: 'not run', reason: 'FILM_WHISPER_MODEL does not name a local file' };
    } else if (!/\bwhisper\b/.test(ff('-filters').stdout.toString())) {
      report.transcript = { status: 'not run', reason: 'ffmpeg lacks whisper' };
    } else {
      // Escape first for filter options, then for the surrounding graph.
      const escaped = path.resolve(model).replace(/[\\':]/g, '\\$&').replace(/[\\'\[\],;]/g, '\\$&');
      filter(`whisper=model=${escaped}:use_gpu=false:format=json:max_len=1:destination=transcript.json`);
      report.transcript = { status: 'run', path: 'sound/transcript.json' };
    }
  });
}
