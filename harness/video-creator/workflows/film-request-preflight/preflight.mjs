// film-request-preflight step: run the project's own deterministic request validator, when the project declares
// one as the npm script "film:preflight", and record its result in <artifactsDir>/preflight.json.
// An unsafe-path pin fails preflight before npm can run the validator.
// A project without that script gets "declared": false; the Grill then judges without it.
// The command line is fixed text. The request path goes only in the environment variable FILM_REQUEST, so no folder
// name can reach a shell. The project's script must run offline, read FILM_REQUEST in its own code (never expand it
// on its own command line) and make no provider call.
// Usage: node preflight.mjs <artifactsDir>
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { artifact, inside } from '../film-output-review/paths.mjs';
import { referencePictures } from './reference-pictures.mjs';
import { motionGuides } from './motion-guides.mjs';

const COMMAND = 'npm run --silent film:preflight';
const [outDir] = process.argv.slice(2);
if (!outDir) { console.error('preflight: usage: node preflight.mjs <artifactsDir>'); process.exit(1); }
const load = JSON.parse(fs.readFileSync(artifact(outDir, 'load.json'), 'utf8'));
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
function declared() {
  const file = inside('package.json');
  if (!file) throw Error('unsafe link');
  if (!fs.statSync(file, { throwIfNoEntry: false })) return false;
  const manifest = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(file)));
  if (!object(manifest)) throw Error('expected an object');
  const { scripts = {} } = manifest;
  if (!object(scripts)) throw Error('scripts must be an object');
  const script = scripts['film:preflight'];
  if (script === undefined) return false;
  if (typeof script !== 'string' || !script.trim()) throw Error('film:preflight must be a non-empty command');
  return true;
}
const record = { request: load.request, referencePictures: referencePictures(load) };
try {
  record.declared = declared();
} catch (e) {
  const reason = e instanceof SyntaxError ? 'invalid JSON' : e.code ?? e.message;
  Object.assign(record, { declared: null, ok: false, error: 'package.json: ' + reason });
}
if (!record.error && load.pinned.some(pin => pin.state === 'unsafe-path')) {
  Object.assign(record, { ok: false, error: 'load.json: unsafe-path input, validator not run' });
} else if (!record.error) {
  try {
    record.motionGuides = motionGuides(load);
  } catch (e) {
    const reason = e instanceof SyntaxError ? 'invalid JSON' : e.code ?? e.message;
    Object.assign(record, { ok: false, error: 'motion guide or request check failed: ' + reason });
  }
}
if (!record.error && record.declared) {
  const request = inside(load.request);
  if (!request || !fs.statSync(request).isFile()) throw Error('unsafe or missing preflight request');
  // One fixed string and no argument list: the shell (needed for npm.cmd on Windows) sees nothing from the request.
  const r = spawnSync(COMMAND, { encoding: 'utf8', windowsHide: true, shell: true, env: { ...process.env, FILM_REQUEST: load.request }, maxBuffer: 32 * 1024 * 1024 });
  Object.assign(record, { command: COMMAND, env: { FILM_REQUEST: load.request }, exitCode: r.status, ok: r.status === 0, error: r.error?.message ?? null, stdout: (r.stdout ?? '').slice(-20000), stderr: (r.stderr ?? '').slice(-20000) });
}
fs.writeFileSync(artifact(outDir, 'preflight.json'), JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify({ declared: record.declared, ok: record.ok ?? null, exitCode: record.exitCode ?? null, error: record.error }));
