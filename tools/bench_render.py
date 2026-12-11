"""Benchmark frame capture: python tools/bench_render.py <W> <H> <frames> <gpu|sw>"""
import functools, http.server, threading, os, sys, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, Hh, NF = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
MODE = sys.argv[4] if len(sys.argv) > 4 else 'sw'

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size={W}x{Hh}'
args = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] if MODE == 'sw' else ['--ignore-gpu-blocklist', '--enable-gpu-rasterization']
out = os.path.join(ROOT, 'video', 'bench')
os.makedirs(out, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True, args=args)
    page = browser.new_page(viewport={'width': W, 'height': Hh})
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    page.evaluate('window.__papercraft.restart()')
    t0 = time.time()
    for i in range(NF):
        page.evaluate('() => window.__papercraft.step(1/24, 60)')
        page.screenshot(path=os.path.join(out, f'{i:03d}.jpg'), type='jpeg', quality=92)
    dt = time.time() - t0
    print(f'{MODE} {W}x{Hh}: {NF} frames in {dt:.1f}s -> {dt/NF:.2f}s/frame')
    gl = page.evaluate('''() => { const c = document.createElement('canvas'); const g = c.getContext('webgl2'); const d = g && g.getExtension('WEBGL_debug_renderer_info'); return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'no-webgl'; }''')
    print('renderer:', gl)
    browser.close()
srv.shutdown()
