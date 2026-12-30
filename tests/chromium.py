"""Run tests/browser.js locally with Playwright >= 1.48 and its Chromium browser.

python3 tests/chromium.py
python3 tests/chromium.py --standalone build/xiaoman.html
"""
import argparse
from http.server import ThreadingHTTPServer
from pathlib import Path
import re
import shutil
import sys
import threading

from playwright.sync_api import Error, sync_playwright
from browser import LocalSite, ROOT

VIEWPORTS = ((320, 568), (390, 844), (1440, 900))


def local_assets():
    """Only allow versioned scripts/styles listed in index.html and local artwork."""
    docs = ROOT / "docs"
    html = (docs / "index.html").read_text(encoding="utf-8")
    assets = set(re.findall(r'(?:href|src)="([\w.-]+\.(?:css|js)\?v=\d+\.\d+\.\d+)"', html))
    assets.update(p.relative_to(docs).as_posix() for p in (docs / "assets").rglob("*")
                  if p.is_file() and p.suffix.lower() in {".jpg", ".png", ".webp", ".svg"})
    return assets


def keyboard_test(page, source):
    # WebKit exposes a synchronous native key driver. Playwright sends genuine
    # key events between assertions instead, sharing the suite's fixtures.
    normal = page.evaluate("""() => {
    """ + source + """
      screen('home');
      window.keyboardChecks = {question, result: () => result(rest),
        review: () => checkList(normal),
        evidence: () => {
          // The summary has already been activated with Enter.
          click = selector => check(selector === '.insight summary' &&
            get(selector).closest('details').open, 'summary did not open');
          topicEvidence('休息');
          check(!page.querySelector('.impact, .supportnote'), 'unexpected support');
        },
        help: () => {
          immediate('help');
          const rules = [...document.styleSheets].flatMap(s => [...s.cssRules]);
          check(rules.some(r => r.selectorText?.includes(':focus-visible') &&
            (r.style.outline || r.style.boxShadow)), 'missing focus ring rule');
        }
      };
      return normal;
    }""")

    def activate(selector):
        target = page.locator(selector).first
        for _ in range(40):
            page.keyboard.press("Tab")
            if target.evaluate("el => document.activeElement === el"):
                break
        else:
            raise AssertionError(f"Tab cannot reach {selector}")
        if not target.evaluate("""el => {
            const s = getComputedStyle(el);
            return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0)
              || s.boxShadow !== 'none';
        }"""):
            raise AssertionError(f"No visible focus on {selector}")
        page.keyboard.press("Enter")

    activate('main [data-action="start"]')
    for i, answer in enumerate(normal):
        page.evaluate("i => keyboardChecks.question(i)", i)
        activate(f'[data-option="{answer}"]')
    page.evaluate("keyboardChecks.result()")
    activate(".insight summary")
    page.evaluate("keyboardChecks.evidence()")
    activate('[data-action="review"]')
    page.evaluate("keyboardChecks.review()")
    activate('[data-action="done"]')
    page.evaluate("keyboardChecks.result()")
    activate('#top [data-action="help"]')
    page.evaluate("keyboardChecks.help()")


def run_case(browser, origin, assets, source, name, width, height):
    context = browser.new_context(viewport={"width": width, "height": height},
                                  service_workers="block", locale="zh-CN")
    errors = []
    allowed = set()

    def intercept(route):
        request = route.request
        if request.method == "GET" and request.url in allowed:
            route.continue_()
        else:
            # Do not put request parameters or payloads into CI logs.
            errors.append("unexpected request: " + request.resource_type)
            route.abort()

    def reject_socket(socket):
        errors.append("unexpected WebSocket")
        socket.close()

    def check_errors():
        if errors:
            raise AssertionError("; ".join(errors))

    def navigate(path, operation):
        allowed.add(origin + path)
        if path == "index.html":
            allowed.update(origin + asset for asset in assets)
        try:
            response = operation(wait_until="load")
            if page.url != origin + path or (response and not response.ok):
                raise AssertionError("failed navigation to " + path)
        finally:
            allowed.clear()
        check_errors()

    def run(test):
        if test == "T09":
            keyboard_test(page, source)
        else:
            page.evaluate("() => {\n" + source + "\n" + test + "();\n}")
        # Flush queued resource loads while the network gate is still closed.
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())))")
        check_errors()

    try:
        context.route("**/*", intercept)
        context.route_web_socket("**/*", reject_socket)
        page = context.new_page()
        page.set_default_timeout(10000)
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.on("response", lambda res: errors.append(f"HTTP {res.status}") if not res.ok else None)
        navigate("index.html", lambda **kw: page.goto(origin + "index.html", **kw))
        run(name)
        if name in {"T06", "T06active"}:
            navigate("index.html", page.reload)
            run("afterClear" if name == "T06" else "T06active")
            navigate("away.html", lambda **kw: page.goto(origin + "away.html", **kw))
            navigate("index.html", page.go_back)
            run("afterBack")
    finally:
        context.close()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--standalone", type=Path, help="Serve only the offline HTML file")
    cli.add_argument("--width", type=int, choices=[w for w,h in VIEWPORTS])
    args = cli.parse_args()
    standalone = args.standalone
    viewports = [(w,h) for w,h in VIEWPORTS if args.width in (None,w)]
    if standalone and not standalone.is_file():
        cli.error("Missing standalone file")
    LocalSite.standalone = standalone
    assets = set() if standalone else local_assets()
    source = (ROOT / "tests/browser.js").read_text(encoding="utf-8")
    names = re.findall(r"^function\s+(T\d\w*)\s*\(\s*\)\s*\{", source, re.MULTILINE)
    if len(set(names)) != len(names) or not {"T06", "T06active", "T09"} <= set(names):
        cli.error("Check test names in tests/browser.js")
    failures = 0
    with sync_playwright() as engine, ThreadingHTTPServer(("127.0.0.1", 0), LocalSite) as server:
        origin = f"http://127.0.0.1:{server.server_port}/"
        browser = engine.chromium.launch(executable_path=shutil.which("google-chrome"))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            for width, height in viewports:
                for name in names:
                    try:
                        run_case(browser, origin, assets, source, name, width, height)
                    except (Error, AssertionError) as error:
                        print(f"{width:4}px  {name:14} FAIL  {error}", file=sys.stderr, flush=True)
                        failures += 1
                    else:
                        print(f"{width:4}px  {name:14} PASS", flush=True)
        finally:
            server.shutdown()
            browser.close()
    total = len(viewports) * len(names)
    print(f"{total - failures}/{total} PASS")
    return int(bool(failures))


if __name__ == "__main__":
    raise SystemExit(main())
