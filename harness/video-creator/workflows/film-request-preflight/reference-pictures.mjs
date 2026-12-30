import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { inside } from '../film-output-review/paths.mjs';

const known = value => typeof value === 'string' && value.trim() && !/^unknown$/i.test(value.trim());
const pixels = value => Number.isSafeInteger(value) && value > 0;

export function referencePictures(load) {
  // Read only the saved request. The loader already checked the input bytes.
  let pictures;
  try {
    const file = inside(load.request);
    if (!file || !fs.statSync(file).isFile()) return { status: 'unavailable' };
    const bytes = fs.readFileSync(file);
    if (createHash('sha256').update(bytes).digest('hex') !== load.requestSha256) return { status: 'unavailable' };
    pictures = JSON.parse(bytes)?.referencePictures;
  } catch {
    return { status: 'unavailable' };
  }
  if (pictures === undefined) return undefined;
  if (!Array.isArray(pictures)) return { status: 'incomplete' };
  if (!pictures.length) return { status: 'empty' };

  const matches = new Map();
  for (const { pointer, state } of load.pinned) {
    // The loader writes literal keys, so two different inputs can share a pointer.
    matches.set(pointer, !matches.has(pointer) && state === 'match');
  }
  const unverified = [];
  let derived = 0;
  pictures.forEach((picture, index) => {
    const { pin, role, source, generations, width, height, transforms } = picture ?? {};
    const depthKnown = Number.isSafeInteger(generations) && generations >= 0;
    if (depthKnown && generations > 0) derived++;
    if (!matches.get(pin) || !known(role) || !known(source) || !depthKnown ||
        !pixels(width) || !pixels(height) || !Array.isArray(transforms) || !transforms.every(known)) {
      unverified.push(index);
    }
  });
  const allDerived = derived === pictures.length;
  const status = unverified.length ? 'incomplete' : allDerived ? 'derived-only' : derived ? 'mixed' : 'originals';
  const result = { status, unverified };
  if (allDerived) result.warning = 'All declared pictures come from generated clips. Check coverage and add a clean anchor or document the creative choice.';
  return result;
}
