"""Compare the public Pages deployment with the exact static files in this checkout."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import re
import time
from urllib.error import URLError
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1] / 'docs'
ORIGIN = 'https://kaede316.github.io/xiaoman/'
HTML = (ROOT / 'index.html').read_text(encoding='utf-8')
RELEASES = dict(re.findall(r'(?:href|src)="([a-z]+[.](?:js|css))([?]v=[0-9.]+)"', HTML))


def matches(path):
    name = path.relative_to(ROOT).as_posix()
    url = ORIGIN if name == 'index.html' else ORIGIN + name + RELEASES.get(name, '')
    try:
        with urlopen(url, timeout=12) as response:
            return response.status == 200 and path.read_bytes() == response.read()
    except (URLError, OSError):
        return False


if __name__ == '__main__':
    paths = sorted(p for p in ROOT.rglob('*') if p.is_file() and p.name != '.nojekyll')
    pending = paths
    with ThreadPoolExecutor(max_workers=5) as pool:
        for attempt in range(12):
            results = list(pool.map(matches, pending))
            pending = [p for p, ok in zip(pending,results) if not ok]
            print(f'{len(paths)-len(pending)}/{len(paths)} files match', flush=True)
            if not pending:
                break
            if attempt < 11:
                time.sleep(15)
    if pending:
        raise SystemExit('Contents differ or are unavailable: ' + ', '.join(p.name for p in pending))
