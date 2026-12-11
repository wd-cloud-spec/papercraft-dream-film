"""Summarise instanced meshes / sprites in the scene at a film time (snow/storm probe)."""
import functools, http.server, threading, os, sys, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = float(sys.argv[1]) if len(sys.argv) > 1 else 69.5

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=640x360'

JS = """(t) => {
  const H = window.__filmDebug.H, THREE = H.THREE;
  window.__papercraft.restart(); window.__papercraft.step(t, 30);
  H.scene.updateMatrixWorld(true);
  const out = [];
  H.scene.traverse((o) => {
    if (o.isInstancedMesh) {
      let vis = true, p = o; while (p) { if (!p.visible) vis = false; p = p.parent; }
      out.push({ type: 'instanced', count: o.count, visible: vis, pos: o.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(1)) });
    } else if (o.isSprite) {
      let vis = true, p = o; while (p) { if (!p.visible) vis = false; p = p.parent; }
      if (vis) out.push({ type: 'sprite', opacity: +o.material.opacity.toFixed(2), pos: o.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(1)) });
    }
  });
  return { cam: H.camera.position.toArray().map(v => +v.toFixed(1)), out: out.filter(x => x.visible) };
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    res = page.evaluate(JS, T)
    print('cam', res['cam'])
    inst = [x for x in res['out'] if x['type'] == 'instanced']
    spr = [x for x in res['out'] if x['type'] == 'sprite']
    print('instanced:', json.dumps(inst))
    print('sprites visible:', len(spr), 'sample:', json.dumps(spr[:5]))
    browser.close()
srv.shutdown()
