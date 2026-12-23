"""Build a fully offline copy of the local project. No external packages."""
from pathlib import Path
import argparse
import base64
import re

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'


def bundle():
    html = (DIST / 'index.html').read_text(encoding='utf-8')
    style = (DIST / 'style.css').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + style + '</style>')
    for name in ['content.js', 'checkin.js', 'feedback.js', 'app.js']:
        script = (DIST / name).read_text(encoding='utf-8')
        if '</script' in script.lower():
            raise ValueError('Unexpected closing script tag')
        html = html.replace(f'<script src="{name}"></script>', '<script>' + script + '</script>')
    for image in sorted((DIST / 'assets').glob('*.jpg')):
        key = 'assets/' + image.name
        if html.count(key) != 1:
            raise ValueError(f'Expected one reference to {key}')
        url = 'data:image/jpeg;base64,' + base64.b64encode(image.read_bytes()).decode('ascii')
        html = html.replace(key, url)
    if re.search(r'<script src=|href="style.css"|assets/', html):
        raise ValueError('Missing offline dependency')
    return html


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('output', type=Path, nargs='?', default=ROOT/'build'/'xiaoman.html')
    out = cli.parse_args().output.resolve()
    if DIST in out.parents:
        raise SystemExit('Choose an output outside dist/')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(bundle(), encoding='utf-8')
    print(f'{out.name} · {out.stat().st_size:,} bytes')
