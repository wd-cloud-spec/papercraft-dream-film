"""Try candidate camera setups at one moment, without touching scene.js.

python tools/shot_probe.py <t> <candidates.json> [outdir]
candidates.json: [{"name": "...", "cam": [x,y,z], "tgt": [x,y,z], "focus": [x,y,z]}, ...]
"""
import functools, http.server, threading, os, sys, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = float(sys.argv[1])
CAND = json.load(open(sys.argv[2], encoding='utf-8'))
OUT = os.path.join(ROOT, sys.argv[3] if len(sys.argv) > 3 else 'frames_probe')
os.makedirs(OUT, exist_ok=True)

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
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    page.evaluate('(t) => { window.__papercraft.restart(); window.__papercraft.step(t, 30); }', T)
    for c in CAND:
        js = """(c) => {
          const H = window.__filmDebug.H;
          H.cameraController = (t, dt, ctx) => {
            ctx.camera.position.set(c.cam[0], c.cam[1], c.cam[2]);
            ctx.target.set(c.tgt[0], c.tgt[1], c.tgt[2]);
            ctx.camera.lookAt(ctx.target);
            ctx.setFocus(c.focus[0], c.focus[1], c.focus[2]);
          };
          window.__papercraft.step(0, 1);
        }"""
        page.evaluate(js, c)
        page.screenshot(path=os.path.join(OUT, c['name'] + '.png'))
        print('probe', c['name'])
    print('pageerrors:', errors[:5])
    browser.close()
srv.shutdown()
