#!/usr/bin/env python3
"""Mix NATAN EP01 SCENE 01: narrator + Natan + morning ambience.

Timeline (27.0 s):
  0.00  roomtone fade in ............. attic air bed
  0.30  birds fade in ................ dawn chorus
  1.20  chime ........................ quiet clock chime
  2.00  ticking ...................... clock tick/tock, runs under dialogue
  0.90  NARRATOR (voice-04) .......... 20.29 s -> ends 21.19
 21.60  NATAN (voice-05) ............. 3.83 s -> ends 25.43
 25.60  fade out all ................. to 27.00

  python3 mix_scene01.py
"""
import json, math, os, subprocess, sys, wave
import numpy as np

RATE = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
TOTAL = 27.0
N = int(TOTAL * RATE)


def decode(src):
    """ffmpeg -> mono float32 numpy at RATE."""
    cmd = ['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-acodec', 'pcm_f32le',
           '-ac', '1', '-ar', str(RATE), '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def load_wav(src):
    with wave.open(src, 'rb') as w:
        assert w.getframerate() == RATE and w.getnchannels() == 1
        return np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float64) / 32768.0


def place(bus, sig, at, gain=1.0, fade_in=0.0, fade_out=0.0):
    i = int(at * RATE)
    s = sig * gain
    if fade_in > 0:
        k = min(len(s), int(fade_in * RATE))
        s[:k] *= np.linspace(0, 1, k)
    if fade_out > 0:
        k = min(len(s), int(fade_out * RATE))
        s[-k:] *= np.linspace(1, 0, k)
    j = min(N, i + len(s))
    if j > i:
        bus[i:j] += s[:j - i]


def rms_db(x):
    r = float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0
    return 20 * math.log10(r) if r > 0 else -999.0


def write_wav(path, x):
    x = np.clip(x, -1.0, 1.0)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes((x * 32767.0).astype('<i2').tobytes())


def main():
    narrator = decode(os.path.join(HERE, 'scene-01-narrator.mp3'))
    natan = decode(os.path.join(HERE, 'scene-01-natan.mp3'))
    birds = load_wav(os.path.join(HERE, 'birds.wav'))
    tick = load_wav(os.path.join(HERE, 'ticking.wav'))
    room = load_wav(os.path.join(HERE, 'roomtone.wav'))
    chime = decode('/home/user/03N/.agents/skills/media-use/audio/assets/sfx/chime.mp3')

    amb = np.zeros(N)
    place(amb, room, 0.00, gain=0.55, fade_in=1.2)
    place(amb, birds, 0.30, gain=0.42, fade_in=1.5)
    place(amb, chime, 1.20, gain=0.20, fade_in=0.02, fade_out=0.30)
    place(amb, tick, 2.00, gain=0.30, fade_in=0.4)

    voice = np.zeros(N)
    place(voice, narrator, 0.90, gain=1.0)
    place(voice, natan, 21.60, gain=1.0)

    # duck ambience under the voice: -7 dB where somebody speaks
    win = int(0.02 * RATE)
    env = np.zeros(N)
    for i in range(0, N, win):
        seg = voice[i:i + win]
        env[i:i + win] = np.sqrt(np.mean(seg ** 2))
    # smooth the detection envelope
    k = int(0.25 * RATE)
    kern = np.ones(k) / k
    env = np.convolve(env, kern, mode='same')
    thresh = 10 ** (-42 / 20)
    duck = np.where(env > thresh, 10 ** (-7 / 20), 1.0)
    k2 = int(0.30 * RATE)
    kern2 = np.ones(k2) / k2
    duck = np.convolve(duck, kern2, mode='same')

    mix = voice + amb * duck

    # gentle master fade out
    fo = int(1.4 * RATE)
    mix[-fo:] *= np.linspace(1, 0, fo) ** 1.5

    # normalize to -1 dBFS peak
    peak = np.max(np.abs(mix))
    target = 10 ** (-1.0 / 20)
    gain = target / peak if peak > 0 else 1.0
    mix *= gain

    out = os.path.join(HERE, 'scene-01-mix.wav')
    write_wav(out, mix)

    rep = {
        'output': out,
        'duration_s': round(len(mix) / RATE, 2),
        'peak_after_norm': round(float(np.max(np.abs(mix))), 3),
        'master_gain_db': round(20 * math.log10(gain), 2),
        'rms_db': round(rms_db(mix), 1),
        'rms_voice_only': round(rms_db(voice), 1),
        'rms_ambience_ducked': round(rms_db(amb * duck), 1),
        'narrator_s': round(len(narrator) / RATE, 2),
        'natan_s': round(len(natan) / RATE, 2),
        'cues': {'room': 0.0, 'birds': 0.3, 'chime': 1.2, 'tick': 2.0,
                 'narrator': 0.9, 'natan': 21.6},
    }
    with open(os.path.join(HERE, 'scene-01-mix.report.json'), 'w') as f:
        json.dump(rep, f, indent=2)
    print(json.dumps(rep, indent=2))


if __name__ == '__main__':
    main()
