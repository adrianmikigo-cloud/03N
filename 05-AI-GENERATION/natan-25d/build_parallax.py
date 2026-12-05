#!/usr/bin/env python3
"""NATAN STUDIO — parallax 2.5D: postac na przezroczu + sceneria w warstwach.

Sceneria ENV_018 (rooftop, 1376x768) dzielona na 3 warstwy po Y:
  SKY      (0.00 - 0.28 H)  gwiazdy, ksiezyc   -> ruch najmniejszy
  CITY     (0.28 - 0.62 H)  panorama miasta    -> ruch sredni
  FOREGROUND(0.62 - 1.00 H) balustrada + dach -> ruch najwiekszy

Postac NATAN (PNG z alfa) miedzy CITY i FOREGROUND -> "na przezroczu".

Kazda klatka: warstwy przesuwane o inny offset, postac z lekkim bobem,
atmosfera: iskry + poswiata ksiezyca. Wyjscie: sekwencja PNG -> mp4.

  python3 build_parallax.py
"""
import json, math, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
ASSETS = os.path.join(ROOT, '01-WEBSITES', 'NATAN-STUDIO-ANIME', 'assets')
ENV = os.path.join(ASSETS, 'environments', 'ENV_018_CITY_ROOFTOP', 'main.png')
HERO = os.path.join(HERE, 'work', 'natan-hero.png')
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

W, H = 1920, 1080
FPS = 25
DUR = 10.0
NFRAMES = int(FPS * DUR)

# --- przygotowanie warstw ---
def build_layers():
    """Tnie scenerie na 3 pasma. Kazde pasmo trzyma swoja pozycje Y w kadrze."""
    env = Image.open(ENV).convert('RGB')
    # upscale 1376x768 -> 1920x1080 (1.40x) + delikatne wyostrzenie
    env = env.resize((W, H), Image.LANCZOS)
    env = env.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=3))

    # zapas pod ruch kamery
    ZOOM = 1.18
    BW, BH = int(W * ZOOM * 1.22), int(H * ZOOM)
    big = env.resize((BW, BH), Image.LANCZOS)

    # granice pasm w ukladzie przeskalowanym
    y0, y1, y2 = 0, int(BH * 0.30), int(BH * 0.64)
    bands = {
        'sky':  (y0, y1),
        'city': (y1, y2),
        'fg':   (y2, BH),
    }
    pad = int(W * 0.12)   # zapas na przesuw poziomy
    layers = {}
    for nm, (ya, yb) in bands.items():
        band = big.crop((0, ya, BW, yb))
        canvas = Image.new('RGBA', (band.width + pad * 2, band.height), (0, 0, 0, 0))
        canvas.paste(band, (pad, 0))
        layers[nm] = dict(img=canvas, pad=pad, top=ya, bot=yb)
    return layers


def load_hero():
    h = Image.open(HERO).convert('RGBA')
    # dopasuj wysokosc: postac ~ 62% wysokosci kadru
    target_h = int(H * 0.66)
    s = target_h / h.height
    h = h.resize((int(h.width * s), target_h), Image.LANCZOS)
    return h


def moon_glow(size, cx, cy, r):
    g = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    for k in range(4):
        rr = int(r * (1 + k * 0.9))
        a = int(10 - k * 2)
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(200, 225, 255, max(a, 2)))
    return g.filter(ImageFilter.GaussianBlur(r * 0.7))


def sparks(size, t, n=90, seed=4):
    """Iskry/pylki unoszace sie nad miastem."""
    layer = Image.new('RGBA', size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rng = np.random.default_rng(seed)
    xs = rng.uniform(0, size[0], n)
    ys0 = rng.uniform(size[1] * 0.30, size[1] * 0.80, n)
    sp = rng.uniform(6, 22, n)
    rad = rng.uniform(0.6, 1.9, n)
    for i in range(n):
        y = ys0[i] - ((t * sp[i]) % (size[1] * 0.55))
        x = xs[i] + math.sin(t * 0.7 + i) * 7
        a = int(180 * (0.45 + 0.55 * math.sin(t * 2.1 + i * 0.7) ** 2))
        d.ellipse([x - rad[i], y - rad[i], x + rad[i], y + rad[i]],
                  fill=(255, 235, 190, max(a, 25)))
    return layer.filter(ImageFilter.GaussianBlur(0.7))


def main():
    layers = build_layers()
    hero = load_hero()

    # tlo awaryjne: cale zdjecie rozciagniete na caly kadr (zapobiega pasom)
    _env = Image.open(ENV).convert('RGB').resize((W, H), Image.LANCZOS)
    bg_fill = _env.filter(ImageFilter.GaussianBlur(2))
    HERO_X = int(W * 0.52)   # postac lekko po prawej
    HERO_Y = int(H * 0.300)  # stoi na balustradzie/dachu

    fdir = os.path.join(OUT, 'frames')
    os.makedirs(fdir, exist_ok=True)

    for f in range(NFRAMES):
        t = f / FPS
        u = t / DUR                      # 0..1
        # kamera: powolny push-in + dryf w prawo
        zoom = 1.0 + 0.05 * u
        pan = -0.055 * u                 # ujemny = kamera jedzie w prawo

        canvas = Image.new('RGBA', (W, H), (6, 8, 16, 255))

        # --- warstwy: rozne predkosci parallaxu ---
        speeds = dict(sky=0.25, city=1.0, fg=1.9)
        ZOOM = 1.18
        # najpierw tlo: rozciagnieta klatka zeby zadne pasy nie zostaly
        canvas.paste(bg_fill, (0, 0))
        for nm in ('sky', 'city', 'fg'):
            L = layers[nm]
            img = L['img']
            dx = int(-pan * L['pad'] * 2 * speeds[nm])
            dest_y = int(L['top'] / ZOOM * zoom)
            dest_w = int(img.width / ZOOM * zoom)
            dest_h = int(img.height / ZOOM * zoom)
            # NADMIAR: kazda warstwa szersza niz kadr o 40%
            dest_w = int(dest_w * 1.40)
            img_s = img.resize((max(dest_w, W + 4), max(dest_h, 1)), Image.LANCZOS)
            x = -(img_s.width - W) // 2 + dx
            canvas.paste(img_s, (int(x), dest_y), img_s)

        # --- postac: lekki bob + oddech ---
        bob = math.sin(t * 1.15) * 3.0
        hz = 1.0 + math.sin(t * 0.9) * 0.006
        hw = int(hero.width * hz)
        hh2 = int(hero.height * hz)
        h_h = hero.resize((hw, hh2), Image.LANCZOS)
        hx = int(HERO_X - hw / 2)
        hy = int(HERO_Y + bob)
        canvas.alpha_composite(h_h, (hx, hy))

        # --- poswiata ksiezyca nad bohaterem ---
        mg = moon_glow((W, H), int(W * 0.62), int(H * 0.10), 26)
        canvas.alpha_composite(mg)

        # --- iskry ---
        canvas.alpha_composite(sparks((W, H), t))

        # --- finalny grading + grain ---
        rgb = canvas.convert('RGB')
        rgb = ImageEnhance.Contrast(rgb).enhance(1.06)
        a = np.asarray(rgb, dtype=np.int16)
        n = np.random.default_rng(1000 + f).normal(0, 3.2, a.shape[:2])[:, :, None]
        rgb = Image.fromarray(np.clip(a + n, 0, 255).astype(np.uint8))

        rgb.save(os.path.join(fdir, f'f_{f:04d}.png'))

        if f % 50 == 0:
            print(f"  klatka {f}/{NFRAMES}")

    mp4 = os.path.join(OUT, 'natan-25d-rooftop.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS),
                    '-i', os.path.join(fdir, 'f_%04d.png'),
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], check=True)

    # poster
    Image.open(os.path.join(fdir, 'f_0000.png')).save(os.path.join(OUT, 'poster.png'))

    rep = dict(output=mp4, w=W, h=H, fps=FPS, duration=DUR, frames=NFRAMES,
               layers=['sky', 'city', 'hero(alpha)', 'fg'],
               parallax=dict(sky=0.25, city=1.0, fg=1.9),
               source_env='ENV_018_CITY_ROOFTOP 1376x768',
               hero='NATAN-POSE-HERO cutout')
    with open(os.path.join(OUT, 'parallax.report.json'), 'w') as f:
        json.dump(rep, f, indent=2)
    print(json.dumps({'out': mp4, 'bytes': os.path.getsize(mp4)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
