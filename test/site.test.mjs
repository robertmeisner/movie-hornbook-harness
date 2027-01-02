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
      if (tag === 'canvas' && !a['aria-label']) found.push(page + ': no words for a canvas')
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
    ['<canvas></canvas>', /no words/], ['<video src="p.webp"></video>', /no words/], ["<img src='https://example.org/p.webp' alt=\"x\">", /double quotes/],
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
  const sample = String(site['index.html']).match(/<pre id="message">([^<]+)</)[1]
  const message = words(sample)
  assert.ok(sample.endsWith(read('README.md').match(/My scene is a lighthouse keeper[\s\S]+?light coming on\./)[0].replace(/\s+/g, ' ')))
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

const page = String(site['index.html'])
test('rescue decisions reveal their own feedback without scripts', () => {
  const inspect = page.match(/<section id="inspect">([\s\S]*?)<\/section>/)[1]
  for (const id of ['wide', 'group', 'guide', 'load', 'signal', 'send', 'board']) {
    const decision = inspect.match(new RegExp('<details id="' + id + '">([^]*?)</details>'))
    assert.ok(decision, id + ' needs a closed disclosure in the rescue lesson')
    assert.match(decision[1], /^\s*<summary>[^<]+<\/summary>\s*<p>[^<]+<\/p>\s*$/)
  }
})

function rescue(hash) {
  const nodes = Object.fromEntries([...page.matchAll(/<[^>]* id="([^"]+)"[^>]*>/g)].map(([tag, id]) =>
    [id, { hidden: /\shidden\b/.test(tag), style: {}, setAttribute(key, value) { this[key] = value } }]))
  const window = { location: { hash } }
  const videos = []
  nodes.player.src = page.match(/id="player"[^>]*src="([^"]+)"/)[1]
  nodes.player.currentTime = 7
  nodes.player.pause = () => { nodes.player.paused = true }
  nodes.glove.value = page.match(/id="glove"[^>]*value="(\d+)"/)[1]
  for (const canvas of [nodes.still, nodes.view]) {
    canvas.frames = []
    canvas.getContext = kind => {
      assert.equal(kind, '2d')
      return { drawImage(video, x, y) {
        assert.equal(video, videos[canvas === nodes.still ? 0 : 1])
        assert.deepEqual([x, y], [0, 0])
        assert.ok(!video.seeking && video.readyState >= 2 && !video.error)
        canvas.frames.push(Math.floor(video.currentTime * 24))
      } }
    }
  }
  function createElement(tag) {
    assert.equal(tag, 'video')
    const video = { readyState: 0, seeks: [],
      set currentTime(time) { this.seeks.push(time); this.seeking = true },
      get currentTime() { return this.seeks.at(-1) },
      load() { this.readyState = 1; this.onloadedmetadata() },
      finish(frame) {
        assert.equal(this.currentTime, (frame + .5) / 24)
        this.readyState = 2
        this.seeking = false
        this.onseeked()
      }
    }
    videos.push(video)
    return video
  }
  const script = page.match(/<script id="rescue">([\s\S]*?)<\/script>/)
  assert.ok(script, 'missing interactive rescue comparisons')
  runInNewContext(script[1], { document: { createElement, getElementById: id => nodes[id] }, window })
  return { ...nodes, window, videos }
}

test('rescue seeks use only the selected reel frame, even when reversed before loading', () => {
  const { player, still, glove, crew, tower, moment, tools, view, shot, shotsPanel, videos: [pull, cut] } = rescue('')
  assert.equal(tools.hidden, false)
  assert.equal(shotsPanel.hidden, false)
  const video = page.match(/<video id="player"[^>]+>/)[0]
  assert.match(video, /controls .*src="film\/bring-them-home.mp4" poster="film\/poster.webp"/)
  assert.doesNotMatch(video, /autoplay/)
  assert.match(page, /id="glove"[^>]*min="128" max="199"/)
  function selected(first) {
    assert.equal(crew['aria-pressed'], first)
    assert.equal(tower['aria-pressed'], !first)
  }
  selected(true)
  assert.equal(glove['aria-valuetext'], '5.35 seconds')
  for (const source of [pull, cut]) {
    assert.equal(source.src, player.src)
    assert.ok(source.muted && source.playsInline && !source.autoplay)
    source.load()
    source.onseeked()
  }
  assert.deepEqual(still.frames, [])
  assert.deepEqual(view.frames, [])
  function picturesVisible() {
    for (const [id, node] of Object.entries({ still, tools, view, shotsPanel })) {
      assert.equal(node.hidden, false, id)
      assert.notEqual(node.style.visibility, 'hidden', id)
      assert.notEqual(node.style.display, 'none', id)
    }
  }
  pull.finish(128)
  cut.finish(320)
  picturesVisible()
  assert.ok(!player.paused)
  assert.match(shot.textContent, /Crew.*13\.35/)
  function drag(frame) {
    player.paused = false
    glove.value = String(frame)
    glove.oninput()
    assert.equal(player.paused, true)
    assert.equal(glove['aria-valuetext'], ((frame + .5) / 24).toFixed(2) + ' seconds')
    assert.notEqual(still.style.visibility, 'hidden', 'keep the last good glove picture during a drag')
    assert.ok(!still.hidden && !tools.hidden)
    assert.match(moment.textContent, /glove/i)
  }
  for (const frame of [140, 164, 199, 198, 128]) {
    const before = moment.textContent
    drag(frame)
    pull.onseeked()
    assert.equal(moment.textContent, before)
    pull.finish(frame)
    picturesVisible()
    assert.equal(still.frames.at(-1), frame)
    assert.ok(moment.textContent.includes(((frame + .5) / 24).toFixed(2)))
  }
  drag(150)
  drag(199)
  drag(160)
  drag(160)
  for (const button of [tower, tower, crew, tower, crew]) {
    player.paused = false
    const count = cut.seeks.length
    const changing = !button['aria-pressed']
    button.onclick()
    picturesVisible()
    selected(button === crew)
    assert.equal(player.paused, true)
    assert.equal(cut.seeks.length, count + Number(changing))
    if (changing) cut.finish(button === tower ? 365 : 320)
    picturesVisible()
    assert.match(shot.textContent, button === tower ? /Tower.*15\.23/ : /Crew.*13\.35/)
  }
  player.paused = false
  pull.finish(150)
  assert.deepEqual(still.frames, [128, 140, 164, 199, 198, 128])
  pull.finish(160)
  picturesVisible()
  assert.equal(still.frames.at(-1), 160)
  assert.equal(player.paused, false)
  assert.equal(player.currentTime, 7)
  assert.deepEqual(view.frames, [320, 365, 320, 365, 320])
  drag(180)
  pull.error = { code: 4 }
  pull.onerror()
  crew.onclick()
  pull.finish(180)
  assert.equal(still.frames.at(-1), 160)
  assert.match(moment.textContent, /unavailable/i)
  assert.match(shot.textContent, /Crew/)
})

test('rescue inputs before metadata replace defaults and a wrong seek never becomes a picture', () => {
  const { videos: [pull, cut], tower, crew, glove, view, still, moment } = rescue('')
  tower.onclick()
  crew.onclick()
  glove.value = '199'
  glove.oninput()
  cut.load()
  pull.load()
  cut.finish(320)
  tower.onclick()
  crew.onclick()
  cut.finish(365)
  assert.deepEqual(view.frames, [320])
  assert.equal(crew['aria-pressed'], true)
  assert.equal(pull.currentTime, 199.5 / 24)
  pull.seeks.push(200 / 24)
  pull.seeking = false
  pull.readyState = 2
  pull.onseeked()
  assert.deepEqual(still.frames, [])
  assert.match(moment.textContent, /unavailable/i)
})

test('old bookmarks open the optional tram lesson on arrival and navigation', () => {
  const tram = page.match(/<details id="tram">([\s\S]+)<\/details>/)?.[1]
  assert.ok(tram, 'the tram lesson should start closed')
  const [opening, reveal] = tram.split('class="cut">')[1].split('<details>')
  assert.equal(opening.match(/class="frame"/g)?.length, 2)
  assert.match(reveal, /id="pull"[^]*?class="pair">\s*<div class="frame"><img class="last"/)
  // Only the pull in the inner reveal can disappear, regardless of caption settings.
  const hiding = [...String(site['style.css']).matchAll(/^([^{\n]*\.frame[^{\n]*)\{\s*display:\s*none/gm)]
  assert.deepEqual(hiding.map(match => match[1].trim()), ['.cut details:not(:has(#pull:checked)) .frame:first-child'])
  assert.match(tram, /<details>\s*<summary>[^<]+<\/summary>\s*<label><input id="pull" type="checkbox"/)
  assert.match(tram, /<video controls muted playsinline[^>]*><source src="img\/rough-version.mp4"/)
  for (const id of 'second-title try try-title pull word ticket reading desk beat raise hold app-title steps steps-title shots'.split(' '))
    assert.ok(tram.includes(' id="' + id + '"'), id)
  for (const id of 'main film film-title film-about rules-title start start-title message copy copied needs needs-title limits limits-title contents contents-title own own-title more-title examples'.split(' ')) {
    assert.ok(page.includes(' id="' + id + '"'), id)
    assert.ok(!tram.includes(' id="' + id + '"'), id)
  }
  assert.ok(page.indexOf('id="film"') < page.indexOf('id="tram"'))
  assert.match(page, /href="#inspect"/)
  for (const hash of ['#try', '#steps']) {
    const { tram, window } = rescue(hash)
    assert.equal(tram.open, true)
    tram.open = false
    window.location.hash = '#film'
    window.onhashchange()
    assert.equal(tram.open, false)
    window.location.hash = hash
    window.onhashchange()
    assert.equal(tram.open, true)
  }
})
