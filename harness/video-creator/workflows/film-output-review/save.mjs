// Saves a film workflow node's structured output as <artifactsDir>/<name>.json after checking its shape and the rules
// that the run's own records in the same artifacts folder settle (load.json, grid/manifest.json, grid/probe.json,
// frames.json for a render or recording, joins.json and changes.json for a cut, preflight.json, grill.json), and checks that a cited listening or authority record exists in the repository.
// Run it from the repository root, as the workflow's bash nodes do.
// Usage: printf '%s' "$out" | node save.mjs <artifactsDir> <review|grill|release>
//        node save.mjs <artifactsDir> <name> --check   (final gate: the saved record exists and passes the same checks)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { artifact, inside } from './paths.mjs';
import { validRehearsal } from '../film-request-preflight/rehearsal.mjs';
import { motionGuides } from '../film-request-preflight/motion-guides.mjs';
import { isDeepStrictEqual } from 'node:util';

const [outDir, name, flag] = process.argv.slice(2);
const die = (m) => { console.error(`save: ${m}`); process.exit(1); };
const VERDICTS = {
  review: ['PASS', 'PASS_WITH_DISCLOSURES', 'FAIL', 'BLOCKED'],
  grill: ['READY', 'CHANGES', 'BLOCKED'],
  release: ['RELEASE', 'HOLD'],
};
if (!outDir || !VERDICTS[name]) die('usage: node save.mjs <artifactsDir> <review|grill|release> [--check]');
const file = artifact(outDir, `${name}.json`);
// Another record of this run, or null when it is missing or not JSON.
const read = (rel) => {
  const source = artifact(outDir, rel);
  try { return JSON.parse(fs.readFileSync(source, 'utf8')); } catch { return null; }
};
// A path as the reviewer or a manifest wrote it: relative ones are inside the artifacts folder.
const norm = (p) => { const a = artifact(outDir, p).replace(/\\/g, '/'); return process.platform === 'win32' ? a.toLowerCase() : a; };
const serious = (v) => v.findings.some((f) => f.severity === 'blocker' || f.severity === 'major');
const offPins = (load) => load.pinned.filter((p) => p.state !== 'match').map((p) => `${p.path} is ${p.state}`);
// A record the output cites: a relative path that resolves inside the repository (the working folder of the save step)
// to an existing file. Absolute paths, '..' segments, folders and free text are refused.
const repoFile = (record, field) => {
  const raw = record[field];
  if (typeof raw !== 'string') return false;
  const rel = raw.trim().replace(/\\/g, '/');
  if (flag === '--check' && raw !== rel) return false;
  const file = inside(rel);
  if (!file || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return false;
  record[field] = rel;
  return true;
};

// Older reviewers included absolute source paths. Only load's matching pin can
// authorize an omission, and only on input. Saved citations must all be artifacts.
function matchedSource(citation, pins) {
  if (!path.isAbsolute(citation) || !Array.isArray(pins)) return false;
  const relative = path.relative(outDir, citation);
  if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) return false;
  const absolute = citation.replaceAll(path.sep, '/');
  return pins.some(pin => {
    if (pin?.state !== 'match' || typeof pin.path !== 'string' || typeof pin.sha256 !== 'string' || !/^[a-f0-9]{64}$/.test(pin.sha256)
      || (pin.actualSha256 !== undefined && pin.actualSha256 !== pin.sha256)) return false;
    if (path.sep === '\\' && pin.path.split(/[\\/]/).some(part => part !== '.' && /:|[. ]$/.test(part))) return false;
    if (path.resolve(pin.path).replaceAll(path.sep, '/') !== absolute) return false;
    const source = inside(pin.path);
    const stat = source && fs.lstatSync(source, { throwIfNoEntry: false });
    return stat?.isFile() && stat.nlink === 1;
  });
}

function checkReview(v) {
  if (typeof v.imagesViewed !== 'boolean') die('review: imagesViewed must say whether the reviewer looked at the frames');
  if (!v.imagesViewed && v.verdict !== 'BLOCKED') die('review: a reviewer that did not view the frames can only return BLOCKED');
  for (const k of ['criteria', 'unwatched', 'unheard', 'framesViewed', 'denseChecks', 'jev']) if (!Array.isArray(v[k])) die('review: criteria, unwatched, unheard, framesViewed, denseChecks and jev must be arrays');
  if (typeof v.listening !== 'string') die('review: listening must be the path of the attributed listening record, or an empty string');
  if (v.verdict.startsWith('PASS') && serious(v)) die('review: a PASS cannot carry a blocker or major finding');
  const load = read('load.json');
  if (v.verdict === 'PASS' || v.selection?.recommend === 'select') {
    if (!Array.isArray(load?.pinned)) die('review: PASS or select needs load.json with a pinned array');
    const off = offPins(load);
    if (off.length) die(`review: cannot pass or select unless every pinned file is in state match (${off.join(', ')})`);
  }
  const kind = load?.kind ?? 'generated';
  if (flag !== '--check') {
    const frames = v.framesViewed.filter(p => !matchedSource(p, load?.pinned));
    if (frames.length !== v.framesViewed.length) console.error('review: omitted matched source references from framesViewed. Only run images count toward coverage.');
    v.framesViewed = frames;
  }
  const seen = new Set(v.framesViewed.map(norm));
  // Viewed coverage: every sheet and the native first and last frames the grid step listed.
  if (v.verdict !== 'BLOCKED') {
    const manifest = read('grid/manifest.json');
    if (!manifest || !Array.isArray(manifest.sheets) || !manifest.first?.path || !manifest.last?.path) die('review: grid/manifest.json is missing or incomplete, so only BLOCKED can be saved');
    const unviewed = [...manifest.sheets, manifest.first.path, manifest.last.path].filter((p) => !seen.has(norm(p)));
    if (unviewed.length) die(`review: framesViewed does not list ${unviewed.join(', ')}; a review that did not view every sheet and the first and last frames can only return BLOCKED`);
    const sound = read('sound/report.json');
    if (sound?.audio) {
      const missing = sound.pictures.filter(p => !seen.has(norm(p)));
      if (missing.length) die(`review: framesViewed does not list ${missing.join(', ')}; only BLOCKED can be saved`);
    }
    // A recording is checked for private data on every distinct frame, which the frames step listed.
    if (kind === 'recording') {
      const frames = read('frames.json');
      if (frames?.kind !== 'recording' || !Array.isArray(frames.distinct)) die('review: a recording needs frames.json with its distinct frames, so only BLOCKED can be saved');
      const missed = frames.distinct.map((d) => d?.path).filter((p) => !seen.has(norm(p)));
      if (missed.length) die(`review: framesViewed does not list the distinct frames ${missed.join(', ')}; a review of a recording that did not view every distinct frame can only return BLOCKED`);
    }
    // A cut is judged at every join, on the joins step's record of this film and this edit decision list.
    if (kind === 'cut') {
      const cut = read('joins.json');
      const ids = Array.isArray(cut?.joins) ? cut.joins.map((j) => j?.id) : [];
      const pin = load.pinned?.find((p) => p.pointer === '/edl');
      const fits = Array.isArray(cut?.joins) && Array.isArray(cut.uncovered) && ids.every((id) => typeof id === 'string' && id) && new Set(ids).size === ids.length
        && typeof cut.film?.sha256 === 'string' && cut.film.sha256 === manifest.source?.sha256
        && pin?.state === 'match' && typeof cut.edl?.sha256 === 'string' && /^[a-f0-9]{64}$/.test(cut.edl.sha256) && cut.edl.sha256 === pin.sha256
        && cut.joins.every((j) => typeof j.sheet === 'string' && fs.statSync(artifact(outDir, j.sheet), { throwIfNoEntry: false })?.isFile());
      if (!fits) die('review: a cut needs joins.json with a sheet for every join of this film and edit decision list, so only BLOCKED can be saved');
      const missed = cut.joins.map((j) => j.sheet).filter((p) => !seen.has(norm(p)));
      if (missed.length) die(`review: framesViewed does not list the join sheets ${missed.join(', ')}; a review of a cut that did not view every join can only return BLOCKED`);
      const unjudged = ids.filter((id) => !v.criteria.some((c) => c?.id === id));
      if (unjudged.length) die(`review: criteria has no entry for the joins ${unjudged.join(', ')}; a review of a cut that did not judge every join can only return BLOCKED`);

      const changes = read('changes.json');
      const places = changes?.places;
      if (!Array.isArray(places) || changes.edl?.sha256 !== cut.edl.sha256
        || changes.film?.sha256 !== manifest.source.sha256 || changes.film.path !== manifest.source.path
        || !places.every((p, i) => p?.id === 'P' + String(i + 1).padStart(3, '0') && (p.sheet === null ||
          (typeof p.sheet === 'string' && norm(p.sheet) === norm(`changes/${p.id}.png`) && fs.statSync(artifact(outDir, p.sheet), { throwIfNoEntry: false })?.isFile())))
        || changes.withoutSheet !== Math.max(0, places.length - 40) || places.filter(p => !p.sheet).length !== changes.withoutSheet) {
        die('review: a cut needs changes.json for this film and edit decision list with the measured places and their sheets, so only BLOCKED can be saved');
      }
      for (const p of places) {
        if (!p.sheet) continue;
        if (!seen.has(norm(p.sheet))) die(`review: framesViewed does not list the place sheet ${p.sheet}; only BLOCKED can be saved`);
        const judgments = v.criteria.filter(c => c?.id === p.id);
        if (judgments.length !== 1 || !['pass', 'fail', 'uncertain', 'unverifiable'].includes(judgments[0].result)
          || typeof judgments[0].evidence !== 'string' || !judgments[0].evidence.trim()) {
          die(`review: criteria needs one judgment for place ${p.id} with a valid result and nonblank evidence; only BLOCKED can be saved`);
        }
      }
    }
  }
  // A render passes only when a second render on the same renderer gave identical lossless frames.
  if (kind === 'render' && v.verdict === 'PASS') {
    const frames = read('frames.json');
    if (frames?.kind !== 'render' || frames.reproduced !== true) die(`review: a PASS for a render needs frames.json with reproduced true (found ${frames ? `reproduced ${JSON.stringify(frames.reproduced)}` : 'no frames.json'}); the verdict is PASS_WITH_DISCLOSURES, FAIL or BLOCKED`);
  }
  let needsListening = false;
  if (v.verdict === 'PASS') {
    if (v.unheard.length) die('review: a PASS needs an empty unheard list; with unheard audio the verdict is PASS_WITH_DISCLOSURES, FAIL or BLOCKED');
    // A model reviewer hears nothing: an original with sound passes only with an attributed listening record.
    const probe = read('grid/probe.json');
    if (!probe || !Array.isArray(probe.streams)) die('review: a PASS needs grid/probe.json to show whether the original has sound; the verdict is PASS_WITH_DISCLOSURES, FAIL or BLOCKED');
    needsListening = probe.streams.some((s) => s?.codec_type === 'audio');
  }
  if ((needsListening || v.listening) && !repoFile(v, 'listening')) {
    die(needsListening ? 'review: the original has an audio stream, so a PASS needs listening to name an existing attributed listening record in the repository'
      : 'review: listening must name an existing record in the repository or be empty');
  }
  for (const d of v.denseChecks) {
    if (!d || typeof d.range !== 'string' || typeof d.checked !== 'string' || !Array.isArray(d.paths) || !d.paths.length) die('review: each denseChecks entry needs its time range, its frame paths and what was checked');
    const absent = d.paths.filter((p) => typeof p !== 'string' || !fs.statSync(artifact(outDir, p), { throwIfNoEntry: false })?.isFile());
    if (absent.length) die(`review: denseChecks names frames that do not exist: ${absent.join(', ')}; list each extracted file by its actual name, never a %04d pattern or a glob`);
  }
  // Jev is asked only where the project enabled it, and only about one native sample frame per request.
  if (v.jev.length && load?.jev?.enabled !== true) die('review: the project has not enabled Jev (load.json jev.enabled is not true), so jev must be empty');
  const samples = `${norm('grid/samples')}/`;
  for (const j of v.jev) {
    if (!j || typeof j.image !== 'string' || !norm(j.image).startsWith(samples) || !/^native-\d{4}\.png$/.test(path.basename(j.image))) die(`review: each Jev judgment names as image the one native sample frame it asked about (grid/samples/native-NNNN.png), even when a downscaled copy under jev/ was sent, and never a tile or sheet: ${j?.image}`);
    if (typeof j.request !== 'string' || !fs.statSync(artifact(outDir, j.request), { throwIfNoEntry: false })?.isFile()) die('review: each Jev request must name an existing file in this run');
  }
}

function checkRelease(v) {
  if (serious(v)) die('release: RELEASE cannot carry a blocker or major finding');
  if (!repoFile(v, 'authority')) die(`release: RELEASE needs authority to be the repository path of an existing owner authority record, not free text, "none found", a folder or a path outside the repository (got ${JSON.stringify(v.authority ?? null)}); the verdict is HOLD`);
  const grill = read('grill.json');
  if (grill?.verdict !== 'READY') die(`release: RELEASE needs a saved grill.json with verdict READY (found ${grill ? grill.verdict : 'none'}); the verdict is HOLD`);
  const pre = read('preflight.json');
  if (!pre || pre.error || !(pre.declared === false && pre.ok === undefined || pre.declared === true && pre.ok === true)) die('release: RELEASE needs preflight.json with the project preflight ok or not declared; the verdict is HOLD');
  const load = read('load.json');
  if (!load || !Array.isArray(load.pinned)) die('release: RELEASE needs load.json with its pinned files; the verdict is HOLD');
  const off = offPins(load);
  if (off.length) die(`release: RELEASE needs every pinned file in state match (${off.join(', ')}); the verdict is HOLD`);
}

function check(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) die(`${name}: output is not an object`);
  if (!VERDICTS[name].includes(v.verdict)) die(`${name}: verdict must be one of ${VERDICTS[name].join(', ')}`);
  if (!Array.isArray(v.findings)) die(`${name}: findings must be an array`);
  for (const f of v.findings) if (!f || !['blocker', 'major', 'minor', 'note'].includes(f.severity) || typeof f.text !== 'string' || !f.text.trim()) die(`${name}: each finding needs a severity (blocker, major, minor, note) and text`);
  if (name === 'review') checkReview(v);
  if (name === 'release' && v.verdict === 'RELEASE') checkRelease(v);
  if (name === 'grill' && v.verdict === 'READY' && serious(v)) die('grill: READY cannot carry a blocker or major finding');
  if (v.verdict === 'READY' || v.verdict === 'RELEASE') {
    const load = read('load.json');
    let valid;
    try { valid = validRehearsal(load); } catch { die('cannot read request or rehearsal evidence safely; BLOCKED and HOLD'); }
    if (!valid) die('check the loaded request and rehearsal pin or exception; CHANGES for missing staging, BLOCKED for unverifiable evidence, HOLD either way');
    const pre = read('preflight.json');
    let guides;
    try { guides = motionGuides(load); } catch { die('motion guide evidence invalid or changed; HOLD'); }
    if (!isDeepStrictEqual(guides, pre?.motionGuides)) die('motion guide preflight missing or stale; HOLD');
    const digest = guides?.requestSha256;
    if (flag === '--check' && v.guideRequestSha256 !== digest) die('motion guide verdict belongs to another request; HOLD');
    if (v.verdict === 'RELEASE' && read('grill.json').guideRequestSha256 !== digest) die('repeat Grill for this motion guide packet; HOLD');
    if (guides) {
      if (pre.error || pre.ok === false || pre.request !== load.request) die('motion guide preflight failed; HOLD');
      if (v.verdict === 'RELEASE' && guides.stage !== 'final') die('motion guide RELEASE needs final receipts; HOLD');
      v.guideRequestSha256 = digest;
    }
  }
  return v;
}

if (flag === '--check') {
  if (!fs.existsSync(file)) die(`${file} was not saved`);
  check(JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log(`${name} saved: ${JSON.parse(fs.readFileSync(file, 'utf8')).verdict}`);
} else {
  const text = fs.readFileSync(0, 'utf8');
  let value;
  try { value = JSON.parse(text); } catch (e) { die(`${name}: output is not JSON: ${e.message}`); }
  check(value);
  if (fs.existsSync(file)) die(`${file} already exists; a saved record is never overwritten`);
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');
  console.log(JSON.stringify({ saved: `${name}.json`, verdict: value.verdict, findings: value.findings.length, sha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex') }));
}
