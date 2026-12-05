#!/usr/bin/env python3
"""NATAN EP01 — komiks 2 strony x 5 paneli, kazdy panel z innym efektem.

Efekty wg references/prompt-rules.md skilla generatemangapage.

  python3 build_comic2.py            # buduje obie strony
  python3 build_comic2.py 1          # tylko strona 1
  python3 build_comic2.py 2          # tylko strona 2
"""
import json, os, sys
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

PAGES = {
    1: dict(
        sub='EPISODE 01  ·  PAGE 01',
        panels=[
            dict(shot='SHOT_11_SPEED_UP',         effect='SPEED LINES'),
            dict(shot='SHOT_34_ACTION_IMPACT',    effect='IMPACT PANEL'),
            dict(shot='SHOT_40_FOREGROUND_DEPTH', effect='DEPTH / DOF'),
            dict(shot='SHOT_38_DUTCH_ANGLE',      effect='DUTCH ANGLE'),
            dict(shot='SHOT_50_EPIC_FINAL',       effect='EPIC FINAL'),
        ]),
    2: dict(
        sub='EPISODE 01  ·  PAGE 02',
        panels=[
            dict(shot='SHOT_47_RADIAL_ZOOM',      effect='RADIAL ZOOM'),
            dict(shot='SHOT_44_LIGHT_LEAK',       effect='LIGHT LEAK'),
            dict(shot='SHOT_28_SUBTLE_MOTION_BLUR', effect='MOTION BLUR'),
            dict(shot='SHOT_46_DOUBLE_EXPOSURE',  effect='DOUBLE EXPOSURE'),
            dict(shot='SHOT_45_GLITCH_MOMENT',    effect='GLITCH'),
        ]),
}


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
    iw, ih = img.size
    s = max(w / iw, h / ih)
    nw, nh = int(iw * s + .5), int(ih * s + .5)
    img = img.resize((nw, nh), Image.LANCZOS)
    left, top = (nw - w) // 2, (nh - h) // 2
    return img.crop((left, top, left + w, top + h))


# ---------------- EFEKTY ----------------

def fx_speed_lines(img):
    w, h = img.size
    layer = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = w / 2, h / 2
    rng = np.random.default_rng(11)
    for _ in range(80):
        ang = rng.uniform(0, 2 * np.pi)
        r0 = rng.uniform(0.30, 0.55) * min(w, h)
        r1 = rng.uniform(0.9, 1.5) * min(w, h)
        d.line([(cx + np.cos(ang) * r0, cy + np.sin(ang) * r0),
                (cx + np.cos(ang) * r1, cy + np.sin(ang) * r1)],
               fill=(255, 255, 255, int(rng.integers(120, 235))), width=int(rng.integers(1, 5)))
    layer = layer.filter(ImageFilter.GaussianBlur(0.4))
    return ImageEnhance.Contrast(Image.alpha_composite(img.convert('RGBA'), layer).convert('RGB')).enhance(1.18)


def fx_impact(img):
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
    ImageDraw.Draw(glow).ellipse([cx - w*.16, cy - w*.16, cx + w*.16, cy + w*.16], fill=(255, 250, 225, 150))
    comp = Image.alpha_composite(comp, glow.filter(ImageFilter.GaussianBlur(w * .05)))
    vig = Image.new('L', (w, h), 0)
    ImageDraw.Draw(vig).ellipse([-w*.25, -h*.25, w*1.25, h*1.25], fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(w * .12))
    return Image.composite(comp.convert('RGB'), Image.new('RGB', (w, h), (0, 0, 0)), vig)


def fx_depth(img):
    w, h = img.size
    blurred = img.filter(ImageFilter.GaussianBlur(w * .012))
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).ellipse([w * .12, h * .30, w * .88, h * .96], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(w * .06))
    return ImageEnhance.Color(Image.composite(img, blurred, mask)).enhance(1.12)


def fx_dutch(img):
    out = img.rotate(7.5, resample=Image.BICUBIC, expand=False, fillcolor=(10, 10, 14))
    a = np.asarray(out.convert('L'), dtype=np.float32)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    dots = ((yy % 5) == 0) & ((xx % 5) == 0)
    a[dots] *= 0.55
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGB')


def fx_epic_final(img):
    a = np.asarray(ImageEnhance.Contrast(img).enhance(1.06), dtype=np.int16)
    n = np.random.default_rng(5).normal(0, 6, a.shape[:2])[:, :, None]
    return Image.fromarray(np.clip(a + n, 0, 255).astype(np.uint8))


# --- strona 2 ---

def fx_radial_zoom(img):
    """Radialny zoom: wielokrotne, malejace kopie od srodka -> efekt wciagania."""
    w, h = img.size
    out = img.copy()
    for i in range(6, 0, -1):
        k = 1.0 - i * 0.045
        nw, nh = int(w * k), int(h * k)
        small = img.resize((nw, nh), Image.BILINEAR)
        frame = Image.new('RGB', (w, h), (6, 6, 10))
        frame.paste(small, ((w - nw) // 2, (h - nh) // 2))
        out = Image.blend(out, frame, 0.10)
    # ostry srodek (zachowanie twarzy)
    cx, cy = w / 2, h / 2
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).ellipse([cx - w*.30, cy - h*.30, cx + w*.30, cy + h*.30], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(w * .08))
    return ImageEnhance.Contrast(Image.composite(img, out, mask)).enhance(1.10)


def fx_light_leak(img):
    """Light leak: cieply pomaranczowo-czerwony rozblysk od krawedzi + bloom."""
    w, h = img.size
    leak = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(leak)
    rng = np.random.default_rng(21)
    for _ in range(5):
        cx = rng.uniform(-0.1, 0.35) * w
        cy = rng.uniform(-0.1, 1.1) * h
        rx = rng.uniform(0.25, 0.75) * w
        col = (int(rng.integers(235, 255)), int(rng.integers(120, 190)), int(rng.integers(30, 90)), 130)
        d.ellipse([cx - rx, cy - rx * 0.8, cx + rx, cy + rx * 0.8], fill=col)
    leak = leak.filter(ImageFilter.GaussianBlur(w * .10))
    comp = Image.alpha_composite(img.convert('RGBA'), leak)
    bloom = comp.filter(ImageFilter.GaussianBlur(w * .02))
    return Image.blend(comp.convert('RGB'), bloom.convert('RGB'), 0.30)


def fx_motion_blur(img):
    """Motion blur kierunkowy: seria przesunietych kopii w osi X."""
    w, h = img.size
    acc = np.zeros((h, w, 3), dtype=np.float32)
    n = 14
    for i in range(n):
        dx = int((i - n / 2) * (w * 0.006))
        shifted = np.roll(np.asarray(img, dtype=np.float32), dx, axis=1)
        acc += shifted
    acc /= n
    out = Image.fromarray(np.clip(acc, 0, 255).astype(np.uint8))
    # srodek zostaje ostry
    mask = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mask).ellipse([w*.15, h*.15, w*.85, h*.85], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(w * .10))
    return Image.composite(img, out, mask)


def fx_double_exposure(img):
    """Podwojna ekspozycja: dolna klatka + odwrocony, przesuniety 'duch'."""
    w, h = img.size
    ghost = img.transpose(Image.FLIP_LEFT_RIGHT).filter(ImageFilter.GaussianBlur(w * .004))
    ghost = ImageEnhance.Brightness(ghost).enhance(0.82)
    comp = Image.blend(img, ghost, 0.42)
    # rysy jak podwojna klatka filmowa
    d = ImageDraw.Draw(comp)
    d.line([(0, h * .52), (w, h * .48)], fill=(250, 245, 235), width=3)
    return ImageEnhance.Contrast(comp).enhance(1.08)


def fx_glitch(img):
    """Glitch: pasy RGB rozjechane kanalami + skanlinie."""
    a = np.asarray(img).astype(np.int16)
    h, w = a.shape[:2]
    rng = np.random.default_rng(9)
    out = a.copy()
    for _ in range(9):
        y0 = int(rng.integers(0, h - 20))
        hh = int(rng.integers(6, 40))
        shift = int(rng.integers(-26, 26))
        out[y0:y0+hh, :, 0] = np.roll(out[y0:y0+hh, :, 0], shift, axis=1)   # R
        out[y0:y0+hh, :, 2] = np.roll(out[y0:y0+hh, :, 2], -shift // 2, axis=1)  # B
    img2 = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
    # skanlinie
    lines = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dl = ImageDraw.Draw(lines)
    for y in range(0, h, 4):
        dl.line([(0, y), (w, y)], fill=(0, 0, 0, 45))
    return Image.alpha_composite(img2.convert('RGBA'), lines).convert('RGB')


FX = {
    'SPEED LINES': fx_speed_lines, 'IMPACT PANEL': fx_impact, 'DEPTH / DOF': fx_depth,
    'DUTCH ANGLE': fx_dutch, 'EPIC FINAL': fx_epic_final,
    'RADIAL ZOOM': fx_radial_zoom, 'LIGHT LEAK': fx_light_leak,
    'MOTION BLUR': fx_motion_blur, 'DOUBLE EXPOSURE': fx_double_exposure, 'GLITCH': fx_glitch,
}


def build(page_no):
    spec = PAGES[page_no]
    page = Image.new('RGB', (PAGE_W, PAGE_H), PAPER)
    d = ImageDraw.Draw(page)

    f_strip = load_font(26); f_num = load_font(58)
    f_eff = load_font(30); f_head = load_font(72); f_sub = load_font(25, bold=False)

    d.rectangle([0, 0, PAGE_W, 130], fill=INK)
    d.text((MARGIN, 22), 'NATAN', font=f_head, fill=PAPER)
    d.text((MARGIN + 232, 52), 'THE HIDDEN WARRIOR', font=f_sub, fill=(150, 170, 210))
    d.text((PAGE_W - MARGIN - 300, 46), spec['sub'], font=f_strip, fill=(150, 170, 210))
    d.text((PAGE_W - MARGIN - 300, 82), '5 PANELI  ·  5 EFEKTOW', font=f_strip, fill=(95, 115, 155))

    top = 160
    LABEL_H = 30
    ROW_GAP = 12
    bottom_bar = 70
    BOTTOM_PAD = 46
    body_h = PAGE_H - top - bottom_bar - 20 - BOTTOM_PAD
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
    for idx, (p, box) in enumerate(zip(spec['panels'], boxes), start=1):
        x, y, w, h = box
        src = os.path.join(THUMBS, p['shot'] + '.jpg')
        assert os.path.exists(src), f'brak {src}'
        im = Image.open(src).convert('RGB')
        panel = FX[p['effect']](fit(im, w, h))

        page.paste(panel, (x, y))
        d = ImageDraw.Draw(page)
        d.rectangle([x, y, x + w, y + h], outline=INK, width=6)
        d.rectangle([x + 6, y + 6, x + 62, y + 66], fill=INK)
        d.text((x + 16, y + 12), str(idx), font=f_num, fill=PAPER)

        ty = y + h + 2
        d.rectangle([x, ty, x + w, ty + LABEL_H - 4], fill=(232, 228, 218))
        d.text((x + 10, ty + 1), f'{idx}. {p["effect"]}', font=f_eff, fill=(25, 35, 65))

        report.append(dict(panel=idx, shot=p['shot'], effect=p['effect'], panel_size=[w, h]))

    d = ImageDraw.Draw(page)
    fy = PAGE_H - 66
    d.rectangle([0, fy, PAGE_W, PAGE_H], fill=INK)
    d.text((MARGIN, fy + 12),
           f'GENERATEMANGAPAGE  ·  img-memory: NATAN 5/5, LENA 5/5  ·  page {page_no}/2  ·  reading: LTR  ·  tone: seinen',
           font=load_font(21, bold=False), fill=(150, 170, 210))
    d.text((PAGE_W - MARGIN - 250, fy + 12), 'biblioteka: assets/shots', font=load_font(21, bold=False), fill=(95, 115, 155))

    out = os.path.join(OUT, f'comic-page-0{page_no}.png')
    page.save(out, optimize=True)
    rep = dict(output=out, page=page_no, page_size=[PAGE_W, PAGE_H], panels=report)
    with open(os.path.join(OUT, f'comic-page-0{page_no}.report.json'), 'w') as f:
        json.dump(rep, f, indent=2)
    print(json.dumps({'page': page_no, 'out': out, 'size': list(page.size),
                      'bytes': os.path.getsize(out),
                      'effects': [p['effect'] for p in spec['panels']]}, ensure_ascii=False))
    return out


if __name__ == '__main__':
    nos = [int(x) for x in sys.argv[1:]] or [1, 2]
    for n in nos:
        build(n)
