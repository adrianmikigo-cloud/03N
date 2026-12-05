#!/usr/bin/env python3
"""FX TEST — 13 efektow na 5 roznych sceneriach, wersja SZYBKA.

960x540, 25 fps, 1.5 s na efekt  ->  19.5 s na scene.
Cel: testowanie efektow na innej grafice, nie finalny render.

Parallax: pasma Y (sky/mid/fg) z miekkimi przejsciami — bez deformacji
cienkich struktur (balustrady, galezie), bo kazde pasmo przesuwa sie sztywno.

  python3 build_fx_test.py            # wszystkie sceny
  python3 build_fx_test.py PARK       # tylko sceny z 'PARK' w nazwie
"""
import json, math, os, subprocess, sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ENVD = os.path.join(HERE, '..', '..', '01-WEBSITES', 'NATAN-STUDIO-ANIME',
                    'assets', 'environments')
WORK = os.path.join(HERE, 'test')
FRAMES = os.path.join(WORK, 'frames')
OUT = os.path.join(WORK, 'out')
for d in (FRAMES, OUT):
    os.makedirs(d, exist_ok=True)

W, H, FPS, DUR = 960, 540, 25, 1.5
NF = int(FPS * DUR)

SCENES = [
    ('ENV_011_PARK',         'PARK — wiśnie'),
    ('ENV_014_BEACH',        'PLAŻA'),
    ('ENV_016_RAINY_CITY',   'MIASTO W DESZCZU'),
    ('ENV_018_CITY_ROOFTOP', 'DACHY MIASTA'),
    ('ENV_020_DREAM_WORLD',  'DREAM WORLD'),
]

FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT_R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


def load_env(name):
    p = os.path.join(ENVD, name, 'main.png')
    im = Image.open(p).convert('RGB')
    # dopasuj do 16:9 i przeskaluj w dol — szybciej
    tr = W / H
    ar = im.width / im.height
    if ar > tr:
        nw = int(im.height * tr)
        im = im.crop(((im.width - nw) // 2, 0, (im.width + nw) // 2, im.height))
    else:
        nh = int(im.width / tr)
        im = im.crop((0, (im.height - nh) // 2, im.width, (im.height + nh) // 2))
    return im.resize((W, H), Image.LANCZOS)


def save_frame(im, path):
    im.convert('RGB').save(path, compress_level=1)


def shift_x(a, dx):
    """Przesuniecie poziome bez zawijania — brzeg replikowany."""
    dx = int(round(dx))
    if dx == 0:
        return a
    out = np.empty_like(a)
    if dx > 0:
        out[:, dx:] = a[:, :W - dx]
        out[:, :dx] = a[:, :1]
    else:
        out[:, :W + dx] = a[:, -dx:]
        out[:, W + dx:] = a[:, -1:]
    return out


# ---------------- EFEKTY ----------------

def fx_ken_burns(base, zoom_in=True):
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        z = (1.0 + 0.16 * u) if zoom_in else (1.16 - 0.16 * u)
        cw, ch = int(W / z), int(H / z)
        cx, cy = (W - cw) // 2, (H - ch) // 2
        fr.append(base.crop((cx, cy, cx + cw, cy + ch)).resize((W, H), Image.LANCZOS))
    return fr


def fx_pan(base):
    fr = []
    z = 1.20
    cw, ch = int(W / z), int(H / z)
    cy = (H - ch) // 2
    for f in range(NF):
        u = f / (NF - 1)
        x0 = int((W - cw) * u)
        fr.append(base.crop((x0, cy, x0 + cw, cy + ch)).resize((W, H), Image.LANCZOS))
    return fr


def fx_band_parallax(base):
    """3 pasma Y przesuwane sztywno z roznymi predkosciami + miekkie przejscia.

    OVERSCAN: zrodlo powiekszone o 12% i przyciete, wiec kazde przesuniecie
    (max 33 px) miesci sie w zapasie — brak replikowanego brzegu, brak szwu.
    Kontury pozostaja ostre (przesuniecie sztywne, nie deformacja)."""
    OS = 1.14                                  # zapas 12%
    ow, oh = int(W * OS), int(H * OS)
    arr = np.asarray(base.resize((ow, oh), Image.LANCZOS), dtype=np.float32)
    padx, pady = (ow - W) // 2, (oh - H) // 2

    y1, y2 = int(oh * 0.32), int(oh * 0.66)
    fl = 34.0
    v = np.arange(oh, dtype=np.float32)
    m_far = np.clip((y1 - v) / fl + 0.5, 0, 1)
    m_near = np.clip((v - y2) / fl + 0.5, 0, 1)
    m_mid = np.clip(1.0 - m_far - m_near, 0, 1)
    masks = [m_far[:, None, None], m_mid[:, None, None], m_near[:, None, None]]
    speeds = (5.0, 17.0, 33.0)                 # px przy pelnym przesunieciu
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        off = math.sin(u * math.pi)            # 0 -> 1 -> 0
        out = np.zeros_like(arr)
        for m, sp in zip(masks, speeds):
            out += np.roll(arr, int(round(off * sp)), axis=1) * m
        cut = out[pady:pady + H, padx:padx + W]
        fr.append(Image.fromarray(np.clip(cut, 0, 255).astype(np.uint8)))
    return fr


def fx_dutch(base):
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        ang = -9.0 + 18.0 * u
        im = base.rotate(ang, resample=Image.BICUBIC, expand=False, fillcolor=(8, 8, 12))
        z = 1.18
        cw, ch = int(W / z), int(H / z)
        fr.append(im.crop(((W - cw) // 2, (H - ch) // 2,
                           (W + cw) // 2, (H + ch) // 2)).resize((W, H), Image.LANCZOS))
    return fr


def fx_dolly(base):
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        s = 1.0 + 0.30 * u
        im = base.resize((int(W * s), int(H * s)), Image.LANCZOS)
        cx, cy = (im.width - W) // 2, (im.height - H) // 2
        fr.append(im.crop((cx, cy, cx + W, cy + H)))
    return fr


def fx_speed_lines(base):
    rng = np.random.default_rng(11)
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        im = base.convert('RGBA')
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        cx, cy = W / 2, H / 2
        inten = math.sin(u * math.pi) ** 0.7
        for _ in range(int(70 * inten)):
            ang = rng.uniform(0, 2 * math.pi)
            r0 = rng.uniform(0.30, 0.55) * H
            r1 = rng.uniform(0.9, 1.5) * H
            a = int(rng.integers(100, 220) * inten)
            d.line([(cx + math.cos(ang) * r0, cy + math.sin(ang) * r0),
                    (cx + math.cos(ang) * r1, cy + math.sin(ang) * r1)],
                   fill=(255, 255, 255, a), width=int(rng.integers(1, 4)))
        lay = lay.filter(ImageFilter.GaussianBlur(0.4))
        fr.append(ImageEnhance.Contrast(
            Image.alpha_composite(im, lay).convert('RGB')).enhance(1.12))
    return fr


def fx_impact(base):
    rng = np.random.default_rng(3)
    fr = []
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
        lay = lay.filter(ImageFilter.GaussianBlur(1.0))
        comp = Image.alpha_composite(im, lay)
        g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        rr = W * .18 * (0.4 + inten)
        ImageDraw.Draw(g).ellipse([cx - rr, cy - rr, cx + rr, cy + rr],
                                  fill=(255, 250, 225, int(150 * inten)))
        comp = Image.alpha_composite(comp, g.filter(ImageFilter.GaussianBlur(W * .05)))
        fr.append(comp.convert('RGB'))
    return fr


def fx_glitch(base):
    rng = np.random.default_rng(9)
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        a = np.asarray(base).astype(np.int16).copy()
        inten = math.sin(u * math.pi)
        for _ in range(int(14 * inten) + 2):
            y0 = int(rng.integers(0, H - 30))
            hh = int(rng.integers(4, 30))
            sh = int(rng.integers(-30, 30) * inten)
            a[y0:y0 + hh, :, 0] = np.roll(a[y0:y0 + hh, :, 0], sh, axis=1)
            a[y0:y0 + hh, :, 2] = np.roll(a[y0:y0 + hh, :, 2], -sh // 2, axis=1)
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
        lines = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lines)
        for y in range(0, H, 4):
            dl.line([(0, y), (W, y)], fill=(0, 0, 0, int(40 * inten)))
        fr.append(Image.alpha_composite(im, lines).convert('RGB'))
    return fr


def fx_light_leak(base):
    rng = np.random.default_rng(21)
    fr = []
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
        fr.append(Image.blend(comp.convert('RGB'), bloom.convert('RGB'), 0.30 * inten))
    return fr


def fx_shake(base):
    rng = np.random.default_rng(77)
    big = base.resize((int(W * 1.14), int(H * 1.14)), Image.LANCZOS)
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        amp = 26 * (u ** 1.6)
        dx, dy = rng.normal(0, amp), rng.normal(0, amp)
        rot = rng.normal(0, amp * 0.10)
        cx = (big.width - W) // 2 + dx
        cy = (big.height - H) // 2 + dy
        im = big.crop((int(cx), int(cy), int(cx) + W, int(cy) + H))
        fr.append(im.rotate(rot, resample=Image.BILINEAR, fillcolor=(10, 10, 14)))
    return fr


def fx_radial_blur(base):
    fr = []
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
        fr.append(Image.fromarray(np.clip(acc / n, 0, 255).astype(np.uint8)))
    return fr


def fx_halftone(base):
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        g = np.asarray(base.convert('L'), dtype=np.float32)
        yy, xx = np.mgrid[0:H, 0:W]
        step = 6 + int(6 * math.sin(u * math.pi))
        cy_, cx_ = yy % step, xx % step
        rad = (1.0 - g / 255.0) * (step * 0.52)
        dist2 = (cy_ - step / 2.0) ** 2 + (cx_ - step / 2.0) ** 2
        cell = np.ones((H, W), dtype=np.float32)
        cell[dist2 <= (rad ** 2)] = 0.35
        g = g * cell
        g[::3, :] *= 0.72
        col = np.asarray(base, dtype=np.float32)
        ratio = (g / (np.asarray(base.convert('L'), dtype=np.float32) + 1e-6))[:, :, None]
        fr.append(Image.fromarray(np.clip(col * ratio, 0, 255).astype(np.uint8)))
    return fr


EFFECTS = [
    ('01-ken-burns-in',  'KEN BURNS PUSH-IN',  fx_ken_burns),
    ('02-ken-burns-out', 'KEN BURNS PULL-OUT', fx_ken_burns),
    ('03-pan',           'PAN HORYZONTALNY',   fx_pan),
    ('04-parallax',      'PARALLAX 3 PASMA',   fx_band_parallax),
    ('05-dutch',         'DUTCH ANGLE',        fx_dutch),
    ('06-dolly',         'DOLLY ZOOM',         fx_dolly),
    ('07-speed-lines',   'SPEED LINES',        fx_speed_lines),
    ('08-impact',        'IMPACT FLASH',       fx_impact),
    ('09-glitch',        'GLITCH RGB',         fx_glitch),
    ('10-light-leak',    'LIGHT LEAK',         fx_light_leak),
    ('11-shake',         'CAMERA SHAKE',       fx_shake),
    ('12-radial-blur',   'RADIAL BLUR',        fx_radial_blur),
    ('13-halftone',      'HALFTONE/SCANLINES', fx_halftone),
]

SUBS = {
    '01-ken-burns-in':  'zoompan 1.00→1.16',
    '02-ken-burns-out': 'zoompan 1.16→1.00',
    '03-pan':           'kamera 1.20×',
    '04-parallax':      'pasma 5/17/33 px',
    '05-dutch':         'obrót -9° → +9°',
    '06-dolly':         'skala 1.00→1.30',
    '07-speed-lines':   'anime — linie pędu',
    '08-impact':        'rozbłysk + promienie',
    '09-glitch':        'pasy R/B + skanlinie',
    '10-light-leak':    'ciepłe przecieki',
    '11-shake':         'drżenie narastające',
    '12-radial-blur':   'rozmycie promieniste',
    '13-halftone':      'screentone mangi',
}


def stamp(im, i, name, scene_title):
    im = im.convert('RGB')
    d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle([0, H - 74, W, H], fill=(0, 0, 0, 178))
    d.text((26, H - 60), f'{name}  ·  {EFFECTS[i][1]}', font=font(20), fill=(255, 255, 255))
    d.text((27, H - 28), SUBS[EFFECTS[i][0]], font=font(14, False), fill=(148, 172, 216))
    d.text((W - 20, H - 28), scene_title, font=font(13, False), fill=(120, 145, 190), anchor='ra')
    prog = (i + 1) / len(EFFECTS)
    d.rectangle([0, H - 3, int(W * prog), H], fill=(90, 170, 255))
    return im


def render_scene(scene):
    env, title = scene
    base = load_env(env)
    tag = env.replace('ENV_', '').lower()
    clips = []
    for i, (slug, label, fn) in enumerate(EFFECTS):
        frames = fx_ken_burns(base, True) if slug == '01-ken-burns-in' else \
                 fx_ken_burns(base, False) if slug == '02-ken-burns-out' else fn(base)
        tmp = os.path.join(FRAMES, f'tmp-{tag}')
        os.makedirs(tmp, exist_ok=True)
        for f, im in enumerate(frames):
            save_frame(stamp(im, i, slug, title), os.path.join(tmp, f'f_{f:04d}.png'))
        mp4 = os.path.join(OUT, f'{tag}-{slug}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS),
                        '-i', os.path.join(tmp, 'f_%04d.png'),
                        '-frames:v', str(NF), '-c:v', 'libx264', '-preset', 'veryfast',
                        '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4],
                       check=True)
        for fn_ in os.listdir(tmp):
            os.remove(os.path.join(tmp, fn_))
        clips.append(mp4)
        print(f'    {tag} {slug}  {os.path.getsize(mp4)/1024:.0f} KB', flush=True)

    lst = os.path.join(OUT, f'{tag}-list.txt')
    with open(lst, 'w') as fh:
        for c in clips:
            fh.write(f"file '{os.path.abspath(c)}'\n")
    final = os.path.join(OUT, f'{tag}-13-efektow.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0',
                    '-i', lst, '-c', 'copy', '-movflags', '+faststart', final], check=True)
    for c in clips:
        os.remove(c)
    os.remove(lst)
    print(f'  -> {os.path.basename(final)}  {os.path.getsize(final)/1048576:.2f} MB', flush=True)
    return dict(scene=env, title=title, file=os.path.basename(final),
                bytes=os.path.getsize(final), seconds=round(len(EFFECTS) * DUR, 2),
                w=W, h=H, fps=FPS, effects=[e[0] for e in EFFECTS])


def main():
    want = sys.argv[1].upper() if len(sys.argv) > 1 else ''
    todo = [(e, t) for e, t in SCENES if want in e]
    print(f'scen: {len(todo)}  {W}x{H} {FPS}fps  {DUR}s/efekt', flush=True)
    if not os.environ.get('FX_PARALLEL'):
        reps = []
        for sc in todo:
            print(f'  [{sc[0]}]', flush=True)
            reps.append(render_scene(sc))
    else:
        with Pool(min(len(todo), os.cpu_count() or 2)) as p:
            reps = p.map(render_scene, todo)
    rep = dict(mode='test', w=W, h=H, fps=FPS, clip_seconds=DUR,
               effects=len(EFFECTS), scenes=reps)
    with open(os.path.join(OUT, 'fx-test.report.json'), 'w') as fh:
        json.dump(rep, fh, indent=2, ensure_ascii=False)
    print(json.dumps(rep, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
