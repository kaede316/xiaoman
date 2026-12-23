"""Run from the project root with python3 tests/browser.py on macOS + Command Line Tools."""
import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import subprocess
import tempfile
import threading

ROOT = Path(__file__).resolve().parents[1]


class LocalSite(SimpleHTTPRequestHandler):
    standalone = None

    def __init__(self, *args):
        super().__init__(*args, directory=ROOT / "docs")

    def log_message(self, *args):
        pass  # Keep request data out of logs.

    def do_GET(self):
        if self.standalone and self.path == "/index.html":
            data = self.standalone.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", "text/html;charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        elif self.standalone and self.path not in ("/away.html", "/favicon.ico"):
            self.send_error(404)
        elif self.path == "/away.html":
            self.send_response(200)
            self.send_header("Content-Type", "text/html")
            self.end_headers()
            self.wfile.write(b"<!doctype html><title>Away</title>")
        elif self.path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
        else:
            super().do_GET()


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--standalone", type=Path, help="Serve only the offline HTML file")
    LocalSite.standalone = cli.parse_args().standalone
    with tempfile.TemporaryDirectory() as tmp, ThreadingHTTPServer(("127.0.0.1", 0), LocalSite) as server:
        runner = Path(tmp) / "browser"
        subprocess.run(["xcrun", "clang", "-fobjc-arc", "-Wno-deprecated-declarations",
                        "-framework", "Cocoa", "-framework", "WebKit", "tests/webkit.m",
                        "-o", runner], check=True, cwd=ROOT)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = f"http://127.0.0.1:{server.server_port}/"
        return subprocess.run([runner, origin], cwd=ROOT, timeout=90,
                              env={**os.environ, "HOME": tmp, "TMPDIR": tmp}).returncode


if __name__ == "__main__":
    raise SystemExit(main())
