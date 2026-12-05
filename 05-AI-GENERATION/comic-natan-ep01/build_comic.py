#!/usr/bin/env python3
"""NATAN EP01 — komiks 5 kadrow, kazdy z innym efektem z biblioteki shotow.

Efekty (zgodnie z references/prompt-rules.md skilla generatemangapage):
  1. SPEED LINES      -> SHOT_11_SPEED_UP           (linie predkosci wg kierunku akcji)
  2. IMPACT HIERARCHY -> SHOT_34_ACTION_IMPACT      (dominujacy kadr uderzenia)
  3. DEPTH / DOF      -> SHOT_40_FOREGROUND_DEPTH   (glebia planu, DOF)
  4. DUTCH ANGLE      -> SHOT_38_DUTCH_ANGLE        (przechyl, dramat)
  5. EPIC FINAL       -> SHOT_50_EPIC_FINAL         (widok konczacy)

Kazdy panel: ramka mangowa, gutter, numer kadru, podpis efektu.
Strona: 1600x2400, reading LTR, 5 paneli, ton seinen/dark_fantasy.

  python3 build_comic.py
"""
import json, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
THUMBS = os.path.join(ROOT, '01-WEBSITES', 'NATAN-STUDIO-ANIME', 'assets', 'shots', 'thumbs')
OUT = os.path.join(HERE, 'out')
os.makedirs(OUT, exist_ok=True)

PAGE_W, PAGE_H = 1600, 2400
MARGIN = 40
GUTTER = 18
PAPER = (250, 248, 243)
INK = (18, 18, 22)

PANELS = [
    dict(shot='SHOT_11_SPEED_UP',            effect='SPEED LINES',      title='Predkosc',      note='linie predkosci zgodne z kierunkiem akcji'),
    dict(shot='SHOT_34_ACTION_IMPACT',       effect='IMPACT PANEL',     title='Uderzenie',     note='dominujacy kadr uderzenia'),
    dict(shot='SHOT_40_FOREGROUND_DEPTH',    effect='DEPTH / DOF',      title='Glebia',        note='pierwszy plan + rozmyte tlo'),
    dict(shot='SHOT_38_DUTCH_ANGLE',         effect='DUTCH ANGLE',      title='Przechyl',      note='7.5 stopnia przechylu kamery'),
    dict(shot='SHOT_50_EPIC_FINAL',          effect='EPIC FINAL',       title='Final',         note='kadr konczacy, push-in'),
]


def load_font(size, bold=True):
    cands = [
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
        '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ]
    for c in cands:
        if os.path.exists(c):
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def fit(img, w, h):
    """cover-crop do dokladnego rozmiaru."""
    iw, ih = img.size
    s = max(w / iw, h / ih)
    nw, nh = int(iw * s + .5), int(ih * s + .5)
    img = img.resize((nw, nh), Image.LANCZOS)
    left, top = (nw - w) // 2, (nh - h) // 2
    return img.crop((left, top, left + w, top + h))


def halftone(img, step=6):
    """Screentone: przyciemnij piksele w siatce kropek."""
    a = np.asarray(img.convert('L'), dtype=np.float32)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    dots = ((yy % step) == 0) & ((xx % step) == 0)
    out = a.copy()
    out[dots] *= 0.55
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).convert('RGB')


def speed_lines(img, color=(255, 255, 255), n=70):
    """Radialne linie predkosci od srodka ku krawedziom."""
    w, h = img.size
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = w / 2, h / 2
    rng = np.random.default_rng(11)
    for _ in range(n):
        ang = rng.uniform(0, 2 * np.pi)
        r0 = rng.uniform(0.30, 0.55) * min(w, h)
        r1 = rng.uniform(0.9, 1.5) * min(w, h)
        wdt = rng.integers(1, 5)
        x0, y0 = cx + np.cos(ang) * r0, cy + np.sin(ang) * r0
        x1, y1 = cx + np.cos(ang) * r1, cy + np.sin(ang) * r1
        d.line([(x0, y0), (x1, y1)], fill=color + (int(rng.integers(120, 235)),), width=int(wdt))
    layer = layer.filter(ImageFilter.GaussianBlur(0.4))
    return Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')


def impact_burst(img):
    """Rozblysk uderzenia: bialy rdzen + gwiazda + winieta."""
    w, h = img.size
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = w * .52, h * .48
    rng = np.random.default_rng(3)
    for i in range(26):
        ang = i * (2 * np.pi / 26) + rng.uniform(-.05, .05)
        r = max(w, h) * rng.uniform(.35, .95)
        d.polygon([(cx, cy),
                   (cx + np.cos(ang - .035) * r, cy + np.sin(ang - .035) * r),
                   (cx + np.cos(ang + .035) * r, cy + np.sin(ang + .035) * r)],
                  fill=(255, 255, 255, 90))
    layer = layer.filter(ImageFilter.GaussianBlur(1.1))
    comp = Image.alpha_composite(img.convert('RGBA'), layer)
    glow = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([cx - w*.16, cy - w*.16, cx + w*.16, cy + w*.16], fill=(255, 250, 225, 150))
    glow = glow.filter(ImageFilter.GaussianBlur(w * .05))
    comp = Image.alpha_composite(comp, glow)
    # winieta
    vig = Image.new('L', (w, h), 0)
    vd = ImageDraw.Draw(vig)
    vd.ellipse([-w*.25, -h*.25, w*1.25, h*1.25], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(w * .12))
    dark = Image.new('RGB', (w, h), (0, 0, 0))
    return Image.composite(comp.convert('RGB'), dark, vig)


def depth_blur(img):
    """Glebia: rozmyj tlo, zachowaj ostry pas srodkowy (syntetyczny DOF)."""
    w, h = img.size
    blurred = img.filter(ImageFilter.GaussianBlur(w * .012))
    mask = Image.new('L', (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([w * .12, h * .30, w * .88, h * .96], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(w * .06))
    return Image.composite(img, blurred, mask)


def dutch_tilt(img, deg=7.5):
    """Przechyl cala klatke, wypelnij czernia."""
    return img.rotate(deg, resample=Image.BICUBIC, expand=False, fillcolor=(10, 10, 14))


def add_grain(img, amount=7):
    a = np.asarray(img, dtype=np.int16)
    n = np.random.default_rng(5).normal(0, amount, a.shape[:2])[:, :, None]
    return Image.fromarray(np.clip(a + n, 0, 255).astype(np.uint8))


def main():
    page = Image.new('RGB', (PAGE_W, PAGE_H), PAPER)
    d = ImageDraw.Draw(page)

    f_strip = load_font(26)
    f_num = load_font(58)
    f_eff = load_font(30)
    f_tit = load_font(44)
    f_note = load_font(21, bold=False)
    f_head = load_font(72)
    f_sub = load_font(25, bold=False)

    # --- naglowek strony ---
    d.rectangle([0, 0, PAGE_W, 130], fill=INK)
    d.text((MARGIN, 22), 'NATAN', font=f_head, fill=PAPER)
    d.text((MARGIN + 232, 52), 'THE HIDDEN WARRIOR', font=f_sub, fill=(150, 170, 210))
    d.text((PAGE_W - MARGIN - 300, 46), 'EPISODE 01  ·  PAGE 01', font=f_strip, fill=(150, 170, 210))
    d.text((PAGE_W - MARGIN - 300, 82), '5 PANELI  ·  5 EFEKTOW', font=f_strip, fill=(95, 115, 155))

    # --- layout: 5 paneli ---
    # kazdy rząd rezerwuje miejsce na etykiete efektu (LABEL_H) + odstep
    top = 160
    LABEL_H = 30
    ROW_GAP = 12
    bottom_bar = 70
    BOTTOM_PAD = 46

    body_h = PAGE_H - top - bottom_bar - 20 - BOTTOM_PAD
    # trzy rzedy: (panel + etykieta) + odstep miedzy rzedami
    avail = body_h - 2 * LABEL_H - 2 * ROW_GAP
    p1_h = int(avail * 0.36)
    p23_h = int(avail * 0.32)
    p45_h = avail - p1_h - p23_h

    w_full = PAGE_W - 2 * MARGIN
    w_half = (w_full - GUTTER) // 2

    row1_y = top
    row2_y = row1_y + p1_h + LABEL_H + ROW_GAP
    row3_y = row2_y + p23_h + LABEL_H + ROW_GAP

    boxes = [
        (MARGIN, row1_y, w_full, p1_h),
        (MARGIN, row2_y, w_half, p23_h),
        (MARGIN + w_half + GUTTER, row2_y, w_half, p23_h),
        (MARGIN, row3_y, w_half, p45_h),
        (MARGIN + w_half + GUTTER, row3_y, w_half, p45_h),
    ]

    report = []
    for idx, (p, box) in enumerate(zip(PANELS, boxes), start=1):
        x, y, w, h = box
        src = os.path.join(THUMBS, p['shot'] + '.jpg')
        assert os.path.exists(src), f'brak {src}'
        im = Image.open(src).convert('RGB')
        orig = im.size
        panel = fit(im, w, h)

        # --- 5 roznych efektow ---
        if idx == 1:
            panel = speed_lines(panel, n=80)
            panel = ImageEnhance.Contrast(panel).enhance(1.18)
        elif idx == 2:
            panel = impact_burst(panel)
        elif idx == 3:
            panel = depth_blur(panel)
            panel = ImageEnhance.Color(panel).enhance(1.12)
        elif idx == 4:
            panel = dutch_tilt(panel, 7.5)
            panel = halftone(panel, step=5)
        else:
            panel = ImageEnhance.Contrast(panel).enhance(1.06)
            panel = add_grain(panel, 6)

        page.paste(panel, (x, y))
        d = ImageDraw.Draw(page)
        # ramka mangowa
        d.rectangle([x, y, x + w, y + h], outline=INK, width=6)
        # numer kadru
        d.rectangle([x + 6, y + 6, x + 62, y + 66], fill=INK)
        d.text((x + 16, y + 12), str(idx), font=f_num, fill=PAPER)

        # etykieta efektu (pod panelem, w zarezerwowanym pasku)
        label = f'{idx}. {p["effect"]}'
        ty = y + h + 2
        d.rectangle([x, ty, x + w, ty + LABEL_H - 4], fill=(232, 228, 218))
        d.text((x + 10, ty + 1), label, font=f_eff, fill=(25, 35, 65))

        report.append(dict(panel=idx, shot=p['shot'], effect=p['effect'],
                           source_size=list(orig), panel_size=[w, h]))

    # --- stopka ---
    d = ImageDraw.Draw(page)
    fy = PAGE_H - 66
    d.rectangle([0, fy, PAGE_W, PAGE_H], fill=INK)
    d.text((MARGIN, fy + 12), 'GENERATEMANGAPAGE  ·  img-memory: NATAN 5/5, LENA 5/5  ·  reading: LTR  ·  tone: seinen', font=f_note, fill=(150, 170, 210))
    d.text((PAGE_W - MARGIN - 250, fy + 12), 'biblioteka: assets/shots', font=f_note, fill=(95, 115, 155))

    out = os.path.join(OUT, 'comic-page-01.png')
    page.save(out, optimize=True)

    rep = dict(output=out, page_size=[PAGE_W, PAGE_H], panels=report,
               effects=[p['effect'] for p in PANELS])
    with open(os.path.join(OUT, 'comic-page-01.report.json'), 'w') as f:
        json.dump(rep, f, indent=2)

    print(json.dumps({'out': out, 'size': page.size,
                      'bytes': os.path.getsize(out),
                      'effects': [p['effect'] for p in PANELS]}, indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
