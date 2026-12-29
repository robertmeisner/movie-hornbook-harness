import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { labelFile } from '../harness/video-creator/workflows/film-output-review/font.mjs'

const repo = fileURLToPath(new URL('../', import.meta.url))

function compile(cwd) {
  if (process.platform !== 'win32') {
    execFileSync(process.platform === 'darwin' ? 'clang++' : 'g++',
      ['-std=c++17', '-O2', 'previs.cpp', '-o', 'rehearsal'], { cwd })
    return join(cwd, 'rehearsal')
  }
  const locator = join(process.env['ProgramFiles(x86)'], 'Microsoft Visual Studio/Installer/vswhere.exe')
  const vs = execFileSync(locator, ['-latest', '-products', '*', '-requires',
    'Microsoft.VisualStudio.Component.VC.Tools.x86.x64', '-property', 'installationPath'], { encoding: 'utf8' }).trim()
  assert.ok(vs, 'Install the Visual Studio C++ build tools')
  const setup = join(vs, 'VC/Auxiliary/Build/vcvars64.bat')
  execFileSync('cmd.exe', ['/d', '/s', '/c',
    '"call "' + setup + '" >nul && cl /nologo /std:c++17 /EHsc /O2 previs.cpp /Fe:rehearsal.exe"'],
  { cwd, windowsVerbatimArguments: true })
  return join(cwd, 'rehearsal.exe')
}

// Encode a film with a word on it. On a computer without fonts ass writes nothing and FFmpeg reports success, so
// first compare one picture with and without the word.
function encode(cwd, width, height, input) {
  writeFileSync(join(cwd, 'text.ass'), labelFile(width, height, [{ x: 0, y: 0, label: 'harbour' }]))
  const ffmpeg = (filter, ...output) => execFileSync('ffmpeg', ['-v', 'error', '-nostdin', ...input, '-vf', filter, ...output], { cwd })
  const text = 'ass=filename=text.ass', picture = ['-frames:v', '1', '-f', 'rawvideo', '-']
  assert.ok(!ffmpeg(text, ...picture).equals(ffmpeg('null', ...picture)), 'FFmpeg finds no font to write with')
  ffmpeg(text, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', 'watch.mp4')
}

// Exercise a real project in a path with spaces. Never send a frame to an AI service.
export function rehearse(build) {
  const skill = join(build ?? join(repo, 'harness/video-creator'), 'skills/shot-previsualization')
  const workflows = build ? join(build, 'archon/hornbook') : join(repo, 'harness/video-creator/workflows')
  const cwd = mkdtempSync(join(tmpdir(), 'movie rehearsal '))
  try {
    copyFileSync(join(skill, 'previs.cpp'), join(cwd, 'previs.cpp'))
    const binary = compile(cwd)
    const manifest = readFileSync(join(skill, 'example.md'), 'utf8').match(/\x60{3}json\r?\n([^\n]+)\r?\n\x60{3}/)
    assert.ok(manifest, 'The example must include the rehearsal instructions')
    const request = JSON.parse(manifest[1])
    assert.equal(request.source.path, 'harbour.rgb')
    writeFileSync(join(cwd, 'previs.json'), manifest[1])
    execFileSync(binary, ['harbour.rgb', 'full'], { cwd })
    execFileSync(binary, ['contact.rgb', 'frame', '65'], { cwd })
    const frames = readFileSync(join(cwd, 'harbour.rgb'))
    const size = 384 * 216 * 3
    assert.equal(frames.length, 144 * size)
    // Shot B starts at 48 here and at 72 in the Rich assembly. The pull ends at local frame 36.
    const { range } = JSON.parse(readFileSync(join(skill, 'lever.json')))
    const [start, end] = range.map(seconds => seconds * request.fps)
    assert.deepEqual([start, end], [72, 120])
    const rich = frames.subarray(48 * size, 96 * size)
    const beam = (film, frame) => film[frame * size + (22 * 384 + 350) * 3]
    const sky = beam(frames, 79)
    for (let frame = 80; frame <= 86; frame++) {
      const assembled = frame + 24
      const red = beam(rich, assembled - start)
      assert.equal(red, beam(frames, frame))
      assert.ok(frame <= 84 ? red === sky : red > 200,
        `Beam at (350,22), frame ${frame} (Rich ${assembled}): red ${red}, unlit sky ${sky}`)
    }
    assert.ok(frames.subarray(65 * size, 66 * size).equals(readFileSync(join(cwd, 'contact.rgb'))),
      'Direct frame 65 differs from playback')
    execFileSync(process.execPath, [join(workflows, 'film-local/run.mjs'), 'film-previs', '.', 'views'],
      { cwd, stdio: 'inherit' })
    const report = JSON.parse(readFileSync(join(cwd, 'views/report.json')))
    assert.equal(report.frames, 144)
    assert.equal(report.fps, 24)
    assert.ok(report.previews.length >= 3)
    assert.equal(report.review, 'pending')
    encode(cwd, 384, 216, ['-f', 'rawvideo', '-pixel_format', 'rgb24', '-video_size', '384x216', '-framerate', '24', '-i', 'harbour.rgb'])
    const probe = execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-select_streams', 'v:0',
      '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', 'watch.mp4'], { cwd, encoding: 'utf8' })
    assert.equal(probe.trim(), '144')
    console.log(process.platform, process.arch, process.version, 'verified 144 decoded frames and a repeatable frame 65')
  } finally {
    rmSync(cwd, { force: true, recursive: true })
  }
}

function checkMedia() {
  execFileSync('ffprobe', ['-version'])
  const cwd = mkdtempSync(join(tmpdir(), 'movie media '))
  try { encode(cwd, 96, 64, ['-f', 'lavfi', '-i', 'color=size=96x64:duration=1']) }
  finally { rmSync(cwd, { force: true, recursive: true }) }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  if (process.argv[2] === '--media-only') checkMedia()
  else rehearse()
}
