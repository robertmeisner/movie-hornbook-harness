import fs from 'node:fs';
import path from 'node:path';

// A terminal separator or dot requires a directory, even if normalization erases it.
const directorySuffix = /[\\/]\.?$/;

export function inside(rel, root) {
  return directorySuffix.test(rel) ? null : insidePath(rel, root);
}

// Inspect parents first, including links whose destination does not yet exist.
export function insidePath(rel, root = process.cwd()) {
  // POSIX readers of the original request or review would open a different filename.
  if (path.sep === '/' && rel.includes('\\')) return null;
  const parts = rel.replace(/\\/g, '/').split('/').filter(p => p && p !== '.');
  if (!parts.length || path.win32.isAbsolute(rel) || parts.some(p => p === '..' || /^[a-z]:/i.test(p))) return null;
  let current = path.resolve(root);
  for (const part of parts) {
    current = path.join(current, part);
    const stat = fs.lstatSync(current, { throwIfNoEntry: false });
    if (stat?.isSymbolicLink()) return null;
  }
  return current;
}

// Workflow records also use absolute paths within their own run.
export function artifact(root, name) {
  // path.relative would erase a linked directory followed by '..'.
  if (directorySuffix.test(name) || name.split(/[\\/]/).includes('..')) throw Error('unsafe artifact path or link: ' + name);
  const file = insidePath(path.isAbsolute(name) ? path.relative(root, name) : name, root);
  if (!file) throw Error('unsafe artifact path or link: ' + name);
  return file;
}
