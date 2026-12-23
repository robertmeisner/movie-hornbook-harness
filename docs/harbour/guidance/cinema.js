'use strict';
const byId = id => document.getElementById(id);
const details = ['Wireframe', 'Shaded', 'Rich'];
const directions = ['Loose', 'Guided', 'Close'];
const colours = ['#8cdacd', '#a8c3ff', '#ffbf68'];
const narrow = matchMedia('(max-width:760px)');
let visible = 0, detail = narrow.matches ? 0 : 1, choreography = detail, cut = null, promptText;

function choices(id, labels, change) {
  labels.forEach((text, i) => {
    const button = document.createElement('button');
    button.textContent = text;
    button.onclick = () => change(i);
    byId(id).append(button);
  });
}
function highlight(id, active) {
  Array.from(byId(id).children).forEach((el, i) => el.setAttribute('aria-pressed', i === active));
}

const pairs = details.map((name, i) => {
  const film = directions[i].toLowerCase();
  const guide = i === 2 ? '../../harbour-rehearsal.mp4' : film + '-guide.mp4';
  const column = document.createElement('article');
  column.className = 'column';
  column.style.setProperty('--color', colours[i]);
  column.innerHTML = `
    <div class="colhead"><h3>${name}</h3><span>${directions[i]} choreography</span></div>
    <figure class="shot">
      <video src="${guide}" preload="auto" muted playsinline aria-label="${name} moving sketch"></video>
      <figcaption class="flag">Sketch${i === 2 ? ' + 2 stills' : ''}</figcaption>
    </figure>
    <figure class="shot">
      <video src="${film}.mp4" preload="auto" muted playsinline aria-label="${name} film"></video>
      <figcaption class="flag">Seedance 2.6</figcaption>
    </figure>
    <div class="links"><button aria-label="Read the ${name} prompt">Read prompt ↓</button>
    <a href="${guide}" aria-label="Open the ${name} sketch">Sketch ↗</a>
    <a href="${film}.mp4" aria-label="Play the ${name} original with sound">Original ↗</a></div>`;
  column.querySelector('button').onclick = () => {
    pause();
    detail = choreography = i;
    cut = null;
    renderPrompt();
    byId('direct-heading').tabIndex = -1;
    byId('direct-heading').focus({preventScroll:true});
    byId('direct').scrollIntoView();
  };
  byId('grid').append(column);
  return [...column.querySelectorAll('video')];
});

// Use the generated film as the clock. Stop the longer rehearsal before its third scene.
const frameRate = 24;
const seek = byId('seek');
let frame = 40, playing = false, poster = true, animation, session = 0;
const active = () => narrow.matches ? pairs[visible] : pairs.flat();
const target = (v, f) => (Math.min(f, pairs.some(p => p[0] === v) ? 119 : 120) + .1) / frameRate;
function paint(f) {
  frame = f;
  seek.value = f;
  seek.style.setProperty('--pos', f / 1.2 + '%');
  const time = (f / frameRate).toFixed(2) + ' s';
  byId('clock').value = time;
  const scene = f === 71 && !narrow.matches ? 'boat in Wireframe and Shaded, keeper in Rich'
    : f < (visible === 2 ? 71 : 72) ? 'boat' : 'keeper';
  seek.setAttribute('aria-valuetext', time + ', ' + scene);
  const note = f < 71 ? 'Watch the wave hide the boat in Wireframe. Rich leaves more sea around it.'
    : f === 71 ? 'Rich has already cut to the keeper. The other films are one frame behind.'
    : f < 96 ? 'Watch the gap between the glove and the handle close.'
    : 'In Rich the beam appears before the lever has finished turning.';
  if (byId('observe').textContent !== note) byId('observe').textContent = note;
}
function setFrame(f) {
  paint(Math.max(0, Math.min(120, f)));
  for (const v of active()) if (v.readyState) v.currentTime = target(v, frame);
}
function playLabel(word) {
  byId('play').querySelector('span').textContent = word;
  byId('play').setAttribute('aria-label', word);
  byId('icon').setAttribute('d', playing ? 'M4 3h4v14H4ZM12 3h4v14h-4Z' : 'M5 2l12 8L5 18Z');
}
function pause() {
  playing = false;
  session++;
  cancelAnimationFrame(animation);
  pairs.flat().forEach(v => v.pause());
  setFrame(frame);
  playLabel(frame === 120 ? 'Replay' : 'Play');
}
function position(f) {
  poster = false;
  pause();
  setFrame(f);
  playLabel(frame === 120 ? 'Replay' : 'Play');
}
function play() {
  if (playing) return pause();
  if (poster || frame === 120) setFrame(0);
  poster = false;
  playing = true;
  playLabel('Pause');
  const token = ++session, videos = active(), master = videos[1];
  function tick() {
    if (token !== session) return;
    const t = master.currentTime;
    if (master.ended || t >= 5) { position(120); return; }
    paint(Math.floor(t * frameRate));
    for (const v of videos) {
      if (v === pairs[2][0] && t >= 119 / frameRate) {
        if (!v.paused) { v.pause(); v.currentTime = target(v, 120); }
      } else if (!v.seeking && Math.abs(v.currentTime - t) > .06) v.currentTime = t;
    }
    animation = requestAnimationFrame(tick);
  }
  Promise.all(videos.map(v => v.play())).then(tick).catch(() => {
    if (token !== session) return;
    pause();
    byId('observe').textContent = 'Playback failed. Try the individual originals or the shared comparison.';
  });
}
function show(i) {
  visible = i;
  [...byId('grid').children].forEach((el, n) => el.classList.toggle('visible', n === i));
  highlight('view', i);
  pause();
}
choices('view', details, i => {
  show(i);
  // Follow an original take, but never discard a director's custom draft.
  if (cut == null && detail === choreography) {
    detail = choreography = i;
    renderPrompt();
  }
});
pairs.flat().forEach(v => v.addEventListener('loadedmetadata', () => {
  if (!playing) v.currentTime = target(v, frame);
}));
show(0);
narrow.addEventListener('change', () => show(narrow.matches ? detail : visible));
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });
byId('play').onclick = play;
seek.oninput = () => position(Number(seek.value));
byId('back').onclick = () => position(frame - 1);
byId('next').onclick = () => position(frame + 1);
document.querySelectorAll('[data-frame]').forEach(el => el.onclick = () => position(Number(el.dataset.frame)));

function renderPrompt() {
  highlight('detail', detail);
  highlight('choreography', choreography);
  byId('ref-info').textContent = [
    'Seven line drawings show the order of events. No photographs.',
    'Simple moving shapes show the rise of the boat and the path of the hand.',
    'A full-colour sketch and two stills set the look of the boat and keeper.'
  ][detail];
  byId('action-info').textContent = [
    'Let the model choose where to put the camera and how the keeper moves.',
    'Suggest a view, a rise and fall on the wave and a pause at the handle.',
    'Specify the angle, the path of the hand and the rhythm of the pull.'
  ][choreography];
  const timing = cut ?? 3;
  byId('time').value = cut == null ? 'Sketch timing' : timing.toFixed(2) + ' s';
  byId('cut').value = timing;
  byId('cut').style.setProperty('--pos', (timing - 2) / 1.5 * 100 + '%');
  byId('boat').textContent = timing.toFixed(2) + ' s';
  byId('keeper').textContent = (5 - timing).toFixed(2) + ' s';
  byId('reset').hidden = cut == null;
  if (narrow.matches && detail !== visible && cut == null && detail === choreography) show(detail);
  const sent = cut == null && detail === choreography;
  const earlier = cut == null && detail === 2 && !sent;
  byId('receipt').classList.toggle('draft', !sent && !earlier);
  byId('receipt').textContent = sent ? 'Original prompt' : earlier ? 'Earlier test' : 'Unsent draft';
  byId('receipt-note').textContent = details[detail] + ' + ' + directions[choreography] +
    (sent ? ' · Sent for the ' + details[detail] + ' film.' : earlier ? ' · Filmed in the first test. That take is outside this comparison.' : ' · This draft has not been filmed.');
  promptText = lighthousePrompt(details[detail].toLowerCase(), directions[choreography].toLowerCase(), cut);
  const target = byId('prompt');
  target.replaceChildren();
  promptText.split('\n').forEach(line => {
    const p = document.createElement('p');
    const label = line.match(/^(Camera|Motion|Timing|[0-9.–]+ s): /);
    if (label) {
      const b = document.createElement('b');
      b.textContent = label[0];
      p.append(b);
      line = line.slice(label[0].length);
    }
    p.append(line);
    target.append(p);
  });
  byId('copied').textContent = '';
}
choices('detail', details, i => { detail = i; renderPrompt(); });
choices('choreography', directions, i => { choreography = i; renderPrompt(); });
byId('cut').oninput = () => { cut = Number(byId('cut').value); renderPrompt(); };
byId('reset').onclick = () => { cut = null; renderPrompt(); byId('cut').focus(); };
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText);
    byId('copied').textContent = 'Prompt copied.';
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(byId('prompt'));
    byId('copied').textContent = 'Prompt selected. Use your device’s Copy command.';
  }
};
renderPrompt();
