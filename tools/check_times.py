"""Check for card clipping at specific times (BOX overlap test, same as __filmDebug.checkAt)."""
import functools, http.server, threading, json, sys
from playwright.sync_api import sync_playwright

ROOT = '.'
TIMES = [float(x) for x in sys.argv[1:]] or [12.0, 12.5, 13.0, 13.5, 13.7]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=1600x900'

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 1600, 'height': 900})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url, wait_until='load', timeout=60000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=60000)
    for t in TIMES:
        hits = page.evaluate('(t) => window.__filmDebug.checkAt(t)', t)
        print(f't={t}: {len(hits)} hit(s)')
        for h in hits[:10]:
            print('   ', json.dumps(h, ensure_ascii=False))
    print('pageerrors:', errors[:5])
    browser.close()
srv.shutdown()
