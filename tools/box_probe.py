"""Print world-space boxes of the characters and planes at a time: python tools/box_probe.py <t>"""
import functools, http.server, threading, json, sys
from playwright.sync_api import sync_playwright

ROOT = '.'
T = float(sys.argv[1]) if len(sys.argv) > 1 else 12.5

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=800x450'

JS = """(t) => {
  const H = window.__filmDebug.H, THREE = H.THREE;
  window.__papercraft.restart(); window.__papercraft.step(t, 30);
  H.scene.updateMatrixWorld(true);
  const out = [];
  for (const ch of ['fox', 'bunny', 'snowFox']) {
    const root = window.__filmDebug[ch].root;
    root.traverse((o) => {
      if (!o.isMesh) return;
      let vis = true; for (let p = o; p; p = p.parent) if (!p.visible) vis = false;
      if (!vis) return;
      const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return;
      out.push({ who: ch, name: o.name || o.type,
        min: b.min.toArray().map(v => +v.toFixed(2)), max: b.max.toArray().map(v => +v.toFixed(2)) });
    });
  }
  for (let i = 0; i < 3; i++) {
    const g = window.__filmDebug.H.scene.children.find(() => false);
  }
  return out;
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 800, 'height': 450})
    page.goto(url, wait_until='load', timeout=60000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=60000)
    rows = page.evaluate(JS, T)
    for r in rows:
        print(f"{r['who']:7s} {r['name']:18s} x[{r['min'][0]:6.2f},{r['max'][0]:6.2f}] y[{r['min'][1]:6.2f},{r['max'][1]:6.2f}] z[{r['min'][2]:6.2f},{r['max'][2]:6.2f}]")
    browser.close()
srv.shutdown()
