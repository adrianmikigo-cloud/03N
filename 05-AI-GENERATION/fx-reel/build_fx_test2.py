#!/usr/bin/env python3
"""FX TEST 2 — 10 NOWYCH efektow (inne niz w zestawie 13).

Zestaw 1 byl o RUCHU KAMERY i stylizacji (ken burns, pan, glitch, halftone).
Ten zestaw to CZASTECZKI, SWIATLO i OPTYKA:
  01 deszcz  02 snieg  03 platki  04 mgla  05 swietliki
  06 blyskawica  07 promienie  08 rack focus  09 aberracja  10 film burn

960x540, 25 fps, 1.5 s na efekt -> 15 s na scene. Male i szybkie.

  python3 build_fx_test2.py            # wszystkie sceny
  python3 build_fx_test2.py BEACH      # wybrana scena
"""
import json, math, os, subprocess, sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ENVD = os.path.join(HERE, '..', '..', '01-WEBSITES', 'NATAN-STUDIO-ANIME',
                    'assets', 'environments')
WORK = os.path.join(HERE, 'test2')
FRAMES = os.path.join(WORK, 'frames')
OUT = os.path.join(WORK, 'out')
for d in (FRAMES, OUT):
    os.makedirs(d, exist_ok=True)

W, H, FPS, DUR = 960, 540, 25, 1.5
NF = int(FPS * DUR)

SCENES = [
    ('ENV_012_CHERRY_GARDEN', 'OGRÓD WIŚNIOWY'),
    ('ENV_016_RAINY_CITY',    'MIASTO W DESZCZU'),
    ('ENV_015_SUMMER_FESTIVAL', 'LETNI FESTIWAL'),
    ('ENV_020_DREAM_WORLD',   'DREAM WORLD'),
]

FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT_R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


def load_env(name):
    im = Image.open(os.path.join(ENVD, name, 'main.png')).convert('RGB')
    tr = W / H
    ar = im.width / im.height
    if ar > tr:
        nw = int(im.height * tr)
        im = im.crop(((im.width - nw) // 2, 0, (im.width + nw) // 2, im.height))
    else:
        nh = int(im.width / tr)
        im = im.crop((0, (im.height - nh) // 2, im.width, (im.height + nh) // 2))
    return im.resize((W, H), Image.LANCZOS)


# ---------------- 01 DESZCZ ----------------

def fx_rain(base):
    rng = np.random.default_rng(5)
    n = 420
    x = rng.uniform(-40, W + 40, n)
    y0 = rng.uniform(0, H, n)
    spd = rng.uniform(1.2, 2.1, n)          # ekranow na sekunde
    ln = rng.uniform(18, 62, n)
    al = rng.uniform(95, 215, n)
    wd = rng.choice([1, 2, 2, 3], n)
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        t = u * DUR
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for i in range(n):
            yy = (y0[i] + spd[i] * H * t) % (H + 80) - 40
            d.line([(x[i], yy), (x[i] - ln[i] * 0.16, yy + ln[i])],
                   fill=(178, 208, 245, int(al[i])), width=int(wd[i]))
        im = Image.alpha_composite(base.convert('RGBA'), lay).convert('RGB')
        im = ImageEnhance.Color(im).enhance(0.78)
        im = ImageEnhance.Contrast(im).enhance(1.12)
        fr.append(ImageEnhance.Brightness(im).enhance(0.82))
    return fr


# ---------------- 02 SNIEG ----------------

def fx_snow(base):
    rng = np.random.default_rng(12)
    n = 200
    x = rng.uniform(0, W, n)
    y0 = rng.uniform(0, H, n)
    spd = rng.uniform(0.10, 0.30, n)
    rad = rng.uniform(1.2, 3.8, n)
    phase = rng.uniform(0, 6.28, n)
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        t = u * DUR
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for i in range(n):
            yy = (y0[i] + spd[i] * H * t) % (H + 20) - 10
            xx = (x[i] + 26 * math.sin(phase[i] + t * 2.0)) % W
            r = rad[i]
            d.ellipse([xx - r, yy - r, xx + r, yy + r],
                      fill=(255, 255, 255, int(150 + 70 * math.sin(phase[i] + t * 3))))
        lay = lay.filter(ImageFilter.GaussianBlur(0.6))
        fr.append(Image.alpha_composite(base.convert('RGBA'), lay).convert('RGB'))
    return fr


# ---------------- 03 PLATKI ----------------

def _petal(cx, cy, r, rot):
    pts = []
    for a in range(0, 360, 40):
        ar = math.radians(a + rot)
        rr = r * (0.55 + 0.45 * abs(math.cos(math.radians(a))))
        pts.append((cx + math.cos(ar) * rr, cy + math.sin(ar) * rr))
    return pts


def fx_petals(base):
    rng = np.random.default_rng(31)
    n = 90
    x = rng.uniform(0, W, n)
    y0 = rng.uniform(-H, H, n)
    spd = rng.uniform(0.12, 0.34, n)
    rad = rng.uniform(3.0, 8.5, n)
    rot0 = rng.uniform(0, 360, n)
    spin = rng.uniform(-220, 220, n)
    ph = rng.uniform(0, 6.28, n)
    cols = [(255, 205, 222), (255, 183, 205), (250, 225, 235), (255, 170, 196)]
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        t = u * DUR
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for i in range(n):
            yy = (y0[i] + spd[i] * H * t) % (H + 40) - 20
            xx = (x[i] + 45 * math.sin(ph[i] + t * 1.6)) % W
            c = cols[i % len(cols)]
            d.polygon(_petal(xx, yy, rad[i], rot0[i] + spin[i] * t),
                      fill=c + (int(190 + 50 * math.sin(ph[i] + t * 2.4)),))
        lay = lay.filter(ImageFilter.GaussianBlur(0.5))
        fr.append(Image.alpha_composite(base.convert('RGBA'), lay).convert('RGB'))
    return fr


# ---------------- 04 MGLA ----------------

def fx_fog(base):
    rng = np.random.default_rng(44)
    # 2 warstwy szumu niskiej rozdzielczosci — tanie i miekkie
    lw, lh = 96, 54
    layers = []
    for k, (amp, blur) in enumerate([(0.55, 1.4), (0.85, 1.0)]):
        nz = rng.normal(0, 1, (lh, lw)).astype(np.float32)
        nz = np.asarray(Image.fromarray(
            ((nz - nz.min()) / (nz.max() - nz.min()) * 255).astype(np.uint8)
        ).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(18 * blur)),
            dtype=np.float32) / 255.0
        layers.append((nz, amp))
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        out = base.convert('RGBA').copy()
        for k, (nz, amp) in enumerate(layers):
            sh = int(u * (90 if k == 0 else 150))
            m = np.roll(nz, sh, axis=1)
            m = np.clip((m - 0.22) * 3.0 * amp, 0, 1)
            fog = Image.new('RGBA', (W, H), (226, 233, 242, 0))
            fog.putalpha(Image.fromarray((m * 210).astype(np.uint8)))
            out = Image.alpha_composite(out, fog)
        fr.append(out.convert('RGB'))
    return fr


# ---------------- 05 SWIETLIKI ----------------

def fx_fireflies(base):
    rng = np.random.default_rng(66)
    n = 85
    px = rng.uniform(0, W, n)
    py = rng.uniform(H * 0.18, H, n)
    ph = rng.uniform(0, 6.28, n)
    rad = rng.uniform(3.5, 8.0, n)
    col = [(255, 240, 150), (200, 255, 160), (255, 215, 120), (170, 255, 220)]
    # sprite poświaty
    gs = 40
    yy, xx = np.mgrid[0:gs, 0:gs]
    g = np.clip(1.0 - np.hypot(xx - gs / 2, yy - gs / 2) / (gs / 2), 0, 1) ** 2.2
    sprite = Image.fromarray((g * 255).astype(np.uint8), 'L')
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        t = u * DUR
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for i in range(n):
            xx_ = px[i] + 22 * math.sin(ph[i] + t * 1.9)
            yy_ = py[i] + 14 * math.cos(ph[i] * 1.4 + t * 1.3)
            tw = max(0.0, math.sin(ph[i] + t * 3.4)) ** 1.5
            c = col[i % len(col)]
            d.ellipse([xx_ - rad[i], yy_ - rad[i], xx_ + rad[i], yy_ + rad[i]],
                      fill=c + (int(120 + 135 * tw),))
            if tw > 0.22:                      # poświata tylko dla mocnych
                s = int(rad[i] * 14)
                sp = sprite.resize((s, s), Image.BILINEAR)
                tint = Image.new('RGBA', (s, s), c + (0,))
                tint.putalpha(sp.point(lambda v: int(v * 0.72 * tw)))
                lay.alpha_composite(tint, (int(xx_ - s / 2), int(yy_ - s / 2)))
        fr.append(Image.alpha_composite(base.convert('RGBA'), lay).convert('RGB'))
    return fr


# ---------------- 06 BLYSKAWICA ----------------

def fx_lightning(base):
    rng = np.random.default_rng(88)
    bolty = []
    for k in range(2):
        pts = [(rng.uniform(W * 0.15, W * 0.85), 0.0)]
        y = 0.0
        while y < H * 0.75:
            y += rng.uniform(H * 0.06, H * 0.13)
            pts.append((pts[-1][0] + rng.uniform(-W * 0.09, W * 0.09), y))
        bolty.append(pts)
    flashes = {6: 0.85, 7: 0.45, 8: 0.15, 22: 1.0, 23: 0.55, 24: 0.20}
    fr = []
    for f in range(NF):
        inten = flashes.get(f, 0.0)
        im = base.convert('RGBA')
        if inten > 0:
            im = Image.blend(im, Image.new('RGBA', (W, H), (232, 240, 255, 255)),
                             inten * 0.72).convert('RGBA')
            if inten > 0.4:
                lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                d = ImageDraw.Draw(lay)
                for pts in bolty:
                    d.line(pts, fill=(190, 225, 255, int(150 * inten)), width=16)
                    d.line(pts, fill=(230, 242, 255, int(215 * inten)), width=7)
                lay = lay.filter(ImageFilter.GaussianBlur(6.0))
                lay2 = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                d2 = ImageDraw.Draw(lay2)
                for pts in bolty:
                    d2.line(pts, fill=(255, 255, 255, int(252 * inten)), width=4)
                    d2.line(pts, fill=(255, 255, 255, int(255 * inten)), width=2)
                # rozblysk u zrodla
                g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                ImageDraw.Draw(g).ellipse([bolty[0][0][0]-W*0.22, -H*0.10,
                                           bolty[0][0][0]+W*0.22, H*0.22],
                                          fill=(240, 248, 255, int(200 * inten)))
                g = g.filter(ImageFilter.GaussianBlur(W * 0.045))
                im = Image.alpha_composite(Image.alpha_composite(
                    Image.alpha_composite(im, g), lay), lay2)
        fr.append(im.convert('RGB'))
    return fr


# ---------------- 07 PROMIENIE ----------------

def fx_god_rays(base):
    sun = (W * 0.70, H * 0.15)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - sun[0], yy - sun[1]
    ang = np.arctan2(dy, dx)
    dist = np.hypot(dx, dy)
    pat = (np.sin(ang * 19.0 + 1.1) * 0.5 + 0.5) ** 3.0
    fall = np.clip(1.0 - dist / (H * 1.45), 0, 1) ** 1.7
    base_m = (pat * fall).astype(np.float32)
    glow = np.clip(1.0 - dist / (H * 0.55), 0, 1) ** 2.4
    arr = np.asarray(base, dtype=np.float32)
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        inten = 0.55 + 0.45 * math.sin(u * math.pi)
        m = base_m * inten * 0.95
        col = np.array([255, 238, 190], dtype=np.float32)
        out = arr + m[:, :, None] * col
        gl = (glow * (0.55 + 0.45 * inten))[:, :, None] * np.array([255, 245, 205], np.float32)
        out = out + gl * 0.85
        fr.append(Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)))
    return fr


# ---------------- 08 RACK FOCUS ----------------

def fx_rack_focus(base):
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        amt = math.sin(u * math.pi)            # 0 -> 1 -> 0
        out = base.convert('RGB')
        if amt > 0.02:
            b = out.filter(ImageFilter.GaussianBlur(1.0 + 6.5 * amt))
            # "ostrzejszy" przod: dolna czesc mniej rozmyta (jak focus na pierwszy plan)
            mask = np.zeros((H, W), dtype=np.float32)
            edge = H * (0.60 + 0.25 * amt)
            v = np.arange(H, dtype=np.float32)[:, None]
            mask[:] = np.clip((v - edge) / (H * 0.22) + 0.5, 0, 1)
            m3 = np.repeat(mask[:, :, None], 3, axis=2)
            a = np.asarray(out, dtype=np.float32)
            bl = np.asarray(b, dtype=np.float32)
            out = Image.fromarray(np.clip(a * (1 - m3 * 0.85) + bl * (m3 * 0.85), 0, 255).astype(np.uint8))
        fr.append(ImageEnhance.Contrast(out).enhance(1.0 + 0.10 * amt))
    return fr


# ---------------- 09 ABERRACJA ----------------

def fx_chromatic(base):
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        amt = math.sin(u * math.pi)
        s = 1.0 + 0.020 * amt
        chans = {}
        for name, k in (('R', 1.0), ('G', 1.0), ('B', 1.0)):
            sc = 1.0 + (s - 1.0) * (1.4 if name == 'R' else (-1.4 if name == 'B' else 0.0))
            ch = base.getchannel(name)
            nw, nhh = int(W * sc), int(H * sc)
            r = ch.resize((nw, nhh), Image.BILINEAR)
            chans[name] = r.crop(((nw - W) // 2, (nhh - H) // 2,
                                  (nw - W) // 2 + W, (nhh - H) // 2 + H))
        out = Image.merge('RGB', (chans['R'], chans['G'], chans['B']))
        # lekkie rozmycie krawedzi + kontrast
        if amt > 0.3:
            out = Image.blend(out, out.filter(ImageFilter.GaussianBlur(1.8 * amt)), 0.25 * amt)
        fr.append(out)
    return fr


# ---------------- 10 FILM BURN ----------------

def fx_film_burn(base):
    """Przepalenie od naroznika — GLADKI, miekki gradient o pelnym zakresie.

    Blad poprzedniej wersji: dist mial mediane 0.66, wiec przy reach 0.85
    polowa kadru byla nasycona na 1.0 -> plaski bialy placek.
    Teraz dist jest normalizowany do [0,1] w calym kadrze, a biel pojawia sie
    tylko waskim pasem przy brzegu przepalenia."""
    rng = np.random.default_rng(101)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    raw = np.hypot(xx - W * 1.02, yy - H * 1.06)
    dist = (raw - raw.min()) / (raw.max() - raw.min() + 1e-6)   # 0..1
    # organiczny, niskoczestotliwosciowy brzeg (bez paskow)
    wob = (np.sin(xx * 0.0105 + yy * 0.0081) * 0.5
           + np.sin(yy * 0.0173 - xx * 0.0062) * 0.32
           + np.sin((xx + yy) * 0.0231) * 0.18)
    warm = np.array([255, 152, 62], np.float32)
    white = np.array([255, 247, 232], np.float32)
    scratches = [(rng.uniform(10, W - 10), rng.uniform(40, 130), rng.uniform(0.3, 0.6))
                 for _ in range(4)]
    fr = []
    for f in range(NF):
        u = f / (NF - 1)
        arr = np.asarray(base, dtype=np.float32)
        reach = 0.10 + 0.92 * (u ** 1.35)          # dokad siega przepalenie
        burn = np.clip((reach - dist) / 0.42, 0, 1) ** 1.6
        burn = np.clip(burn + wob * 0.055, 0, 1)
        # cieply podklad — nie nasyca bieli
        out = arr * (1 - burn[:, :, None] * 0.62) + burn[:, :, None] * warm
        # waski, jasny brzeg przepalenia
        edge = np.clip(1.0 - np.abs(burn - 0.80) / 0.20, 0, 1) ** 2.2
        out = out * (1 - edge[:, :, None] * 0.72) + edge[:, :, None] * white
        # ziarno filmowe
        out = out + rng.normal(0, 8.0, (H, W)).astype(np.float32)[:, :, None]
        im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert('RGBA')
        lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for sx, ln, al in scratches:
            y0 = (u * H * 1.6 + sx * 0.7) % (H + ln) - ln
            d.line([(sx + 5 * math.sin(u * 18 + sx), y0 - ln), (sx, y0 + ln)],
                   fill=(255, 248, 235, int(80 * al)), width=1)
        im = Image.alpha_composite(im, lay)
        fr.append(ImageEnhance.Brightness(im.convert('RGB')).enhance(
            1.0 + 0.035 * math.sin(u * 46)))
    return fr


EFFECTS = [
    ('01-deszcz',      'DESZCZ',       fx_rain),
    ('02-snieg',       'ŚNIEG',        fx_snow),
    ('03-platki',      'PŁATKI',       fx_petals),
    ('04-mgla',        'MGŁA',         fx_fog),
    ('05-swietliki',   'ŚWIETLIKI',    fx_fireflies),
    ('06-blyskawica',  'BŁYSKAWICA',   fx_lightning),
    ('07-promienie',   'PROMIENIE',    fx_god_rays),
    ('08-rack-focus',  'RACK FOCUS',   fx_rack_focus),
    ('09-aberracja',   'ABERRACJA',    fx_chromatic),
    ('10-film-burn',   'FILM BURN',    fx_film_burn),
]

SUBS = {
    '01-deszcz':     '420 kropli, mocniejsze, ciemniej',
    '02-snieg':      '200 płatków, dryf boczny',
    '03-platki':     '90 płatków wiśni, obrót',
    '04-mgla':       '2 warstwy szumu, przesuw',
    '05-swietliki':  '85 cząstek + duża poświata',
    '06-blyskawica': '2 błyski + wiązki',
    '07-promienie':  '19 wiązek z punktu słońca',
    '08-rack-focus': 'blur 0→7,5 px wg głębi',
    '09-aberracja':  'rozjazd kanałów R/B',
    '10-film-burn':  'miękkie przepalenie + rysy + ziarno',
}


def stamp(im, i, scene_title):
    im = im.convert('RGB')
    d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle([0, H - 74, W, H], fill=(0, 0, 0, 178))
    d.text((26, H - 60), f'{EFFECTS[i][0]}  ·  {EFFECTS[i][1]}', font=font(20),
           fill=(255, 255, 255))
    d.text((27, H - 28), SUBS[EFFECTS[i][0]], font=font(14, False), fill=(148, 172, 216))
    d.text((W - 20, H - 28), scene_title, font=font(13, False), fill=(120, 145, 190), anchor='ra')
    prog = (i + 1) / len(EFFECTS)
    d.rectangle([0, H - 3, int(W * prog), H], fill=(250, 190, 90))
    return im


def render_scene(scene):
    env, title = scene
    base = load_env(env)
    tag = env.replace('ENV_', '').lower()
    clips = []
    for i, (slug, label, fn) in enumerate(EFFECTS):
        frames = fn(base)
        tmp = os.path.join(FRAMES, f'tmp-{tag}')
        os.makedirs(tmp, exist_ok=True)
        for f, im in enumerate(frames):
            stamp(im, i, title).save(os.path.join(tmp, f'f_{f:04d}.png'), compress_level=1)
        mp4 = os.path.join(OUT, f'{tag}-{slug}.mp4')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS),
                        '-i', os.path.join(tmp, 'f_%04d.png'),
                        '-frames:v', str(NF), '-c:v', 'libx264', '-preset', 'veryfast',
                        '-crf', '26', '-pix_fmt', 'yuv420p', mp4], check=True)
        for fn_ in os.listdir(tmp):
            os.remove(os.path.join(tmp, fn_))
        clips.append(mp4)
        print(f'    {tag} {slug}  {os.path.getsize(mp4)/1024:.0f} KB', flush=True)

    lst = os.path.join(OUT, f'{tag}-list.txt')
    with open(lst, 'w') as fh:
        for c in clips:
            fh.write(f"file '{os.path.abspath(c)}'\n")
    final = os.path.join(OUT, f'{tag}-10-efektow.mp4')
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
    print(f'scen: {len(todo)}  {W}x{H} {FPS}fps  {DUR}s/efekt  ({len(EFFECTS)} efektów)', flush=True)
    reps = []
    for sc in todo:
        print(f'  [{sc[0]}]', flush=True)
        reps.append(render_scene(sc))
    rep = dict(mode='test2', set='particles+light', w=W, h=H, fps=FPS,
               clip_seconds=DUR, effects=len(EFFECTS), scenes=reps)
    with open(os.path.join(OUT, 'fx-test2.report.json'), 'w') as fh:
        json.dump(rep, fh, indent=2, ensure_ascii=False)
    print(json.dumps(rep, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
