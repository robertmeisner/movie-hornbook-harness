// Every shipped film skill says when to use it, and the skills registry copies those conditions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKILLS = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'harness', 'video-creator', 'skills');
const FRAMEWORK = 'film-framework';
const MAX = 500;

const folders = readdirSync(SKILLS, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();

// Front matter of one SKILL.md: its `name` value and the lines of its `description` (one, if the value is one line).
function frontMatter(folder) {
  const text = readFileSync(path.join(SKILLS, folder, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const lines = text.startsWith('---\n') ? text.slice(4).split('\n') : [];
  const end = lines.indexOf('---');
  const head = end < 0 ? [] : lines.slice(0, end);
  const name = head.find((l) => l.startsWith('name:'))?.slice(5).trim();
  const at = head.findIndex((l) => l.startsWith('description:'));
  const description = [];
  if (at >= 0) {
    description.push(head[at].slice(12).trim());
    // Any following line that does not start a new key continues the value.
    for (let i = at + 1; i < head.length && !/^[A-Za-z_-]+:/.test(head[i]); i++) description.push(head[i]);
  }
  return { name, description };
}

const skills = Object.fromEntries(folders.map((f) => [f, frontMatter(f)]));
const oneLine = (f) => (skills[f].description.length === 1 ? skills[f].description[0] : '');
// The "Use when" sentence runs to the first full stop that ends a sentence.
const useWhen = (f) => oneLine(f).match(/Use when (.*?)\.(?:\s|$)/)?.[1] ?? '';

function assertNone(failures) {
  assert.equal(failures.length, 0, `\n${failures.join('\n')}`);
}

test('the skills folder holds the shipped skills', () => {
  assert.ok(folders.includes(FRAMEWORK), `${FRAMEWORK} is missing from ${SKILLS}`);
  assert.ok(folders.length > 1, 'no production skill folders found');
});

test('each SKILL.md name matches its folder', () => {
  assertNone(folders.filter((f) => skills[f].name !== f).map((f) => `${f}: name is "${skills[f].name}", not its folder name`));
});

test('each description is one plain line with "Use when", within the length limit', () => {
  const failures = [];
  for (const f of folders) {
    const lines = skills[f].description;
    if (lines.length !== 1 || !lines[0] || /^[>|]/.test(lines[0])) {
      failures.push(`${f}: description is not one line`);
      continue;
    }
    const d = lines[0];
    if (!d.includes('Use when ')) failures.push(`${f}: description lacks "Use when "`);
    if (d.length > MAX) failures.push(`${f}: description has ${d.length} characters, more than ${MAX}`);
    if (d.includes(': ')) failures.push(`${f}: description holds ": "`);
    if (d.includes(' #')) failures.push(`${f}: description holds " #"`);
  }
  assertNone(failures);
});

test('each "Not for ...; use <skill>" names another skill', () => {
  const failures = [];
  for (const f of folders) {
    const d = oneLine(f);
    const pointers = [...d.matchAll(/Not for [^;.]*; use ([a-z0-9-]+)/g)].map((m) => m[1]);
    if (pointers.length !== (d.match(/Not for /g) ?? []).length) failures.push(`${f}: a "Not for" lacks "; use <skill>"`);
    for (const p of pointers) {
      if (p === f) failures.push(`${f}: "Not for" points to itself`);
      else if (!folders.includes(p)) failures.push(`${f}: "Not for" names "${p}", which is no skill folder`);
    }
  }
  assertNone(failures);
});

const registry = JSON.parse(readFileSync(path.join(SKILLS, FRAMEWORK, 'skills-registry.json'), 'utf8'));

test('a carry across a cut reaches both skills and the video reviewer', () => {
  const trigger = 'checking a carry across a cut';
  const screen = 'film-framework/procedures/physical-plausibility.md#follow-the-action-across-a-cut';
  for (const id of ['physical-plausibility', 'storyboard-and-continuity']) {
    const skill = registry.skills.find(s => s.id === id);
    assert.ok(skill.triggers.includes(trigger), id + ' lacks the shared carry trigger');
    assert.ok(useWhen(id).includes(trigger), id);
    assert.ok(readFileSync(path.join(SKILLS, FRAMEWORK, skill.file), 'utf8').includes('(../' + screen + ')'), id);
  }
  const workflow = readFileSync(path.join(SKILLS, '../workflows/film-output-review/film-output-review.yaml'), 'utf8');
  const review = workflow.split(/^  - id: /m).find(step => step.startsWith('review\n') || step.startsWith('review\r\n'));
  const prompt = review.match(/^    prompt: \|\r?\n((?:      .*\r?\n|\r?\n)+)/m)[1];
  assert.ok(prompt.includes(screen), 'review prompt must reach the same exercise');
});

test('publishing a film or answering its viewers leads to the public page check', () => {
  const release = registry.skills.find(s => s.id === 'release-delivery');
  assert.ok(release.triggers.includes("checking a film's public page or replies to its viewers"), 'release-delivery lacks the public page trigger');
  const step7 = readFileSync(path.join(SKILLS, FRAMEWORK, release.file), 'utf8').match(/^7\. .*$/m)[0];
  assert.ok(step7.includes('(public-page.md)'), 'step 7 does not link the page');
  const template = readFileSync(path.join(SKILLS, FRAMEWORK, 'templates/release.md'), 'utf8');
  assert.ok(template.includes('(../../release-delivery/public-page.md)'), 'the release template does not link the page');
});

test('a coordinator resuming a film can find the check-only route before activation', () => {
  const update = registry.skills.find(s => s.id === 'harness-update');
  assert.ok(update.triggers.includes('checking for updates'), 'missing check-only trigger');
  const read = file => readFileSync(path.join(SKILLS, FRAMEWORK, file), 'utf8');
  assert.match(read('SKILL.md'), /\(first-session\.md#start-with-one-decision\)/);
  const resume = read('first-session.md').split('## Start with one decision')[1].split('\n## ')[0];
  assert.ok(resume.includes(`(${update.file}#check-without-updating)`));
  const check = read(update.file).split('## Check without updating')[1].split('\n## ')[0];
  assert.match(check, /`hb outdated`/);
  assert.doesNotMatch(check, /`hb (update|upgrade|release|apply)\b/);
});

test('the registry lists every production skill exactly once and no other', () => {
  const failures = [];
  const ids = registry.skills.map((s) => s.id);
  for (const f of folders.filter((f) => f !== FRAMEWORK)) {
    const n = ids.filter((id) => id === f).length;
    if (n !== 1) failures.push(`${f}: registry lists it ${n} times, not once`);
  }
  for (const id of ids) if (id === FRAMEWORK || !folders.includes(id)) failures.push(`${id}: registry names no production skill folder`);
  assertNone(failures);
});

test('each registry trigger appears in its skill\'s "Use when" sentence', () => {
  const failures = [];
  for (const { id, triggers } of registry.skills) {
    if (!Array.isArray(triggers) || triggers.length === 0) {
      failures.push(`${id}: registry entry has no triggers`);
      continue;
    }
    if (!folders.includes(id)) continue; // reported by the registry test
    const sentence = useWhen(id).toLowerCase();
    for (const t of triggers) {
      if (!sentence.includes(String(t).toLowerCase())) failures.push(`${id}: trigger "${t}" is not in its "Use when" sentence`);
    }
  }
  assertNone(failures);
});
