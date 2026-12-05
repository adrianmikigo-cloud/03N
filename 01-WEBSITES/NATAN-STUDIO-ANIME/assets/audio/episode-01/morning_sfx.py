#!/usr/bin/env python3
"""Procedural ambient SFX for NATAN EP01 SCENE 01 (attic bedroom, morning).

Generates locally with numpy only - no downloads, no API keys.
  - birds:     dawn chorus, filtered noise bursts + FM chirps
  - ticking:   clock tick, short filtered clicks every 1.0 s
  - roomtone:  soft low-level hiss bed of an attic room

  python3 morning_sfx.py OUTDIR
"""
import sys, os, wave, math
import numpy as np

RATE = 48000


def write_wav(path, x, sr=RATE):
    x = np.clip(x, -1.0, 1.0)
    pcm = (x * 32767.0).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def rms_db(x):
    r = float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0
    return 20 * math.log10(r) if r > 0 else -999.0


def bandpass_noise(n, lo, hi, sr=RATE):
    """FFT brick-wall bandpass on white noise."""
    w = np.random.randn(n)
    spec = np.fft.rfft(w)
    freqs = np.fft.rfftfreq(n, 1.0 / sr)
    spec[(freqs < lo) | (freqs > hi)] = 0
    out = np.fft.irfft(spec, n)
    m = np.max(np.abs(out))
    return out / m if m > 0 else out


def birds(seconds, sr=RATE):
    """Dawn chorus: several callers, random chirps over a soft noise bed."""
    n = int(seconds * sr)
    out = np.zeros(n)
    rng = np.random.default_rng(7)

    # distant bed of continuous bird noise
    bed = bandpass_noise(n, 1800, 5200, sr) * 0.05
    out += bed

    t = 0.0
    while t < seconds - 0.4:
        # one chirp: fast FM sweep
        dur = rng.uniform(0.06, 0.16)
        m = int(dur * sr)
        tt = np.arange(m) / sr
        f0 = rng.uniform(2200, 3600)
        f1 = f0 * rng.uniform(1.25, 1.9)
        sweep = np.sin(2 * np.pi * (f0 * tt + (f1 - f0) * tt ** 2 / (2 * dur)))
        env = np.exp(-tt * rng.uniform(18, 34))
        amp = rng.uniform(0.10, 0.30) * (1.0 - t / (seconds * 1.1))
        chirp = sweep * env * amp
        # sometimes a double chirp
        i = int(t * sr)
        j = min(n, i + m)
        out[i:j] += chirp[:j - i]
        if rng.random() < 0.4:
            k = i + int(rng.uniform(0.10, 0.22) * sr)
            j2 = min(n, k + m)
            if j2 > k:
                out[k:j2] += chirp[:j2 - k] * 0.7
        t += rng.uniform(0.16, 0.62)
    m = np.max(np.abs(out))
    return out / m * 0.6 if m > 0 else out


def ticking(seconds, sr=RATE, period=1.0):
    """Clock tick: two short high-passed clicks per second (tick / tock)."""
    n = int(seconds * sr)
    out = np.zeros(n)
    for idx, t in enumerate(np.arange(0.0, seconds, period)):
        m = int(0.020 * sr)
        tt = np.arange(m) / sr
        f = 2100.0 if idx % 2 == 0 else 1750.0
        click = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 190)
        click *= 0.55 if idx % 2 == 0 else 0.4
        i = int(t * sr)
        j = min(n, i + m)
        if j > i:
            out[i:j] += click[:j - i]
    return out


def roomtone(seconds, sr=RATE):
    """Attic room: low rumble + faint air hiss."""
    n = int(seconds * sr)
    low = bandpass_noise(n, 40, 220, sr) * 0.5
    air = bandpass_noise(n, 300, 3000, sr) * 0.12
    slow = 1.0 + 0.25 * np.sin(2 * np.pi * 0.07 * np.arange(n) / sr)
    return (low + air) * slow


def main():
    outdir = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(outdir, exist_ok=True)
    SECS = 27.0

    specs = [
        ('birds.wav', birds(SECS), 0.30),
        ('ticking.wav', ticking(SECS), 0.16),
        ('roomtone.wav', roomtone(SECS), 0.20),
    ]
    for name, sig, gain in specs:
        write_wav(os.path.join(outdir, name), sig * gain)
        print(f"{name:14} {len(sig)/RATE:6.2f}s  rms {rms_db(sig*gain):6.2f} dBFS  peak {np.max(np.abs(sig*gain)):.3f}")


if __name__ == '__main__':
    main()
