"""Raycast from a camera through several screen points and print what blocks the view."""
import functools, http.server, threading, os, sys, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = float(sys.argv[1]) if len(sys.argv) > 1 else 30.9
CAM = [float(x) for x in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['9.05', '3.0', '3.0'])]
TGT = [float(x) for x in (sys.argv[3].split(',') if len(sys.argv) > 3 else ['9.05', '2.4', '-1.5'])]

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=640x360'

JS = """(args) => {
  const H = window.__filmDebug.H, THREE = H.THREE;
  window.__papercraft.restart(); window.__papercraft.step(args.t, 30);
  H.camera.position.set(args.cam[0], args.cam[1], args.cam[2]);
  H.camera.lookAt(new THREE.Vector3(args.tgt[0], args.tgt[1], args.tgt[2]));
  H.camera.updateMatrixWorld(true);
  H.scene.updateMatrixWorld(true);
  const out = [];
  for (const [nx, ny] of [[0,0],[0,0.4],[0,-0.3],[-0.4,0],[0.4,0]]) {
    const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(nx, ny), H.camera);
    const hits = rc.intersectObjects(H.scene.children, true).slice(0, 6).map(h => ({ name: h.object.name || h.object.type, dist: +h.distance.toFixed(2), pt: h.point.toArray().map(v => +v.toFixed(2)) }));
    out.push({ nx, ny, hits });
  }
  return out;
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    rows = page.evaluate(JS, {'t': T, 'cam': CAM, 'tgt': TGT})
    for r in rows:
        print(f"({r['nx']},{r['ny']}):")
        for h in r['hits']:
            print('   ', json.dumps(h, ensure_ascii=False))
    browser.close()
srv.shutdown()
