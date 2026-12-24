"""Build a fully offline copy of the local project. No external packages."""
from pathlib import Path
import argparse
import base64
import re

ROOT = Path(__file__).resolve().parents[1]
SITE_DIR = ROOT / 'docs'


def bundle():
    html = (SITE_DIR / 'index.html').read_text(encoding='utf-8')
    # Cache keys belong to the website only. Inline the same local sources in the export.
    refs = re.findall(r'(?:href|src)="([a-z]+[.](?:js|css))([?]v=[0-9.]+)?"', html)
    if not refs or len(set(version for _, version in refs)) != 1:
        raise ValueError('Stylesheet and script versions must match')
    for filename, version in refs:
        html = html.replace(f'"{filename}{version}"', f'"{filename}"')
    style = (SITE_DIR / 'style.css').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="style.css">', '<style>' + style + '</style>')
    for name in ['content.js', 'checkin.js', 'feedback.js', 'adapt.js', 'app.js']:
        script = (SITE_DIR / name).read_text(encoding='utf-8')
        if '</script' in script.lower():
            raise ValueError('Unexpected closing script tag')
        html = html.replace(f'<script src="{name}"></script>', '<script>' + script + '</script>')
    for image in sorted((SITE_DIR / 'assets').glob('*.jpg')):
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
    if SITE_DIR in out.parents:
        raise SystemExit('Choose an output outside docs/')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(bundle(), encoding='utf-8')
    print(f'{out.name} · {out.stat().st_size:,} bytes')
