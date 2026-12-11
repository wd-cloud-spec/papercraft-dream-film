"""Render the film as a JPEG sequence + offline audio: python tools/render_video.py [fps] [seconds]"""
import functools, http.server, threading, os, sys, base64, shutil, time
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = int(sys.argv[1]) if len(sys.argv) > 1 else 24
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 85.0
FRAMES = os.path.join(ROOT, 'video', 'frames')
AUDIO = os.path.join(ROOT, 'audio')
shutil.rmtree(os.path.join(ROOT, 'video', 'frames'), ignore_errors=True)
os.makedirs(FRAMES, exist_ok=True)
os.makedirs(AUDIO, exist_ok=True)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
url = f'http://127.0.0.1:{port}/?capture&size=1920x1080'

def b64_to_file(b64, path):
    with open(path, 'wb') as f:
        f.write(base64.b64decode(b64))

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', headless=True,
        args=['--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--autoplay-policy=no-user-gesture-required'])
    page = browser.new_page(viewport={'width': 1920, 'height': 1080})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(url, wait_until='load', timeout=180000)
    page.wait_for_function('window.__papercraft && window.__papercraft.ready', timeout=180000)
    page.evaluate('window.__papercraft.restart()')
    n = int(round(FPS * DUR))
    step_js = '() => window.__papercraft.step(1 / %d, 60)' % FPS
    t0 = time.time()
    for i in range(n):
        page.evaluate(step_js)
        page.screenshot(path=os.path.join(FRAMES, f'{i:05d}.jpg'), type='jpeg', quality=92)
        if i % 120 == 0:
            el = time.time() - t0
            print(f'frame {i}/{n}  {el:.0f}s', flush=True)
    print(f'frames done: {n} in {time.time() - t0:.0f}s', flush=True)
    print('pageerrors:', errors[:5], flush=True)
    res = page.evaluate('(d) => window.__papercraft.renderAudio(d)', DUR)
    print('audio flapCount:', res.get('flapCount'), flush=True)
    if res.get('musicWavB64'):
        b64_to_file(res['musicWavB64'], os.path.join(AUDIO, 'music.wav'))
    if res.get('paperWavB64'):
        b64_to_file(res['paperWavB64'], os.path.join(AUDIO, 'paper.wav'))
    browser.close()
srv.shutdown()
print('done', flush=True)
