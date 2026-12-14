"""Run the card's browser test page (next.html) in headless Chrome.

next.html loads the development build (dist/fog-machine-card-next.js, from
npm run build) with stand-ins for the Home Assistant frontend, checks it, and
writes the results into <pre id="report" data-result="pass|fail">. This
serves the repository over HTTP (module scripts don't load from file://),
opens the page, prints the results and exits with 1 on any failure.

Usage: python3 tests/card/run.py   (set CHROME to the browser's path if needed)
"""
from __future__ import annotations

import functools
import html
import http.server
import os
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
BROWSERS = ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser")


def find_browser() -> str:
    for name in (os.environ.get("CHROME"), *BROWSERS):
        if name and (path := shutil.which(name) or (name if Path(name).is_file() else None)):
            return path
    sys.exit("No Chrome or Chromium found; set CHROME to its path")


def main() -> int:
    if not (ROOT / "dist" / "fog-machine-card-next.js").is_file():
        sys.exit("No dist/fog-machine-card-next.js: build it first (npm run build)")
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args: object) -> None:
            pass

    handler = functools.partial(Quiet, directory=str(ROOT))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{server.server_address[1]}/tests/card/next.html"
    out = subprocess.run(
        [find_browser(), "--headless", "--disable-gpu", "--no-sandbox", "--virtual-time-budget=20000", "--dump-dom", url],
        capture_output=True, text=True, encoding="utf-8", timeout=180, check=False,
    ).stdout
    server.shutdown()
    match = re.search(r'<pre id="report" data-result="(\w+)">(.*?)</pre>', out, re.S)
    if not match:
        print("next.html did not produce a report")
        return 1
    result, report = match.group(1), html.unescape(match.group(2))
    print(f"== next.html: {result}\n{report}")
    return 0 if result == "pass" else 1


if __name__ == "__main__":
    sys.exit(main())
