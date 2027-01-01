// Local straight cuts only. All source and timeline intervals are half-open.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { createReadStream, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { getPriority, setPriority } from 'node:os';
import { dirname, join, resolve } from 'node:path';

process.env.NoDefaultCurrentDirectoryInExePath = '1'; // else Windows starts an ffmpeg.exe of the film project before the installed one
// Let other programs on the computer go first. FFmpeg inherits this priority.
try { if (getPriority() < 10) setPriority(10); } catch { /* the system refused, and the work matters more */ }

const keys = ['id', 'file', 'sha256', 'in', 'out', 'why'];
const rates = ['24/1', '25/1', '30/1', '50/1', '60/1', '24000/1001', '30000/1001', '60000/1001'];
const demux = ['-protocol_whitelist', 'file', '-f', 'mov', '-enable_drefs', '0', '-use_absolute_path', '0'];
const requireThat = (ok, message) => { if (!ok) throw Error(message); };

function local(name) {
  requireThat(typeof name === 'string' && name.trim() && !/^[\\/]{2}|[\x00-\x1f]/.test(name)
    && !name.replace(/^[a-z]:[\\/]/i, '').includes(':'), 'Use a local file or folder');
  return resolve(name);
}

function regular(file) {
  requireThat(lstatSync(file, { throwIfNoEntry: false })?.isFile(), 'Expected an existing regular file');
}

function tool(program, args) {
  const { status, error, stdout, stderr } = spawnSync(program, ['-v', 'error', ...args], {
    encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, FFREPORT: undefined }
  });
  // Even with a successful exit, ffprobe can report damaged frames on stderr.
  requireThat(!error && status === 0 && !stderr, program + ' failed: ' + (error?.code ?? stderr?.trim().slice(0, 400) ?? status));
  return stdout;
}

function probe(file, silent = false) {
  const data = JSON.parse(tool('ffprobe', [...demux, '-threads', '2', '-show_entries',
    'stream=index,codec_type,codec_name,width,height,pix_fmt,field_order,sample_aspect_ratio,r_frame_rate,avg_frame_rate,time_base,start_pts,nb_frames' +
    ':stream_side_data=rotation:stream_tags=rotate:frame=stream_index,pts,duration,pkt_duration,width,height,pix_fmt,interlaced_frame',
    '-of', 'json', '-i', file]));
  const videos = data.streams.filter(s => s.codec_type === 'video');
  requireThat(videos.length === 1 && (!silent || data.streams.length === 1), 'Expected one video and a silent preview');
  const v = videos[0];
  const { width, height, time_base: timeBase, avg_frame_rate: rate } = v;
  requireThat(!Number(v.tags?.rotate) && !v.side_data_list?.some(s => s.rotation), 'Rotated video is unsupported');
  requireThat(v.codec_name === 'h264' && v.pix_fmt === 'yuv420p' && v.field_order === 'progressive' &&
    (!v.sample_aspect_ratio || v.sample_aspect_ratio === '1:1') && width % 2 === 0 && height % 2 === 0,
    'Use even-sized square-pixel progressive H.264 yuv420p video');
  const [num, den] = rate.split('/').map(Number);
  const scale = Number(timeBase.split('/')[1]);
  const ticks = scale * den / num;
  const frames = data.frames.filter(f => f.stream_index === v.index);
  requireThat(rates.includes(rate) && v.r_frame_rate === rate && v.start_pts === 0 &&
    timeBase.startsWith('1/') && Number.isSafeInteger(ticks) && ticks > 0 &&
    frames.length > 0 && frames.length === Number(v.nb_frames) &&
    frames.every((f, i) => f.pts === i * ticks && (f.duration ?? f.pkt_duration) === ticks &&
      f.width === width && f.height === height && f.pix_fmt === v.pix_fmt && !f.interlaced_frame),
    'Unsupported frame clock, variable rate or changing picture format');
  return { width, height, timeBase, rate, fps: num / den, frames: frames.length };
}

async function hash(file) {
  const digest = createHash('sha256');
  for await (const chunk of createReadStream(file)) digest.update(chunk);
  return digest.digest('hex');
}

function validate(plan) {
  requireThat(Array.isArray(plan?.cuts) && plan.cuts.length && Object.keys(plan).length === 1, 'Expected a nonempty cuts list');
  const ids = new Set();
  for (const cut of plan.cuts) {
    requireThat(cut && Object.keys(cut).every(k => keys.includes(k)), 'Unexpected cut field');
    requireThat(typeof cut.id === 'string' && /^[a-z0-9_-]+$/i.test(cut.id), 'Invalid cut ID');
    requireThat(!ids.has(cut.id), 'Duplicate cut ID: ' + cut.id);
    ids.add(cut.id);
    requireThat(typeof cut.file === 'string' && !/^[\\/]|[:\x00-\x1f\\]/.test(cut.file) && /\.mp4$/i.test(cut.file),
      'Use relative local MP4 file paths with forward slashes');
    requireThat(typeof cut.sha256 === 'string' && /^[0-9a-f]{64}$/i.test(cut.sha256), 'Invalid SHA256');
    requireThat(Number.isSafeInteger(cut.in) && Number.isSafeInteger(cut.out) && cut.in >= 0 && cut.out > cut.in,
      'Invalid frame range: ' + cut.id);
    requireThat(typeof cut.why === 'string' && cut.why.trim() && !/[\r\n]/.test(cut.why), 'Supply a one-line why');
  }
}

function compatible(a, b) {
  return ['width', 'height', 'timeBase', 'rate'].every(k => a[k] === b[k]);
}

async function assemble(file, sources) {
  regular(file);
  const plan = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  validate(plan);
  let format, frames = 0;
  const cuts = [];
  for (const cut of plan.cuts) {
    const path = resolve(dirname(file), cut.file);
    if (!sources.has(path)) {
      regular(path);
      sources.set(path, { sha256: await hash(path) });
    }
    const source = sources.get(path);
    requireThat(source.sha256 === cut.sha256.toLowerCase(), 'SHA256 mismatch: ' + cut.id);
    source.format ??= probe(path);
    format ??= source.format;
    requireThat(compatible(format, source.format), 'Source dimensions, rate and time base must match');
    requireThat(cut.out <= source.format.frames, 'Frame range exceeds source: ' + cut.id);
    const start = frames;
    frames += cut.out - cut.in;
    cuts.push({ ...cut, sha256: source.sha256, start, end: frames });
  }
  return { ...format, frames, cuts };
}

function compare(before, after) {
  const old = new Map(before.map(c => [c.id, c]));
  const current = new Set(after.map(c => c.id));
  const common = [...old.keys()].filter(id => current.has(id));
  const added = [], changed = [], reordered = [], shifted = [];
  let index = 0;
  for (const cut of after) {
    const { id } = cut;
    if (!old.has(id)) { added.push(id); continue; }
    const previous = old.get(id);
    const fields = keys.filter(k => previous[k] !== cut[k]);
    if (fields.length) changed.push({ id, fields });
    if (common[index++] !== id) reordered.push(id);
    if (previous.start !== cut.start) shifted.push(id);
  }
  return { added, removed: [...old.keys()].filter(id => !current.has(id)), changed, reordered, shifted };
}

async function render(folder, planFile, report, sources) {
  const inputs = [], filters = [], labels = [];
  for (const [i, cut] of report.cuts.entries()) {
    inputs.push(...demux, '-threads', '2', '-noautorotate', '-i', resolve(dirname(planFile), cut.file));
    filters.push('[' + i + ':v:0]trim=start_frame=' + cut.in + ':end_frame=' + cut.out + ',setpts=PTS-STARTPTS[v' + i + ']');
    labels.push('[v' + i + ']');
  }
  // Concat uses microseconds. Restore the exact verified frame clock without dropping or inserting frames.
  const [num, den] = report.rate.split('/');
  const clock = den + '/' + num;
  filters.push(labels.join('') + 'concat=n=' + labels.length + ':v=1:a=0,settb=' + clock + ',setpts=N[out]');
  try { mkdirSync(folder); } catch { throw Error('Use a new preview folder under an existing writable parent'); }
  const output = join(folder, 'preview.mp4');
  tool('ffmpeg', ['-nostdin', '-n', '-xerror', ...inputs, '-filter_complex_threads', '2',
    '-filter_complex', filters.join(';'), '-map', '[out]', '-an', '-map_metadata', '-1', '-map_chapters', '-1',
    '-c:v', 'libx264', '-threads', '2', '-crf', '18', '-fps_mode', 'cfr',
    '-enc_time_base', clock, '-video_track_timescale', report.timeBase.split('/')[1], '-r', report.rate, output]);
  const actual = probe(output, true);
  requireThat(compatible(report, actual) && actual.frames === report.frames, 'Preview verification failed');
  for (const [path, source] of sources) requireThat(await hash(path) === source.sha256, 'Source changed during render');
  report.preview = { file: 'preview.mp4', silent: true };
  writeFileSync(join(folder, 'review.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
}

try {
  const [, , name, ...args] = process.argv;
  requireThat(name && !name.startsWith('--'), 'Usage: node rough-cut.mjs plan.json [--compare earlier.json] [--preview NEW_FOLDER]');
  const options = new Map();
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i+1];
    requireThat(['--preview', '--compare'].includes(key) && !options.has(key) && value && !value.startsWith('--'), 'Invalid option');
    options.set(key, local(value));
  }
  const sources = new Map();
  const file = local(name);
  const report = await assemble(file, sources);
  if (options.has('--compare')) {
    const earlier = await assemble(options.get('--compare'), sources);
    requireThat(earlier.rate === report.rate, 'Compare plans at the same frame rate so frame positions refer to the same times');
    report.comparison = compare(earlier.cuts, report.cuts);
  }
  if (options.has('--preview')) await render(options.get('--preview'), file, report, sources);
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error('Rough cut stopped:', error.message);
  process.exitCode = 1;
}
