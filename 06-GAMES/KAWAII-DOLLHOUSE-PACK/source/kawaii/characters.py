"""Characters: 8 original chibi bases × 14 facial expressions, plus clothing.

All characters share one skeleton so any outfit / expression sheet can be
swapped without redrawing. Front view, ~2.8 heads tall (kawaii proportions).
"""
from __future__ import annotations

from .style import (PAL, INK, SW, EYE, HAIR, SKIN, SW_THIN, Asset, ci, el, face, g,
                    ln, pa, rr, shade, doc)

CW, CH = 100, 100


# ------------------------------------------------------------------ hair
# Two layers so hair never covers the face:
#   hair_back(cfg)  -> drawn BEFORE the face (skull cap edge, buns, tails)
#   hair_front(cfg) -> drawn AFTER the face (fringe / bangs)
HAIR_SHAPES = {
    # cap: extra radius of the skull rim   bangs: fringe silhouette
    "short":     dict(cap=0.19, bangs="straight"),
    "bob":       dict(cap=0.21, bangs="blunt", side=True),
    "buns":      dict(cap=0.17, bangs="split", buns=True),
    "long":      dict(cap=0.21, bangs="split", side=True, long=True),
    "curly":     dict(cap=0.19, bangs="curl", curls=True),
    "buzz":      dict(cap=0.12, bangs="none"),
    "ponytail":  dict(cap=0.19, bangs="swoop", tail=True),
    "curl_baby": dict(cap=0.17, bangs="none", sprout=True),
}

_HX, _HY, _HR = 50, 30, 20          # hair reference: head centre + radius


def hair_back(cfg):
    """Everything that sits BEHIND the face: rim, curtains, buns, tails, curls."""
    st = cfg.get("hair_style", "short")
    col = cfg.get("hair", HAIR[0])
    sh = HAIR_SHAPES.get(st, HAIR_SHAPES["short"])
    cx, cy, r = _HX, _HY, _HR
    out = []

    if sh.get("long"):
        for sx in (-1, 1):
            out.append(pa(f"M {cx+sx*r*0.98:.1f} {cy-r*0.35:.1f} "
                          f"q {sx*r*0.45:.1f} {r*0.75:.1f} {sx*r*0.30:.1f} {r*1.55:.1f} "
                          f"q -{sx*r*0.30:.1f} {r*0.10:.1f} -{sx*r*0.52:.1f} -{r*0.28:.1f} "
                          f"q {sx*r*0.10:.1f} -{r*0.55:.1f} -{sx*r*0.18:.1f} -{r*1.20:.1f} z",
                          fill=col, sw=SW * 0.9))
    if sh.get("side"):
        for sx in (-1, 1):
            out.append(pa(f"M {cx+sx*r*0.96:.1f} {cy-r*0.30:.1f} "
                          f"q {sx*r*0.30:.1f} {r*0.60:.1f} {sx*r*0.10:.1f} {r*1.15:.1f} "
                          f"q -{sx*r*0.26:.1f} {r*0.06:.1f} -{sx*r*0.34:.1f} -{r*0.20:.1f} "
                          f"q {sx*r*0.14:.1f} -{r*0.48:.1f} {sx*r*0.08:.1f} -{r*0.92:.1f} z",
                          fill=col, sw=SW * 0.9))
    if sh.get("tail"):
        out.append(pa(f"M {cx+r*0.92:.1f} {cy-r*0.55:.1f} "
                      f"q {r*0.55:.1f} {r*0.05:.1f} {r*0.62:.1f} {r*0.55:.1f} "
                      f"q {r*0.20:.1f} {r*0.45:.1f} -{r*0.10:.1f} {r*0.72:.1f} "
                      f"q -{r*0.30:.1f} {r*0.10:.1f} -{r*0.42:.1f} -{r*0.18:.1f} "
                      f"q {r*0.22:.1f} -{r*0.30:.1f} {r*0.10:.1f} -{r*0.62:.1f} "
                      f"q -{r*0.10:.1f} -{r*0.28:.1f} -{r*0.35:.1f} -{r*0.35:.1f} z",
                      fill=col, sw=SW * 0.9))
    if sh.get("buns"):
        for sx in (-1, 1):
            out.append(ci(cx + sx * r * 0.78, cy - r * 0.99, r * 0.36, fill=col))
    if sh.get("curls"):
        for ang, dy in ((-1.0, 0.0), (-0.55, -0.06), (0.0, -0.10), (0.55, -0.06), (1.0, 0.0)):
            out.append(ci(cx + ang * r * 0.92, cy - r * 0.92 + dy * r, r * 0.32, fill=col))
    if sh.get("sprout"):
        out.append(pa(f"M {cx:.1f} {cy-r*1.02:.1f} q {r*0.06:.1f} -{r*0.30:.1f} "
                      f"{r*0.36:.1f} -{r*0.24:.1f} q {r*0.02:.1f} {r*0.18:.1f} "
                      f"-{r*0.20:.1f} {r*0.20:.1f}", fill="none", sw=SW * 0.9))

    # skull rim: a hair disc slightly larger than the head and nudged up, so the lower
    # two-thirds stays hidden behind the face and only a crown of hair shows
    out.append(ci(cx, cy - r * (0.10 + sh["cap"] * 0.55), r * (1 + sh["cap"]), fill=col,
                  sw=SW * 0.95))
    # top sheen
    out.append(shade(f"M {cx-r*0.52:.1f} {cy-r*0.86:.1f} q {r*0.42:.1f} -{r*0.20:.1f} "
                     f"{r*0.80:.1f} 0 q -{r*0.36:.1f} {r*0.16:.1f} -{r*0.80:.1f} 0 z",
                     opacity=.30))
    return "".join(out)


def _scallops(x_from, x_to, y, n, dip, r):
    """Bottom edge of a fringe: n soft arcs running from x_from to x_to."""
    seg = (x_from - x_to) / n
    d = ""
    for i in range(n):
        x1 = x_from - (i + 1) * seg
        d += f"Q {x1 + seg/2:.1f} {y + dip:.1f} {x1:.1f} {y:.1f} "
    return d


def hair_front(cfg):
    """The fringe / cap that sits in FRONT of the face, always above the eyes."""
    st = cfg.get("hair_style", "short")
    col = cfg.get("hair", HAIR[0])
    sh = HAIR_SHAPES.get(st, HAIR_SHAPES["short"])
    b = sh["bangs"]
    if b == "none":
        return ""
    cx, cy, r = _HX, _HY, _HR
    R = r * (1 + sh["cap"])          # outer silhouette, matches hair_back

    if b == "straight":
        yb = cy - r * 0.72
        d = (f"M {cx-R:.1f} {yb:.1f} "
             f"Q {cx-R*0.62:.1f} {cy-R*0.96:.1f} {cx:.1f} {cy-R:.1f} "
             f"Q {cx+R*0.62:.1f} {cy-R*0.96:.1f} {cx+R:.1f} {yb:.1f} ")
        d += _scallops(cx + R, cx - R, yb, 4, r * 0.20, r)
        d += "Z"
    elif b == "blunt":
        yb = cy - r * 0.66
        d = (f"M {cx-R:.1f} {yb:.1f} "
             f"Q {cx-R*0.62:.1f} {cy-R*0.96:.1f} {cx:.1f} {cy-R:.1f} "
             f"Q {cx+R*0.62:.1f} {cy-R*0.96:.1f} {cx+R:.1f} {yb:.1f} "
             f"q -{R:.1f} {r*0.14:.1f} -{R*2:.1f} 0 z")
    elif b == "split":
        yb = cy - r * 0.56
        yc = cy - r * 0.80
        d = (f"M {cx-R:.1f} {yb:.1f} "
             f"Q {cx-R*0.62:.1f} {cy-R*0.96:.1f} {cx:.1f} {cy-R:.1f} "
             f"Q {cx+R*0.62:.1f} {cy-R*0.96:.1f} {cx+R:.1f} {yb:.1f} "
             f"Q {cx+R*0.55:.1f} {yb+r*0.06:.1f} {cx+R*0.16:.1f} {yc:.1f} "
             f"L {cx-R*0.16:.1f} {yc:.1f} "
             f"Q {cx-R*0.55:.1f} {yb+r*0.06:.1f} {cx-R:.1f} {yb:.1f} z")
    elif b == "swoop":
        yl = cy - r * 0.58
        yr = cy - r * 0.40
        d = (f"M {cx-R:.1f} {yl:.1f} "
             f"Q {cx-R*0.60:.1f} {cy-R*0.98:.1f} {cx:.1f} {cy-R:.1f} "
             f"Q {cx+R*0.64:.1f} {cy-R*0.92:.1f} {cx+R:.1f} {yr:.1f} "
             f"Q {cx+R*0.30:.1f} {yr-r*0.10:.1f} {cx-r*0.10:.1f} {yl+r*0.10:.1f} "
             f"Q {cx-R*0.55:.1f} {yl+r*0.02:.1f} {cx-R:.1f} {yl:.1f} z")
    elif b == "curl":
        yb = cy - r * 0.66
        d = (f"M {cx-R:.1f} {yb:.1f} "
             f"Q {cx-R*0.62:.1f} {cy-R*0.96:.1f} {cx:.1f} {cy-R:.1f} "
             f"Q {cx+R*0.62:.1f} {cy-R*0.96:.1f} {cx+R:.1f} {yb:.1f} "
             f"q -{r*0.30:.1f} {r*0.22:.1f} -{r*0.60:.1f} {r*0.04:.1f} "
             f"q -{r*0.30:.1f} {r*0.22:.1f} -{r*0.60:.1f} {r*0.04:.1f} "
             f"q -{r*0.30:.1f} {r*0.22:.1f} -{r*0.60:.1f} {r*0.04:.1f} z")
    else:
        return ""
    return pa(d, fill=col, sw=SW * 0.9)


def _darken(hex_colour, k=0.8):
    h = hex_colour.lstrip("#")
    r, gg, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return "#%02X%02X%02X" % (int(r * k), int(gg * k), int(b * k))


# ------------------------------------------------------------------ body
def body(cfg, expr="happy"):
    """Full body chibi: head r=20 at y=30, torso 16 tall, legs to y=92."""
    skin = cfg["skin"]
    top = cfg["top"]
    bottom = cfg["bottom"]
    shoes = cfg.get("shoes", INK)
    cx = 50
    out = [el(cx, 93, 20, 3.4, fill="#2E2440", sw=0, extra='opacity="0.10"')]  # contact shadow
    # legs
    out += [rr(cx - 8.5, 70, 7.5, 18, 3.6, skin), rr(cx + 1, 70, 7.5, 18, 3.6, skin)]
    # shoes
    out += [pa(f"M {cx-10:.1f} 88 h 9 q 2 0 2 3 h -11 z", fill=shoes),
            pa(f"M {cx+1:.1f} 88 h 9 v 3 h -11 q 0 -3 2 -3 z", fill=shoes)]
    # torso (top)
    out.append(pa(f"M {cx-11:.1f} 50.5 q 11 -4 22 0 l 1 19.5 q -12 3 -24 0 z", fill=top))
    # sleeves + arms
    out += [pa(f"M {cx-11:.1f} 51.5 q -7 3 -8 14 q 0 3 4 3 q 3 0 3 -3 q 1 -8 5 -10 z", fill=top),
            pa(f"M {cx+11:.1f} 51.5 q 7 3 8 14 q 0 3 -4 3 q -3 0 -3 -3 q -1 -8 -5 -10 z", fill=top)]
    out += [ci(cx - 15.5, 73.5, 3.4, fill=skin, sw=SW * 0.8),
            ci(cx + 15.5, 73.5, 3.4, fill=skin, sw=SW * 0.8)]
    # shorts / skirt accent
    if cfg.get("skirt"):
        out.append(pa(f"M {cx-12:.1f} 68 l 2 8 q 10 4 20 0 l 2 -8 q -12 3 -24 0 z", fill=bottom))
    else:
        out.append(pa(f"M {cx-11:.1f} 68 h 22 l -1 6 q -10 3 -20 0 z", fill=bottom))
    # neck + head (hair_back first, then head disc so caps sit behind the face)
    out.append(rr(cx - 4.0, 44, 8.0, 8, 3.4, skin, sw=0))
    out.append(hair_back(cfg))
    out.append(ci(cx, 30, 20, fill=skin))
    # ears
    out += [ci(cx - 19.2, 32, 3.0, fill=skin, sw=SW * 0.85),
            ci(cx + 19.2, 32, 3.0, fill=skin, sw=SW * 0.85)]
    out.append(face(cx, 29, 20, expr, cfg.get("eye", INK)))
    out.append(hair_front(cfg))
    # accessories
    if cfg.get("glasses"):
        out += [ci(cx - 6.4, 30, 5.2, fill="#EAF6FF", sw=SW * 0.7, extra='fill-opacity="0.45"'),
                ci(cx + 6.4, 30, 5.2, fill="#EAF6FF", sw=SW * 0.7, extra='fill-opacity="0.45"'),
                ln(cx - 1.4, 30, cx + 1.4, 30, sw=SW * 0.7)]
    if cfg.get("cap"):
        out.append(pa(f"M {cx-21:.1f} 20 q 0 -16 21 -16 q 21 0 21 16 z", fill=cfg["cap"]))
        out.append(pa(f"M {cx+4:.1f} 20 q 16 0 20 6 q -12 3 -20 0 z", fill=_darken(cfg["cap"], .85)))
    if cfg.get("apron"):
        out.append(pa(f"M {cx-8:.1f} 56 h 16 l 2 14 q -10 3 -20 0 z", fill="#FFFFFF"))
        out.append(ln(cx - 8, 56, cx - 3, 52, sw=SW * 0.7))
        out.append(ln(cx + 8, 56, cx + 3, 52, sw=SW * 0.7))
    return "".join(out)


CHARACTERS = [
    dict(id="mia", name="Mia", kind="kid", skin=SKIN[0], hair=HAIR[0], hair_style="buns",
         top=PAL["pink"], bottom=PAL["lilac"], eye=EYE[1], skirt=True,
         tags=("girl", "kid")),
    dict(id="leo", name="Leo", kind="kid", skin=SKIN[1], hair=HAIR[2], hair_style="short",
         top=PAL["sky"], bottom=PAL["sky_d"], eye=EYE[0], tags=("boy", "kid")),
    dict(id="sora", name="Sora", kind="teen", skin=SKIN[2], hair=HAIR[0], hair_style="bob",
         top=PAL["mint"], bottom=PAL["teal"], eye=EYE[2], skirt=True,
         tags=("girl", "teen")),
    dict(id="kai", name="Kai", kind="teen", skin=SKIN[3], hair=HAIR[1], hair_style="curly",
         top=PAL["grape"], bottom=INK, eye=EYE[4], tags=("boy", "teen")),
    dict(id="nana", name="Nana", kind="adult", skin=SKIN[1], hair=HAIR[3], hair_style="long",
         top=PAL["lemon"], bottom=PAL["coral"], eye=EYE[3], skirt=True,
         tags=("woman", "adult", "parent")),
    dict(id="tom", name="Tom", kind="adult", skin=SKIN[4], hair=HAIR[1], hair_style="buzz",
         top=PAL["teal"], bottom=INK, eye=EYE[0], apron=True,
         tags=("man", "adult", "parent", "chef")),
    dict(id="gran", name="Gran", kind="senior", skin=SKIN[0], hair="#D9DDE6", hair_style="curly",
         top=PAL["lilac"], bottom=PAL["lilac_d"], eye=EYE[0], glasses=True, skirt=True,
         tags=("senior", "grandparent")),
    dict(id="doc", name="Dr. Rei", kind="adult", skin=SKIN[2], hair=HAIR[5], hair_style="ponytail",
         top="#FFFFFF", bottom=PAL["sky_d"], eye=EYE[2], tags=("doctor", "adult")),
    dict(id="baby", name="Baby Bo", kind="baby", skin=SKIN[0], hair=HAIR[2],
         hair_style="curl_baby", top=PAL["pink"], bottom=PAL["cream"], eye=EYE[0],
         tags=("baby",)),
]

EXPRESSIONS = ["happy", "sad", "angry", "surprised", "laughing", "crying", "sleeping",
               "confused", "excited", "scared", "blinking", "talking", "wink", "love"]


def character_assets():
    out = []
    for c in CHARACTERS:
        for e in EXPRESSIONS:
            out.append(Asset(
                id=f"char_{c['id']}_{e}",
                category="characters",
                name=f"{c['name']} — {e}",
                draw=(lambda cc=c, ee=e: body(cc, ee)),
                w=CW, h=CH,
                tags=tuple(dict.fromkeys(c["tags"] + (e,))),
            ))
    return out


# ------------------------------------------------------------------ outfits (flat)
def _top_tee(c1, c2=None):
    def d():
        return "".join([
            pa("M 30 30 q 20 -8 40 0 l 6 8 -8 6 -2 -4 v 30 q -16 5 -32 0 v -30 l -2 4 -8 -6 z",
               fill=c1),
            shade("M 34 34 q 16 -5 32 0 v 23 q -16 4 -32 0 z", opacity=.10),
        ])
    return d


def _hoodie(c1):
    def d():
        return "".join([
            pa("M 28 28 q 22 -8 44 0 l 8 12 -9 6 -2 -5 v 32 q -19 5 -38 0 v -32 l -2 5 -9 -6 z",
               fill=c1),
            pa("M 38 26 q 12 -6 24 0 q -4 10 -12 10 q -8 0 -12 -10 z", fill=_darken(c1, .82)),
            ln(44, 40, 44, 58, sw=SW * 0.7), ln(56, 40, 56, 58, sw=SW * 0.7),
            ci(44, 59, 2.0, fill=PAL["white"]), ci(56, 59, 2.0, fill=PAL["white"]),
            rr(40, 60, 20, 10, 4, _darken(c1, .9), sw=SW * 0.8),
        ])
    return d


def _dress(c1):
    def d():
        return "".join([
            pa("M 36 24 q 14 -6 28 0 l 4 10 -6 4 v 6 l 14 34 q -24 8 -52 0 l 14 -34 v -6 l -6 -4 z",
               fill=c1),
            shade("M 40 28 q 10 -4 20 0 l 2 8 h -24 z", opacity=.14),
            pa("M 36 60 q 14 5 28 0", sw=SW * 0.7),
        ])
    return d


def _skirt(c1):
    def d():
        return "".join([
            rr(32, 30, 36, 12, 4, _darken(c1, .9)),
            pa("M 30 42 h 40 l 8 34 q -28 8 -56 0 z", fill=c1),
            "".join(ln(38 + i * 8, 46, 34 + i * 8, 72, sw=SW * 0.5) for i in range(4)),
        ])
    return d


def _jeans(c1):
    def d():
        return "".join([
            pa("M 30 18 h 40 v 14 l -4 56 h -12 l -4 -34 -4 34 h -12 l -4 -56 z", fill=c1),
            rr(30, 18, 40, 8, 3, _darken(c1, .85), sw=SW * 0.8),
            ln(50, 26, 50, 40, sw=SW * 0.8),
            pa("M 34 30 q 6 4 10 0", sw=SW * 0.6), pa("M 56 30 q 6 4 10 0", sw=SW * 0.6),
        ])
    return d


def _shorts(c1):
    def d():
        return "".join([
            pa("M 28 28 h 44 l 2 12 -6 26 h -12 l -2 -22 -4 0 -2 22 h -12 l -6 -26 z", fill=c1),
            rr(28, 28, 44, 8, 3, _darken(c1, .88), sw=SW * 0.8),
        ])
    return d


def _jacket(c1):
    def d():
        return "".join([
            pa("M 26 26 q 24 -8 48 0 l 8 14 -10 6 -2 -6 v 34 q -20 5 -40 0 v -34 l -2 6 -10 -6 z",
               fill=c1),
            pa("M 50 30 v 46", sw=SW * 0.8),
            ln(44, 30, 50, 40, sw=SW * 0.7), ln(56, 30, 50, 40, sw=SW * 0.7),
            ci(46, 46, 1.8, fill=PAL["sun"]), ci(46, 54, 1.8, fill=PAL["sun"]),
        ])
    return d


def _coat(c1):
    def d():
        return "".join([
            pa("M 26 24 q 24 -8 48 0 l 8 16 -10 6 -2 -6 v 40 q -20 6 -40 0 v -40 l -2 6 -10 -6 z",
               fill=c1),
            pa("M 50 28 v 50", sw=SW * 0.8),
            ln(42, 26, 50, 38, sw=SW * 0.7), ln(58, 26, 50, 38, sw=SW * 0.7),
            rr(40, 56, 20, 8, 2, _darken(c1, .9), sw=SW * 0.7),
        ])
    return d


def _shoe(kind, c1):
    def d():
        if kind == "sneaker":
            return "".join([
                pa("M 20 54 q 4 -12 16 -12 q 10 0 14 8 l 20 6 q 10 2 10 10 h -60 z", fill=c1),
                pa("M 20 66 h 60 q 2 6 -4 6 h -52 q -6 0 -4 -6 z", fill=PAL["white"]),
                "".join(ln(34 + i * 8, 50, 38 + i * 8, 60, sw=SW * 0.6) for i in range(3)),
            ])
        if kind == "boot":
            return "".join([
                pa("M 30 24 h 22 v 26 l 12 10 q 6 6 0 12 h -34 z", fill=c1),
                pa("M 30 24 h 22 v 6 h -22 z", fill=_darken(c1, .8)),
                rr(28, 60, 40, 10, 4, _darken(c1, .75)),
            ])
        return "".join([
            pa("M 24 48 q 8 -8 20 -4 l 22 8 q 8 4 8 12 h -52 q -4 -8 2 -16 z", fill=c1),
            rr(22, 62, 54, 6, 3, PAL["white"], sw=SW * 0.8),
        ])
    return d


def _sock(c1):
    def d():
        return "".join([
            # tube + ankle + foot, one silhouette, toe to the right
            pa("M 32 28 h 26 v 30 q 0 6 6 8 l 18 7 q 6 3 6 9 "
               "q 0 6 -7 6 h -33 q -16 0 -16 -16 z", fill=c1),
            rr(30, 20, 30, 10, 4, _darken(c1, .86)),
            *[ln(34 + i * 5, 22, 34 + i * 5, 28, sw=SW * 0.5,
                 stroke=_darken(c1, .62)) for i in range(6)],
            # toe cap + heel patch
            pa("M 66 66 q 16 5 16 13 q 0 6 -7 6 h -9 z", fill=PAL["white"], sw=0),
            pa("M 32 62 q 12 2 12 12 q 0 8 -12 8 z", fill=_darken(c1, .92), sw=0),
        ])
    return d


def _hat(kind, c1):
    def d():
        if kind == "beanie":
            return "".join([
                pa("M 24 52 q 0 -30 26 -30 q 26 0 26 30 z", fill=c1),
                rr(22, 50, 56, 10, 5, _darken(c1, .85)),
                ci(50, 20, 5.2, fill=PAL["white"], sw=SW * 0.8),
            ])
        if kind == "cap":
            return "".join([
                pa("M 26 50 q 0 -26 24 -26 q 24 0 24 26 z", fill=c1),
                pa("M 74 50 q 14 2 14 10 q -16 4 -24 0 z", fill=_darken(c1, .8)),
            ])
        return "".join([
            # brim
            el(50, 62, 40, 12, c1),
            el(50, 62, 40, 12, "none", sw=SW),
            # crown
            pa("M 30 60 q 0 -34 20 -34 q 20 0 20 34 z", fill=c1),
            # ribbon
            pa("M 30 54 q 20 7 40 0 l 0 -8 q -20 6 -40 0 z", fill=PAL["pink_d"], sw=SW * 0.7),
            # weave hint
            pa("M 34 44 q 16 6 32 0", fill="none", sw=SW * 0.5,
               stroke=_darken(c1, .82)),
        ])
    return d


def _glasses(kind):
    def d():
        f = "#7C5CFF" if kind == "sun" else INK
        fill = "#2E2440" if kind == "sun" else "#EAF6FF"
        op = 'fill-opacity="0.90"' if kind == "sun" else 'fill-opacity="0.45"'
        return "".join([
            rr(16, 40, 28, 20, 8, fill, sw=SW, extra=op),
            rr(56, 40, 28, 20, 8, fill, sw=SW, extra=op),
            ln(44, 48, 56, 48, sw=SW * 0.8),
            ln(16, 45, 6, 40, sw=SW * 0.8), ln(84, 45, 94, 40, sw=SW * 0.8),
        ])
    return d


def _bag(kind, c1):
    def d():
        if kind == "backpack":
            return "".join([
                rr(24, 30, 52, 52, 12, c1),
                rr(34, 22, 32, 14, 7, _darken(c1, .85)),
                rr(32, 50, 36, 20, 6, _darken(c1, .92), sw=SW * 0.8),
                ci(50, 60, 2.4, fill=PAL["sun"]),
            ])
        if kind == "handbag":
            return "".join([
                pa("M 34 44 q 0 -18 16 -18 q 16 0 16 18", fill="none", sw=SW * 1.1),
                rr(22, 44, 56, 34, 8, c1),
                rr(22, 56, 56, 6, 2, _darken(c1, .88), sw=SW * 0.7),
                ci(50, 63, 3.4, fill=PAL["sun"]),
            ])
        return "".join([
            rr(20, 46, 60, 32, 6, c1),
            ln(34, 46, 34, 38, sw=SW * 1.1), ln(66, 46, 66, 38, sw=SW * 1.1),
            ln(34, 38, 66, 38, sw=SW * 1.1),
            "".join(ln(30 + i * 8, 50, 30 + i * 8, 74, sw=SW * 0.5) for i in range(6)),
        ])
    return d


def _jewellery(kind):
    def d():
        if kind == "necklace":
            return "".join([
                pa("M 22 30 q 28 34 56 0", fill="none", sw=SW * 0.9, stroke="#E0B44A"),
                ci(50, 62, 7.4, fill=PAL["pink_d"]),
                ci(47, 59, 2.2, fill="#FFFFFF", sw=0),
            ])
        if kind == "earrings":
            return "".join([
                ci(34, 34, 6.0, fill="#FFD966"), ci(66, 34, 6.0, fill="#FFD966"),
                ci(34, 50, 4.4, fill=PAL["pink"]), ci(66, 50, 4.4, fill=PAL["pink"]),
            ])
        if kind == "watch":
            return "".join([
                rr(40, 20, 20, 24, 5, INK), rr(40, 62, 20, 24, 5, INK),
                ci(50, 53, 15, fill=PAL["metal"]),
                ci(50, 53, 11.5, fill=PAL["white"]),
                ln(50, 53, 50, 46, sw=SW * 0.8), ln(50, 53, 56, 55, sw=SW * 0.8),
            ])
        return "".join([
            rr(20, 34, 60, 26, 13, PAL["pink"]),
            ci(24, 47, 5, PAL["coral"]),
            pa("M 40 40 q 10 6 0 12", sw=SW * 0.6),
        ])
    return d


def _hairacc(kind):
    def d():
        if kind == "bow":
            return "".join([
                pa("M 50 52 q -22 -18 -26 -2 q -2 12 14 10 z", fill=PAL["pink"]),
                pa("M 50 52 q 22 -18 26 -2 q 2 12 -14 10 z", fill=PAL["pink"]),
                ci(50, 51, 5, fill=PAL["pink_d"]),
            ])
        return "".join([
            # band: an arc that reads as something worn on the head
            pa("M 20 66 q 0 -44 30 -44 q 30 0 30 44", fill="none", sw=SW * 2.6,
               stroke=PAL["lemon"]),
            pa("M 20 66 q 0 -44 30 -44 q 30 0 30 44", fill="none", sw=SW * 0.9),
            # little bow on top
            pa("M 50 20 q -12 -10 -15 0 q -2 8 8 6 z", fill=PAL["pink"]),
            pa("M 50 20 q 12 -10 15 0 q 2 8 -8 6 z", fill=PAL["pink"]),
            ci(50, 22, 4, PAL["pink_d"]),
        ])
    return d


def _sunnies():
    return _glasses("sun")


def _headphones():
    def d():
        return "".join([
            pa("M 22 58 q 0 -34 28 -34 q 28 0 28 34", fill="none", sw=SW * 2.0),
            rr(12, 48, 18, 34, 8, PAL["grape"]),
            rr(70, 48, 18, 34, 8, PAL["grape"]),
            rr(16, 54, 10, 22, 5, INK, sw=SW * 0.7),
            rr(74, 54, 10, 22, 5, INK, sw=SW * 0.7),
        ])
    return d


def clothing_assets():
    rows = [
        ("tee_white", "T-shirt — white", _top_tee(PAL["white"]), ("shirt", "basic")),
        ("tee_pink", "T-shirt — pink", _top_tee(PAL["pink"]), ("shirt", "pink")),
        ("hoodie_lilac", "Hoodie — lilac", _hoodie(PAL["lilac"]), ("hoodie",)),
        ("hoodie_mint", "Hoodie — mint", _hoodie(PAL["mint"]), ("hoodie",)),
        ("dress_sun", "Dress — sunny", _dress(PAL["lemon"]), ("dress",)),
        ("dress_sky", "Dress — sky", _dress(PAL["sky"]), ("dress",)),
        ("skirt_plaid", "Skirt", _skirt(PAL["coral"]), ("skirt",)),
        ("jeans", "Jeans", _jeans("#5B7BB5"), ("pants",)),
        ("shorts_denim", "Shorts", _shorts("#7C9BD4"), ("shorts",)),
        ("jacket_bomber", "Jacket — bomber", _jacket(PAL["teal"]), ("jacket",)),
        ("coat_wool", "Coat — wool", _coat(PAL["cream"]), ("coat",)),
        ("sneaker_mint", "Sneakers — mint", _shoe("sneaker", PAL["mint"]), ("shoes",)),
        ("boots_coral", "Boots — coral", _shoe("boot", PAL["coral"]), ("shoes",)),
        ("shoes_flat", "Flats", _shoe("flat", PAL["lilac"]), ("shoes",)),
        ("socks_striped", "Socks", _sock(PAL["lemon"]), ("socks",)),
        ("hat_beanie", "Beanie", _hat("beanie", PAL["pink"]), ("hat",)),
        ("cap_sky", "Cap", _hat("cap", PAL["sky"]), ("hat",)),
        ("hat_sun", "Sun hat", _hat("sun", PAL["lemon"]), ("hat", "summer")),
        ("glasses_round", "Glasses", _glasses("round"), ("accessory",)),
        ("sunglasses", "Sunglasses", _sunnies(), ("accessory", "summer")),
        ("backpack_sky", "Backpack", _bag("backpack", PAL["sky"]), ("bag", "school")),
        ("handbag_pink", "Handbag", _bag("handbag", PAL["pink"]), ("bag",)),
        ("tote", "Tote bag", _bag("tote", PAL["cream"]), ("bag", "shopping")),
        ("necklace", "Necklace", _jewellery("necklace"), ("jewellery",)),
        ("earrings", "Earrings", _jewellery("earrings"), ("jewellery",)),
        ("watch", "Watch", _jewellery("watch"), ("jewellery", "tech")),
        ("bow", "Hair bow", _hairacc("bow"), ("hair", "accessory")),
        ("headband", "Headband", _hairacc("headband"), ("hair", "accessory")),
        ("headphones_grape", "Headphones", _headphones(), ("tech", "audio")),
    ]
    return [Asset(i, "clothing", n, d, 100, 100, t) for i, n, d, t in rows]
