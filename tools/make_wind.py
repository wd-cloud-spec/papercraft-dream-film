"""Synthesise the film's blizzard bed: python tools/make_wind.py [seconds]
A quiet room until the door opens, a gust through the doorway, the storm on the walk,
a lull for the blue shape, then the run and the fade. 48 kHz stereo 16-bit WAV."""
import os, sys, wave
import numpy as np

SR = 48000
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 85.0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'audio', 'wind.wav')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
N = int(DUR * SR)
t = np.arange(N) / SR
rng = np.random.default_rng(20261211)

def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)

def band(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    edge = max(1.0, (hi - lo) * 0.4)
    m = smoothstep((f - (lo - edge)) / edge) * (1 - smoothstep((f - hi) / edge))
    return np.fft.irfft(X * m, len(x))

def env(points):
    """piecewise-linear amplitude over film time"""
    times = np.array([p[0] for p in points], dtype=float)
    vals = np.array([p[1] for p in points], dtype=float)
    return np.interp(t, times, vals, left=vals[0], right=vals[-1])

# the weather schedule: silence in the room, a gust at the door, storm on the walk, a lull for the shape
base = env([(0, 0.0), (57.4, 0.0), (58.1, 1.0), (63.0, 1.0), (72.0, 0.85),
            (73.2, 0.2), (77.4, 0.2), (78.2, 1.0), (80.0, 0.8), (81.2, 0.4), (83.5, 0.0), (DUR, 0.0)])
# gust modulation: slow breathing + a few stronger pushes
gust = 0.72 + 0.12 * np.sin(t * 0.33 + 0.7) + 0.08 * np.sin(t * 0.87 + 2.1) + 0.05 * np.sin(t * 2.3 + 4.0)
door = np.exp(-0.5 * ((t - 58.4) / 0.6) ** 2) * 0.2     # the blast through the open door
gust = np.clip(gust + door, 0.35, 1.4)

def make_channel(seed, offset):
    r = np.random.default_rng(seed)
    noise = r.standard_normal(N).astype(np.float32)
    low = band(noise, 25, 140)
    mid = band(noise, 220, 900)
    high = band(noise, 1200, 4200)
    # decorrelate the bands a little between the channels
    mid2 = band(np.roll(noise, offset), 180, 1100)
    high2 = band(np.roll(noise, offset // 2), 900, 3600)
    low = low / (np.max(np.abs(low)) + 1e-9)
    mid = mid / (np.max(np.abs(mid)) + 1e-9)
    mid2 = mid2 / (np.max(np.abs(mid2)) + 1e-9)
    high = high / (np.max(np.abs(high)) + 1e-9)
    high2 = high2 / (np.max(np.abs(high2)) + 1e-9)
    # a wandering "howl" around 500-800 Hz, driven by the same gusts
    howl = band(r.standard_normal(N).astype(np.float32), 520, 760)
    howl = howl / (np.max(np.abs(howl)) + 1e-9)
    mix = (0.55 * low + 0.42 * mid + 0.30 * mid2 + 0.24 * high + 0.20 * high2
           + 0.22 * howl * (0.6 + 0.4 * np.sin(t * 0.21 + seed)))
    return mix * base * gust

L = make_channel(11, 7777)
R = make_channel(29, 9999)
# a little width: pan the gusts by a slow LFO
pan = 0.5 + 0.18 * np.sin(t * 0.17 + 1.0)
L = L * (1.0 - pan * 0.3)
R = R * (0.7 + pan * 0.3)
stereo = np.stack([L, R], axis=1)
peak = np.max(np.abs(stereo))
stereo = stereo / peak * (10 ** (-12 / 20))     # leave headroom; the mix brings it up
pcm = np.clip(stereo * 32767, -32768, 32767).astype('<i2')
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('wrote', OUT, 'peak -12 dBFS, duration', DUR)
