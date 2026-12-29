// film-output-review / film-cut-review / film-request-preflight load step: resolve the attempt or request folder named in the run
// message, read the request's kind (generated, render, recording or cut) and refuse a render, recording or cut record with a
// required field missing or in the wrong form, restore exactly the LFS files it pins, verify every pinned file's SHA-256,
// record whether the project enabled Jev, and write load.json.
// Usage: node load.mjs <artifactsDir> <message>  (message: "<folder> [criteria-file]")
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { artifact, inside, insidePath } from './paths.mjs';

const [outDir, message = ''] = process.argv.slice(2);
const die = (m) => { console.error(`load: ${m}`); process.exit(1); };
if (!outDir) die('usage: node load.mjs <artifactsDir> <message>');
const root = process.cwd();
const words = message.trim().split(/\s+/).filter(Boolean);
if (!words.length) die('the run message must name a folder in the repository, for example reports/production/<batch>/<clip>/attempt-02');
const checked = rel => inside(rel) ?? die('unsafe path or link outside the repository: ' + rel);
const folder = words[0].replace(/\\/g, '/').replace(/\/$/, '');
const folderAbs = insidePath(folder) ?? die('unsafe path or link outside the repository: ' + folder);
if (!fs.existsSync(folderAbs) || !fs.statSync(folderAbs).isDirectory()) die(`folder not found: ${folder}`);
const criteria = words[1] ? words[1].replace(/\\/g, '/') : null;
if (criteria && !fs.statSync(checked(criteria), { throwIfNoEntry: false })?.isFile()) die('criteria file not found: ' + criteria);

const POINTER = 'version https://git-lfs.github.com/spec/v1';
const isPointer = (abs) => {
  const fd = fs.openSync(abs, 'r');
  try { const b = Buffer.alloc(POINTER.length); fs.readSync(fd, b, 0, b.length, 0); return b.toString('utf8') === POINTER; } finally { fs.closeSync(fd); }
};
process.env.NoDefaultCurrentDirectoryInExePath = '1'; // else Windows starts a git.exe of the film project before the installed one
const git = (...a) => spawnSync('git', a, { cwd: root, encoding: 'utf8', windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
const restore = (rels) => {
  const pointers = rels.filter(r => fs.existsSync(checked(r)) && isPointer(checked(r)));
  if (!pointers.length) return [];
  // LFS treats a bare basename as a match at any depth, and pull splits on commas.
  const literal = r => {
    const name = path.relative(root, checked(r)).replace(/\\/g, '/');
    if (/[,*?\[\]\r\n]/.test(name) || /^[!#]/.test(name) || name.trim() !== name) die('ambiguous LFS path: ' + r);
    return '/' + name;
  };
  // Restore only the named files: first from the local LFS store, then by a fetch limited to them.
  git('lfs', 'checkout', '--', ...pointers.map(literal));
  const still = pointers.filter(r => isPointer(checked(r)));
  if (still.length) git('lfs', 'pull', '--include=' + still.map(literal).join(','), '--exclude=');
  return pointers.map(r => ({ path: r, restored: !isPointer(checked(r)) }));
};
const sha = (abs) => crypto.createHash('sha256').update(fs.readFileSync(abs)).digest('hex');

const requestRel = [folder + '/run/request.json', folder + '/request.json'].find(r => fs.existsSync(checked(r)));
if (!requestRel) die(`no request.json in ${folder}/run/ or ${folder}/`);
let request;
try { request = JSON.parse(fs.readFileSync(path.join(root, requestRel), 'utf8')); } catch (e) { die(`${requestRel} is not valid JSON: ${e.message}`); }

// The request's kind: generated (also when kind is absent, so an older request reads as before), a render drawn by
// code, a recording of real software, or a cut, an assembled film. All but generated must hold the fields below.
const kind = request?.kind === undefined ? 'generated' : request.kind;
if (!['generated', 'render', 'recording', 'cut'].includes(kind)) die(`${requestRel}: kind must be generated, render, recording or cut, not ${JSON.stringify(kind)}`);
const text = (v) => typeof v === 'string' && v.trim() !== '';
const positive = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;
const pin = (v) => text(v?.path) && typeof v.sha256 === 'string' && /^[a-f0-9]{64}$/.test(v.sha256);
const named = (v) => Array.isArray(v) && v.length > 0 && v.every((t) => text(t?.name) && text(t?.version));
const size = (v) => Number.isInteger(v?.width) && v.width > 0 && Number.isInteger(v?.height) && v.height > 0;
const PIN = '{ path, sha256 } with a 64-digit lowercase SHA-256';
// [field, check, form, optional]; an optional field is checked only when present.
const FIELDS = {
  render: [
    ['brief', text, 'text'],
    ['source.commit', (v) => typeof v === 'string' && /^[0-9a-f]{40}$/i.test(v), '40 hex digits'],
    ['tools', named, 'a non-empty list of { name, version }'],
    ['renderer', text, 'text: the renderer as it reports itself'],
    ['inputs', (v) => Array.isArray(v) && v.every(pin), `a list, possibly empty, of ${PIN}`],
    ['seed', (v) => v === null || (typeof v === 'number' && Number.isFinite(v)), 'a number, or null when nothing is random'],
    ['fps', positive, 'a number above 0'],
    ['size', size, '{ width, height } in whole pixels'],
    ['frameRange', (v) => Number.isInteger(v?.first) && v.first >= 0 && Number.isInteger(v?.last) && v.last >= v.first, '{ first, last }, whole frame numbers with last not below first'],
    ['framemd5', pin, `${PIN} of the ffmpeg framemd5 list of the lossless frames`],
    ['rerender', (v) => pin(v?.framemd5) && text(v?.renderer), `{ framemd5: ${PIN}, renderer } from a second render`, true],
  ],
  recording: [
    ['brief', text, 'text'],
    ['software', named, 'a non-empty list of { name, version }'],
    ['script', pin, `${PIN} of the capture script`],
    ['data', text, 'text: the data set shown'],
    ['fps', positive, 'a number above 0'],
    ['size', size, '{ width, height } in whole pixels'],
    ['text', pin, `${PIN} of the terminal output as text`, true],
  ],
  cut: [
    ['brief', text, 'text'],
    ['edl', pin, `${PIN} of the edit decision list`],
    ['sources', (v) => Array.isArray(v) && v.length > 0 && v.every(pin), `a non-empty list of ${PIN}`],
  ],
};
const bad = (FIELDS[kind] ?? []).filter(([field, ok, , optional]) => {
  const v = field.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), request);
  return !(optional && v === undefined) && !ok(v);
});
if (bad.length) die(`${requestRel}: a ${kind} request needs these fields in the form given: ${bad.map(([field, , form]) => `${field} (${form})`).join('; ')}`);

const runDir = path.dirname(path.join(root, requestRel));
const original = fs.readdirSync(runDir).filter((n) => /^original\.(mp4|mov|webm|png|jpg|jpeg|wav|mp3|flac)$/i.test(n)).map((n) => path.relative(root, path.join(runDir, n)).replace(/\\/g, '/'));

// Every { path, sha256 } object anywhere in the request is a pinned input or source.
const pinned = [];
(function walk(v, at) {
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}/${i}`));
  else if (v && typeof v === 'object') {
    if (typeof v.path === 'string' && typeof v.sha256 === 'string' && /^[a-f0-9]{64}$/.test(v.sha256)) pinned.push({ pointer: at, path: v.path.replaceAll(path.sep, '/'), sha256: v.sha256, bytes: v.bytes ?? null });
    for (const [k, x] of Object.entries(v)) walk(x, `${at}/${k}`);
  }
})(request, '');

const JEV_MARKER = '.archon/workflows/hornbook/.shared/jev.json';
const marker = checked(JEV_MARKER);
const unique = [...new Set([...pinned.map(p => p.path).filter(r => inside(r)), ...original, ...(criteria ? [criteria] : [])])];
const restored = restore(unique);
const files = pinned.map((p) => {
  const abs = inside(p.path);
  if (!abs) return { ...p, state: 'unsafe-path' };
  if (!fs.existsSync(abs)) return { ...p, state: 'missing' };
  if (isPointer(abs)) return { ...p, state: 'lfs-pointer' };
  const actual = sha(abs);
  return { ...p, state: actual === p.sha256 ? 'match' : 'mismatch', actualSha256: actual, actualBytes: fs.statSync(abs).size };
});
const originals = original.map((r) => ({ path: r, bytes: fs.statSync(path.join(root, r)).size, sha256: isPointer(path.join(root, r)) ? null : sha(path.join(root, r)), lfsPointer: isPointer(path.join(root, r)) }));
const summary = Object.fromEntries(['match', 'mismatch', 'missing', 'lfs-pointer', 'unsafe-path'].map((s) => [s, files.filter((f) => f.state === s).length]));
// hb writes this marker only when the project sets "jev": true; without it no step may call Jev.
let jevEnabled = false;
try { jevEnabled = JSON.parse(fs.readFileSync(marker, 'utf8')).enabled === true; } catch { jevEnabled = false; }
const record = { kind, folder, request: requestRel, requestSha256: sha(path.join(root, requestRel)), criteria, originals, pinned: files, restored, summary, jev: { enabled: jevEnabled, marker: JEV_MARKER }, loadedAt: new Date().toISOString() };
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(artifact(outDir, 'load.json'), JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify({ kind, folder, request: requestRel, originals: originals.length, pinned: files.length, summary, jev: jevEnabled }));
