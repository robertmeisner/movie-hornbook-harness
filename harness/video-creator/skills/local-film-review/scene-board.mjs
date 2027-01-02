import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

function evidence(root, board, request, handoff) {
  const files = [board, request.clip, handoff.frame, ...request.images.map(i => i.file)]
  const hash = value => createHash('sha256').update(value).digest('hex')
  return hash(JSON.stringify([request, handoff, files.map(file => hash(readFileSync(join(root, file))))]))
}

// Only compare this exercise's trusted local snapshots.
export function current(root, preview, request, handoff) {
  return preview.digest === evidence(root, preview.board, request, handoff)
}

export function build(directory) {
  const root = realpathSync(directory)
  if (root.split(sep).some(part => /^\.(agents|claude|hornbook)$/i.test(part)) ||
      (root + sep).startsWith(resolve(import.meta.dirname, '..') + sep) || readdirSync(root).length)
    throw new Error('Choose an empty scratch folder outside the installation')
  const save = (name, data) => writeFileSync(join(root, name), data, { flag: 'wx' })
  const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-nostdin', '-n', ...args],
    { cwd: root, timeout: 10000 })
  const still = (name, ...args) => save(name, ffmpeg(...args, '-frames:v', '1', '-c:v', 'png', '-f', 'image2pipe', '-'))
  const dock = 'color=0x14324a:s=320x180:r=10,drawbox=y=136:w=320:h=44:c=0x58889a:t=fill'
  const stop = 'drawbox=x=244:y=92:w=24:h=44:c=0xff493d:t=fill'
  const robot = 'color=0xffc248:s=64x56:r=10,drawbox=x=42:y=10:w=14:h=14:c=black:t=fill'
  const approach = `${dock},${stop}[base];${robot}[bot];[base][bot]overlay=x='min(180,30+100*t)':y=80`
  still('dock.png', '-f', 'lavfi', '-i', dock)
  still('stop.png', '-f', 'lavfi', '-i', 'color=0x14324a:s=320x180,' + stop)
  still('robot.png', '-f', 'lavfi', '-i', robot + ',pad=320:180:128:62:0x14324a')
  const encode = ['-c:v', 'libx264', '-pix_fmt', 'yuv420p']
  ffmpeg('-f', 'lavfi', '-i', approach, '-t', '3', ...encode, 'rehearsal.mp4')
  ffmpeg('-i', 'rehearsal.mp4', '-t', '2', ...encode, 'short.mp4')
  still('exit.png', '-i', 'rehearsal.mp4')
  const handoff = { take: 'A', frame: 'exit.png' }

  function render(id, swap, seconds) {
    const images = [
      { file: 'robot.png', role: 'Robot' }, { file: 'dock.png', role: 'Dock' },
      { file: 'stop.png', role: 'Red stop' }, { file: handoff.frame, role: 'Entry' },
      { file: 'robot.png', role: 'Eye' }
    ]
    if (swap) [images[0], images[1]] = [images[1], images[0]]
    const clip = seconds === 3 ? 'rehearsal.mp4' : 'short.mp4'
    const prompt = `Movement: One locked ${seconds}s shot. Slide robot @Image${swap ? 2 : 1} at dock @Image${swap ? 1 : 2} right from @Image4. Touch red stop @Image3 at 1.5s and hold. Keep eye @Image5.\nDialogue: silent.`
    const request = { clip, trim: [0, seconds], images, prompt }
    const board = id + '.png'
    const labels = [`Motion  ${seconds}s`, ...images.map(({ role }, i) => `${i + 1}  ${role}`)]
    save(id + '.ass', [
      '[Script Info]', 'ScriptType: v4.00+', 'YCbCr Matrix: None', 'PlayResX: 640', 'PlayResY: 720',
      '[V4+ Styles]', 'Format: Name, Fontname, Fontsize, Bold, Alignment, PrimaryColour',
      'Style: Default,sans-serif,40,-1,7,&H00FFFFFF',
      '[Events]', 'Format: Start, End, Style, Text',
      ...labels.map((text, i) =>
        `Dialogue: 0:00:00.00,0:00:01.00,Default,{\\pos(${16 + i % 2 * 320},${10 + Math.floor(i / 2) * 240})}${text}`)
    ].join('\n'))
    const tiles = labels.map((_, i) => `[${i}:v]format=rgb24,pad=320:240:0:60:0x091b29[t${i}]`)
    still(board, '-ss', '1.5', '-i', clip, ...images.flatMap(i => ['-i', i.file]),
      '-filter_complex', [...tiles, `[t0][t1][t2][t3][t4][t5]xstack=inputs=6:grid=2x3,ass=${id}.ass`].join(';'))
    const digest = evidence(root, board, request, handoff)
    const preview = { board, request, handoff, digest }
    save(id + '.json', JSON.stringify(preview, null, 2) + '\n')
    return preview
  }

  const original = render('original', false, 3)
  const results = []
  for (const [id, preview] of Object.entries({
    original, swap: render('swap', true, 3), trim: render('trim', false, 2), both: render('both', true, 2)
  })) {
    const { request } = preview
    const unchanged = current(root, original, request, handoff)
    if (unchanged !== (id === 'original') || !current(root, preview, request, handoff))
      throw new Error('Hold and rebuild ' + id)
    results.push(`${id}: original ${unchanged ? 'current' : 'STALE'}, checked ${preview.board} + ${request.clip}\n${request.prompt}`)
  }
  return results.join('\n')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(build(process.argv[2]))
