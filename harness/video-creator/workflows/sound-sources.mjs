#!/usr/bin/env node
// Checks the source and licence record beside each sound (`<sound file>.source.json`) and an edit decision list
// against them, and prints the credit list from the same records. Procedure: film-framework/procedures/sound-sources.md.
//   node sound-sources.mjs check <folder> [--edl <csv> [--silent]] [--uses <list>]
//   node sound-sources.mjs credits <folder> [--edl <csv> [--silent]] [--uses <list>]
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const USES = ['film', 'online', 'commercial', 'modification'];
const SKIP = new Set(['.git', 'node_modules']);
const HEX = /^[0-9a-f]{64}$/i;
const POINTER = /^version https:\/\/git-lfs\.github\.com\/spec\/v1\n(?:ext-[^\n]*\n)*oid sha256:([0-9a-f]{64})\nsize \d+\n/;
// The source fields each kind needs; a bought sound's `purchase` must also name an existing file.
const NEEDS = { downloaded: ['url', 'author'], bought: ['url', 'purchase'], generated: ['generator', 'plan'], recorded: ['recordedBy'] };
const USAGE = 'usage: sound-sources.mjs check|credits <folder> [--edl <csv> [--silent]] [--uses film,online,commercial,modification]';

const filled = (v) => typeof v === 'string' && v.trim() !== '';
const isSha = (v) => typeof v === 'string' && HEX.test(v);
// A calendar date YYYY-MM-DD; Date.parse alone takes 30 February for 2 March.
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const isFile = (p) => existsSync(p) && statSync(p).isFile();

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(path.join(dir, e.name), out); }
    else if (e.name.toLowerCase().endsWith('.source.json')) out.push(path.join(dir, e.name));
  }
  return out;
}

// The SHA-256 of a file's content; for a Git LFS pointer the oid it names, which is the hash of the content.
function contentSha(file) {
  const bytes = readFileSync(file);
  const pointer = bytes.length < 1024 && POINTER.exec(bytes.toString('latin1'));
  return pointer ? pointer[1] : createHash('sha256').update(bytes).digest('hex');
}

// Resolves a path written relative to the record's folder: { abs } or { problem }.
function resolve(root, dir, field, p) {
  if (!filled(p)) return { problem: `${field} is empty` };
  if (path.win32.isAbsolute(p) || path.posix.isAbsolute(p)) return { problem: `${field} "${p}" is absolute; write it relative to the record's folder` };
  const abs = path.resolve(dir, p);
  const outside = (a) => { const rel = path.relative(root, a); return rel === '..' || rel.startsWith(`..${path.sep}`) || path.isAbsolute(rel); };
  if (outside(abs) || (existsSync(abs) && outside(realpathSync(abs)))) return { problem: `${field} "${p}" resolves outside the checked folder` };
  if (!isFile(abs)) return { problem: `${field} "${p}" does not exist` };
  return { abs };
}

// Checks one record on its own; derivedFrom needs the other records and is settled afterwards.
function inspect(root, file, uses) {
  const name = path.relative(root, file).split(path.sep).join('/');
  let r;
  try { r = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } // editors on Windows often write a byte-order mark
  catch (e) { return { name, problems: [`not valid JSON (${e.message})`] }; }
  if (!r || typeof r !== 'object' || Array.isArray(r)) return { name, problems: ['not a JSON object'] };
  const problems = [];
  const dir = path.dirname(file);
  const f = r.file ?? {}, source = r.source ?? {}, licence = r.licence ?? {}, allows = r.allows ?? {}, credit = r.credit ?? {};
  const hashed = (field, p, expected, hashField) => {
    if (!isSha(expected)) return problems.push(`${hashField} is not a SHA-256`);
    const at = resolve(root, dir, field, p);
    if (at.problem) return problems.push(at.problem);
    const actual = contentSha(at.abs);
    if (actual !== expected.toLowerCase()) problems.push(`${field} "${p}" has SHA-256 ${actual}, the record says ${expected}`);
  };

  hashed('file.path', f.path, f.sha256, 'file.sha256');
  if (typeof r.kind !== 'string' || !Object.hasOwn(NEEDS, r.kind)) problems.push(`kind ${JSON.stringify(r.kind)} is not downloaded, bought, generated or recorded`);
  else for (const k of NEEDS[r.kind]) {
    if (!filled(source[k])) problems.push(`source.${k} is empty; a ${r.kind} sound needs it`);
    else if (k === 'purchase') { const at = resolve(root, dir, 'source.purchase', source.purchase); if (at.problem) problems.push(at.problem); }
  }
  if (r.derivedFrom !== '' && !isSha(r.derivedFrom)) problems.push('derivedFrom is neither empty nor a SHA-256');
  if (!filled(licence.name) || licence.name.trim().toLowerCase() === 'unknown') problems.push(`licence.name is ${JSON.stringify(licence.name ?? '')}; name the licence`);
  hashed('licence.textPath', licence.textPath, licence.textSha256, 'licence.textSha256');
  if (!isDate(licence.savedOn)) problems.push('licence.savedOn is not a date (YYYY-MM-DD)');
  for (const u of USES) {
    if (![true, false, 'unknown'].includes(allows[u])) problems.push(`allows.${u} is neither true, false nor "unknown"`);
    else if (uses.includes(u) && allows[u] !== true) problems.push(`allows.${u} is ${JSON.stringify(allows[u])}, but the film needs ${u} use`);
  }
  if (typeof credit.required !== 'boolean') problems.push('credit.required is neither true nor false');
  if (typeof credit.line !== 'string') problems.push('credit.line is not a string');
  else if (credit.required === true && !filled(credit.line)) problems.push('credit.required is true but credit.line is empty');
  else if (/[\r\n\u2028\u2029]/.test(credit.line)) problems.push('credit.line has a line break; write it as one line');
  return { name, record: r, sha: isSha(f.sha256) ? f.sha256.toLowerCase() : null, problems };
}

// A derived sound passes only when its parent has a passing record, every record of the parent allows modification,
// and it requires a credit whenever the parent does.
function settle(x, records, chain = []) {
  if (x.ok !== undefined) return x.ok;
  if (chain.includes(x)) return false; // a loop of derivedFrom: no record in it has a passing parent
  const from = x.record?.derivedFrom;
  if (!x.problems.length && from) {
    const parents = records.filter((p) => p !== x && p.sha === from.toLowerCase());
    if (!parents.filter((p) => settle(p, records, [...chain, x])).length) x.problems.push(`derivedFrom ${from} has no passing record in the checked folder`);
    else {
      if (!parents.every((p) => p.record.allows?.modification === true)) x.problems.push(`derivedFrom ${from}: a record of it does not allow modification`);
      if (!x.record.credit.required && parents.some((p) => p.record.credit?.required === true)) x.problems.push(`derivedFrom ${from}: its record requires a credit, but credit.required is false here`);
    }
  }
  x.ok = !x.problems.length;
  return x.ok;
}

// The rows of a CSV text; quoted cells may hold commas, quotes and line breaks. A quote opens a quoted cell only at the
// start of the cell. Throws on a quoted cell that does not end properly, because the rows after it cannot be told apart.
export function parseCsv(text) {
  const rows = [];
  const fail = (at, why) => { throw new Error(`line ${text.slice(0, at).split(/\r\n?|\n/).length}: ${why}`); };
  let row = [], cell = '', quoted = false, closed = false, start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; closed = true; } }
    else if (c === ',') { row.push(cell); cell = ''; closed = false; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; closed = false; }
    else if (closed) fail(i, 'text after a closing quote');
    else if (c === '"' && cell === '') { quoted = true; start = i; }
    else cell += c;
  }
  if (quoted) fail(start, 'a quoted cell is never closed');
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

// Every A<n> row needs a passing record of its source_sha256; V<n> rows need none; any other track name is refused.
function checkEdl(file, records, problems) {
  const text = readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  let table;
  try { table = parseCsv(text); } catch (e) { problems.push(`${file} ${e.message}`); return []; }
  const [head = [], ...lines] = table;
  const col = Object.fromEntries(head.map((h, i) => [h.trim(), i]));
  const missing = ['edit_id', 'track', 'source_sha256'].filter((c) => !Object.hasOwn(col, c));
  if (missing.length) { problems.push(`${file}: no column ${missing.join(', ')}`); return []; }
  const rows = lines.map((l) => ({ id: (l[col.edit_id] ?? '').trim(), track: (l[col.track] ?? '').trim(), sha: (l[col.source_sha256] ?? '').trim().toLowerCase() }));
  for (const r of rows) {
    const at = `${file} row ${r.id || '(no edit_id)'}`;
    if (/^V\d+$/.test(r.track)) continue;
    if (!/^A\d+$/.test(r.track)) problems.push(`${at}: track "${r.track}" is not V<n> or A<n>; every sound goes on an A track`);
    else if (!records.some((x) => x.ok && x.sha === r.sha)) problems.push(`${at}: no passing sound source record has file.sha256 ${r.sha || '(empty)'}`);
  }
  return rows;
}

export function check(folder, { edl, uses = USES, silent = false } = {}) {
  const root = realpathSync(path.resolve(folder));
  const problems = uses.filter((u) => !USES.includes(u)).map((u) => `--uses: "${u}" is not one of ${USES.join(', ')}`);
  const records = walk(root).map((f) => inspect(root, f, uses)).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const x of records) settle(x, records);
  problems.push(...records.flatMap((x) => x.problems.map((p) => `${x.name}: ${p}`)));
  if (!records.length && !silent) problems.push(`${folder}: no *.source.json record found (the walk skips .git and node_modules); check the project root`);
  const rows = edl ? checkEdl(edl, records, problems) : [];
  if (silent) {
    if (!rows.length || rows.some((r) => !/^V\d+$/.test(r.track) || !r.id || !isSha(r.sha))) {
      problems.push('--silent needs a nonempty picture-only --edl with edit IDs and source hashes');
    }
  } else if (edl && !problems.length && !rows.some((r) => /^A\d+$/.test(r.track))) {
    problems.push('no audio rows: restore the missing tracks or specify --silent for an explicitly silent brief');
  }
  return { records, rows, problems };
}

// One Markdown line per distinct credit line, at its first use: in edit decision list order with --edl, else by record path.
export function credits(folder, options = {}) {
  const { records, rows, problems } = check(folder, options);
  if (problems.length) return { problems, lines: [] };
  const used = options.edl ? [] : records;
  const seen = new Set();
  function include(sha) {
    if (seen.has(sha)) return;
    seen.add(sha);
    for (const x of records) {
      if (x.sha !== sha) continue;
      used.push(x);
      if (x.record.derivedFrom) include(x.record.derivedFrom.toLowerCase());
    }
  }
  if (options.edl) for (const row of rows) if (/^A\d+$/.test(row.track)) include(row.sha);
  return { problems, lines: [...new Set(used.map((x) => x.record.credit?.line?.trim()).filter(Boolean))].map((l) => `- ${l}`) };
}

// The command line; returns the exit code (0 with no problem, 1 with any).
export function main(argv, out = console.log, err = console.error) {
  let values, positionals;
  try { ({ values, positionals } = parseArgs({ args: argv, allowPositionals: true, options: { silent: { type: 'boolean' }, edl: { type: 'string' }, uses: { type: 'string' } } })); }
  catch (e) { err(`sound-sources: ${e.message}\n${USAGE}`); return 1; }
  const [command, folder, ...extra] = positionals;
  if (!['check', 'credits'].includes(command) || !folder || extra.length) { err(USAGE); return 1; }
  const options = { silent: values.silent, edl: values.edl, uses: values.uses === undefined ? USES : values.uses.split(',').map((u) => u.trim()).filter(Boolean) };
  const empty = values.edl !== undefined && !filled(values.edl) ? '--edl' : !options.uses.length && '--uses';
  if (empty) { err(`sound-sources: ${empty} is empty\n${USAGE}`); return 1; }
  let result;
  try { result = command === 'check' ? check(folder, options) : credits(folder, options); }
  catch (e) { err(`sound-sources: ${e.message}`); return 1; }
  if (result.problems.length) {
    for (const p of result.problems) err(`sound-sources: ${p}`);
    err(`sound-sources: refused, ${result.problems.length} problem(s)${result.records ? ` in ${result.records.length} records` : ''}`);
    return 1;
  }
  if (command === 'credits') result.lines.forEach((l) => out(l));
  else out(`sound-sources: ok, ${result.records.length} records${options.edl ? `, ${result.rows.length} edit decision list rows` : ''}`);
  return 0;
}

// Node resolves links for the module URL, so compare with the real path of the started file.
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) process.exitCode = main(process.argv.slice(2));
