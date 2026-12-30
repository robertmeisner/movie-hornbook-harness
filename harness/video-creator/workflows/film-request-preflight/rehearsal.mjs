import fs from 'node:fs';
import crypto from 'node:crypto';
import { inside } from '../film-output-review/paths.mjs';

const text = value => typeof value === 'string' && value.trim().length > 0;
const exceptions = ['repair', 'simple-insert', 'flat-graphic', 'owner-waiver', 'no-scene'];

function current(rel, digest) {
  if (!text(rel) || /[:\\\0]/.test(rel) || rel.split('/').some(part => part !== '.' && /[. ]$/.test(part))) return null;
  const file = inside(rel);
  const stat = file && fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat?.isFile() || stat.nlink !== 1 || !stat.size) return null;
  const bytes = fs.readFileSync(file);
  return crypto.createHash('sha256').update(bytes).digest('hex') === digest ? bytes : null;
}

function hasDuplicateKey(json) {
  // JSON.parse checked syntax but discarded earlier values. Count decoded keys per object.
  const objects = [];
  for (const [token, quoted, colon] of json.matchAll(/[{}]|("(?:[^"\\]|\\.)*")(\s*:)?/g)) {
    if (token === '{') objects.push(new Set());
    else if (token === '}') objects.pop();
    else if (colon) {
      const keys = objects.at(-1);
      const key = JSON.parse(quoted);
      if (keys.has(key)) return true;
      keys.add(key);
    }
  }
  return false;
}

export function validRehearsal(load) {
  if (!Array.isArray(load?.pinned)) return false;
  const bytes = current(load.request, load.requestSha256);
  if (!bytes) return false;
  const json = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const request = JSON.parse(json);
  if (hasDuplicateKey(json)) return false;
  const kind = request?.kind === undefined ? 'generated' : request.kind;
  if (kind !== (load.kind === undefined ? 'generated' : load.kind)) return false;
  if (kind !== 'generated') return ['render', 'recording', 'cut'].includes(kind);

  const row = request?.rehearsal;
  if (!row || typeof row !== 'object' || Array.isArray(row)) return false;
  const pins = load.pinned.filter(p => p?.pointer === '/rehearsal');
  if ('exception' in row) {
    return !pins.length && Object.keys(row).length === 2 && exceptions.includes(row.exception) && text(row.reason);
  }
  const [pin] = pins;
  return Object.keys(row).length === 5 && [row.question, row.result, row.reviewer].every(text)
    && typeof row.sha256 === 'string' && /^[a-f0-9]{64}$/.test(row.sha256)
    && pins.length === 1 && pin.state === 'match' && pin.path === row.path
    && pin.sha256 === row.sha256 && pin.actualSha256 === row.sha256 && !!current(row.path, row.sha256);
}
