"""Draws the example pictures of the page and runs the film harness's own local tools on them. usage: make.py <checkout of movie-hornbook-harness> <empty scratch folder> <folder site/img>
It needs Node, FFmpeg with the filter `ass`, and Python with playwright, pillow and numpy. No AI, no network. The film is invented; every picture comes from film.html."""
import base64, io, json, shutil, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
here = Path(__file__).resolve().parent; img = Path(sys.argv[3]).resolve(); harness = Path(sys.argv[1]).resolve()/'harness/video-creator'; tmp = Path(sys.argv[2]).resolve()
assert not tmp.exists() or not any(tmp.iterdir()), f'{tmp} is not empty'
tmp.mkdir(parents=True, exist_ok=True); img.mkdir(parents=True, exist_ok=True)
W, H, FPS, N = 768, 432, 24, 144; WRONG = 66  # the umbrella changes its colour at this frame: a planted fault
def run(*a, **k): return subprocess.run([str(x) for x in a], check=True, capture_output=True, text=True, **k).stdout.strip()
def webp(im, name, limit):  # the best quality that stays within the limit; the whole folder site/ may have 300,000 bytes
    for q in range(90, 28, -3):
        im.save(img/name, 'WEBP', quality=q, method=6)
        if (img/name).stat().st_size <= limit: break
    print(f'{name}: {im.width} x {im.height}, {(img/name).stat().st_size/1000:.0f} kB, quality {q}', flush=True)

with sync_playwright() as p:
    browser = p.chromium.launch(); page = browser.new_page(viewport={'width': 1700, 'height': 1500}, device_scale_factor=1); page.goto((here/'film.html').as_uri())
    def shot(js):
        page.evaluate(js); return page.locator('#s').screenshot(type='png')
    def picture(js): return Image.open(io.BytesIO(shot(js))).convert('RGB')
    def frames(js, out):  # raw frames, as the harness's local checks read them
        with open(out, 'wb') as f:
            for n in range(N): f.write(np.asarray(picture(js.replace('$n', str(n)))).tobytes())

    # 1. the picture that a shared link shows, and the picture at the top
    share = img.parent/'share.png'; picture("share(['Movie', 'Harness'], ['The working steps of', 'a film crew, written', 'down for AI agents'])").quantize(128, method=Image.Quantize.MAXCOVERAGE, kmeans=4, dither=Image.Dither.NONE).save(share, optimize=True); print(f'share.png: {share.stat().st_size/1000:.0f} kB', flush=True)
    webp(picture('hero([1240,-130,1640,1000],1640,1000,[1240,1650,2060,2880])'), 'one-shot.webp', 46_000)

    # 2. the rough version of the whole film, made by reel.mjs
    (tmp/'boards').mkdir(); shutil.copy(here/'plan.json', tmp/'plan.json')
    for k in (1, 3, 4, 5): (tmp/f'boards/{k}.png').write_bytes(shot(f'board({k},1280,720)'))
    print(run('node', harness/'skills/shot-previsualization/reel.mjs', 'plan.json', 'rough-version.mp4', cwd=tmp), flush=True)
    run('ffmpeg', '-v', 'error', '-y', '-i', tmp/'rough-version.mp4', '-vf', 'fps=12,scale=640:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '39', '-g', '240', '-pix_fmt', 'yuv420p', '-map_metadata', '-1', '-movflags', '+faststart', img/'rough-version.mp4'); print(f"rough-version.mp4: {(img/'rough-version.mp4').stat().st_size/1000:.0f} kB", flush=True)
    run('ffmpeg', '-v', 'error', '-ss', '12', '-i', tmp/'rough-version.mp4', '-frames:v', '1', tmp/'poster.png'); webp(Image.open(tmp/'poster.png').convert('RGB').resize((640, 360), Image.LANCZOS), 'rough-version.webp', 14_000)

    # 3. the rehearsal, checked by film-previs: the first, the key and the last picture of each shot
    (tmp/'previs').mkdir(); frames(f'rehearsal($n,{W},{H})', tmp/'previs/frames.rgb')
    (tmp/'previs/previs.json').write_text(json.dumps(dict(width=W, height=H, fps=FPS, frames=N, source={'path': 'frames.rgb'}, shots=[dict(id='A', frames=48), dict(id='B', frames=48, key=24), dict(id='C', frames=48)])))
    print(run('node', harness/'workflows/film-local/run.mjs', 'film-previs', '.', '../views', cwd=tmp/'previs'), flush=True); report = json.loads((tmp/'views/report.json').read_text())
    for s in report['shots']:
        strip = Image.new('RGB', (W*3 + 24, H), '#FBFDFD')
        for i, n in enumerate((s['first'], s['key'], s['last'])): strip.paste(Image.open(tmp/f'views/frame-{n:05d}.png'), (i*(W + 12), 0))
        print(s); webp(strip.resize((960, round(H*960/strip.width)), Image.LANCZOS), f'rehearsal-{s["id"].lower()}.webp', 7_000)

    # 4. the finished take with the planted fault, its repair, and film-repair-check
    # The allowed area is two pixels wider than the umbrella. Drawn exactly on its edge, film-repair-check refused the repair (7,964 pixels outside).
    # One pixel wider, it refused again: a single pixel in picture 75 was outside.
    fix = tmp/'repair'; fix.mkdir()
    for mode in ('before', 'after'): frames(f"take($n,{W},{H},'{mode}')", fix/f'{mode}.rgb')
    with open(fix/'allowed.gray', 'wb') as f:
        for n in range(N): f.write(np.zeros((H, W), np.uint8).tobytes() if n < WRONG else ((np.asarray(picture(f"take({n},{W},{H},'mask')").convert('L').filter(ImageFilter.MaxFilter(5))) > 0)*np.uint8(255)).tobytes())
    (fix/'repair.json').write_text(json.dumps(dict(width=W, height=H, fps=FPS, frames=N, first=WRONG, last=N - 1, before={'path': 'before.rgb'}, after={'path': 'after.rgb'}, allowed={'path': 'allowed.gray'})))
    print(run('node', harness/'workflows/film-local/run.mjs', 'film-repair-check', '.', '../repaired', cwd=fix), flush=True); report = json.loads((tmp/'repaired/report.json').read_text())
    print({k: report[k] for k in ('frames', 'first', 'last', 'changedInside', 'changedOutside', 'previews')})
    strip = Image.open(tmp/f'repaired/frame-{(WRONG + N - 1)//2:05d}.png').convert('RGB'); panels = [strip.crop((i*W, 0, (i + 1)*W, H)) for i in range(3)]
    for panel, name in zip(panels, ('before', 'allowed', 'after')): webp(panel.resize((480, 270), Image.LANCZOS), f'repair-{name}.webp', 7_000)

    # 5. the pictures that film-output-review hands to its reviewer, one for every half second: the four from 2.0 to 3.5 seconds, without the tool's small labels, which nobody could read on a phone
    check = tmp/'review'; check.mkdir(); run('ffmpeg', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', FPS, '-i', fix/'before.rgb', '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', check/'original.mp4')
    (check/'load.json').write_text(json.dumps({'originals': [{'path': str(check/'original.mp4')}]})); print(run('node', harness/'workflows/film-output-review/grid.mjs', check))
    sheet = Image.open(check/'grid/sheets/sheet-001.png').convert('RGB'); w, h = sheet.size; tw, th = w//4, h//3; print('sheet', w, h)
    label = round(th*.11); four = Image.new('RGB', (tw*2, (th - label)*2)); [four.paste(sheet.crop((i*tw, th + label, (i + 1)*tw, 2*th)), ((i % 2)*tw, (i//2)*(th - label))) for i in range(4)]
    raw = io.BytesIO(); four.save(raw, 'PNG'); x = (2900 - 5.6*min(72, 104) - 64 - 1560)/1360*tw; y = (350 - 116)/765*th
    page.evaluate('a => marks(...a)', ['data:image/png;base64,' + base64.b64encode(raw.getvalue()).decode(), four.width, four.height, [[x, th - 2*label + y, 54, 44]]])
    webp(Image.open(io.BytesIO(page.locator('#s').screenshot(type='png'))).convert('RGB'), 'every-half-second.webp', 24_000)
    browser.close()
