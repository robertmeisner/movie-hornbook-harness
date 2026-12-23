"""Takes the two pictures of Hornbook's page with the tasks, light and dark. usage: app.py <address of the project> <folder site/img>, for example app.py http://127.0.0.1:3090/p/the-last-tram site/img
Before: in a new project with Movie Harness run `hb task new --batch tasks.json --as <your agent> --json`, let every task after the first depend on the first, and start `hb ui --project <folder>`. Needs Python with playwright and pillow."""
import io, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
base, img = sys.argv[1] + '/tasks?layout=list', Path(sys.argv[2])
with sync_playwright() as p:
    browser = p.chromium.launch()
    for theme in ('light', 'dark'):
        page = browser.new_page(viewport={'width': 480, 'height': 516}, device_scale_factor=1.5, color_scheme=theme, reduced_motion='reduce'); page.goto(base)
        page.mouse.move(475, 511); page.evaluate('document.activeElement.blur()'); page.wait_for_timeout(1200)
        Image.open(io.BytesIO(page.screenshot())).convert('RGB').save(img/f'app-{theme}.webp', quality=72, method=6); page.close()
        print(f'app-{theme}', (img/f'app-{theme}.webp').stat().st_size)
    browser.close()
