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
    for name, _ in refs:
        body = (SITE_DIR / name).read_text(encoding='utf-8')
        if name.endswith('.css'):
            html = html.replace(f'<link rel="stylesheet" href="{name}">', '<style>' + body + '</style>')
        else:
            if '</script' in body.lower():
                raise ValueError('Unexpected closing script tag')
            html = html.replace(f'<script src="{name}"></script>', '<script>' + body + '</script>')
    for image in sorted((SITE_DIR / 'assets').iterdir()):
        media = {'.jpg':'image/jpeg', '.webp':'image/webp'}[image.suffix]
        key = 'assets/' + image.name
        if html.count(key) != 1:
            raise ValueError(f'Expected one reference to {key}')
        url = f'data:{media};base64,' + base64.b64encode(image.read_bytes()).decode('ascii')
        html = html.replace(key, url)
    if re.search(r'<script src=|rel="stylesheet"|assets/', html):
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
