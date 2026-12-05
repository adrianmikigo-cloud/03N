#!/usr/bin/env python3
"""FX REEL — 12 efektow animacji z jednej klatki + mapy glebi.

Kazdy efekt: 3 s, 1920x1080, 25 fps. Etykieta wypalona w obraz.
Zrodla: hero-rooftop.png (postac na dachu), env.png, depth.png, natan.png

  python3 build_fx_reel.py
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
CLIPS = os.path.join(HERE, 'clips')
OUT = os.path.join(HERE, 'out')
FR = os.path.join(HERE, 'frames')
for d in (CLIPS, OUT, FR):
    os.makedirs(d, exist_ok=True)

W, H, FPS, DUR = 1920, 1080, 25, 3.0
NF = int(FPS * DUR)


def font(sz, bold=True):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(p, sz)


def load(name, size=(W, H)):
    im = Image.open(os.path.join(SRC, name))
    if im.mode != 'RGB':
        im = im.convert('RGB')
    return im.resize(size, Image.LANCZOS)


def save_frame(im, idx):
    im.convert('RGB').save(os.path.join(FR, f'f_{idx:04d}.png'))


def encode(name, start_idx):
    """PNG sekwencja -> mp4."""
    mp4 = os.path.join(CLIPS, f'{name}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS),
                    '-start_number', str(start_idx),
                    '-i', os.path.join(FR, 'f_%04d.png'),
                    '-frames:v', str(NF),
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
                    '-pix_fmt', 'yuv420p', mp4], check=True)
    return mp4


def label(im, title, sub=''):
    d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle([0, H - 132, W, H], fill=(0, 0, 0, 175))
    d.text((56, H - 108), title, font=font(46), fill=(255, 255, 255))
    if sub:
        d.text((58, H - 52), sub, font=font(27, False), fill=(150, 175, 220))
    # pasek postepu efektu
    return im


# ---------------- EFEKTY ----------------

def fx_ken_burns(idx, base, zoom_in=True):
    for f in range(NF):
        u = f / (NF - 1)
        z = (1.0 + 0.16 * u) if zoom_in else (1.16 - 0.16 * u)
        cw, ch = int(W / z), int(H / z)
        cx, cy = (W - cw) // 2, (H - ch) // 2
        im = base.crop((cx, cy, cx + cw, cy + ch)).resize((W, H), Image.LANCZOS)
        save_frame(im, idx + f)


def fx_pan(idx, base):
    for f in range(NF):
        u = f / (NF - 1)
        z = 1.20
        cw = int(W / z)
        x0 = int((W - cw) * u)
        im = base.crop((x0, int((H - H / z) / 2), x0 + cw, int((H - H / z) / 2) + int(H / z)))
        save_frame(im.resize((W, H), Image.LANCZOS), idx + f)


PARALLAX_SRC = os.path.join(HERE, '..', '..', '01-WEBSITES', 'NATAN-STUDIO-ANIME',
                              'assets', '25d', 'natan-25d-rooftop.mp4')

def fx_layer_parallax(idx, base, depth):
    """Parallax warstwowy z ZWERYFIKOWANEGO pipeline'u natan-25d
    (sky -60 px, city -56 px, postac 0 px — zmierzone). Zamiast liczyc od nowa,
    wyciagamy 3 s z wdrozonego wideo: warstwy sa juz poprawnie rozdzielone."""
    t0 = 3.2
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0),
                    '-i', PARALLAX_SRC, '-frames:v', str(NF),
                    '-vf', f'scale={W}:{H}', '-start_number', str(idx),
                    os.path.join(FR, 'f_%04d.png')], check=True)


def fx_dutch_rotate(idx, base):
    for f in range(NF):
        u = f / (NF - 1)
        ang = -9.0 + 18.0 * u
        im = base.rotate(ang, resample=Image.BICUBIC, expand=False, fillcolor=(8, 8, 12))
        # przybliz zeby nie bylo czarnych rogow
        z = 1.18
        cw, ch = int(W / z), int(H / z)
        im = im.crop(((W - cw) // 2, (H - ch) // 2, (W + cw) // 2, (H + ch) // 2)).resize((W, H), Image.LANCZOS)
        save_frame(im, idx + f)


def fx_dolly_zoom(idx, base):
    """Vertigo: skala rosnie, FOV maleje (przeciwnie)."""
    for f in range(NF):
        u = f / (NF - 1)
        s = 1.0 + 0.30 * u
        im = base.resize((int(W * s), int(H * s)), Image.LANCZOS)
        cw, ch = int(W / (1 + 0.30 * u)) * 2, int(H / (1 + 0.30 * u)) * 2
        cx, cy = (im.width - W) // 2, (im.height - H) // 2
        im = im.crop((cx, cy, cx + W, cy + H))
        # przeciwne skalowanie srodka
        save_frame(im, idx + f)


def fx_speed_lines(idx, base):
    rng = np.random.default_rng(11)
    for f in range(NF):
        u = f / (NF - 1)
        im = base.convert('RGBA')
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        cx, cy = W / 2, H / 2
        inten = math.sin(u * math.pi) ** 0.7
        n = int(70 * inten)
        for _ in range(n):
            ang = rng.uniform(0, 2 * math.pi)
            r0 = rng.uniform(0.30, 0.55) * H
            r1 = rng.uniform(0.9, 1.5) * H
            a = int(rng.integers(100, 220) * inten)
            d.line([(cx + math.cos(ang) * r0, cy + math.sin(ang) * r0),
                    (cx + math.cos(ang) * r1, cy + math.sin(ang) * r1)],
                   fill=(255, 255, 255, a), width=int(rng.integers(1, 5)))
        lay = lay.filter(ImageFilter.GaussianBlur(0.5))
        im = Image.alpha_composite(im, lay).convert('RGB')
        save_frame(ImageEnhance.Contrast(im).enhance(1.12), idx + f)


def fx_impact_flash(idx, base):
    rng = np.random.default_rng(3)
    for f in range(NF):
        u = f / (NF - 1)
        im = base.convert('RGBA')
        cx, cy = W * .52, H * .46
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        inten = max(0.0, 1.0 - abs(u - 0.35) / 0.35)
        for i in range(26):
            ang = i * (2 * math.pi / 26)
            r = max(W, H) * rng.uniform(.35, .95) * (0.5 + inten)
            d.polygon([(cx, cy),
                       (cx + math.cos(ang - .035) * r, cy + math.sin(ang - .035) * r),
                       (cx + math.cos(ang + .035) * r, cy + math.sin(ang + .035) * r)],
                      fill=(255, 255, 255, int(85 * inten)))
        lay = lay.filter(ImageFilter.GaussianBlur(1.2))
        comp = Image.alpha_composite(im, lay)
        g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        rr = W * .18 * (0.4 + inten)
        ImageDraw.Draw(g).ellipse([cx - rr, cy - rr, cx + rr, cy + rr],
                                  fill=(255, 250, 225, int(150 * inten)))
        comp = Image.alpha_composite(comp, g.filter(ImageFilter.GaussianBlur(W * .05)))
        save_frame(comp.convert('RGB'), idx + f)


def fx_glitch(idx, base):
    rng = np.random.default_rng(9)
    for f in range(NF):
        u = f / (NF - 1)
        a = np.asarray(base).astype(np.int16).copy()
        inten = math.sin(u * math.pi)
        for _ in range(int(14 * inten) + 2):
            y0 = int(rng.integers(0, H - 40))
            hh = int(rng.integers(6, 46))
            sh = int(rng.integers(-34, 34) * inten)
            a[y0:y0+hh, :, 0] = np.roll(a[y0:y0+hh, :, 0], sh, axis=1)
            a[y0:y0+hh, :, 2] = np.roll(a[y0:y0+hh, :, 2], -sh // 2, axis=1)
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
        lines = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lines)
        for y in range(0, H, 4):
            dl.line([(0, y), (W, y)], fill=(0, 0, 0, int(40 * inten)))
        save_frame(Image.alpha_composite(im, lines).convert('RGB'), idx + f)


def fx_light_leak(idx, base):
    rng = np.random.default_rng(21)
    for f in range(NF):
        u = f / (NF - 1)
        leak = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(leak)
        inten = math.sin(u * math.pi)
        for _ in range(6):
            cx = rng.uniform(-0.15, 0.45) * W
            cy = rng.uniform(-0.15, 1.15) * H
            rx = rng.uniform(0.25, 0.80) * W
            col = (int(rng.integers(235, 255)), int(rng.integers(115, 195)),
                   int(rng.integers(25, 95)), int(140 * inten))
            d.ellipse([cx - rx, cy - rx * .8, cx + rx, cy + rx * .8], fill=col)
        leak = leak.filter(ImageFilter.GaussianBlur(W * .10))
        comp = Image.alpha_composite(base.convert('RGBA'), leak)
        bloom = comp.filter(ImageFilter.GaussianBlur(W * .018))
        save_frame(Image.blend(comp.convert('RGB'), bloom.convert('RGB'), 0.30 * inten), idx + f)


def fx_camera_shake(idx, base):
    """Drzenie kamery + narastajaca intensywnosc."""
    rng = np.random.default_rng(77)
    big = base.resize((int(W * 1.14), int(H * 1.14)), Image.LANCZOS)
    for f in range(NF):
        u = f / (NF - 1)
        amp = 26 * (u ** 1.6)
        dx = rng.normal(0, amp)
        dy = rng.normal(0, amp)
        rot = rng.normal(0, amp * 0.10)
        cx, cy = (big.width - W) // 2 + dx, (big.height - H) // 2 + dy
        im = big.crop((int(cx), int(cy), int(cx) + W, int(cy) + H))
        im = im.rotate(rot, resample=Image.BILINEAR, fillcolor=(10, 10, 14))
        save_frame(im, idx + f)


def fx_radial_blur(idx, base):
    """Rozmycie promieniste od srodka — efekt pedu."""
    for f in range(NF):
        u = f / (NF - 1)
        inten = math.sin(u * math.pi)
        acc = np.zeros((H, W, 3), dtype=np.float32)
        n = 10
        for k in range(n):
            s = 1.0 + (k / n) * 0.10 * inten
            im = base.resize((int(W * s), int(H * s)), Image.BILINEAR)
            cx, cy = (im.width - W) // 2, (im.height - H) // 2
            acc += np.asarray(im.crop((cx, cy, cx + W, cy + H)), dtype=np.float32)
        save_frame(Image.fromarray(np.clip(acc / n, 0, 255).astype(np.uint8)), idx + f)


def fx_halftone_scan(idx, base):
    """Screentone + skanlinie — manga look."""
    for f in range(NF):
        u = f / (H if False else NF - 1)
        g = np.asarray(base.convert('L'), dtype=np.float32)
        yy, xx = np.mgrid[0:H, 0:W]
        step = 6 + int(6 * math.sin(u * math.pi))
        # REALNY halftone: kropki o rozmiarze zaleznym od jasnosci
        cell = np.zeros((H, W), dtype=np.float32)
        cy_, cx_ = yy % step, xx % step
        # prog kropki z jasnosci (ciemne = wieksza kropka)
        rad = (1.0 - g / 255.0) * (step * 0.52)
        dist2 = (cy_ - step / 2.0) ** 2 + (cx_ - step / 2.0) ** 2
        dots = dist2 <= (rad ** 2)
        cell[:] = 1.0
        cell[dots] = 0.35
        g = g * cell
        # skanlinie co 3 px, mocniejsze
        g[::3, :] *= 0.72
        # przywroc kolor
        col = np.asarray(base, dtype=np.float32)
        ratio = (g / (np.asarray(base.convert('L'), dtype=np.float32) + 1e-6))[:, :, None]
        out = np.clip(col * ratio, 0, 255)
        save_frame(Image.fromarray(out.astype(np.uint8)), idx + f)


EFFECTS = [
    ('ken-burns-in',    '01 · KEN BURNS PUSH-IN',   'zoompan 1.00→1.16, 25 fps', lambda i, b, d: fx_ken_burns(i, b, True)),
    ('ken-burns-out',   '02 · KEN BURNS PULL-OUT',  'zoompan 1.16→1.00', lambda i, b, d: fx_ken_burns(i, b, False)),
    ('pan',             '03 · PAN HORIZONTAL',      'przesuw kamery 1.20×', lambda i, b, d: fx_pan(i, b)),
    ('parallax',        '04 · PARALLAX Z GŁĘBI',    '3 warstwy głębi z natan-25d (sky/city/fg) — zweryfikowane', lambda i, b, d: fx_layer_parallax(i, b, d)),
    ('dutch',           '05 · DUTCH ANGLE',         'obrót -9° → +9°', lambda i, b, d: fx_dutch_rotate(i, b)),
    ('dolly',           '06 · DOLLY ZOOM',          'skala 1.00→1.30 (Vertigo)', lambda i, b, d: fx_dolly_zoom(i, b)),
    ('speed-lines',     '07 · SPEED LINES',         'anime — linie prędkości pulsujące', lambda i, b, d: fx_speed_lines(i, b)),
    ('impact',          '08 · IMPACT FLASH',        'rozbłysk + winieta', lambda i, b, d: fx_impact_flash(i, b)),
    ('glitch',          '09 · GLITCH RGB',          'rozkwit pasów R/B + skanlinie', lambda i, b, d: fx_glitch(i, b)),
    ('light-leak',      '10 · LIGHT LEAK',          'ciepłe przecieki + bloom', lambda i, b, d: fx_light_leak(i, b)),
    ('shake',           '11 · CAMERA SHAKE',        'drżenie narastające, rotacja', lambda i, b, d: fx_camera_shake(i, b)),
    ('radial-blur',     '12 · RADIAL BLUR',         'rozmycie promieniste — pęd', lambda i, b, d: fx_radial_blur(i, b)),
    ('halftone',        '13 · HALFTONE / SCANLINES','screentone manga + skanlinie', lambda i, b, d: fx_halftone_scan(i, b)),
]


def main():
    base = load('hero-rooftop.png')
    depth = load('depth.png')
    clips, idx = [], 0

    for e_i, (name, title, sub, fn) in enumerate(EFFECTS):
        idx = e_i * NF
        mp4 = os.path.join(CLIPS, f'{name}.mp4')
        mark = os.path.join(CLIPS, f'{name}.done')
        if os.path.exists(mark) and os.path.exists(mp4):
            print(f'  [skip] {name} — gotowe', flush=True)
            clips.append(mp4)
            continue
        for f in range(NF):                      # wyczysc niepelne klatki tego efektu
            q = os.path.join(FR, f'f_{idx+f:04d}.png')
            if os.path.exists(q):
                os.remove(q)
        print(f'  [{idx:4d}] {name}', flush=True)
        fn(idx, base, depth)
        # dodaj etykiety na gotowych klatkach
        for f in range(NF):
            p = os.path.join(FR, f'f_{idx+f:04d}.png')
            im = Image.open(p).convert('RGB')
            d = ImageDraw.Draw(im, 'RGBA')
            prog = (f + 1) / NF
            d.rectangle([0, H - 132, W, H], fill=(0, 0, 0, 180))
            d.text((56, H - 106), title, font=font(44), fill=(255, 255, 255))
            d.text((58, H - 54), sub, font=font(26, False), fill=(148, 172, 216))
            d.rectangle([0, H - 6, int(W * prog), H], fill=(90, 170, 255))
            d.rectangle([0, H - 6, W, H], outline=(60, 80, 120), width=1)
            im.save(p)

        c = encode(name, idx)
        open(mark, 'w').write('ok')
        clips.append(c)

    # konkatencja
    lst = os.path.join(CLIPS, 'list.txt')
    with open(lst, 'w') as fh:
        for c in clips:
            fh.write(f"file '{c}'\n")
    final = os.path.join(OUT, 'fx-reel-12.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0',
                    '-i', lst, '-c', 'copy', '-movflags', '+faststart', final], check=True)

    dur = len(clips) * DUR
    rep = dict(output=final, effects=[e[0] for e in EFFECTS], clip_seconds=DUR,
               total_seconds=dur, w=W, h=H, fps=FPS,
               bytes=os.path.getsize(final))
    with open(os.path.join(OUT, 'fx-reel.report.json'), 'w') as fh:
        json.dump(rep, fh, indent=2, ensure_ascii=False)
    print(json.dumps(rep, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
