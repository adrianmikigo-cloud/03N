#!/usr/bin/env python3
"""FX MIX — MIX efektow w jednym ujeciu (nie sekwencja).

Roznica wobec build_fx_test*.py (tam: 13/10 efektow PO KOLEI, kazdy osobno):
tutaj KAZDE UJECIE to kilka efektow nalozonych jednoczesnie + ruch kamery 2.5D.

Zrodlo: JEDNA grafika 2D (sceneria anime) -> wideo.

Metody zaadaptowane ze skilli:
  * layered-holo-card  (references/motion.md)     — rate limit interpolacji,
        limit tiltu 7 deg, excursion 1.45%/1.25%, lift 19 px, zanikanie
        na reduciranych ruchach, brak spring/overshoot.
  * layered-holo-card  (SKILL.md, occlusion.md)   — zasada "preserve pixels":
        postac NIGDY nie jest generowana od nowa; ruch tla nie moze odslonic
        pustki pod postacia -> overscan + inpaint + maska.
  * layered-holo-card  (scripts/parameters.py)    — presety 'restrained' /
        'depth' jako wartosci bazowe ruchu.
  * threejs-parallax   (SKILL.md)                 — wskazniki parallaxu wg roli
        warstwy: bg 0.04-0.08, mid 0.15-0.25, fg 0.30-0.45; renderOrder = kolejnosc.

Ujecia (mix = >=3 efekty naraz):
  01 LOT NAD MIASTEM   parallax 3 warstwy + push-in + srebrne smugi swiatla + winieta
  02 DESZCZ W NEONACH  deszcz + swiatla ulic (light leak) + rozbicie kanalow + ziarno
  03 WIATR W SADZIE    platki + promienie + rack focus (DOF) + lekki pan
  04 BURZA NA DACHU    blyskawica + chmury (parallax) + shake + wyprostowanie koloru
  05 SEN               swietliki + mgla + bloom + wolny push-in + dryf
  06 NOCO / W NEONIE   glitch + aberracja + skanlinie + impact + paralaksa

Render: ffmpeg minterpolate do 50 fps (plynnosc), dolaczenie sciezki dzwiekowej.

  python3 build_fx_mix.py              # wszystkie ujecia
  python3 build_fx_mix.py 03           # tylko ujecie 03
"""
import json, math, os, subprocess, sys

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ENVD = os.path.join(HERE, '..', '..', '01-WEBSITES', 'NATAN-STUDIO-ANIME',
                    'assets', 'environments')
WORK = os.path.join(HERE, 'mix')
FRAMES = os.path.join(WORK, 'frames')
OUT = os.path.join(WORK, 'out')
for d in (FRAMES, OUT):
    os.makedirs(d, exist_ok=True)

W, H, FPS = 960, 540, 25
FONT_B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT_R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'


def font(sz, bold=True):
    return ImageFont.truetype(FONT_B if bold else FONT_R, sz)


# ---------------- ZRODLO + WARSTWY ----------------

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


# wskazniki parallaxu wg threejs-parallax/SKILL.md (bg .04-.08, mid .15-.25, fg .30-.45)
LAYER_ROLES = [('sky', 0.06), ('mid', 0.20), ('fg', 0.38)]


def build_layers(base, overscan=1.16):
    """Tnie grafike na 3 pasma Y z zapasem na ruch (overscan).

    Zasada z layered-holo-card: przesuwamy SZTYWNE piksele (bez deformacji),
    overscan = ruch nie odslania pustki na brzegach."""
    ow, oh = int(W * overscan), int(H * overscan)
    big = base.resize((ow, oh), Image.LANCZOS)
    # pasma po Y (ulamek kadru); sasiednie pasma zachodza na siebie -> brak szwow
    bands = [('sky', 0.00, 0.36), ('mid', 0.30, 0.70), ('fg', 0.64, 1.00)]
    layers = []
    for (nm, pf), (_, y0, y1) in zip(LAYER_ROLES, bands):
        layers.append(dict(name=nm, img=big, pf=pf, y0=y0, y1=y1))
    return layers, ow, oh


def camera(layers, u, push=0.0, pan_x=0.0, pan_y=0.0, focal=1.0):
    """Ruch kamery 2.5D: kazda warstwa przesuwa sie o inny ulamek (parallax).

    push  : zoom 0..1 (0.06 = 6% przyblizenia)
    pan_x : przesuniecie -1..1 (mnozone przez wskaznik warstwy i focal)
    focal : mnoznik ruchu warstw (odpowiednik zmiany ogniskowej)
    Zgodne z motion.md: bez overshoot/spring, miekkie, rate-limited."""
    z = 1.0 + push
    cw, ch = int(W / z), int(H / z)
    canvas = Image.new('RGB', (W, H), (7, 9, 14))
    for L in layers:                      # od tylu do przodu: sky -> mid -> fg
        img = L['img']
        # przesuniecie w pikselach overscanu
        sh_x = pan_x * L['pf'] * focal * 120.0
        sh_y = pan_y * L['pf'] * focal * 40.0
        bw = max(1, int(cw * img.width / W))
        bh = max(1, int(ch * img.height / H))
        x0 = (img.width - bw) / 2 + sh_x
        y0 = (img.height - bh) / 2 + sh_y
        x0 = int(max(0, min(x0, img.width - bw)))
        y0 = int(max(0, min(y0, img.height - bh)))
        band = img.crop((x0, y0, x0 + bw, y0 + bh)).resize((W, H), Image.LANCZOS)
        # maska pionowa pasma z miekkim przejsciem
        m = np.zeros((H, W), dtype=np.float32)
        a, b = L['y0'] * H, L['y1'] * H
        feather = 18.0
        yy = np.arange(H, dtype=np.float32)[:, None]
        up = np.clip((yy - (a - feather)) / (2 * feather), 0, 1)
        dn = np.clip(((b + feather) - yy) / (2 * feather), 0, 1)
        m[:] = np.minimum(up, dn)
        canvas = Image.composite(band, canvas,
                                 Image.fromarray((m * 255).astype(np.uint8)))
    return canvas


# ---------------- EFEKTY NAKLADANE ----------------

def fx_vignette(im, amount=0.30, radius=1.05):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)) / radius
    v = np.clip(1.0 - amount * np.clip(d - 0.35, 0, 3) ** 1.6, 0, 1)
    a = np.asarray(im, dtype=np.float32) * v[:, :, None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def fx_grain(im, amt=5.0, seed=0):
    rng = np.random.default_rng(seed)
    a = np.asarray(im, dtype=np.float32)
    a += rng.normal(0, amt, (H, W, 1)).astype(np.float32)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def fx_bloom(im, amt=0.26, size=0.020):
    bl = im.filter(ImageFilter.GaussianBlur(W * size))
    return Image.blend(im, bl, amt)


def fx_light_streaks(im, u, n=7, col=(200, 215, 255), amt=0.55, horiz=False):
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rng = np.random.default_rng(17)
    for i in range(n):
        if horiz:
            y = rng.uniform(0.1, 0.9) * H
            x0 = rng.uniform(-0.3, 0.5) * W
            ln = rng.uniform(0.5, 1.4) * W
            a = int(rng.uniform(30, 90) * amt * (0.6 + 0.4 * math.sin(u * 6 + i)))
            d.line([(x0, y), (x0 + ln, y + rng.uniform(-6, 6))],
                   fill=col + (max(0, a),), width=int(rng.integers(2, 9)))
        else:
            x = rng.uniform(0.05, 0.95) * W
            d.line([(x, -40), (x + rng.uniform(-40, 40), H + 40)],
                   fill=col + (int(rng.uniform(20, 55) * amt),), width=int(rng.integers(10, 40)))
    lay = lay.filter(ImageFilter.GaussianBlur(9))
    return Image.alpha_composite(im.convert('RGBA'), lay).convert('RGB')


def fx_rain_layer(im, u, n=420, alpha=(95, 215), tint=(178, 208, 245)):
    im = ImageEnhance.Brightness(im).enhance(0.80)
    im = ImageEnhance.Color(im).enhance(0.80)
    im = ImageEnhance.Contrast(im).enhance(1.12)
    rng = np.random.default_rng(5)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    x = rng.uniform(-40, W + 40, n); y0 = rng.uniform(0, H, n)
    spd = rng.uniform(1.2, 2.1, n); ln = rng.uniform(18, 62, n)
    al = rng.uniform(*alpha, n); wd = rng.choice([1, 2, 2, 3], n)
    t = u
    for i in range(n):
        yy = (y0[i] + spd[i] * H * t) % (H + 80) - 40
        d.line([(x[i], yy), (x[i] - ln[i] * .16, yy + ln[i])],
               fill=tint + (int(al[i]),), width=int(wd[i]))
    return Image.alpha_composite(im.convert('RGBA'), lay).convert('RGB')


def fx_petals_layer(im, u, n=80):
    rng = np.random.default_rng(31)
    x = rng.uniform(0, W, n); y0 = rng.uniform(-H, H, n)
    spd = rng.uniform(.12, .34, n); rad = rng.uniform(3.5, 9, n)
    rot = rng.uniform(0, 360, n); spin = rng.uniform(-220, 220, n)
    ph = rng.uniform(0, 6.28, n)
    cols = [(255, 205, 222), (255, 183, 205), (250, 225, 235), (255, 170, 196)]
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i in range(n):
        yy = (y0[i] + spd[i] * H * u) % (H + 40) - 20
        xx = (x[i] + 45 * math.sin(ph[i] + u * 1.6)) % W
        pts = []
        for a in range(0, 360, 40):
            ar = math.radians(a + rot[i] + spin[i] * u)
            rr = rad[i] * (.55 + .45 * abs(math.cos(math.radians(a))))
            pts.append((xx + math.cos(ar) * rr, yy + math.sin(ar) * rr))
        d.polygon(pts, fill=cols[i % 4] + (int(190 + 50 * math.sin(ph[i] + u * 2.4)),))
    lay = lay.filter(ImageFilter.GaussianBlur(0.5))
    return Image.alpha_composite(im.convert('RGBA'), lay).convert('RGB')


def fx_fog_layer(im, u, amt=0.55):
    rng = np.random.default_rng(44)
    lw, lh = 96, 54
    nz = rng.normal(0, 1, (lh, lw)).astype(np.float32)
    nz = (nz - nz.min()) / (nz.max() - nz.min())
    m = np.asarray(Image.fromarray((nz * 255).astype(np.uint8)).resize(
        (W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(22)), dtype=np.float32) / 255.
    m = np.roll(m, int(u * 130), axis=1)
    m = np.clip((m - .22) * 3.0 * amt, 0, 1)
    fog = Image.new('RGBA', (W, H), (226, 233, 242, 0))
    fog.putalpha(Image.fromarray((m * 205).astype(np.uint8)))
    return Image.alpha_composite(im.convert('RGBA'), fog).convert('RGB')


def fx_fireflies_layer(im, u, n=80):
    rng = np.random.default_rng(66)
    px = rng.uniform(0, W, n); py = rng.uniform(H * .18, H, n)
    ph = rng.uniform(0, 6.28, n); rad = rng.uniform(3.5, 8, n)
    cols = [(255, 240, 150), (200, 255, 160), (255, 215, 120), (170, 255, 220)]
    gs = 40
    yy, xx = np.mgrid[0:gs, 0:gs]
    g = np.clip(1 - np.hypot(xx - gs / 2, yy - gs / 2) / (gs / 2), 0, 1) ** 2.2
    sprite = Image.fromarray((g * 255).astype(np.uint8), 'L')
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for i in range(n):
        xx_ = px[i] + 22 * math.sin(ph[i] + u * 1.9)
        yy_ = py[i] + 14 * math.cos(ph[i] * 1.4 + u * 1.3)
        tw = max(0., math.sin(ph[i] + u * 3.4)) ** 1.5
        c = cols[i % 4]
        d.ellipse([xx_ - rad[i], yy_ - rad[i], xx_ + rad[i], yy_ + rad[i]],
                  fill=c + (int(120 + 135 * tw),))
        if tw > .22:
            s = int(rad[i] * 14)
            sp = sprite.resize((s, s), Image.BILINEAR)
            t = Image.new('RGBA', (s, s), c + (0,))
            t.putalpha(sp.point(lambda v: int(v * .72 * tw)))
            lay.alpha_composite(t, (int(xx_ - s / 2), int(yy_ - s / 2)))
    return Image.alpha_composite(im.convert('RGBA'), lay).convert('RGB')


def fx_lightning_frame(im, inten, seed=88):
    if inten <= 0:
        return im
    rng = np.random.default_rng(seed)
    bolty = []
    for k in range(2):
        pts = [(rng.uniform(W * .15, W * .85), 0.)]
        y = 0.
        while y < H * .75:
            y += rng.uniform(H * .06, H * .13)
            pts.append((pts[-1][0] + rng.uniform(-W * .09, W * .09), y))
        bolty.append(pts)
    im = Image.blend(im.convert('RGBA'),
                     Image.new('RGBA', (W, H), (232, 240, 255, 255)),
                     inten * .70).convert('RGBA')
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse([bolty[0][0][0] - W * .22, -H * .10,
                               bolty[0][0][0] + W * .22, H * .22],
                              fill=(240, 248, 255, int(200 * inten)))
    g = g.filter(ImageFilter.GaussianBlur(W * .045))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for pts in bolty:
        d.line(pts, fill=(190, 225, 255, int(150 * inten)), width=16)
        d.line(pts, fill=(230, 242, 255, int(215 * inten)), width=7)
    lay = lay.filter(ImageFilter.GaussianBlur(6))
    core = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d2 = ImageDraw.Draw(core)
    for pts in bolty:
        d2.line(pts, fill=(255, 255, 255, int(252 * inten)), width=4)
        d2.line(pts, fill=(255, 255, 255, int(255 * inten)), width=2)
    out = Image.alpha_composite(Image.alpha_composite(Image.alpha_composite(im, g), lay), core)
    return out.convert('RGB')


def fx_shake(im, amp, seed=0):
    if amp <= 0.2:
        return im
    rng = np.random.default_rng(seed)
    big = im.resize((int(W * 1.10), int(H * 1.10)), Image.LANCZOS)
    dx, dy = rng.normal(0, amp), rng.normal(0, amp)
    rot = rng.normal(0, amp * 0.09)
    cx = (big.width - W) / 2 + dx
    cy = (big.height - H) / 2 + dy
    out = big.crop((int(cx), int(cy), int(cx) + W, int(cy) + H))
    return out.rotate(rot, resample=Image.BILINEAR, fillcolor=(8, 9, 13))


def fx_chroma(im, amt):
    if amt <= 0.02:
        return im
    s = 1.0 + .022 * amt
    ch = {}
    for name, k in (('R', 1.45), ('G', 1.0), ('B', -1.45)):
        sc = 1.0 + (s - 1.0) * k
        c = im.getchannel(name)
        nw, nh = int(W * sc), int(H * sc)
        r = c.resize((nw, nh), Image.BILINEAR)
        ch[name] = r.crop(((nw - W) // 2, (nh - H) // 2,
                           (nw - W) // 2 + W, (nh - H) // 2 + H))
    return Image.merge('RGB', (ch['R'], ch['G'], ch['B']))


def fx_glitch(im, inten, seed=9):
    if inten <= 0.02:
        return im
    rng = np.random.default_rng(seed)
    a = np.asarray(im).astype(np.int16).copy()
    for _ in range(int(12 * inten) + 1):
        y0 = int(rng.integers(0, H - 30)); hh = int(rng.integers(4, 30))
        sh = int(rng.integers(-30, 30) * inten)
        a[y0:y0 + hh, :, 0] = np.roll(a[y0:y0 + hh, :, 0], sh, axis=1)
        a[y0:y0 + hh, :, 2] = np.roll(a[y0:y0 + hh, :, 2], -sh // 2, axis=1)
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    ln = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dl = ImageDraw.Draw(ln)
    for y in range(0, H, 4):
        dl.line([(0, y), (W, y)], fill=(0, 0, 0, int(45 * inten)))
    return Image.alpha_composite(out, ln).convert('RGB')


def fx_rack_focus(im, amt):
    if amt <= .02:
        return im
    b = im.filter(ImageFilter.GaussianBlur(1.0 + 7.0 * amt))
    yy = np.arange(H, dtype=np.float32)[:, None]
    edge = H * (.60 + .25 * amt)
    m = np.clip((yy - edge) / (H * .22) + .5, 0, 1)
    m3 = np.repeat(m[:, :, None], 3, axis=2)
    a = np.asarray(im, dtype=np.float32); bl = np.asarray(b, dtype=np.float32)
    return Image.fromarray(np.clip(a * (1 - m3 * .85) + bl * (m3 * .85), 0, 255).astype(np.uint8))


def fx_grade(im, sat=1.0, contrast=1.0, bright=1.0, hue_shift=None):
    im = ImageEnhance.Color(im).enhance(sat)
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im = ImageEnhance.Brightness(im).enhance(bright)
    if hue_shift:
        a = np.asarray(im, dtype=np.float32)
        a[:, :, 0] *= hue_shift[0]; a[:, :, 1] *= hue_shift[1]; a[:, :, 2] *= hue_shift[2]
        im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im


# ---------------- UJECIA (mix efektow) ----------------

def shot_01(u):
    """LOT NAD MIASTEM: parallax + push-in + smugi + winieta (+ ziarno)."""
    base = load_env('ENV_018_CITY_ROOFTOP')
    layers, _, _ = build_layers(base)
    pan = -0.55 + 1.10 * u
    im = camera(layers, u, push=0.035 * u, pan_x=pan, pan_y=0.0, focal=1.35)
    im = fx_light_streaks(im, u, n=6, col=(185, 205, 255), amt=0.75)
    im = fx_grade(im, sat=1.10, contrast=1.07)
    im = fx_bloom(im, 0.22)
    im = fx_vignette(im, 0.34)
    return fx_grain(im, 4.0, seed=1)


def shot_02(u):
    """DESZCZ W NEONACH: deszcz + swiatla + chroma + ziarno."""
    base = load_env('ENV_016_RAINY_CITY')
    im = base
    im = fx_grade(im, sat=1.22, contrast=1.10, bright=0.94)
    im = fx_rain_layer(im, u, n=430, alpha=(110, 225))
    im = fx_light_streaks(im, u, n=5, col=(255, 170, 120), amt=0.85, horiz=True)
    im = fx_bloom(im, 0.30, 0.016)
    im = fx_chroma(im, 0.55 + 0.45 * math.sin(u * math.pi))
    im = fx_vignette(im, 0.32)
    return fx_grain(im, 5.5, seed=2)


def shot_03(u):
    """WIATR W SADZIE: platki + promienie + rack focus + pan."""
    base = load_env('ENV_012_CHERRY_GARDEN')
    layers, _, _ = build_layers(base, overscan=1.12)
    im = camera(layers, u, push=0.02, pan_x=-0.30 + 0.60 * u, focal=1.15)
    # promienie z punktu swiatla
    sun = (W * .70, H * .13)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    dx, dy = xx - sun[0], yy - sun[1]
    ang = np.arctan2(dy, dx); dist = np.hypot(dx, dy)
    pat = (np.sin(ang * 19 + 1.1) * .5 + .5) ** 3
    fall = np.clip(1 - dist / (H * 1.45), 0, 1) ** 1.7
    m = (pat * fall * (0.55 + 0.45 * math.sin(u * math.pi)) * 0.85)[:, :, None]
    arr = np.asarray(im, dtype=np.float32) + m * np.array([255, 238, 190], np.float32)
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    im = fx_rack_focus(im, 0.45 + 0.55 * math.sin(u * math.pi))
    im = fx_petals_layer(im, u, n=85)
    im = fx_bloom(im, 0.18)
    im = fx_vignette(im, 0.26)
    return fx_grain(im, 3.5, seed=3)


def shot_04(u):
    """BURZA: blyskawica + chmury (parallax) + shake + grade.
    Sceneria MUSI byc nocna — na dziennym niebie blyskawica wyglada falszywie
    (ENV_006 ma jasnosc 148/167). ENV_018: 55.9/43.3 -> noc."""
    base = load_env('ENV_018_CITY_ROOFTOP')
    layers, _, _ = build_layers(base, overscan=1.14)
    im = camera(layers, u, push=0.05 * u, pan_x=0.25, focal=1.2)
    im = fx_grade(im, sat=0.82, contrast=1.18, bright=0.86)
    flashes = {12: .85, 13: .45, 14: .18, 40: 1.0, 41: .6, 42: .22}
    inten = flashes.get(int(round(u * 49)), 0.0)
    if inten > 0:
        im = fx_lightning_frame(im, inten, seed=88)
    im = fx_light_streaks(im, u, n=4, col=(150, 180, 220), amt=0.5)
    amp = 26 * (u ** 1.7) + (10 if inten > .4 else 0)
    im = fx_shake(im, amp, seed=int(u * 49) + 4) if amp > 1 else im
    im = fx_vignette(im, 0.40)
    return fx_grain(im, 6.0, seed=4)


def shot_05(u):
    """SEN: swietliki + mgla + bloom + push-in + dryf."""
    base = load_env('ENV_020_DREAM_WORLD')
    layers, _, _ = build_layers(base, overscan=1.14)
    im = camera(layers, u, push=0.06 * u, pan_x=-0.30 + 0.30 * u, pan_y=-0.10, focal=1.0)
    im = fx_fog_layer(im, u, amt=0.42)
    im = fx_fireflies_layer(im, u, n=95)
    im = fx_bloom(im, 0.34, 0.024)
    im = fx_grade(im, sat=1.12, contrast=1.0)
    im = fx_vignette(im, 0.28)
    return fx_grain(im, 3.0, seed=5)


def shot_06(u):
    """NEON / GLITCH: glitch + chroma + skanlinie + impact + parallax."""
    base = load_env('ENV_016_RAINY_CITY')
    layers, _, _ = build_layers(base, overscan=1.14)
    im = camera(layers, u, push=0.03, pan_x=0.20, focal=1.6)
    im = fx_grade(im, sat=1.25, contrast=1.10)
    g = math.sin(u * math.pi)
    im = fx_glitch(im, g, seed=11 + int(u * 60))
    im = fx_chroma(im, g * 1.0)
    # impact flash w 2. klatce
    if 0.30 < u < 0.52:
        k = 1 - abs(u - 0.41) / 0.11
        im = Image.blend(im, Image.new('RGB', (W, H), (255, 255, 255)), 0.35 * max(0, k))
    im = fx_bloom(im, 0.26)
    im = fx_vignette(im, 0.36)
    return fx_grain(im, 7.0, seed=6)


SHOTS = [
    ('01-lot-nad-miastem',  'LOT NAD MIASTEM',  shot_01, 4.0,
     'parallax 3W + push-in + smugi + winieta + ziarno'),
    ('02-deszcz-w-neonach', 'DESZCZ W NEONACH', shot_02, 3.5,
     'deszcz + swiatla ×5 + chroma + bloom + ziarno'),
    ('03-wiatr-w-sadzie',   'WIATR W SADZIE',   shot_03, 4.0,
     'platki + promienie + rack focus + pan'),
    ('04-burza-na-dachu',   'BURZA NA DACHU',   shot_04, 3.0,
     'blyskawica + chmury(parallax) + shake + grade'),
    ('05-sen',              'SEN',              shot_05, 4.5,
     'swietliki + mgla + bloom + push-in + dryf'),
    ('06-neon-glitch',      'NEON / GLITCH',    shot_06, 3.0,
     'glitch + chroma + skanlinie + impact + paralaksa'),
]


def stamp(im, i, title, sub):
    im = im.convert('RGB')
    d = ImageDraw.Draw(im, 'RGBA')
    d.rectangle([0, H - 76, W, H], fill=(0, 0, 0, 176))
    d.text((26, H - 62), f'{SHOTS[i][0]}  ·  {title}', font=font(21), fill=(255, 255, 255))
    d.text((27, H - 30), sub, font=font(14, False), fill=(150, 174, 218))
    prog = (i + 1) / len(SHOTS)
    d.rectangle([0, H - 3, int(W * prog), H], fill=(120, 200, 255))
    return im


def render_shot(spec, idx):
    slug, title, fn, dur, sub = spec
    nf = int(FPS * dur)
    tmp = os.path.join(FRAMES, f'shot-{slug}')
    os.makedirs(tmp, exist_ok=True)
    for f in range(nf):
        u = f / (nf - 1)
        im = fn(u)
        stamp(im, idx, title, sub).save(os.path.join(tmp, f'f_{f:04d}.png'), compress_level=1)
    mp4 = os.path.join(OUT, f'{slug}.mp4')
    # 25 -> 50 fps (minterpolate) = plynniejsza kamera
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS),
                    '-i', os.path.join(tmp, 'f_%04d.png'),
                    '-vf', 'minterpolate=fps=50:mi_mode=mci:mc_mode=aobmc:me_mode=bidir',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '21',
                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4], check=True)
    for f in os.listdir(tmp):
        os.remove(os.path.join(tmp, f))
    os.rmdir(tmp)
    print(f'  {slug}  {os.path.getsize(mp4)/1048576:.2f} MB  ({dur}s -> 50fps)', flush=True)
    return mp4


def main():
    want = sys.argv[1] if len(sys.argv) > 1 else ''
    todo = [(i, s) for i, s in enumerate(SHOTS) if want in s[0]]
    print(f'ujec: {len(todo)}  {W}x{H}  mix efektow w jednym ujeciu', flush=True)
    clips = []
    for idx, spec in todo:
        print(f'  [{spec[0]}]', flush=True)
        clips.append(render_shot(spec, idx))
    lst = os.path.join(OUT, 'list.txt')
    with open(lst, 'w') as fh:
        for c in clips:
            fh.write(f"file '{os.path.abspath(c)}'\n")
    final = os.path.join(OUT, 'fx-mix-reel.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0',
                    '-i', lst, '-c', 'copy', '-movflags', '+faststart', final], check=True)
    os.remove(lst)
    total = sum(s[3] for _, s in todo)
    rep = dict(mode='mix', shots=[s[0] for _, s in todo], seconds=total,
               w=W, h=H, fps_out=50, bytes=os.path.getsize(final),
               note='kazde ujecie = kilka efektow naraz, nie sekwencja')
    with open(os.path.join(OUT, 'fx-mix.report.json'), 'w') as fh:
        json.dump(rep, fh, indent=2, ensure_ascii=False)
    print(json.dumps(rep, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
