"""Walk the film's camera and flag frames where it sits behind a room wall or under the floor."""
import functools, http.server, threading, os
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=640x360'

JS = """(steps) => {
  const H = window.__filmDebug.H;
  window.__papercraft.restart();
  const rows = [];
  let t = 0;
  for (let i = 0; i < steps; i++) {
    window.__papercraft.step(0.25, 60); t += 0.25;
    const p = H.camera.position;
    rows.push([+t.toFixed(2), +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]);
  }
  return rows;
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    page.goto(url, wait_until='load', timeout=60000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=60000)
    rows = page.evaluate(JS, 340)
    bad = []
    for t, x, y, z in rows:
        if t < 49 and ((x < -16.9 and y < 14 and -14 < z < 12) or (z < -13.9 and y < 14 and -17 < x < 17)):
            bad.append((t, x, y, z, 'behind-wall'))
        elif y < 0.1:
            bad.append((t, x, y, z, 'under-floor'))
    print('camera frames checked:', len(rows))
    for b in bad: print('BAD', b)
    print('sample:', rows[:3], '...', rows[-3:])
    browser.close()
srv.shutdown()
