"""Visual checks on the local, public landing page and comic reading UI. No answers."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright
from browser import ROOT

output = ROOT / 'build' / 'layout'
output.mkdir(exist_ok=True, parents=True)
with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=shutil.which('google-chrome'))
    page = browser.new_page(reduced_motion='reduce', locale='zh-CN')
    page.goto((ROOT / 'docs' / 'index.html').as_uri())
    page.evaluate("() => Promise.all(ref.map(img=>img.decode()))")

    page.evaluate("() => document.fonts.ready")
    for family in ('Xiaoman Sans','Xiaoman Serif'):
        assert page.evaluate('''family => Array.from(document.fonts).some(
           f=>f.family.includes(family)&&f.status==='loaded')''',family), family

    def check_view(name, width, height):
        page.set_viewport_size(dict(width=width, height=height))
        page.evaluate("() => window.scrollTo(0,0)")
        assert page.evaluate("() => document.documentElement.scrollWidth<=innerWidth"), (name,width)
        if name == 'quiet':
            assert page.locator('.qw-bar label').is_hidden()
            assert page.evaluate("() => document.getAnimations().length===0")
        if width in (390, 1280):
            page.screenshot(type='jpeg', quality=84, path=output/f'{name}-{width}.jpg')

    for w,h in ((320,568),(375,667),(390,844),(568,320),(768,1024),(1280,900)):
        check_view('home',w,h)
        page.locator('.quiet-entry button').click()
        check_view('quiet',w,h)
        page.locator('[data-action=back-quiet]').click()
        page.locator('[data-filter=rest]').click()
        page.locator('[data-story="10"]').click()
        check_view('story',w,h)
        page.locator('[data-action=return-story]').first.click()
        page.locator('[data-filter=all]').click()
        print(f'Layout and reduced motion {w}x{h} PASS')
    browser.close()
