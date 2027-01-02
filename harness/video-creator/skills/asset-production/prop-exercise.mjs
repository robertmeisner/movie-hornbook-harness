import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const digest = svg => createHash('sha256').update(svg).digest('hex')
const tray = `<path fill="#bb682d" stroke="#542f21" stroke-width="4" d="M66 86h148l-12 22H78Z"/>
  <circle cx="92" cy="97" r="4" fill="gold"/>`
const cover = `<path fill="#008681" d="M76 85q12-69 128 0Z"/>
  <path fill="none" stroke="#ffca48" stroke-width="6" d="M104 60v45m0-45-15-9m15 9 10-16"/>`
const deck = `<path fill="#80b7cc" d="M0 74h280v86H0Z"/>
  <path stroke="white" stroke-width="6" d="M0 40h280M40 40v84M248 40v84"/>
  <path fill="#84634d" d="M0 128l280-40v72H0Z"/>
  <path stroke="#513725" stroke-width="3" d="M0 150l280-40M0 172l280-40"/>`
const bench = `<rect width="280" height="160" fill="#edc6a9"/>
  <rect x="14" y="12" width="50" height="56" fill="#785146"/>
  <rect x="20" y="18" width="38" height="44" fill="#fff5ce"/>
  <path fill="#532f24" d="M30 108h220v15H30Zm15 15h15v37H45Zm175 0h15v37h-15Z"/>`
function drawing(content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="320" viewBox="0 0 280 160"><rect width="280" height="160" fill="#e2edf0"/>${content}</svg>`
}

const tied = tray + cover
const old = tied.replace('#008681', '#16598a')
const onDeck = item => drawing(deck + `<g transform="rotate(-8.13 140 108)">${item}</g>`)
const originals = {
  tied: drawing(tied),
  old: drawing(old),
  uncovered: drawing(tray),
  deck: drawing(deck),
  exit: onDeck(tied),
  oldExit: onDeck(old),
  rejected: drawing(bench + tied)
}

function copy(id) {
  const source = originals[id]
  const svg = source.replace('width="560" height="320"', 'width="280" height="160"')
  return { id, parent: digest(source), sha256: digest(svg), svg }
}

const needs = { A: ['tied', 'deck'], B: ['exit', 'tied', 'deck', 'uncovered'], C: ['uncovered', 'deck'] }
const words = { A: 'Tray tied on deck', B: 'Lift the tied cover off the tray', C: 'Uncovered tray on deck' }

export function example(revision = 'tied') {
  if (!['old', 'tied'].includes(revision)) throw Error('Unknown tied master')
  const library = { tied: revision, uncovered: 'uncovered', deck: 'deck', exit: revision === 'old' ? 'oldExit' : 'exit' }
  const gallery = Object.fromEntries(Object.entries(library).map(([role, id]) => [role, copy(id)]))
  const shots = {}
  for (const [shot, roles] of Object.entries(needs)) {
    const packet = roles.map(role => gallery[role])
    const pins = packet.map(({ id, parent }) => ({ id, parent }))
    shots[shot] = {
      card: { pins, caption: words[shot] }, note: { pins: structuredClone(pins), text: words[shot] },
      prompt: words[shot], packet: structuredClone(packet), preview: structuredClone(packet),
      handoff: structuredClone(pins)
    }
  }
  shots.A.exit = { frame: copy(library.exit), master: gallery.tied.parent, support: 'deck', holder: 'none', damage: 'none visible' }
  return { library, gallery, shots, comparison: [copy(revision), copy('uncovered')], rejected: copy('rejected') }
}

// This closed exercise has one reviewed answer. Compare the bytes as well as the labels.
export function check(data) {
  const expected = example()
  const holds = []
  for (const key of ['library', 'gallery', 'comparison', 'rejected']) {
    if (!isDeepStrictEqual(data?.[key], expected[key])) holds.push(key)
  }
  if (!isDeepStrictEqual(Object.keys(data?.shots ?? {}), Object.keys(expected.shots))) holds.push('shot order')
  for (const [shot, fields] of Object.entries(expected.shots)) {
    for (const [field, value] of Object.entries(fields)) {
      if (!isDeepStrictEqual(data?.shots?.[shot]?.[field], value)) holds.push(shot + ' ' + field)
    }
  }
  return holds
}

export function view(data) {
  const row = pictures => '<section>' + pictures.map(({ svg, id }, i) =>
    `<figure><img alt="${id}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}"><figcaption>${i + 1} · ${id}</figcaption></figure>`
  ).join('') + '</section>'
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tray continuity</title>
<style>
body{font:16px system-ui;background:#102633;color:#f6faf8;margin:3vw}
h2{font-size:18px;color:#92e7da}section{display:flex;flex-wrap:wrap;gap:12px}
figure{margin:0;max-width:100%}img{max-width:100%;display:block;border-radius:6px}
</style>
<h1>Tray continuity</h1>
<p>Inspect every surface and support. Numbers restart for each shot.</p>
${Object.entries(data.shots).map(([shot, { preview, prompt }]) =>
    `<h2>${shot} · ${prompt}</h2>${row(preview)}`).join('')}
<h2>Review only · B comparison and rejected exit (outside packets)</h2>
${row([...data.comparison, data.rejected])}</html>`
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const data = example()
  const holds = check(data)
  if (holds.length) {
    console.error(holds)
    process.exitCode = 1
  } else if (process.argv[2] === '--html') {
    console.log(view(data))
  } else {
    const stale = example('old')
    stale.library.tied = 'tied'
    const wrong = example()
    wrong.shots.B.packet[0] = { ...wrong.rejected, id: 'exit' }
    wrong.shots.A.preview.push(...wrong.comparison)
    console.log(JSON.stringify({
      changedMaster: check(stale), extraComparisonAndBench: check(wrong), corrected: holds, order: needs
    }, null, 2))
  }
}
