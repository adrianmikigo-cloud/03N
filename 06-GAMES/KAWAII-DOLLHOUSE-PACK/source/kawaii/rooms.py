"""Rooms & outdoor environments — 160×90 scenes drawn with the shared style."""
from __future__ import annotations

from .style import (PAL, INK, SW, ci, el, g, ground, ln, pa, rr, shade, doc, Asset)

W, H = 160, 90
RSW = 2.3


def _r(x, y, w, h, r=4, fill="none", sw=RSW, extra=""):
    return rr(x, y, w, h, r, fill, sw, INK, extra)


def _c(cx, cy, r, fill="none", sw=RSW, extra=""):
    return ci(cx, cy, r, fill, sw, INK, extra)


def _p(d, fill="none", sw=RSW, extra="", stroke=INK):
    return pa(d, fill, sw, stroke, extra)


def _l(x1, y1, x2, y2, sw=RSW, stroke=INK):
    return ln(x1, y1, x2, y2, stroke, sw)


def scene(wall, floor, items, floor_y=58, accent=None):
    """Common shell: back wall, floor, baseboard, soft light patch."""
    a = accent or wall
    out = [
        f'<rect x="0" y="0" width="{W}" height="{H}" fill="{wall}"/>',
        # subtle wall shading at top
        f'<rect x="0" y="0" width="{W}" height="{floor_y}" fill="#FFFFFF" opacity="0.10"/>',
        f'<rect x="0" y="{floor_y}" width="{W}" height="{H-floor_y}" fill="{floor}"/>',
        f'<rect x="0" y="{floor_y-1.2}" width="{W}" height="2.4" fill="{INK}" opacity="0.55"/>',
        # floor boards
        "".join(_l(14 + i * 30, floor_y + 1, 14 + i * 30 + 8, H, sw=1.0, stroke="#FFFFFF")
                for i in range(6)),
        # light pool on floor
        f'<ellipse cx="80" cy="{floor_y+18}" rx="52" ry="10" fill="#FFFFFF" opacity="0.16"/>',
    ]
    out.extend(items)
    return "".join(out)


def window(x, y, w, h, curtain=None, night=False):
    sky = "#2B3A67" if night else PAL["sky"]
    out = [_r(x - 3, y - 3, w + 6, h + 6, 4, PAL["white"]),
           _r(x, y, w, h, 2, sky, sw=RSW * 0.9)]
    if night:
        out += [_c(x + w * 0.72, y + h * 0.3, 3.4, PAL["lemon"], sw=1.2)]
        out += [_c(x + w * 0.25, y + h * 0.3, 1.2, "#FFFFFF", sw=0),
                _c(x + w * 0.45, y + h * 0.6, 1.0, "#FFFFFF", sw=0)]
    else:
        out += [_c(x + w * 0.74, y + h * 0.28, 4.2, PAL["lemon"], sw=1.2)]
        out += [_p(f"M {x+4:.1f} {y+h*0.72:.1f} q 10 -6 20 0 q 10 6 20 0",
                   fill="none", sw=1.6)]
        out += [f'<path d="M {x+5:.1f} {y+h*0.74:.1f} q 10 -6 20 0 q 10 6 20 0 v {h*0.24:.1f} h -40 z" fill="{PAL["mint"]}" opacity="0.5" stroke="none"/>']
    out += [_l(x + w / 2, y, x + w / 2, y + h, sw=RSW * 0.8),
            _l(x, y + h / 2, x + w, y + h / 2, sw=RSW * 0.8)]
    if curtain:
        out += [_p(f"M {x-4:.1f} {y-6:.1f} q 6 22 0 44 h -6 v -44 z", fill=curtain, sw=RSW * 0.8),
                _p(f"M {x+w+4:.1f} {y-6:.1f} q -6 22 0 44 h 6 v -44 z", fill=curtain, sw=RSW * 0.8)]
    return "".join(out)


def bed(x, y, w, h, frame, duvet, pillow="#FFFFFF", head=None):
    by = y + h * 0.30
    return "".join([
        _l(x + 5, y + h - 1, x + 5, y + h + 4), _l(x + w - 5, y + h - 1, x + w - 5, y + h + 4),
        _r(x, by, w, h - h * 0.30, 5, frame),
        # mattress block
        _r(x + 2.5, y + h * 0.08, w - 5, h * 0.40, 5, PAL["cream"]),
        # pillow
        _r(x + 5, y + h * 0.11, w * 0.26, h * 0.22, 3.4, pillow, sw=RSW * 0.85),
        # duvet: full width band overlapping mattress, drawn AFTER so it reads
        _r(x + 3.5, y + h * 0.34, w - 7, h * 0.26, 5, duvet),
        shade(f"M {x+3.5:.1f} {y+h*0.50:.1f} h {w-7:.1f} v {h*0.10:.1f} h -{w-7:.1f} z", opacity=.13),
        # headboard
        _r(x - 1, y + h * 0.02, w + 2, h * 0.16, 4, PAL["wood"] if head is None else head, sw=RSW),
    ])


def sofa(x, y, w, h, body, cushion):
    return "".join([
        _r(x, y + 4, w, h - 10, 6, body),
        _r(x - 2, y + h * 0.30, 8, h * 0.62, 4, body),
        _r(x + w - 6, y + h * 0.30, 8, h * 0.62, 4, body),
        _r(x + 6, y + h * 0.34, w * 0.42, h * 0.30, 4, cushion),
        _r(x + w * 0.52, y + h * 0.34, w * 0.42, h * 0.30, 4, cushion),
        _l(x + 5, y + h, x + 5, y + h + 3), _l(x + w - 5, y + h, x + w - 5, y + h + 3),
    ])


def plant(x, y, s=1.0, pot=None):
    pot = pot or PAL["peach"]
    return g([
        _p(f"M {x-7:.1f} {y:.1f} h 14 l -2 11 h -10 z", fill=pot, sw=RSW),
        _p(f"M {x:.1f} {y:.1f} q -1 -14 -12 -18 q 8 -2 12 8", fill=PAL["grass"], sw=RSW),
        _p(f"M {x:.1f} {y:.1f} q 2 -16 12 -20 q -7 -1 -12 10", fill=PAL["grass_d"], sw=RSW),
        _p(f"M {x:.1f} {y:.1f} q 0 -18 0 -24", fill="none", sw=RSW * 0.8),
    ])


def lamp_floor(x, y, h=26, shade_c=PAL["lemon"]):
    return "".join([
        _p(f"M {x-6:.1f} {y:.1f} h 12 l -2 -8 h -8 z", fill=shade_c),
        _l(x, y - 8, x, y - h, sw=RSW * 1.2),
        _l(x - 6, y, x + 6, y, sw=RSW * 1.2),
    ])


def wall_art(x, y, w, h, fill, motif="sun"):
    out = [_r(x, y, w, h, 3, fill, sw=RSW * 0.9)]
    if motif == "sun":
        out.append(_c(x + w / 2, y + h / 2, min(w, h) * 0.22, PAL["sun"], sw=1.2))
    elif motif == "wave":
        out.append(_p(f"M {x+4:.1f} {y+h*0.62:.1f} q {w*0.2:.1f} -8 {w*0.4:.1f} 0 q {w*0.2:.1f} 8 {w*0.4:.1f} 0",
                      sw=1.6, stroke=PAL["sky_d"]))
    elif motif == "heart":
        s = min(w, h) * 0.26
        out.append(_p(f"M {x+w/2:.1f} {y+h/2+s*0.7:.1f} C {x+w/2-s*1.6:.1f} {y+h/2-s*0.4:.1f} "
                      f"{x+w/2-s*0.4:.1f} {y+h/2-s*1.4:.1f} {x+w/2:.1f} {y+h/2-s*0.2:.1f} "
                      f"C {x+w/2+s*0.4:.1f} {y+h/2-s*1.4:.1f} {x+w/2+s*1.6:.1f} {y+h/2-s*0.4:.1f} "
                      f"{x+w/2:.1f} {y+h/2+s*0.7:.1f} Z", fill=PAL["coral"], sw=1.4))
    return "".join(out)


def rug(x, y, w, h, c1, c2):
    return "".join([
        el(x + w / 2, y, w / 2, h, fill=c1, sw=RSW),
        el(x + w / 2, y, w / 2 * 0.62, h * 0.62, fill=c2, sw=RSW * 0.7),
    ])


def counter(x, y, w, h, top=PAL["white"], body=PAL["mint"]):
    return "".join([
        _r(x, y, w, h, 4, body),
        _r(x - 2, y - 3, w + 4, 6, 2.5, top),
        _l(x + 2, y + h * 0.55, x + w - 2, y + h * 0.55, sw=1.4),
        _c(x + w * 0.22, y + h * 0.28, 1.6, PAL["metal"], sw=1.0),
    ])


def shelf(x, y, w, h, body=PAL["wood"], rows=3):
    out = [_r(x, y, w, h, 3, body)]
    for i in range(1, rows):
        out.append(_l(x, y + h * i / rows, x + w, y + h * i / rows, sw=RSW * 0.8))
    colours = [PAL["pink"], PAL["sky"], PAL["lemon"], PAL["mint"], PAL["lilac"]]
    for i in range(rows):
        for j in range(4):
            bw = w / 7.5
            out.append(_r(x + 3 + j * (w - 6) / 4, y + h * i / rows + h / rows * 0.35,
                          bw, h / rows * 0.45, 1.6, colours[(i * 4 + j) % 5], sw=1.0))
    return "".join(out)


def clock(x, y, r=6):
    return "".join([_c(x, y, r, PAL["white"]), _l(x, y, x, y - r * 0.6, sw=1.4),
                    _l(x, y, x + r * 0.45, y + r * 0.15, sw=1.4)])


# ------------------------------------------------------------------ rooms
def _bedroom(wall, floor, duvet, accent, art="heart", night=False):
    items = [
        window(16, 12, 34, 24, curtain=accent, night=night),
        wall_art(102, 12, 30, 24, PAL["cream"], art),
        bed(34, 40, 66, 28, PAL["wood"], duvet),
        _r(12, 48, 18, 18, 3, PAL["cream"]), _c(21, 57, 2.4, PAL["sun"], sw=1.2),
        _l(12, 54, 30, 54, sw=1.4),
        plant(140, 70, pot=PAL["peach"]),
        lamp_floor(120, 64, 22),
        rug(80, 78, 58, 8, PAL["pink"], PAL["cream"]),
    ]
    return scene(wall, floor, items)


def r_bedroom_modern():
    return _bedroom("#EAF4FF", PAL["wood"], PAL["sky"], PAL["sky"], "sun")


def r_bedroom_kids():
    return scene("#FFF0F6", "#F7D9C4", [
        window(20, 12, 30, 22, curtain=PAL["pink"]),
        _p("M 96 34 l 10 -16 l 10 16 z", fill=PAL["sun"], sw=RSW),
        wall_art(120, 12, 26, 22, PAL["mint"], "heart"),
        bed(30, 42, 60, 26, PAL["pink_d"], PAL["pink"], head=None),
        _r(14, 50, 14, 16, 3, PAL["lemon"]),
        _c(21, 58, 2.0, INK, sw=1.0),
        plant(146, 70, pot=PAL["sky"]),
        rug(84, 78, 50, 8, PAL["lemon"], PAL["cream"]),
        "".join(_c(112 + i * 10, 74, 2.6, PAL["coral"], sw=1.2) for i in range(4)),
    ])


def r_bedroom_luxury():
    return scene("#F3EEFF", "#D9C7B8", [
        window(18, 10, 38, 26, curtain=PAL["lilac"], night=True),
        _r(92, 12, 44, 5, 2.5, PAL["sun"]),
        _p("M 92 14 h 44", sw=0),
        bed(38, 38, 72, 30, PAL["lilac_d"], PAL["lilac"], pillow="#FFF6E5"),
        _r(12, 46, 20, 20, 3, PAL["cream"]),
        plant(142, 68, pot=PAL["sun"]),
        rug(76, 78, 66, 8, PAL["lilac"], "#FFF6E5"),
        _c(124, 30, 3.2, PAL["sun"], sw=1.2),
    ])


def r_living():
    return scene("#E9F7F1", PAL["wood"], [
        window(14, 12, 36, 26, curtain=PAL["mint"]),
        wall_art(94, 11, 32, 24, PAL["cream"], "wave"),
        wall_art(128, 14, 24, 20, PAL["pink"], "sun"),
        sofa(30, 44, 74, 28, PAL["mint_d"], PAL["white"]),
        _r(78, 68, 34, 8, 3, PAL["wood_d"]),
        _r(84, 74, 22, 6, 2, PAL["wood"]),
        plant(134, 69, pot=PAL["peach"]),
        rug(66, 80, 66, 7, PAL["sky"], PAL["cream"]),
        lamp_floor(16, 68, 24),
    ])


def r_kitchen_modern():
    return scene("#FFF7EC", "#D9C7B8", [
        window(96, 10, 34, 22),
        _r(10, 24, 42, 12, 3, PAL["wood"]),
        "".join(_r(12 + i * 8, 18, 5, 7, 1.6, PAL["sky"], sw=1.2) for i in range(5)),
        counter(12, 46, 62, 26, PAL["white"], PAL["mint"]),
        _r(22, 40, 18, 6, 2, PAL["metal"]),
        _c(28, 43, 1.8, PAL["coral"], sw=1.0),
        _r(128, 34, 22, 38, 4, PAL["white"]),
        _l(128, 44, 150, 44, sw=1.4),
        _l(128, 56, 150, 56, sw=1.4),
        _l(134, 34, 134, 44, sw=1.2),
        _l(134, 44, 134, 56, sw=1.2),
        rug(30, 80, 40, 6, PAL["mint"], PAL["cream"]),
        plant(88, 68, pot=PAL["mint"]),
    ])


def r_bathroom():
    return scene("#E8F7FF", "#CFE8EE", [
        _c(142, 22, 5, PAL["metal"], sw=1.6),
        _r(12, 18, 26, 18, 3, PAL["glass"]),
        _r(14, 20, 10, 6, 2, PAL["sky"], sw=1.2),
        # bathtub
        _r(20, 46, 54, 22, 8, PAL["white"]),
        _r(26, 50, 42, 10, 5, PAL["sky"]),
        _l(44, 46, 44, 40, sw=2.0), _p("M 44 40 q 8 0 8 6", sw=1.6),
        # sink
        _r(92, 40, 30, 12, 5, PAL["white"]),
        _c(107, 52, 3, PAL["white"], sw=1.2),
        _l(107, 40, 107, 34, sw=2.0),
        _r(96, 54, 22, 20, 3, PAL["mint"]),
        # towels
        "".join(_r(134, 44 + i * 9, 14, 7, 2, PAL["pink"] if i % 2 == 0 else PAL["lemon"], sw=1.2)
                for i in range(3)),
        rug(56, 82, 34, 5, PAL["sky"], PAL["cream"]),
    ])


def r_gaming():
    return scene("#241E3B", "#1B1730", [
        _r(24, 12, 74, 30, 4, "#3B2F63"),
        _r(27, 15, 68, 24, 2, "#4FD1C5"),
        _p("M 40 30 l 12 -10 l 8 8 l 14 -12", stroke="#FFF6E5", sw=2.0),
        _c(96, 20, 2, PAL["lemon"], sw=0),
        _r(110, 14, 30, 8, 3, PAL["grape"]),
        _r(40, 60, 62, 14, 5, "#3B2F63"),
        _r(46, 48, 50, 14, 6, "#4B3D7A"),
        "".join(_c(58 + i * 9, 55, 1.8, PAL["sky"], sw=0) for i in range(5)),
        _r(128, 48, 16, 24, 4, "#3B2F63"),
        _c(136, 58, 4, PAL["pink"], sw=1.2),
        rug(50, 80, 56, 6, PAL["grape"], "#3B2F63"),
    ])


def r_study():
    return scene("#FBF3E4", PAL["wood"], [
        window(106, 10, 34, 24, curtain=PAL["lemon"]),
        shelf(12, 12, 34, 40, PAL["wood"], 3),
        _r(52, 42, 58, 8, 3, PAL["wood_d"]),
        _r(58, 50, 6, 20, 2, PAL["wood_d"]),
        _r(98, 50, 6, 20, 2, PAL["wood_d"]),
        _r(66, 34, 12, 8, 2, PAL["white"]),
        _l(80, 34, 88, 34, sw=2.2),
        _r(76, 60, 22, 12, 4, PAL["lilac"]),
        _l(82, 72, 82, 76), _l(94, 72, 94, 76),
        plant(138, 68, pot=PAL["coral"]),
        rug(58, 82, 46, 5, PAL["mint"], PAL["cream"]),
    ])


def r_classroom():
    return scene("#EAF6FF", "#E4D3BC", [
        _r(12, 12, 62, 26, 3, "#3E6B4F"),
        _p("M 22 26 h 28 M 22 32 h 20", stroke="#FFFFFF", sw=2.0),
        _r(110, 12, 34, 22, 3, PAL["cream"]),
        _r(114, 16, 26, 14, 2, PAL["sky"], sw=1.2),
        "".join(_r(18 + i * 34, 58, 26, 6, 2, PAL["wood"]) for i in range(4)),
        "".join(_r(20 + i * 34, 64, 4, 12, 1.6, PAL["wood_d"]) for i in range(4)),
        "".join(_r(38 + i * 34, 64, 4, 12, 1.6, PAL["wood_d"]) for i in range(4)),
        clock(146, 44, 5),
    ])


def r_hospital():
    return scene("#EFFAFF", "#D8E9F0", [
        window(18, 10, 30, 20),
        _r(64, 16, 30, 16, 3, PAL["white"]),
        _p("M 72 24 h 14 M 79 17 v 14", stroke=PAL["coral"], sw=3.0),
        bed(30, 44, 62, 26, PAL["metal_d"], PAL["sky"], pillow="#FFFFFF"),
        _r(104, 40, 8, 30, 3, PAL["metal"]),
        _c(108, 36, 3, PAL["coral"], sw=1.2),
        _r(120, 52, 26, 18, 3, PAL["white"]),
        _l(133, 52, 133, 70, sw=1.4),
        plant(148, 70, pot=PAL["mint"]),
    ])


def r_salon_hair():
    return scene("#FDF0F7", "#E7D2C4", [
        _r(12, 14, 20, 34, 6, PAL["glass"]),
        _l(22, 14, 22, 48, sw=1.4),
        _c(30, 24, 2, PAL["sun"], sw=1.0),
        _r(48, 16, 18, 10, 3, PAL["pink"]),
        _r(70, 16, 18, 10, 3, PAL["mint"]),
        _r(124, 14, 22, 20, 3, PAL["white"]),
        _c(135, 24, 5, PAL["sky"], sw=1.4),
        # chair + mirror
        _c(46, 50, 9, PAL["lilac"]),
        _r(38, 56, 16, 12, 4, PAL["lilac_d"]),
        _l(46, 68, 46, 74, sw=2.2),
        _l(38, 74, 54, 74, sw=2.2),
        _c(96, 40, 14, PAL["white"]),
        _c(96, 40, 11, PAL["sky"], sw=1.2),
        # trolley
        _r(120, 52, 22, 16, 3, PAL["white"]),
        _c(126, 58, 2, PAL["pink"], sw=1.0),
        _c(134, 58, 2, PAL["mint"], sw=1.0),
        _l(124, 68, 124, 74, sw=1.8), _l(138, 68, 138, 74, sw=1.8),
        rug(84, 82, 40, 5, PAL["pink"], PAL["cream"]),
    ])


def r_cafe():
    return scene("#FFF3E6", PAL["wood_d"], [
        _r(14, 12, 34, 18, 3, PAL["cream"]),
        _p("M 20 24 q 6 -8 12 0 M 30 24 q 4 -6 8 0", stroke=PAL["wood_d"], sw=1.6),
        "".join(_c(16 + i * 12, 38, 3.4, PAL["lemon"] if i % 2 else PAL["coral"], sw=1.2)
                for i in range(8)),
        _r(76, 44, 34, 26, 4, PAL["wood"]),
        _l(76, 56, 110, 56, sw=1.4),
        _c(88, 50, 2.2, PAL["white"], sw=1.0),
        _c(98, 50, 2.2, PAL["pink"], sw=1.0),
        _r(120, 40, 26, 30, 4, PAL["cream"]),
        _r(124, 44, 18, 10, 2, PAL["sky"], sw=1.2),
        _c(133, 62, 3, PAL["mint"], sw=1.2),
        plant(150, 70, pot=PAL["mint"]),
        rug(74, 82, 44, 5, PAL["coral"], PAL["cream"]),
    ])


def r_supermarket():
    return scene("#EFFBF3", "#DCE6EA", [
        _r(10, 14, 60, 6, 3, PAL["metal_d"]),
        _r(66, 14, 30, 6, 3, PAL["metal_d"]),
        "".join(_r(14 + i * 22, 20, 18, 22, 3, PAL["white"]) for i in range(3)),
        "".join(_c(20 + i * 22, 28, 2.6, PAL["coral"], sw=1.0) for i in range(3)),
        "".join(_c(20 + i * 22, 34, 2.6, PAL["lemon"], sw=1.0) for i in range(3)),
        _r(96, 20, 18, 30, 3, PAL["glass"]),
        _c(105, 30, 3, PAL["sky"], sw=1.2),
        _r(122, 44, 28, 22, 4, PAL["white"]),
        _r(126, 48, 8, 8, 2, PAL["mint"], sw=1.0),
        _r(136, 48, 10, 8, 2, PAL["pink"], sw=1.0),
        _r(126, 58, 20, 5, 2, PAL["metal"], sw=1.0),
        rug(30, 82, 56, 5, PAL["mint"], PAL["cream"]),
    ])


def r_toyshop():
    return scene("#FFF6FB", "#E9D6C6", [
        _r(10, 12, 40, 28, 3, PAL["white"]),
        _r(14, 16, 16, 20, 3, PAL["pink"]),
        _r(34, 16, 14, 20, 3, PAL["sky"]),
        _c(46, 26, 3, PAL["lemon"], sw=1.2),
        _r(58, 14, 26, 26, 3, PAL["cream"]),
        _c(71, 28, 6, PAL["coral"], sw=1.6),
        _r(96, 16, 20, 24, 3, PAL["mint"]),
        # teddy on shelf
        _c(60, 46, 6, PAL["wood"]),
        _r(52, 50, 16, 14, 5, PAL["wood"]),
        "".join(_c(18 + i * 30, 62, 6, PAL["sun"], sw=1.4) for i in range(4)),
        _r(128, 46, 22, 20, 3, PAL["pink"]),
        rug(60, 82, 50, 5, PAL["lemon"], PAL["cream"]),
    ])


# ------------------------------------------------------------------ outdoor
def _sky(ground_c, top="#DDF2FF", bottom="#FFFFFF"):
    return [
        f'<rect width="{W}" height="{H}" fill="{top}"/>',
        f'<rect y="44" width="{W}" height="{H-44}" fill="{bottom}" opacity="0.5"/>',
        _c(132, 18, 9, PAL["sun"], sw=1.8),
        f'<ellipse cx="42" cy="17" rx="16" ry="7" fill="#FFFFFF" opacity="0.9"/>',
        f'<ellipse cx="52" cy="15" rx="10" ry="6" fill="#FFFFFF" opacity="0.9"/>',
        f'<rect x="0" y="60" width="{W}" height="{H-60}" fill="{ground_c}"/>',
        _p("M 0 60 q 20 -6 40 0 q 20 6 40 0 q 20 -6 40 0 q 20 6 40 0 v 6 H 0 z",
           fill=ground_c, sw=RSW),
    ]


def _outdoor(items, ground_c=PAL["grass"]):
    return "".join(_sky(ground_c) + items)


def o_garden():
    return _outdoor([
        _r(54, 34, 44, 26, 4, PAL["cream"]),
        _p("M 48 34 L 76 14 L 104 34 Z", fill=PAL["coral"]),
        _r(64, 44, 9, 9, 2, PAL["sky"], sw=1.2),
        _r(82, 46, 9, 16, 2, PAL["wood_d"], sw=1.4),
        f'<rect x="30" y="56" width="100" height="6" rx="3" fill="{PAL["wood"]}" stroke="{INK}" stroke-width="{RSW}"/>',
        "".join(_c(18 + i * 12, 54, 4, PAL["pink"] if i % 2 else PAL["lemon"], sw=1.2) for i in range(4)),
        _c(120, 52, 5, PAL["coral"], sw=1.2), _c(134, 56, 4, PAL["lilac"], sw=1.2),
        _p("M 24 60 q 0 -14 8 -18 q 2 12 -8 18", fill=PAL["grass_d"], sw=1.6),
        _p("M 146 62 q 0 -18 10 -22 q 2 14 -10 22", fill=PAL["grass"], sw=1.6),
    ])


def o_pool():
    return _outdoor([
        _r(20, 52, 120, 28, 12, PAL["white"]),
        _r(26, 56, 108, 20, 8, PAL["sky"]),
        "".join(_p(f"M {32+i*16} 64 q 4 -4 8 0 q 4 4 8 0", sw=1.4, stroke="#FFFFFF")
                for i in range(6)),
        _p("M 118 52 v -16 h 3 v 16", sw=2.0),
        _c(120, 48, 2, PAL["metal"], sw=1.0),
        _r(8, 44, 12, 6, 3, PAL["coral"]),
        rug(70, 84, 24, 4, PAL["lemon"], PAL["cream"]),
    ], ground_c=PAL["peach"])


def o_playground():
    return _outdoor([
        _p("M 34 62 L 34 30 L 62 62 Z", fill=PAL["sky"]),
        _p("M 34 62 h 30", sw=RSW * 1.2),
        _r(86, 30, 40, 6, 3, PAL["coral"]),
        _l(90, 36, 90, 62, sw=2.4), _l(122, 36, 122, 62, sw=2.4),
        _p("M 90 36 q 16 10 32 0", sw=2.0),
        _c(56, 70, 6, PAL["lemon"], sw=1.4),
        _c(104, 70, 6, PAL["lilac"], sw=1.4),
        _p("M 140 62 q 0 -14 8 -18 q 2 12 -8 18", fill=PAL["grass_d"], sw=1.6),
    ])


def o_street_city():
    return "".join([
        f'<rect width="{W}" height="46" fill="#DDF2FF"/>',
        f'<rect y="46" width="{W}" height="16" fill="{PAL["metal"]}"/>',
        f'<rect y="62" width="{W}" height="28" fill="#6C7293"/>',
        "".join(_r(6 + i * 27, 18, 20, 30, 3, [PAL["sky"], PAL["pink"], PAL["mint"], PAL["lemon"], PAL["lilac"]][i % 5])
                for i in range(6)),
        "".join(_r(11 + i * 27, 24, 4, 5, 1.2, "#FFFFFF", sw=0.9) for i in range(6)),
        "".join(_r(20 + i * 27, 24, 4, 5, 1.2, "#FFFFFF", sw=0.9) for i in range(6)),
        "".join(_r(20 + i * 30, 74, 14, 3, 1.4, "#FFFFFF", sw=0) for i in range(5)),
        _l(4, 46, 4, 62, sw=2.2),
        _c(4, 42, 3, PAL["sun"], sw=1.2),
    ])


def o_park():
    return _outdoor([
        _p("M 34 60 q -2 -26 20 -34 q 22 8 20 34 z", fill=PAL["grass_d"]),
        _r(50, 60, 6, 10, 2, PAL["wood_d"]),
        _p("M 92 60 q -2 -20 16 -26 q 18 6 16 26 z", fill=PAL["grass"]),
        _r(105, 60, 6, 8, 2, PAL["wood_d"]),
        f'<rect x="60" y="62" width="34" height="5" rx="2.5" fill="{PAL["wood"]}" stroke="{INK}" stroke-width="{RSW}"/>',
        _l(64, 67, 64, 72, sw=2.0), _l(90, 67, 90, 72, sw=2.0),
        "".join(_c(74 + i * 16, 52, 3, PAL["pink"], sw=1.1) for i in range(3)),
    ])


def o_beach():
    return "".join([
        f'<rect width="{W}" height="50" fill="#9BD9FF"/>',
        f'<rect y="50" width="{W}" height="14" fill="{PAL["sky_d"]}"/>',
        f'<rect y="64" width="{W}" height="26" fill="{PAL["peach"]}"/>',
        "".join(_p(f"M {4+i*13} 56 q 6 -5 12 0", sw=1.4, stroke="#FFFFFF") for i in range(12)),
        _c(128, 16, 8, PAL["sun"], sw=1.8),
        _p("M 66 30 q 8 -14 16 0 z", fill=PAL["coral"]),
        _l(74, 30, 74, 56, sw=2.2),
        _c(40, 72, 5, PAL["white"], sw=1.4),
        _c(48, 76, 3.4, PAL["pink"], sw=1.2),
    ])


def o_house():
    return _outdoor([
        _r(46, 38, 66, 28, 4, PAL["cream"]),
        _p("M 40 38 L 79 12 L 118 38 Z", fill=PAL["coral"]),
        _r(58, 46, 12, 12, 2, PAL["sky"], sw=1.3),
        _r(90, 46, 12, 12, 2, PAL["sky"], sw=1.3),
        _r(72, 50, 12, 16, 2, PAL["wood_d"], sw=1.4),
        _c(82, 58, 1.4, PAL["sun"], sw=0),
        _p("M 126 66 q 0 -20 10 -24 q 2 16 -10 24", fill=PAL["grass_d"], sw=1.6),
        _p("M 22 66 q 0 -16 8 -20 q 2 12 -8 20", fill=PAL["grass"], sw=1.6),
    ])


def _balcony():
    return "".join([
        f'<rect width="{W}" height="{H}" fill="#CFE9FF"/>',
        f'<rect y="56" width="{W}" height="34" fill="#EAD7C4"/>',
        "".join(_l(i * 20, 56, i * 20, 90, sw=1.0) for i in range(9)),
        "".join(_l(0, 56 + i * 10, W, 56 + i * 10, sw=1.0) for i in range(4)),
        _r(10, 46, 40, 10, 3, PAL["pink"]),
        _c(30, 42, 5, PAL["coral"], sw=1.2),
        _r(96, 40, 12, 16, 3, PAL["wood"]),
        _p("M 96 40 q 6 -10 12 0", fill=PAL["grass"], sw=1.4),
        _r(118, 44, 26, 12, 3, PAL["white"]),
        _c(126, 40, 2.4, PAL["sky"], sw=1.0),
        _c(136, 40, 2.4, PAL["pink"], sw=1.0),
        _p("M 60 56 v -14 h 2 v 14", sw=1.8),
        _c(61, 39, 4, PAL["lemon"], sw=1.2),
    ])


ROOMS = [
    Asset("room_bedroom_modern", "rooms", "Modern bedroom", r_bedroom_modern, W, H,
          ("interior", "bedroom", "pastel")),
    Asset("room_bedroom_kids", "rooms", "Kids bedroom", r_bedroom_kids, W, H,
          ("interior", "bedroom", "kids")),
    Asset("room_bedroom_luxury", "rooms", "Luxury bedroom", r_bedroom_luxury, W, H,
          ("interior", "bedroom", "luxury", "night")),
    Asset("room_living", "rooms", "Living room", r_living, W, H,
          ("interior", "living", "mint")),
    Asset("room_kitchen", "rooms", "Modern kitchen", r_kitchen_modern, W, H,
          ("interior", "kitchen")),
    Asset("room_bathroom", "rooms", "Bathroom", r_bathroom, W, H,
          ("interior", "bathroom")),
    Asset("room_gaming", "rooms", "Gaming room", r_gaming, W, H,
          ("interior", "gaming", "night")),
    Asset("room_study", "rooms", "Study room", r_study, W, H,
          ("interior", "study")),
    Asset("room_classroom", "rooms", "Classroom", r_classroom, W, H,
          ("interior", "school")),
    Asset("room_hospital", "rooms", "Hospital room", r_hospital, W, H,
          ("interior", "hospital")),
    Asset("room_salon", "rooms", "Hair salon", r_salon_hair, W, H,
          ("interior", "salon")),
    Asset("room_cafe", "rooms", "Cafe", r_cafe, W, H,
          ("interior", "cafe", "food")),
    Asset("room_supermarket", "rooms", "Supermarket", r_supermarket, W, H,
          ("interior", "store")),
    Asset("room_toyshop", "rooms", "Toy shop", r_toyshop, W, H,
          ("interior", "store", "toys")),
    Asset("out_garden", "outdoor", "Garden", o_garden, W, H,
          ("outdoor", "garden")),
    Asset("out_pool", "outdoor", "Swimming pool", o_pool, W, H,
          ("outdoor", "pool", "summer")),
    Asset("out_playground", "outdoor", "Playground", o_playground, W, H,
          ("outdoor", "playground", "kids")),
    Asset("out_street", "outdoor", "City street", o_street_city, W, H,
          ("outdoor", "city", "street")),
    Asset("out_park", "outdoor", "Park", o_park, W, H,
          ("outdoor", "park", "nature")),
    Asset("out_beach", "outdoor", "Beach", o_beach, W, H,
          ("outdoor", "beach", "summer")),
    Asset("out_house", "outdoor", "House exterior", o_house, W, H,
          ("outdoor", "house")),
    Asset("out_balcony", "outdoor", "Balcony", _balcony, W, H,
          ("outdoor", "balcony")),
]
