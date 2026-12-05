"""Synthesize original trailer audio beds (no licensed third-party music).
Each bed: pad + rhythm + SFX cues placed from the EDL cut list.
Output: 44.1kHz stereo WAV per trailer."""
import json, sys
import numpy as np

SR = 44100

def t_arr(dur):
    return np.arange(int(dur * SR)) / SR

def tone(freq, dur, kind="sine", attack=0.02, release=None, detune=0.0):
    t = t_arr(dur)
    if release is None: release = dur
    env = np.clip(t / max(attack, 1e-4), 0, 1) * np.clip((dur - t) / max(release, 1e-4), 0, 1)
    if kind == "sine":
        s = np.sin(2 * np.pi * freq * t) + detune * np.sin(2 * np.pi * freq * 1.006 * t)
    elif kind == "saw":
        s = np.zeros_like(t)
        for h in range(1, 7):
            s += np.sin(2 * np.pi * freq * h * t) / h
        s *= 0.6
    elif kind == "pad":
        s = np.zeros_like(t)
        for h, a in [(1, 1.0), (2, 0.5), (3, 0.28), (4, 0.18), (6, 0.1)]:
            s += a * np.sin(2 * np.pi * freq * h * t + 0.3 * h)
        s /= 1.6
    else:
        s = np.sin(2 * np.pi * freq * t)
    return s * env

def kick(dur=0.4, drop=110.0):
    t = t_arr(dur)
    f = drop * np.exp(-t * 16) + 42
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * np.exp(-t * 9) * 1.35

def noise_sweep(dur=0.8, lo=300, hi=3800, reverse=False):
    t = t_arr(dur)
    n = np.random.default_rng(7).standard_normal(len(t))
    # one-pole lowpass with sweeping alpha approximates band sweep
    alpha = np.linspace(0.02, 0.42, len(t))
    if reverse: alpha = alpha[::-1]
    y = np.zeros_like(n); acc = 0.0
    for i in range(len(n)):
        acc = acc + alpha[i] * (n[i] - acc); y[i] = acc
    env = np.sin(np.pi * t / dur) ** 1.6
    return y * env * 1.6

def impact(dur=1.6):
    t = t_arr(dur)
    f = 150 * np.exp(-t * 10) + 44
    phase = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(phase) * np.exp(-t * 4.2) * 1.5
    n = np.random.default_rng(11).standard_normal(len(t)) * np.exp(-t * 22) * 0.5
    return sub + n

def heartbeat(times, total):
    out = np.zeros(int(total * SR))
    for st in times:
        for off in (0.0, 0.34):
            k = kick(0.32, 68)
            i = int((st + off) * SR); j = min(i + len(k), len(out))
            out[i:j] += k[:j - i] * (0.8 if off else 1.15)
    return out

def pad(chords, total):
    out = np.zeros(int(total * SR))
    for start, chd, dur in chords:
        i = int(start * SR)
        for f in chd:
            s = tone(f, dur, "pad", attack=dur * 0.3, release=dur * 0.35)
            j = min(i + len(s), len(out)); out[i:j] += s[:j - i] * 0.5
    return out

def pluck_line(notes, total):
    out = np.zeros(int(total * SR))
    for start, freq, vel in notes:
        s = tone(freq, 1.6, "sine", attack=0.004, release=1.5, detune=0.35)
        s2 = np.zeros_like(s)
        s2[:int(1.1 * SR)] = tone(freq * 2, 1.1, "sine", attack=0.004, release=1.0) * 0.4
        i = int(start * SR); j = min(i + len(s), len(out))
        out[i:j] += (s + s2)[:j - i] * vel
    return out

def pulse_train(times, total, freq=880.0, gain=0.35):
    out = np.zeros(int(total * SR))
    for i, st in enumerate(times):
        s = tone(freq if i % 4 else freq * 1.34, 0.09, "sine", attack=0.002, release=0.085)
        k = int(st * SR); j = min(k + len(s), len(out))
        out[k:j] += s[:j - k] * gain
    return out

def riser_tail(total, tail=6.0, gain=0.8):
    i = int((total - tail) * SR)
    s = noise_sweep(tail, reverse=False) * gain
    out = np.zeros(int(total * SR))
    out[i:i + len(s)] += s[:len(out) - i]
    return out

def finish(x, total):
    x = x[:int(total * SR)]
    x = x / max(1e-6, np.max(np.abs(x))) * 0.89
    stereo = np.stack([x, np.roll(x, 23)], axis=1) * 0.92
    # gentle fade in/out
    nf = int(0.4 * SR); stereo[:nf] *= (np.arange(nf) / nf)[:, None]
    stereo[-nf:] *= (np.arange(nf)[::-1] / nf)[:, None]
    return stereo

def write(path, stereo):
    import struct, wave
    pcm = (stereo * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print("wrote", path)

def build(spec):
    total = spec["total"]
    bed = np.zeros(int(total * SR))
    bed += pad(spec.get("chords", []), total)
    bed += pluck_line(spec.get("plucks", []), total)
    bed += pulse_train(spec.get("pulses", []), total, spec.get("pulse_freq", 880.0), spec.get("pulse_gain", 0.3))
    bed += heartbeat(spec.get("heartbeat", []), total)
    # impacts/whooshes placed at cut points
    for i, cut in enumerate(spec.get("impacts", [])):
        s = impact(1.7) if i == len(spec["impacts"]) - 1 else impact(0.9 if i % 2 else 0.6)
        k = int(cut * SR); j = min(k + len(s), len(bed))
        bed[k:j] += s[:j - k] * (1.05 if i == len(spec["impacts"]) - 1 else 0.8)
    for cut in spec.get("whooshes", []):
        s = noise_sweep(0.75)
        k = int(cut * SR); j = min(k + len(s), len(bed))
        bed[k:j] += s[:j - k] * 0.9
    if spec.get("riser", False):
        bed += riser_tail(total, 6.0, 0.7)
    write(spec["out"], finish(bed, total))

if __name__ == "__main__":
    spec = json.load(open(sys.argv[1]))
    build(spec)
