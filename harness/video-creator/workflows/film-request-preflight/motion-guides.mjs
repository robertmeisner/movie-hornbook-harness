import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual as same } from 'node:util';
import { inside } from '../film-output-review/paths.mjs';

const known = value => typeof value === 'string' && value.trim() === value && value && !/^(pending|unknown|tbd)$/i.test(value);
const frames = pair => Array.isArray(pair) && pair.length === 2 && pair.every(Number.isSafeInteger)
  && pair[0] >= 0 && pair[1] > pair[0];
const fields = (row, keys) => row && same(Object.keys(row).sort(), keys.split(' ').sort());

function requireMatch(ok, reason) {
  if (!ok) throw Error(reason);
}

function current(rel, digest) {
  requireMatch(known(rel) && !/[:\\\0]/.test(rel) && !rel.split('/').some(s => /[. ]$/.test(s) && s !== '.'), 'unsafe path');
  const file = inside(rel);
  const stat = file && fs.lstatSync(file, { throwIfNoEntry: false });
  requireMatch(stat?.isFile() && stat.nlink === 1 && stat.size, 'missing or unsafe file');
  const bytes = fs.readFileSync(file);
  requireMatch(createHash('sha256').update(bytes).digest('hex') === digest, 'changed bytes');
  return bytes;
}

function json(bytes) {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const value = JSON.parse(text);
  // A repeated member disappears on parsing. Count only colons outside strings.
  const members = s => s.replace(/"(?:[^"\\]|\\.)*"/g, '').split(':').length;
  requireMatch(members(text) === members(JSON.stringify(value)), 'duplicate JSON key');
  return value;
}

function reviewed(record, expected, label) {
  requireMatch(known(record?.reviewer) && same(record, { ...expected, reviewer: record.reviewer, approved: true }), label);
}

export function motionGuides(load) {
  const bytes = current(load.request, load.requestSha256);
  if (JSON.parse(bytes)?.motionGuides === undefined) return;
  const { motionGuides: items, attachments, resolved, receipts } = json(bytes);
  requireMatch(Array.isArray(items) && items.length && Array.isArray(attachments), 'invalid declaration');

  const pins = new Map();
  for (const pin of load.pinned) {
    requireMatch(!pins.has(pin.pointer) && pin.state === 'match' && pin.sha256 === pin.actualSha256, 'ambiguous or unmatched pin');
    pins.set(pin.pointer, pin);
  }
  function check(pointer, row) {
    const pin = pins.get(pointer);
    requireMatch(pin && pin.path === row?.path && pin.sha256 === row.sha256, 'missing or stale pin ' + pointer);
    const data = current(pin.path, pin.sha256);
    requireMatch(pin.actualBytes === data.length && (pin.bytes === null || pin.bytes === data.length), 'wrong size ' + pointer);
    pins.delete(pointer);
    return data;
  }
  function evidence(pointer, row) {
    requireMatch(fields(row, 'path sha256'), 'invalid evidence ' + pointer);
    return json(check(pointer, row));
  }

  const videos = [];
  const slots = new Set();
  const bindings = attachments.map((row, i) => {
    requireMatch(fields(row, 'kind slot role path sha256') && ['video', 'audio', 'image'].includes(row.kind)
      && known(row.role) && known(row.slot) && !slots.has(row.slot), 'invalid attachment ' + i);
    slots.add(row.slot);
    check('/attachments/' + i, row);
    if (row.kind !== 'video') return row;
    videos.push(row);
    return { slot: row.slot }; // Other video bytes can change independently.
  });
  requireMatch(items.length === videos.length, 'incomplete video coverage');
  const guides = new Set();
  items.forEach((row, i) => {
    const at = '/motionGuides/' + i;
    requireMatch(fields(row, 'guide shot appearance range source slot trim transform approval review'), 'invalid item ' + i);
    const { approval, review, ...item } = row;
    const { guide, shot, appearance, range, source, slot, trim, transform } = item;
    requireMatch([guide, shot, transform].every(known) && !guides.has(guide) && slot === videos[i].slot
      && ['flat', 'lit'].includes(appearance) && frames(range) && frames(trim) && trim[0] >= range[0] && trim[1] <= range[1]
      && fields(source, 'path sha256'), 'invalid identity, slot or range ' + i);
    guides.add(guide);
    check(at + '/source', source);
    reviewed(evidence(at + '/approval', approval), { guide, shot, appearance, range, source }, 'source approval ' + i);
    reviewed(evidence(at + '/review', review), { ...item, output: videos[i], bindings }, 'output review ' + i);
  });

  const final = resolved !== undefined || receipts !== undefined;
  if (final) {
    const ids = evidence('/resolved', resolved);
    const transfers = evidence('/receipts', receipts);
    requireMatch(Array.isArray(ids) && ids.length === attachments.length && new Set(ids.map(row => row?.id)).size === ids.length
      && ids.every((row, i) => fields(row, 'id slot') && known(row.id) && row.slot === attachments[i].slot)
      && same(transfers, ids.map((row, i) => ({ ...row, attachment: attachments[i] }))), 'resolved slots or receipts');
  }
  for (const [pointer, pin] of pins) {
    requireMatch(!/^\/(attachments|motionGuides|resolved|receipts)(\/|$)/.test(pointer), 'unexpected evidence pin');
    check(pointer, pin);
  }
  return { stage: final ? 'final' : 'local', requestSha256: load.requestSha256, videos: videos.length };
}
