// film-request-preflight step: run the project's own deterministic request validator, when the project declares
// one as the npm script "film:preflight", and record its result in <artifactsDir>/preflight.json.
// A project without that script gets "declared": false; the Grill then judges without it.
// The command line is fixed text. The request path goes only in the environment variable FILM_REQUEST, so no folder
// name can reach a shell. The project's script must run offline, read FILM_REQUEST in its own code (never expand it
// on its own command line) and make no provider call.
// Usage: node preflight.mjs <artifactsDir>
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const COMMAND = 'npm run --silent film:preflight';
const [outDir] = process.argv.slice(2);
if (!outDir) { console.error('preflight: usage: node preflight.mjs <artifactsDir>'); process.exit(1); }
const load = JSON.parse(fs.readFileSync(path.join(outDir, 'load.json'), 'utf8'));
let scripts = {};
try { scripts = JSON.parse(fs.readFileSync('package.json', 'utf8')).scripts ?? {}; } catch { scripts = {}; }
const record = { declared: typeof scripts['film:preflight'] === 'string', request: load.request };
if (record.declared) {
  // One fixed string and no argument list: the shell (needed for npm.cmd on Windows) sees nothing from the request.
  const r = spawnSync(COMMAND, { encoding: 'utf8', windowsHide: true, shell: true, env: { ...process.env, FILM_REQUEST: load.request }, maxBuffer: 32 * 1024 * 1024 });
  Object.assign(record, { command: COMMAND, env: { FILM_REQUEST: load.request }, exitCode: r.status, ok: r.status === 0, error: r.error?.message ?? null, stdout: (r.stdout ?? '').slice(-20000), stderr: (r.stderr ?? '').slice(-20000) });
}
fs.writeFileSync(path.join(outDir, 'preflight.json'), JSON.stringify(record, null, 2) + '\n');
console.log(JSON.stringify({ declared: record.declared, ok: record.ok ?? null, exitCode: record.exitCode ?? null }));
