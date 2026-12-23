import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const cli = fileURLToPath(new URL('../harness/video-creator/skills/shot-previsualization/reel.mjs', import.meta.url));
const missing = ['ffmpeg', 'ffprobe'].find(tool => spawnSync(tool, ['-version']).error?.code === 'ENOENT');
const media = { skip: missing && (missing + ' unavailable') };
const W = 1280, H = 720;

function workspace(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'hb-reel test-'));
  t.after(() => rmSync(cwd, { force: true, recursive: true, maxRetries: 5 }));
  // The plan has its own folder, so a picture path that started at the working folder would fail.
  mkdirSync(join(cwd, 'plans'));
  mkdirSync(join(cwd, 'temp'));
  const temp = { TEMP: join(cwd, 'temp'), TMP: join(cwd, 'temp'), TMPDIR: join(cwd, 'temp') };
  function reel(plan, { film = 'reel-1.mp4', env = {} } = {}) {
    writeFileSync(join(cwd, 'plans', 'plan.json'), typeof plan === 'string' ? plan : JSON.stringify(plan));
    const result = spawnSync(process.execPath, [cli, 'plans/plan.json', film],
      { cwd, encoding: 'utf8', env: { ...process.env, ...temp, ...env } });
    assert.deepEqual(readdirSync(join(cwd, 'temp')), [], 'a temporary folder stayed behind');
    return result;
  }
  function refuse(plan, message, options) {
    const { status, stdout, stderr } = reel(plan, options);
    assert.equal(status, 1, stderr + stdout);
    assert.match(stderr, message);
    assert.equal(stderr.trim().split('\n').length, 1, 'more than one message: ' + stderr);
    assert.equal(stdout, '');
    assert.equal(existsSync(join(cwd, 'reel-1.mp4')), false);
  }
  function make(plan, film) {
    const { status, stdout, stderr } = reel(plan, { film });
    assert.equal(status, 0, stderr + stdout);
    return stdout;
  }
  const picture = (name, source, filter) => execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', source,
    '-vf', filter, '-frames:v', '1', '-update', '1', join(cwd, 'plans', name)]);
  function frames(film = 'reel-1.mp4') {
    const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', join(cwd, film), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
      { maxBuffer: 1 << 30 });
    return Array.from({ length: raw.length / (W * H * 3) }, (_, i) => raw.subarray(i * W * H * 3, (i + 1) * W * H * 3));
  }
  return { cwd, reel, make, refuse, picture, frames };
}

// The box around all pixels that `match(r, g, b)` accepts.
function box(frame, match) {
  const found = { left: W, top: H, right: -1, bottom: -1 };
  for (let i = 0; i < frame.length; i += 3) {
    if (!match(frame[i], frame[i + 1], frame[i + 2])) continue;
    const x = i / 3 % W, y = Math.floor(i / 3 / W);
    found.left = Math.min(found.left, x);
    found.right = Math.max(found.right, x);
    found.top = Math.min(found.top, y);
    found.bottom = Math.max(found.bottom, y);
  }
  assert.ok(found.right >= 0, 'nothing found in the frame');
  return { ...found, width: found.right - found.left + 1, height: found.bottom - found.top + 1 };
}
const text = (r, g, b) => Math.min(r, g, b) > 170;
const red = (r, g, b) => r > 170 && g < 90 && b < 90;
const blue = (r, g, b) => b > 170 && r < 90 && g < 90;
const colour = (r, g, b) => Math.max(r, g, b) - Math.min(r, g, b) > 90;
const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, a + ' is not within ' + by + ' of ' + b);
function difference(a, b) {
  let most = 0;
  for (let i = 0; i < a.length; i++) most = Math.max(most, Math.abs(a[i] - b[i]));
  return most;
}

test('a faulty plan is refused before FFmpeg is needed, and the message names the shot or the plan', t => {
  const { refuse, cwd } = workspace(t);
  const good = { seconds: 1, title: 'Good.' };
  mkdirSync(join(cwd, 'plans', 'folder'));
  for (const [plan, message] of [
    ['{ not json', /^Plan: /], [{ shots: [good] }, /^Plan: .*list/], [[], /^Plan: .*empty/],
    [[good, 'text'], /^Shot 2: /], [[good, null], /^Shot 2: /],
    [[good, { ...good, tittle: 'x' }], /^Shot 2: .*tittle/],
    [[good, { title: 'x' }], /^Shot 2: .*seconds/], [[good, { ...good, seconds: '2' }], /^Shot 2: .*seconds/],
    [[good, { ...good, seconds: 0 }], /^Shot 2: .*seconds/], ['[{"title":"x","seconds":1e999}]', /^Shot 1: .*seconds/],
    [[good, { ...good, seconds: 0.01 }], /^Shot 2: .*frame/],
    [[good, { seconds: 1, draft: 'x' }], /^Shot 2: .*picture.*title/],
    [[good, { ...good, title: ' ' }], /^Shot 2: .*title/], [[good, { ...good, draft: 7 }], /^Shot 2: .*draft/],
    [[good, { ...good, draft: 'This joins\u2028two words' }], /^Shot 2: .*draft.*U\+2028/],
    [[good, { seconds: 1, picture: 'none.png' }], /^Shot 2: .*none\.png/],
    [[good, { seconds: 1, picture: 'folder' }], /^Shot 2: .*folder/]
  ]) refuse(plan, message, { env: withoutFfmpeg(cwd) });
});

function withoutFfmpeg(cwd) {
  // Windows spells the name Path; a second spelling would leave the real one in place.
  const names = Object.keys(process.env).filter(name => name.toUpperCase() === 'PATH');
  return Object.fromEntries([...names, 'PATH'].map(name => [name, cwd]));
}

test('without FFmpeg the command says so, and an existing film or a missing folder stops it earlier', t => {
  const { refuse, cwd } = workspace(t);
  const plan = [{ seconds: 1, title: 'Good.' }], env = withoutFfmpeg(cwd);
  refuse(plan, /FFmpeg.*not found/, { env });
  writeFileSync(join(cwd, 'seen.mp4'), 'the film the owner saw');
  refuse(plan, /seen\.mp4 .*exists/, { env, film: 'seen.mp4' });
  assert.equal(readFileSync(join(cwd, 'seen.mp4'), 'utf8'), 'the film the owner saw');
  refuse(plan, /nowhere/, { env, film: 'nowhere/reel.mp4' });
});

// Windows cannot start a script named ffmpeg, so the stand-in replaces spawnSync inside the command.
function ffmpegThatCannotWrite(cwd, stderr, status = 8) {
  const file = join(cwd, 'stand-in.mjs');
  writeFileSync(file, `import child from 'node:child_process';
import { syncBuiltinESMExports } from 'node:module';
child.spawnSync = (bin, args) => {
  if (bin !== 'ffmpeg' || !args.some(arg => String(arg).includes('ass=filename='))) throw Error('unexpected call: ' + bin + ' ' + args);
  return { status: ${status}, stdout: Buffer.alloc(0), stderr: Buffer.from(${JSON.stringify(stderr)}) };
};
syncBuiltinESMExports();
`);
  return { NODE_OPTIONS: '--import=' + pathToFileURL(file).href };
}

test('an FFmpeg without the ass filter is named as the problem, with what to do', t => {
  const { refuse, cwd } = workspace(t);
  const env = ffmpegThatCannotWrite(cwd, "[AVFilterGraph @ 0x1] No such filter: 'ass'\nError opening output files: Filter not found\n");
  refuse([{ seconds: 1, title: 'Good.' }], /ass filter.*Use an FFmpeg build that has it/, { env });
});

test('another failure while FFmpeg writes text is repeated and not blamed on a missing filter', t => {
  const { refuse, cwd } = workspace(t);
  const plan = [{ seconds: 1, title: 'Good.' }], reply = 'Could not initialize libass.';
  refuse(plan, /^FFmpeg failed: Could not initialize libass\.\n$/, { env: ffmpegThatCannotWrite(cwd, reply + '\n') });
  // FFmpeg puts the name of the failing filter in front, so the word ass alone proves nothing.
  refuse(plan, /^FFmpeg failed: \[Parsed_ass_0 @ 0x1\] Could not initialize libass\.\n$/,
    { env: ffmpegThatCannotWrite(cwd, '[Parsed_ass_0 @ 0x1] ' + reply + '\n[AVFilterGraph @ 0x1] Error initializing filters\n') });
  refuse(plan, /^FFmpeg failed: Could not initialize libass\.\n$/,
    { env: ffmpegThatCannotWrite(cwd, 'Fontconfig error: Cannot load default config file\n' + reply + '\n') });
  // On a computer without fonts ass draws nothing and FFmpeg reports success.
  refuse(plan, /finds no font/, { env: ffmpegThatCannotWrite(cwd, '', 0) });
});

test('a damaged picture and a text that cannot fit or be drawn are refused with the number of the shot', media, t => {
  const { refuse, picture, cwd } = workspace(t);
  const good = { seconds: 0.1, title: 'Good.' };
  picture('whole.jpg', 'testsrc2=s=800x500', 'null');
  picture('fine.png', 'color=red:s=80x50', 'null');
  const whole = readFileSync(join(cwd, 'plans', 'whole.jpg'));
  writeFileSync(join(cwd, 'plans', 'cut-off.jpg'), whole.subarray(0, whole.length / 2));
  writeFileSync(join(cwd, 'plans', 'notes.png'), 'not a picture');
  refuse([good, { seconds: 0.1, picture: 'cut-off.jpg' }], /^Shot 2: .*cut-off\.jpg/);
  refuse([good, { seconds: 0.1, picture: 'notes.png' }], /^Shot 2: .*notes\.png/);
  // 200 words are too many with a narrow font too.
  refuse([good, { seconds: 0.1, title: 'word '.repeat(200) }], /^Shot 2: .*fit/);
  refuse([good, { seconds: 0.1, title: 'W'.repeat(60) }], /^Shot 2: .*fit/);
  // Ten copies of an accent can pile up into the row above, where the missing character is measured.
  refuse([good, { ...good, draft: 'No font draws \u{10FFFD}\u0301' }], /^Shot 2: .*font/);
  refuse([good, { seconds: 0.1, picture: 'fine.png', title: 'word '.repeat(200) }], /^Shot 2: .*fit/);
});

// Gives the font of this computer a trait of another one: it draws `character` with the picture of `like`.
function fontThatDraws(cwd, character, like) {
  const file = join(cwd, 'font.mjs');
  writeFileSync(file, `import child from 'node:child_process';
import { readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const { spawnSync } = child;
child.spawnSync = (bin, args, options) => {
  const result = spawnSync(bin, args, options);
  if (args.includes('rawvideo')) {
    const lines = readFileSync(options.cwd + '/text.ass', 'utf8').split('\\n').filter(line => line.startsWith('Dialogue'));
    const [to, from] = ${JSON.stringify([character, like])}.map(c => lines.findIndex(line => line.endsWith('}H' + c.repeat(10) + 'H')));
    const row = result.stdout.length / lines.length;
    result.stdout.copy(result.stdout, to * row, from * row, (from + 1) * row);
  }
  return result;
};
syncBuiltinESMExports();
`);
  return { NODE_OPTIONS: '--import=' + pathToFileURL(file).href };
}

test('a character that the font leaves empty is refused, and a space never is', media, t => {
  const { refuse, reel, cwd } = workspace(t);
  const plan = [{ seconds: 0.1, title: 'Two words' }];
  // Many fonts hold an empty picture for U+2800, but not all do. So here the letter w gets one.
  refuse(plan, /^Shot 1: .*font.*U\+0077/, { env: fontThatDraws(cwd, 'w', '') });
  // Nimbus Sans draws a missing character as nothing and as wide as a space.
  const { status, stderr } = reel(plan, { env: fontThatDraws(cwd, '\uFFFF', ' ') });
  assert.equal(status, 0, stderr);
});

test('captions in Arabic letters, which join, stay inside the frame and run from right to left', media, t => {
  const { reel, frames } = workspace(t);
  // In most fonts the letters of the sentence are widest alone or at the end of a word, and those of the laughter inside it.
  const titles = ['نگهبان از پله‌های خیس فانوس دریایی قدیمی بالا می‌رود در حالی که طوفان قایق قرمز را به صخره‌های سیاه می‌کوبد.',
    'هاهاها! '.repeat(30).trim(), 'نگهبان بیدار است.'];
  const { status, stderr } = reel(titles.map(title => ({ seconds: 0.1, title })));
  const listed = String(spawnSync('fc-list', [':charset=6af 6cc']).stdout ?? '').trim();
  if (stderr.includes('the font has no character') && !listed) return t.skip('no font with Persian letters');
  assert.equal(status, 0, stderr);
  const all = frames(), last = all.at(-1);
  for (const frame of [all[0], all[3]]) {
    const { width } = box(frame, text);
    assert.ok(width <= 1200, 'a line is ' + width + ' pixels wide');
  }
  // The full stop ends the sentence, so it is the narrow sign at the left end. Else the wide end of the last word is there.
  const { left, top, bottom } = box(last, text);
  const inked = x => Array.from({ length: bottom - top + 1 }, (_, i) => ((top + i) * W + x) * 3).some(at => text(last[at], last[at + 1], last[at + 2]));
  let end = left;
  while (inked(end)) end++;
  assert.ok(end - left < 20, 'the first sign from the left is ' + (end - left) + ' pixels wide');
});

test('each shot is measured with the characters it is drawn with and no others', media, t => {
  // ass takes a letter that its font lacks from a font it has loaded for another letter, and then the widths differ.
  const { cwd, reel } = workspace(t);
  const spy = join(cwd, 'spy.mjs'), log = join(cwd, 'log');
  writeFileSync(spy, `import child from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const { spawnSync } = child;
child.spawnSync = (bin, args, options) => {
  if (args.some(arg => String(arg).includes('ass=filename='))) appendFileSync(${JSON.stringify(log)}, readFileSync(options.cwd + '/text.ass', 'utf8') + '\\f');
  return spawnSync(bin, args, options);
};
syncBuiltinESMExports();
`);
  const { status, stderr } = reel([{ seconds: 0.1, title: 'abc' }, { seconds: 0.1, title: 'xyz' }],
    { env: { NODE_OPTIONS: '--import=' + pathToFileURL(spy).href } });
  assert.equal(status, 0, stderr);
  const pictures = readFileSync(log, 'utf8').split('\f').slice(0, -1).map(file => file.split('\n').filter(line => line.startsWith('Dialogue'))
    .map(line => line.slice(line.indexOf('}') + 1)).join('').replace(/[H\uFFFF]/g, ''));
  assert.ok(pictures.length >= 4);
  for (const letters of pictures) assert.ok(/^[abc]+$|^[xyz]+$/.test(letters), 'one picture holds ' + letters);
});

test('one command makes a silent film that shows each whole picture for its time', media, t => {
  const { make, picture, frames, cwd } = workspace(t);
  // A blue start and a red end show that nothing is cropped or turned round.
  picture('wide %02d.png', 'color=blue:s=800x200', 'drawbox=x=400:w=400:color=red:t=fill');
  picture('tall.jpg', 'color=blue:s=200x800', 'drawbox=y=400:h=400:color=red:t=fill');
  picture('small.png', 'color=red:s=40x30', 'format=rgba,geq=r=255:g=0:b=0:a=255*gte(X\\,20)');
  // Approved stills are often write-protected. That must not stop the pictures after them.
  chmodSync(join(cwd, 'plans', 'wide %02d.png'), 0o444);
  // The ends at 2.4, 4.8, 7.2 and 13.2 frames round to 2, 5, 7 and 13; rounding each length alone gives 12.
  const output = make([
    { seconds: 0.1, title: 'The keeper pulls the lever' },
    { seconds: 0.1, picture: 'wide %02d.png', title: 'The light comes on, żółć', draft: 'Rough drawing' },
    { seconds: 0.1, picture: 'tall.jpg' },
    { seconds: 0.25, picture: 'small.png' }
  ]);
  assert.match(output, /4 shots.*0\.54 seconds/);
  const { streams } = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_entries',
    'stream=codec_type,codec_name,width,height,pix_fmt,r_frame_rate,avg_frame_rate,nb_read_frames,duration', '-of', 'json',
    join(cwd, 'reel-1.mp4')]));
  assert.deepEqual(streams, [{ codec_name: 'h264', codec_type: 'video', width: W, height: H, pix_fmt: 'yuv420p',
    r_frame_rate: '24/1', avg_frame_rate: '24/1', duration: '0.541667', nb_read_frames: '13' }]);

  const film = frames();
  const same = film.slice(1).map((frame, i) => difference(film[i], frame) < 60 ? '-' : 'cut').join(' ');
  assert.equal(same, '- cut - - cut - cut - - - - -');
  const [alone, wide, tall, small] = [0, 2, 5, 7].map(i => film[i]);

  // FFmpeg 9.1 takes the colours of an ass file for television colours unless the file says otherwise.
  const bright = alone.filter(value => value > 170);
  assert.ok(bright.filter(value => value >= 250).length > bright.length / 2, 'the letters are grey, not white');
  const large = box(alone, text);
  near((large.left + large.right) / 2, W / 2, 6);
  near((large.top + large.bottom) / 2, H / 2, 20);

  const wideBox = box(wide, colour);
  near(wideBox.width / wideBox.height, 4, 0.1);
  near(wideBox.width, W, 4);
  near(box(wide, blue).width, wideBox.width / 2, 4);
  assert.ok(box(wide, blue).left < box(wide, red).left);
  const words = box(wide, text);
  assert.ok(words.top < wideBox.top && words.bottom > wideBox.bottom, 'the title stands above and the draft line below');
  const rows = (from, to) => wide.subarray(from * W * 3, to * W * 3);
  assert.equal(Array.from({ length: wideBox.height }, (_, y) => rows(wideBox.top + y, wideBox.top + y + 1))
    .some(row => { for (let i = 0; i < row.length; i += 3) if (text(row[i], row[i + 1], row[i + 2])) return true; }), false,
  'text covers the picture');

  const tallBox = box(tall, colour);
  near(tallBox.height / tallBox.width, 4, 0.1);
  near(tallBox.height, H, 4);
  assert.ok(box(tall, blue).top < box(tall, red).top);

  const half = box(small, colour);
  near(half.height / half.width, 1.5, 0.05);
  near(half.left, W / 2, 4);
  const at = (x, y) => [...small.subarray((y * W + x) * 3, (y * W + x) * 3 + 3)];
  at(W / 2 - 100, H / 2).forEach((value, i) => near(value, at(5, 5)[i], 4));
});

test('every caption can be read in full, exactly as written', media, t => {
  const { make, picture, frames } = workspace(t);
  picture('dark.png', 'color=0x202020:s=160x90', 'null');
  const long = 'When WILMA MAXWELL-MCMAHON sees the harbour go dark, she climbs 140 steps with a lamp, a rope and the one key nobody else knew about, alone.';
  assert.ok(long.length >= 135 && long.length <= 145);
  const special = `%{n} 100% "a": b, c\\d 'e' [f]; ąż \\N {x}`;
  // Each line lacks one character, has two swapped or another letter. A character the film loses gives the same line as the full text.
  const changed = [...'%{}":,\\\'[];ążx'].map(c => special.replace(c, '')).concat(special.replace('ąż', 'żą'), special.replace('N', 'n'));
  const half = changed.length / 2;
  make([
    { seconds: 1 / 24, title: long, draft: long },
    { seconds: 1 / 24, picture: 'dark.png', title: long },
    { seconds: 0.5, title: Array(half).fill(special).join('\n') },
    { seconds: 1 / 24, title: changed.slice(0, half).join('\n') },
    { seconds: 1 / 24, title: changed.slice(half).join('\n') }
  ]);
  const film = frames();
  assert.equal(film.length, 2 + 12 + 2);
  for (const frame of film.slice(0, 2)) {
    const { left, right, top, bottom } = box(frame, text);
    assert.ok(left >= 10 && right < W - 10 && top >= 2 && bottom < H - 2, JSON.stringify({ left, right, top, bottom }));
    near((left + right) / 2, W / 2, 6);
  }
  const shown = film.slice(2, 14);
  for (const frame of shown) assert.ok(difference(shown[0], frame) < 60, 'the text changes during its shot');
  const { top, height } = box(shown[0], text);
  near(height, half * 68, 30); // a \N that the film obeys would break every line
  const line = (frame, i) => frame.subarray(Math.round(top + i * height / half) * W * 3, Math.round(top + (i + 1) * height / half) * W * 3);
  changed.forEach((words, i) => assert.ok(difference(line(shown[0], i % half), line(film[i < half ? 14 : 15], i % half)) > 100,
    'the film shows the full text and this one alike: ' + words));
});
