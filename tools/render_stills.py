"""Render review stills from the film at given times: python tools/render_stills.py [outdir]"""
import functools, http.server, threading, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'frames2')
TIMES = [
    ('s1', 3.0), ('s2', 9.0), ('s3', 14.0),
    ('s4a', 18.0), ('s4b', 20.0), ('s4c', 21.6),
    ('s5', 23.6), ('s5b', 26.2), ('s5c', 28.8), ('s5d', 30.9),
    ('s6a', 32.6), ('s6b', 34.9), ('s6c', 37.7),
    ('s7', 41.5), ('s8', 46.4), ('s9', 50.6), ('s9b', 52.4), ('s9c', 53.4), ('s9d', 54.3),
    ('s10', 55.5), ('s10b', 58.6), ('s10c', 61.5),
    ('s11', 65.5), ('s11b', 69.5), ('s12', 73.8), ('s13', 78.8), ('s14', 83.0),
]

only = set(sys.argv[2:])
if only:
    TIMES = [x for x in TIMES if x[0] in only]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

os.makedirs(OUT, exist_ok=True)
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
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    for name, t in TIMES:
        page.evaluate('(t) => { window.__papercraft.restart(); window.__papercraft.step(t, 30); }', t)
        page.screenshot(path=os.path.join(OUT, name + '.png'))
        print('rendered', name, t)
    print('pageerrors:', errors[:5])
    browser.close()
srv.shutdown()
