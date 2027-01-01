// Turn a list of stills, captions and lengths into one silent draft film: node reel.mjs plan.json reel-1.mp4
import { spawnSync } from 'node:child_process';
import { constants, copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { getPriority, setPriority, tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

// Let other programs on the computer go first. FFmpeg inherits this priority.
try { if (getPriority() < 10) setPriority(10); } catch { /* the system refused, and the work matters more */ }

const W = 1280, H = 720, FPS = 24;
const TITLE = 34, LARGE = 56, DRAFT = 20; // text sizes in pixels, never shrunk to make a text fit
const PICTURE = 540; // lines of the frame that a picture always keeps
const PAD = 8, TEXT_WIDTH = 1200;
const GREY = '0x606060'; // black and white parts of a transparent picture both show on it
const fields = ['seconds', 'picture', 'title', 'draft'];
const lineHeight = size => Math.ceil(size * 1.2);
const requireThat = (ok, message) => { if (!ok) throw Error(message); };

function readPlan(file) {
  let plan;
  try { plan = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); }
  catch (error) { throw Error('Plan: cannot read ' + file + ' as JSON. ' + error.message.replace(/\s+/g, ' ')); }
  requireThat(Array.isArray(plan), 'Plan: it must be a list with one entry per shot.');
  requireThat(plan.length, 'Plan: the list is empty.');
  let seconds = 0, start = 0;
  return plan.map((shot, i) => {
    const check = (ok, message) => requireThat(ok, 'Shot ' + (i + 1) + ': ' + message);
    check(shot && typeof shot === 'object' && !Array.isArray(shot), 'it must be an object such as {"seconds": 4, "title": "..."}.');
    const unknown = Object.keys(shot).find(key => !fields.includes(key));
    check(unknown === undefined, 'unknown field ' + JSON.stringify(unknown) + '. Use ' + fields.join(', ') + '.');
    check(Number.isFinite(shot.seconds) && shot.seconds > 0, 'seconds must be a positive number.');
    check(shot.picture !== undefined || shot.title !== undefined, 'it needs a picture or a title.');
    for (const key of ['picture', 'title', 'draft']) {
      const value = shot[key];
      check(value === undefined || typeof value === 'string' && value.trim() && !/[\p{Cc}\u2028\u2029]/u.test(value.replace(/\r?\n/g, '')),
        key + ' must be text, not empty and without control characters, U+2028 and U+2029.');
    }
    const picture = shot.picture && resolve(dirname(file), shot.picture);
    check(!picture || statSync(picture, { throwIfNoEntry: false })?.isFile(), 'the picture ' + shot.picture + ' is missing.');
    seconds += shot.seconds;
    // Round the end on the clock of the whole film, so that rounding errors do not add up.
    const end = Math.round(seconds * FPS), frames = end - start;
    check(frames > 0, 'seconds is too short, the shot gets no frame.');
    start = end;
    return { ...shot, name: 'Shot ' + (i + 1), file: picture, frames };
  });
}

function ffmpeg(cwd, args) {
  const { status, error, stdout, stderr } = spawnSync('ffmpeg', ['-v', 'error', '-nostdin', '-xerror', ...args],
    { cwd, windowsHide: true, maxBuffer: 1 << 30 });
  requireThat(error?.code !== 'ENOENT', 'FFmpeg was not found. Install it or add it to PATH.');
  requireThat(!String(stderr).includes("No such filter: 'ass'"),
    'FFmpeg has no ass filter, which writes the text of the film. Use an FFmpeg build that has it.');
  // Without Fontconfig's own settings some builds complain about them first, even when they write the text.
  const reason = String(stderr).trim().split(/\r?\n/).find(line => !line.startsWith('Fontconfig '));
  requireThat(!error && status === 0, 'FFmpeg failed: ' + (error?.message ?? (reason || 'exit code ' + status)));
  return stdout;
}

// One filter writes all lines, because every ass filter loads the fonts again. The working folder is FFmpeg's current
// folder, so the path needs no escaping inside the filter.
function drawText(work, width, height, lines) {
  // ass obeys {...} and commands such as \N. A backslash before a brace and an invisible U+2060 after a backslash stop that.
  const plain = text => text.replace(/\\/g, '\\\u2060').replace(/[{}]/g, '\\$&');
  // Without the line on the matrix FFmpeg 9.1 draws white as grey.
  writeFileSync(join(work, 'text.ass'), ['[Script Info]', 'ScriptType: v4.00+', 'YCbCr Matrix: None', 'PlayResX: ' + width, 'PlayResY: ' + height, 'WrapStyle: 2',
    // With the encoding -1 the first letter of a line decides whether the line runs from right to left.
    '[V4+ Styles]', 'Format: Name, Fontname, PrimaryColour, Encoding', 'Style: Default,sans-serif,&H00FFFFFF,-1',
    '[Events]', 'Format: Start, End, Style, Text',
    // An ass size counts the height of a line. 1.15 times the text size gives letters of that size in common fonts.
    ...lines.map(({ text, size, place }) => 'Dialogue: 0:00:00.00,9:59:59.00,Default,{\\fs' + size * 1.15 + place + '}' + plain(text))].join('\n'));
  return 'ass=filename=text.ass';
}

// The width of each character of a shot as a share of the text size, measured in FFmpeg's own drawing. Measure and draw
// the same characters: ass takes a character that its font lacks from a font it has loaded for another character.
function measure(work, characters) {
  const size = 40, times = 10, width = size * times * 3, row = size * 2, widths = new Map();
  // An Arabic letter has up to four forms, and which of them is the widest depends on the font. So each is measured: the
  // invisible U+200D joins the letter on its side, and U+200C keeps it apart from the next one. A mark has no such forms.
  const forms = characters.flatMap(c => !/(?!\p{M})\p{Script=Arabic}/u.test(c) ? [[c, c]]
    : [c, '\u200D' + c, c + '\u200D', '\u200D' + c + '\u200D'].map(form => [c, form + '\u200C']));
  // A real caption has fewer than 1000 of them, so one picture measures the whole text of a shot.
  for (let from = 0; from < forms.length; from += 1000) {
    // U+FFFF is never a letter: a character that looks like it is missing from the font.
    const part = [['', ''], ['\uFFFF', '\uFFFF'], ...forms.slice(from, from + 1000)];
    // Each row is cut off at its edges, so that piled-up accents do not reach the row above.
    const text = drawText(work, width, row * part.length, part.map(([, form], i) => ({ text: 'H' + form.repeat(times) + 'H', size,
      place: '\\an4\\pos(0,' + (i + 0.5) * row + ')\\clip(0,' + i * row + ',' + width + ',' + (i + 1) * row + ')' })));
    const pixels = ffmpeg(work, ['-f', 'lavfi', '-i', 'color=black:s=' + width + 'x' + row * part.length, '-frames:v', '1',
      '-vf', text, '-pix_fmt', 'gray', '-f', 'rawvideo', '-']);
    const rows = part.map((_, i) => pixels.subarray(i * row * width, (i + 1) * row * width));
    // The middle of a row shows where its last H ends, and the sum of its pixels how much is drawn.
    const ends = rows.map(line => line.subarray(row / 2 * width, (row / 2 + 1) * width).findLastIndex(value => value > 60));
    const ink = rows.map(line => line.reduce((sum, value) => sum + value, 0));
    requireThat(ink[0], 'FFmpeg finds no font to write with. Install one, such as DejaVu Sans.');
    part.forEach(([c], i) => {
      // A font can hold an empty picture for a character, which would vanish from the film. Accents lie on the H and add little.
      const drawn = ink[i] > 1.1 * ink[0] || /[\p{Zs}\p{M}\p{Default_Ignorable_Code_Point}]/u.test(c);
      // Some fonts draw a missing character as nothing and as wide as a space. ass draws U+00A0 as a space.
      const missing = !/[ \u00A0]/.test(c) && rows[i].equals(rows[1]);
      if (i > 1 && drawn && !missing) widths.set(c, Math.max(widths.get(c) ?? 0, (ends[i] - ends[0]) / times / size));
    });
  }
  return widths;
}

function breakLines(text, size, widths) {
  const unknown = [...text].find(c => !/[\r\n]/.test(c) && !widths.has(c));
  requireThat(!unknown, 'the font has no character ' + unknown + ' (U+' + unknown?.codePointAt().toString(16).toUpperCase().padStart(4, '0') +
    '). Write the text without it.');
  const width = line => [...line].reduce((sum, c) => sum + widths.get(c), 0) * size;
  return text.split(/\r?\n/).flatMap(paragraph => {
    const lines = [];
    for (const word of paragraph.split(' ')) {
      requireThat(width(word) <= TEXT_WIDTH, 'the text does not fit, one word is wider than the frame: ' + word.slice(0, 40));
      const longer = lines.length ? lines.at(-1) + ' ' + word : word;
      if (lines.length && width(longer) <= TEXT_WIDTH) lines[lines.length - 1] = longer;
      else lines.push(word);
    }
    return lines;
  });
}

function layout(shot, widths) {
  const block = (text, size) => {
    const lines = text === undefined ? [] : breakLines(text, size, widths);
    return { lines, size, height: lines.length * lineHeight(size) };
  };
  const title = block(shot.title, shot.file ? TITLE : LARGE), draft = block(shot.draft, DRAFT);
  const above = shot.file && title.height ? title.height + 2 * PAD : 0;
  const below = draft.height ? draft.height + 2 * PAD : 0;
  const room = H - above - below;
  if (shot.file) requireThat(room >= PICTURE, 'the text does not fit, it leaves the picture ' + Math.max(room, 0) + ' of ' + H +
    ' lines and the picture needs ' + PICTURE + '. Shorten the title or the draft line.');
  // The large title stands in the middle of the frame, so it keeps the same distance above as the draft line needs below.
  else requireThat(title.height <= H - 2 * Math.max(below, PAD), 'the text does not fit in the frame. Shorten the title or the draft line.');
  title.top = shot.file ? PAD : (H - title.height) / 2;
  draft.top = H - PAD - draft.height;
  return { above, room, blocks: [title, draft] };
}

function encode(work, shot, index, { above, room, blocks }) {
  const lines = blocks.flatMap(({ lines, size, top }) => lines.map((text, i) =>
    ({ text, size, place: '\\an5\\pos(' + W / 2 + ',' + (top + (i + 0.5) * lineHeight(size)) + ')' })));
  const fit = 'min(' + W + '/iw,' + room + '/ih)';
  let graph = 'color=' + GREY + ':s=' + W + 'x' + H + ':r=' + FPS + ',trim=end_frame=1,format=gbrp[grey];[grey]';
  if (shot.file) {
    // Without an extension FFmpeg goes by the content, and a % in the name is no pattern.
    // Write the bytes: a copied file would stay write-protected and block the next picture.
    writeFileSync(join(work, 'picture'), readFileSync(shot.file));
    graph = "[0:v]scale=w='max(1,round(iw*" + fit + "))':h='max(1,round(ih*" + fit + "))',format=gbrap[picture];" + graph +
      '[picture]overlay=x=(W-w)/2:y=' + above + '+(' + room + '-h)/2:format=gbrp,';
  }
  // Draw one frame and repeat it, so that a shot looks the same from its first to its last frame.
  graph += [...(lines.length ? [drawText(work, W, H, lines)] : []), 'scale=out_color_matrix=bt709:out_range=tv', 'format=yuv420p',
    'loop=loop=' + (shot.frames - 1) + ':size=1', 'settb=1/' + FPS, 'setpts=N[film]'].join(',');
  // Without B-frames the pieces of very short shots join with the right length.
  ffmpeg(work, ['-err_detect', 'explode', ...(shot.file ? ['-i', 'picture'] : []), '-filter_complex', graph, '-map', '[film]',
    '-frames:v', shot.frames, '-r', FPS, '-c:v', 'libx264', '-bf', '0', '-crf', '18', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-map_metadata', '-1', index + '.mp4']);
}

let work;
try {
  const [planFile, film, ...rest] = process.argv.slice(2);
  requireThat(planFile && /\.mp4$/i.test(film ?? '') && !rest.length, 'Usage: node reel.mjs plan.json reel-1.mp4');
  const taken = film + ' already exists. Give each draft its own name, such as reel-2.mp4.';
  requireThat(!existsSync(film), taken);
  requireThat(existsSync(dirname(resolve(film))), 'The folder for ' + film + ' does not exist.');
  const shots = readPlan(planFile);
  work = mkdtempSync(join(tmpdir(), 'hb-reel-'));
  const named = (shot, action) => {
    try { return action(); }
    catch (error) { throw Error(shot.name + ': ' + error.message); }
  };
  const layouts = shots.map(shot => {
    const characters = new Set((shot.title ?? '') + (shot.draft ?? ''));
    const widths = characters.size ? measure(work, [...characters].filter(c => !/[\r\n]/.test(c))) : new Map();
    return named(shot, () => layout(shot, widths));
  });
  shots.forEach((shot, i) => named(shot.file ? { name: shot.name + ': cannot read or draw ' + shot.picture } : shot,
    () => encode(work, shot, i, layouts[i])));
  writeFileSync(join(work, 'list.txt'), shots.map((_, i) => "file '" + i + ".mp4'\n").join(''));
  ffmpeg(work, ['-f', 'concat', '-i', 'list.txt', '-c', 'copy', 'film.mp4']);
  try { copyFileSync(join(work, 'film.mp4'), film, constants.COPYFILE_EXCL); }
  catch (error) { throw error.code === 'EEXIST' ? Error(taken) : error; }
  const frames = shots.reduce((sum, shot) => sum + shot.frames, 0);
  console.log(basename(film) + ': ' + shots.length + (shots.length === 1 ? ' shot, ' : ' shots, ') + (frames / FPS).toFixed(2) + ' seconds.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (work) rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
