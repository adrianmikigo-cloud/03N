"""Kawaii Dollhouse asset pack — style core.

Everything is drawn as SVG in a fixed 100×100 (or 160×90 for rooms) coordinate
space with one ink colour and one stroke width, then rasterised with resvg at a
supersampled size and downscaled with Pillow. That keeps outlines identical
across all 160+ assets, so they can be mixed inside one scene.

Dependencies: Pillow, resvg-py (see requirements.txt).
"""
from __future__ import annotations

import io
from dataclasses import dataclass, field
from typing import Callable

INK = "#2E2440"
SW = 3.2          # stroke width in 100-space — "thick smooth outline"
SW_THIN = 2.2

PAL = {
    "ink": INK,
    "cream": "#FFF9F2",
    "white": "#FFFFFF",
    "mint": "#B8F2D8",
    "mint_d": "#7FD9B4",
    "peach": "#FFC9A8",
    "pink": "#FF9EC4",
    "pink_d": "#F2749F",
    "lilac": "#CDB4FF",
    "lilac_d": "#A98BF0",
    "sky": "#9BD9FF",
    "sky_d": "#63B8EE",
    "lemon": "#FFE99A",
    "coral": "#FF7B64",
    "teal": "#4FD1C5",
    "grape": "#7C5CFF",
    "sun": "#FFC93C",
    "grass": "#7ED957",
    "grass_d": "#4FAF6B",
    "wood": "#E8B27C",
    "wood_d": "#C98E5A",
    "metal": "#CFD8E3",
    "metal_d": "#9FB0C2",
    "glass": "#D9F3FF",
    "snow": "#F4F7FB",
    "sky_bg": "#DDF2FF",
    # derived shades used by newer props (kept explicit so palettes stay declarative)
    "grape_d": "#5B3FCC",
    "teal_d": "#2FA89C",
    "coral_d": "#E35B44",
    "sun_d": "#E8A812",
    "pink_l": "#FFC6DD",
    "sky_l": "#D6EEFF",
    "lemon_d": "#F2CF5B",
}

SKIN = ["#FFE3C9", "#F7C9A3", "#E2A87E", "#B87A54", "#8A5433"]
HAIR = ["#3A2A22", "#6B3E2A", "#C98E5A", "#F2C94C", "#E86A9A", "#7C5CFF", "#4FD1C5"]
EYE = ["#2E2440", "#3F6FD1", "#2E9E6B", "#8B5A2B", "#7C5CFF"]


# ---------------------------------------------------------------- primitives
def rr(x, y, w, h, r=6, fill="none", sw=SW, stroke=INK, extra=""):
    return (f'<rect x="{x:.2f}" y="{y:.2f}" width="{w:.2f}" height="{h:.2f}" '
            f'rx="{r:.2f}" ry="{r:.2f}" fill="{fill}" stroke="{stroke}" '
            f'stroke-width="{sw}" stroke-linejoin="round" {extra}/>')


def ci(cx, cy, r, fill="none", sw=SW, stroke=INK, extra=""):
    return (f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{r:.2f}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="{sw}" {extra}/>')


def el(cx, cy, rx, ry, fill="none", sw=SW, stroke=INK, extra=""):
    return (f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="{rx:.2f}" ry="{ry:.2f}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>')


def pa(d, fill="none", sw=SW, stroke=INK, extra="", cap="round"):
    return (f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" '
            f'stroke-linecap="{cap}" stroke-linejoin="round" {extra}/>')


def ln(x1, y1, x2, y2, stroke=INK, sw=SW, extra=""):
    return (f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" '
            f'stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" {extra}/>')


def g(items, transform=""):
    t = f' transform="{transform}"' if transform else ""
    return f"<g{t}>" + "".join(items) + "</g>"


def shade(d, fill="#FFFFFF", opacity=0.45, sw=0):
    return f'<path d="{d}" fill="{fill}" opacity="{opacity}" stroke="none"/>'


def ground(cx=50, cy=92, rx=34, ry=6, opacity=0.10):
    return el(cx, cy, rx, ry, fill="#2E2440", sw=0, extra=f'opacity="{opacity}"')


def doc(body: str, w: int = 100, h: int = 100) -> str:
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
            f'width="{w}" height="{h}">{body}</svg>')


# ---------------------------------------------------------------- faces
def eyes(cx, cy, r, kind="open", eye=INK, gap=None, scale=1.0, size=0.62):
    """Two kawaii eyes. r = FACE radius; eye size is `size` of it."""
    r = r * size * scale
    dx = gap if gap is not None else (r * 2.05)
    out = []
    for sx in (-1, 1):
        x = cx + sx * dx
        if kind == "open":
            out.append(ci(x, cy, r * 0.86 * scale, fill=eye, sw=0))
            out.append(ci(x + r * 0.26 * sx, cy - r * 0.30 * scale, r * 0.30 * scale,
                          fill="#FFFFFF", sw=0))
            out.append(ci(x - r * 0.22 * sx, cy + r * 0.30 * scale, r * 0.14 * scale,
                          fill="#FFFFFF", sw=0))
        elif kind == "happy":
            out.append(pa(f"M {x - r*0.45:.1f} {cy + r*0.1:.1f} Q {x:.1f} {cy - r*0.55:.1f} "
                          f"{x + r*0.45:.1f} {cy + r*0.1:.1f}", sw=SW * 0.9 * scale))
        elif kind == "wink":
            if sx < 0:
                out.append(pa(f"M {x - r*0.45:.1f} {cy + r*0.08:.1f} Q {x:.1f} {cy - r*0.5:.1f} "
                              f"{x + r*0.45:.1f} {cy + r*0.08:.1f}", sw=SW * 0.9 * scale))
            else:
                out.append(el(x, cy, r * 0.60 * scale, r * 0.78 * scale, fill=eye))
                out.append(ci(x + r * 0.18, cy - r * 0.30 * scale, r * 0.20 * scale,
                              fill="#FFFFFF", sw=0))
        elif kind == "love":
            out.append(pa(f"M {x:.1f} {cy + r*0.34:.1f} q -{r*0.55:.1f} -{r*0.40:.1f} "
                          f"-{r*0.30:.1f} -{r*0.62:.1f} q {r*0.22:.1f} -{r*0.16:.1f} "
                          f"{r*0.30:.1f} {r*0.10:.1f} q {r*0.08:.1f} -{r*0.26:.1f} "
                          f"{r*0.30:.1f} -{r*0.10:.1f} q {r*0.25:.1f} {r*0.22:.1f} "
                          f"-{r*0.30:.1f} {r*0.62:.1f} z",
                          fill="#FF6FA5", sw=SW * 0.6 * scale))
        elif kind == "closed":
            out.append(pa(f"M {x - r*0.45:.1f} {cy:.1f} Q {x:.1f} {cy + r*0.35:.1f} "
                          f"{x + r*0.45:.1f} {cy:.1f}", sw=SW * 0.9 * scale))
        elif kind == "wide":
            out.append(el(x, cy, r * 0.66 * scale, r * 0.86 * scale, fill="#FFFFFF"))
            out.append(ci(x, cy + r * 0.10 * scale, r * 0.34 * scale, fill=eye, sw=0))
        elif kind == "angry":
            # cute-angry: determined eye + short brow slanting down toward the nose
            out.append(el(x, cy, r * 0.62 * scale, r * 0.62 * scale, fill=eye))
            out.append(ci(x + r * 0.20 * sx, cy - r * 0.24, r * 0.22,
                          fill="#FFFFFF", sw=0))
            out.append(pa(f"M {x + sx*r*0.20:.1f} {cy - r*0.62:.1f} "
                          f"L {x + sx*r*0.62:.1f} {cy - r*0.92:.1f}",
                          fill="none", sw=SW * 1.05))
        elif kind == "x":
            out.append(ln(x - r * 0.4, cy - r * 0.4, x + r * 0.4, cy + r * 0.4, sw=SW * 0.8))
            out.append(ln(x + r * 0.4, cy - r * 0.4, x - r * 0.4, cy + r * 0.4, sw=SW * 0.8))
    return "".join(out)


def mouth(cx, cy, r, kind="smile", fill="#E76A8A"):
    r = r * 0.46
    if kind == "smile":
        return pa(f"M {cx - r*0.30:.1f} {cy - r*0.04:.1f} Q {cx:.1f} {cy + r*0.30:.1f} "
                  f"{cx + r*0.30:.1f} {cy - r*0.04:.1f}", fill="none", sw=SW * 0.95)
    if kind == "open":
        return pa(f"M {cx - r*0.26:.1f} {cy:.1f} Q {cx:.1f} {cy + r*0.46:.1f} "
                  f"{cx + r*0.26:.1f} {cy:.1f} Z", fill=fill, sw=SW * 0.8)
    if kind == "big":
        return pa(f"M {cx - r*0.34:.1f} {cy - r*0.05:.1f} Q {cx:.1f} {cy + r*0.62:.1f} "
                  f"{cx + r*0.34:.1f} {cy - r*0.05:.1f} Z", fill=fill, sw=SW * 0.8)
    if kind == "frown":
        return pa(f"M {cx - r*0.26:.1f} {cy + r*0.20:.1f} Q {cx:.1f} {cy - r*0.12:.1f} "
                  f"{cx + r*0.26:.1f} {cy + r*0.20:.1f}", fill="none", sw=SW * 0.95)
    if kind == "flat":
        return ln(cx - r * 0.22, cy, cx + r * 0.22, cy, sw=SW * 0.9)
    if kind == "o":
        return el(cx, cy + r * 0.04, r * 0.17, r * 0.22, fill=fill, sw=SW * 0.8)
    if kind == "wave":
        return pa(f"M {cx - r*0.34:.1f} {cy:.1f} q {r*0.17:.1f} {-r*0.22:.1f} {r*0.34:.1f} 0 "
                  f"q {r*0.17:.1f} {r*0.22:.1f} {r*0.34:.1f} 0", fill="none", sw=SW * 0.9)
    return ""


def blush(cx, cy, r, opacity=0.55):
    out = []
    for sx in (-1, 1):
        out.append(el(cx + sx * r * 0.52, cy + r * 0.34, r * 0.20, r * 0.12,
                      fill="#FF8FB1", sw=0, extra=f'opacity="{opacity}"'))
    return "".join(out)


def face(cx, cy, r, expr="happy", eye_color=INK, blush_on=True):
    E = {
        "happy":   ("open", "smile"),
        "sad":     ("closed", "frown"),
        "angry":   ("angry", "frown"),
        "surprised": ("wide", "o"),
        "laughing": ("happy", "big"),
        "crying":  ("closed", "frown"),
        "sleeping": ("closed", "o"),
        "confused": ("open", "wave"),
        "excited": ("wide", "big"),
        "scared":  ("wide", "o"),
        "blinking": ("closed", "smile"),
        "talking": ("open", "open"),
        "wink":    ("wink", "smile"),
        "love":    ("love", "smile"),
    }
    e, m = E.get(expr, E["happy"])
    # eye size is relative to the face radius; at r=20 this gives ~12px-wide eyes
    esize = 0.30
    out = [eyes(cx, cy - r * 0.06, r, e, eye_color, size=esize),
           mouth(cx, cy + r * 0.34, r, m)]
    if blush_on:
        out.append(blush(cx, cy, r))
    if expr == "crying":
        for sx in (-1, 1):
            out.append(pa(f"M {cx + sx*r*0.34:.1f} {cy + r*0.42:.1f} q -{r*0.10:.1f} {r*0.22:.1f} "
                          f"0 {r*0.30:.1f} q {r*0.10:.1f} {-r*0.08:.1f} 0 {-r*0.30:.1f}",
                          fill="#8ED8FF", sw=SW * 0.6))
    if expr == "sleeping":
        out.append(f'<text x="{cx + r*0.62:.1f}" y="{cy - r*0.70:.1f}" font-size="{r*0.42:.1f}" '
                   f'fill="{INK}" font-family="DejaVu Sans, sans-serif" font-weight="bold">z</text>')
    if expr == "angry":
        # puffed cheeks + steam puffs (kept inside the face circle)
        for sx in (-1, 1):
            out.append(ci(cx + sx * r * 0.66, cy + r * 0.06, r * 0.16, fill="#FFB4AE",
                          sw=SW * 0.55, extra='opacity="0.9"'))
        for sx, dy in ((-1, 0.0), (1, 0.0)):
            for k in range(3):
                out.append(ci(cx + sx * r * (0.80 + k * 0.05), cy - r * (0.52 + k * 0.10),
                              r * 0.075, fill="#FF8A7A", sw=SW * 0.4))
    return "".join(out)


# ---------------------------------------------------------------- data model
@dataclass
class Asset:
    id: str
    category: str
    name: str
    draw: Callable[..., str]
    w: int = 100
    h: int = 100
    tags: tuple = ()
    scale: float = 1.0     # relative size hint inside its atlas cell


@dataclass
class Category:
    id: str
    name: str
    tag: str
    cell_w: int
    cell_h: int
    assets: list = field(default_factory=list)


def render_png(svg_text: str, out_path: str, max_px: int = 384, ss: int = 2,
               postprocess=None) -> dict:
    """Rasterise SVG -> trimmed transparent PNG. Returns size info.

    `postprocess(im, Path)` may override how the PNG is written (see build_atlas).
    """
    from pathlib import Path
    import resvg_py
    from PIL import Image

    png = bytes(resvg_py.svg_to_bytes(svg_string=svg_text))
    im = Image.open(io.BytesIO(png)).convert("RGBA")
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    # normalise: longest side == max_px, keep aspect, add 2% breathing room
    w, h = im.size
    k = max_px / max(w, h)
    nw, nh = max(1, round(w * k)), max(1, round(h * k))
    im = im.resize((nw, nh), Image.LANCZOS)
    if postprocess is not None:
        Path(out_path).parent.mkdir(parents=True, exist_ok=True)
        postprocess(im, Path(out_path))
    else:
        im.save(out_path, "PNG", optimize=True)
    return {"w": nw, "h": nh, "bytes": len(open(out_path, "rb").read())}
