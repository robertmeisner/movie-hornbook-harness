// The website in site/, which .github/workflows/pages.yml publishes. docs/site/README.md describes it.
import test from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = path => readFileSync(new URL(path, root), 'utf8')
const limit = 300_000 // bytes of site/: every film project downloads the folder with the repository
const site = Object.fromEntries(readdirSync(new URL('site/', root), { recursive: true })
  .map(name => name.replaceAll('\\', '/')).filter(name => statSync(new URL('site/' + name, root)).isFile())
  .map(name => [name, readFileSync(new URL('site/' + name, root))]))
// The repository holds the reel once, in docs/. The workflow copies it into the published folder.
const reel = read('.github/workflows/pages.yml').match(/ cp (.+) site\/film\/$/m)[1].split(' ')

// What is wrong with a website: `files` maps the name of each file to its content.
function problems(files, added = []) {
  const found = [], used = new Set(['index.html', '404.html']), text = name => String(files[name])
  const use = (page, url) => {
    if (url.startsWith('data:')) return
    if (/^([a-z][a-z\d+.-]*:|\/)/i.test(url)) return found.push(`${page}: ${url} is not a relative address`)
    const { pathname, hash } = new URL(url, 'file:///' + page), name = decodeURIComponent(pathname.slice(1)) || 'index.html'
    used.add(name)
    if (!added.includes(name) && !(name in files)) found.push(`${page}: ${url} is missing`)
    else if (hash && !text(name).includes(` id="${hash.slice(1)}"`)) found.push(`${page}: ${url} leads to no id`)
  }
  for (const page of Object.keys(files).filter(name => /\.(html|css)$/.test(name))) {
    for (const [, url] of text(page).matchAll(/(?:url\(|@import)\s*["']?([^"')\s]+)/g)) use(page, url)
    if (page.endsWith('.css')) continue
    for (const [, tag, rest] of text(page).matchAll(/<([a-z][a-z\d]*)\b([^>]*)>/g)) {
      if (/=(?!")/.test(rest.replace(/"[^"]*"/g, '""'))) found.push(`${page}: <${tag}> has a value without double quotes`)
      const a = Object.fromEntries([...rest.matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(([, name, value = '']) => [name, value]))
      if (tag === 'img' && !a.alt && a.src !== 'favicon.svg') found.push(`${page}: no words for the picture ${a.src}`)
      if (tag === 'video' && !a['aria-label']) found.push(`${page}: no words for a film`)
      if (a.property === 'og:image') {
        const home = text(page).match(/"og:url" content="([^"]+)"/)?.[1]
        use(page, home && a.content.startsWith(home) ? a.content.slice(home.length) : a.content)
      }
      if (tag === 'base' || tag === 'a' && /^https:\/\//.test(a.href)) continue
      for (const url of [a.href, a.src, a.poster, a.data, a['xlink:href'], ...(a.srcset ?? '').split(',').map(part => part.trim().split(' ')[0])])
        if (url) use(page, url)
    }
    const ids = [...text(page).matchAll(/ id="([^"]+)"/g)].map(([, id]) => id)
    if (new Set(ids).size < ids.length) found.push(`${page}: the same id twice`)
    for (const [, script] of text(page).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))
      if (/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|import\(|https?:/.test(script)) found.push(`${page}: a script may call another server`)
  }
  for (const name of Object.keys(files)) if (!used.has(name)) found.push(`${name} is not used`)
  const size = Object.values(files).reduce((sum, content) => sum + content.length, 0)
  if (size > limit) found.push(`${size} bytes are more than ${limit}`)
  return found
}

test('the website is complete, small and asks no other server for anything', () => {
  assert.deepEqual(reel.filter(path => !existsSync(new URL(path, root))), [])
  assert.deepEqual(problems(site, reel.map(path => 'film/' + path.split('/').at(-1))), [])
})

test('the ticket crosses the low caption, then returns after it leaves', () => {
  const html = String(site['index.html'])
  const script = html.match(/<script id="examples">([\s\S]*?)<\/script>/)
  assert.ok(script, 'the phone exercise must run on the film page')
  const nodes = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) =>
    [id, { setAttribute(key, value) { this[key] = value } }]))
  const { beat, raise, hold, ticket, word, reading } = nodes
  beat.value = html.match(/id="beat"[^>]*value="(\d+)"/)[1]
  runInNewContext(script[1], { document: { getElementById: id => nodes[id] } })
  assert.equal(nodes.desk.hidden, false)
  assert.equal(ticket.transform, 'translate(120 245)')
  assert.match(reading.textContent, /1\.5 s .*overlaps/)
  raise.checked = true
  raise.oninput()
  assert.equal(ticket.transform, 'translate(120 245)')
  assert.equal(word.transform, 'translate(110 65)')
  assert.match(reading.textContent, /clear/)
  raise.checked = false
  raise.oninput()
  assert.equal(word.transform, 'translate(110 260)')
  for (const step of [0, 1, 2, 3, 4, 5, 6, 7, 9, 12, 9, 7, 6, 5, 3, 0]) {
    beat.value = String(step)
    beat.oninput()
    assert.equal(beat['aria-valuetext'], step / 2 + ' s')
    assert.equal(word.visibility, step >= 7 ? 'hidden' : 'visible')
    assert.match(reading.textContent, step >= 7 ? /gone/ : [0, 6].includes(step) ? /clear/ : /overlaps/)
    if (step === 9) {
      assert.equal(ticket.transform, 'translate(120 245)')
      hold.checked = true
      hold.oninput()
      assert.equal(word.visibility, 'visible')
      assert.match(reading.textContent, /overlaps/)
      hold.checked = false
      hold.oninput()
      assert.equal(word.visibility, 'hidden')
    }
  }
})

test('a broken website is refused', () => {
  const good = '<p id="a"><a href="#a">x</a><a href="https://example.org/">x</a><img src="p.webp" alt="A tram"></p>'
  const check = (html, more) => problems({ 'index.html': html, 'p.webp': 'x', ...more }).join(' | ')
  assert.equal(check(good), '')
  for (const [html, says] of [
    ['<a href="#gone">x</a>', /leads to no id/], ['<a href="no.html">x</a>', /is missing/], ['<a href="/x.html">x</a>', /not a relative/],
    ['<a href="http://example.org/">x</a>', /not a relative/], ['<script src="//example.org/x.js"></script>', /not a relative/],
    ['<img alt="x" srcset="p.webp 1x, https://example.org/p.webp 2x">', /not a relative/], ['<img src="p.webp">', /no words/],
    ['<video src="p.webp"></video>', /no words/], ["<img src='https://example.org/p.webp' alt=\"x\">", /double quotes/],
    ['<style>a { background: url(https://example.org/p.webp) }</style>', /not a relative/], ['<script>fetch("x")</script>', /may call/],
    ['<meta property="og:image" content="https://example.org/p.webp">', /not a relative/], ['<p id="a"></p>', /twice/]
  ]) assert.match(check(good + html), says, html)
  assert.match(check(good, { 'left.webp': 'x' }), /left.webp is not used/)
  assert.match(check(good, { 'p.webp': 'x'.repeat(limit) }), /are more than/)
})

test('each link of the README to a place on the website leads there', () => {
  const linked = [...read('README.md').matchAll(/https:\/\/robertmeisner\.github\.io\/movie-hornbook-harness\/#([\w-]+)/g)].map(([, id]) => id)
  assert.ok(linked.includes('film'))
  assert.deepEqual(linked.filter(id => !String(site['index.html']).includes(` id="${id}"`)), [])
})

test('the first message on the website is the one in the README', () => {
  const words = text => text.replace(/\s+/g, ' ').split(/(?<=paid calls\.)/)[0].trim()
  const message = words(String(site['index.html']).match(/<pre id="message">([^<]+)</)[1])
  assert.match(message, /^Make a first rehearsal.+paid calls\.$/)
  assert.equal(message, words(read('README.md').match(/^```text\n(Make a first rehearsal[\s\S]+?)^```/m)[1]))
})

test('the words that prove each statement of the website still stand in this repository', () => {
  const words = text => text.replace(/\s+/g, ' ')
  const rows = read('docs/site/sources.md').split('\n').filter(line => line.includes('|')).map(line => line.split('|').map(cell => cell.trim()))
  assert.deepEqual(rows.filter(cells => cells.length !== 5).map(cells => cells.join(' | ')), [], 'Each row of docs/site/sources.md needs three cells')
  const proofs = rows.filter(cells => !/^(Proof|-+|made here|hornbook:.+)$/.test(cells[2]))
  assert.ok(proofs.length > 50)
  assert.deepEqual(proofs.filter(([, , file, quote]) => !existsSync(new URL(file, root)) || !words(read(file)).includes(words(quote)))
    .map(([, , file, quote]) => file + ': ' + quote), [], 'Compare site/index.html with the new words, then correct docs/site/sources.md')
  const pinned = JSON.parse(read('hornbook.json')).extends.match(/hornbook@([\d.]+)/)[1]
  assert.ok(read('docs/site/sources.md').includes(`compared with Hornbook ${pinned} `), 'Compare the rows that begin with hornbook: with the new version, then name it in docs/site/sources.md')
})
