"""Print camera / fox / ribbon world state at a film time: python tools/debug_state.py <t>"""
import functools, http.server, threading, os, sys, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = float(sys.argv[1]) if len(sys.argv) > 1 else 30.9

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
  const w = (o) => { const v = new THREE.Vector3(); o.getWorldPosition(v); return v.toArray().map(x => +x.toFixed(2)); };
  return {
    time: window.__papercraft.time,
    cam: H.camera.position.toArray().map(x => +x.toFixed(2)),
    target: H.camera.userData ? null : null,
    fox: w(window.__filmDebug.fox.root),
    foxVisible: window.__filmDebug.fox.root.visible,
    bed: w(window.__filmDebug.bedGroup),
    bedRot: window.__filmDebug.bedGroup.rotation.toArray(),
    headboard: w(window.__filmDebug.H.scene.getObjectByName('headboard')),
    ribbon: w(window.__filmDebug.H.scene.getObjectByName('blue ribbon')),
    ribbonVisible: window.__filmDebug.H.scene.getObjectByName('blue ribbon').visible,
  };
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    print(json.dumps(page.evaluate(JS, T), indent=1))
    browser.close()
srv.shutdown()
