"""Render the film's offline audio and save the WAVs: python tools/audio_probe.py [seconds]"""
import functools, http.server, threading, os, sys, base64, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 63.0
OUT = os.path.join(ROOT, 'audio')
os.makedirs(OUT, exist_ok=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=640x360'

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 640, 'height': 360})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url, wait_until='load', timeout=120000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=120000)
    page.evaluate('(d) => { window.__papercraft.restart(); window.__papercraft.step(d, 30); }', DUR)
    res = page.evaluate('(d) => window.__papercraft.renderAudio(d)', DUR)
    print('flapCount:', res.get('flapCount'), 'sampleRate:', res.get('sampleRate'), 'duration:', res.get('duration'))
    for key, name in [('musicWavB64', 'music.wav'), ('paperWavB64', 'paper.wav')]:
        b64 = res.get(key)
        print(key, 'present:', bool(b64), 'b64len:', len(b64) if b64 else 0)
        if b64:
            with open(os.path.join(OUT, name), 'wb') as f:
                f.write(base64.b64decode(b64))
    print('pageerrors:', errors[:5])
    browser.close()
srv.shutdown()
print('written to', OUT)
