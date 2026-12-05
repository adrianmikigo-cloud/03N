"""Furniture, household objects, electronics, food, animals, vehicles, plants, UI.

Every function returns SVG for a 100×100 cell (vehicles 100×70). Objects are
drawn centred with ~6 units of breathing room so they never touch a cell edge.
"""
from __future__ import annotations

from .style import INK, PAL, SW, ci, el, ground, ln, pa, rr, shade, Asset
from .characters import _darken


def _d(fn):
    return fn


# ================================================================== furniture
def f_bed_sky():
    return "".join([ground(50, 90, 40, 5), rr(8, 38, 84, 34, 8, PAL["wood"]),
                    rr(12, 30, 76, 22, 8, PAL["cream"]),
                    rr(16, 32, 24, 16, 6, PAL["white"], sw=SW * 0.85),
                    rr(44, 40, 44, 18, 6, PAL["sky"]),
                    shade("M 44 50 h 44 v 8 h -44 z", opacity=.12),
                    ln(16, 72, 16, 82), ln(84, 72, 84, 82)])


def f_bed_pink():
    return "".join([ground(50, 90, 40, 5), rr(6, 34, 88, 38, 10, PAL["pink_d"]),
                    rr(10, 26, 80, 24, 9, PAL["cream"]),
                    rr(14, 28, 24, 16, 6, PAL["white"], sw=SW * 0.85),
                    rr(42, 36, 48, 20, 8, PAL["pink"]),
                    pa("M 8 22 q 42 -12 84 0 q 4 8 -4 8 q -38 -8 -76 0 q -8 0 -4 -8 z",
                       fill=PAL["lilac"]),
                    ln(14, 72, 14, 82), ln(86, 72, 86, 82)])


def f_sofa_mint():
    return "".join([ground(50, 90, 42, 5), rr(8, 40, 84, 34, 10, PAL["mint_d"]),
                    rr(4, 48, 12, 28, 6, PAL["mint_d"]), rr(84, 48, 12, 28, 6, PAL["mint_d"]),
                    rr(16, 46, 32, 20, 7, PAL["white"]), rr(52, 46, 32, 20, 7, PAL["cream"]),
                    ln(18, 74, 18, 84), ln(82, 74, 82, 84)])


def f_armchair():
    return "".join([ground(50, 90, 30, 5), rr(20, 36, 60, 40, 14, PAL["coral"]),
                    rr(16, 44, 12, 26, 6, PAL["coral"]), rr(72, 44, 12, 26, 6, PAL["coral"]),
                    rr(28, 30, 44, 14, 8, PAL["coral"]),
                    rr(30, 52, 40, 18, 8, PAL["peach"]),
                    ln(30, 76, 30, 84), ln(70, 76, 70, 84)])


def f_chair():
    return "".join([ground(50, 90, 26, 4), rr(28, 20, 44, 26, 8, PAL["sun"]),
                    rr(24, 44, 52, 12, 6, PAL["sun"]),
                    ln(30, 56, 26, 84), ln(70, 56, 74, 84), ln(34, 56, 34, 76),
                    ln(66, 56, 66, 76)])


def f_stool():
    return "".join([ground(50, 90, 24, 4), el(50, 40, 28, 12, PAL["lilac"]),
                    ln(34, 46, 28, 84), ln(66, 46, 72, 84), ln(50, 48, 50, 82),
                    rr(32, 60, 36, 6, 3, PAL["lilac_d"], sw=SW * 0.8)])


def f_table():
    return "".join([ground(50, 90, 36, 5), rr(8, 36, 84, 12, 6, PAL["wood"]),
                    rr(14, 46, 8, 42, 3, PAL["wood_d"]), rr(78, 46, 8, 42, 3, PAL["wood_d"]),
                    ln(50, 48, 50, 62, sw=SW * 0.8)])


def f_desk():
    return "".join([ground(50, 90, 36, 5), rr(8, 34, 84, 12, 6, PAL["wood"]),
                    rr(8, 46, 26, 34, 5, PAL["cream"]),
                    rr(12, 50, 18, 8, 3, PAL["mint"], sw=SW * 0.8),
                    rr(12, 62, 18, 8, 3, PAL["mint"], sw=SW * 0.8),
                    ln(76, 46, 76, 84), ln(84, 46, 84, 84)])


def f_wardrobe():
    return "".join([ground(50, 90, 32, 5), rr(16, 10, 68, 76, 8, PAL["cream"]),
                    ln(50, 12, 50, 84), ci(44, 48, 2.2, PAL["sun"]), ci(56, 48, 2.2, PAL["sun"]),
                    rr(20, 16, 26, 34, 4, PAL["mint"], sw=SW * 0.7),
                    rr(54, 16, 26, 34, 4, PAL["mint"], sw=SW * 0.7)])


def f_bookshelf():
    return "".join([ground(50, 90, 30, 5), rr(18, 8, 64, 80, 6, PAL["wood"])] +
                   [ln(18, 8 + i * 20, 82, 8 + i * 20, sw=SW * 0.8) for i in range(1, 4)] +
                   [rr(24 + j * 12, 14 + i * 20, 8, 12, 2,
                       [PAL["pink"], PAL["sky"], PAL["lemon"], PAL["mint"]][j % 4], sw=SW * 0.7)
                    for i in range(4) for j in range(4)])


def f_cabinet():
    return "".join([ground(50, 90, 30, 5), rr(18, 28, 64, 56, 7, PAL["mint"]),
                    ln(18, 56, 82, 56, sw=SW * 0.8), ln(50, 28, 50, 56, sw=SW * 0.7),
                    ci(42, 42, 2.4, PAL["white"]), ci(58, 42, 2.4, PAL["white"]),
                    ci(42, 70, 2.4, PAL["white"]), ci(58, 70, 2.4, PAL["white"])])


def f_drawers():
    return "".join([ground(50, 90, 26, 5), rr(24, 22, 52, 62, 6, PAL["peach"])] +
                   [ln(24, 22 + i * 21, 76, 22 + i * 21, sw=SW * 0.8) for i in range(1, 3)] +
                   [rr(42, 32 + i * 21, 16, 5, 2.5, PAL["white"], sw=SW * 0.7) for i in range(3)])


def f_nightstand():
    return "".join([ground(50, 90, 24, 4), rr(22, 40, 56, 42, 6, PAL["wood"]),
                    ln(22, 62, 78, 62, sw=SW * 0.8),
                    rr(40, 48, 20, 5, 2.5, PAL["sun"], sw=SW * 0.7),
                    rr(30, 20, 22, 16, 5, PAL["lemon"]), ln(41, 36, 41, 40, sw=2.2)])


def f_counter():
    return "".join([ground(50, 90, 40, 5), rr(8, 42, 84, 36, 6, PAL["mint"]),
                    rr(4, 36, 92, 10, 4, PAL["white"]),
                    ln(8, 60, 92, 60, sw=SW * 0.8),
                    ci(24, 51, 2.2, PAL["metal"], sw=SW * 0.7),
                    ci(44, 51, 2.2, PAL["metal"], sw=SW * 0.7)])


def f_kitchen_island():
    return "".join([ground(50, 90, 38, 5), rr(10, 40, 80, 38, 8, PAL["cream"]),
                    rr(6, 34, 88, 10, 4, PAL["wood"]),
                    rr(18, 48, 24, 20, 4, PAL["mint"], sw=SW * 0.8),
                    rr(50, 48, 30, 20, 4, PAL["sky"], sw=SW * 0.8),
                    ln(16, 78, 16, 84), ln(84, 78, 84, 84)])


def f_fridge():
    return "".join([ground(50, 90, 28, 5), rr(24, 8, 52, 80, 8, PAL["white"]),
                    ln(24, 42, 76, 42, sw=SW * 0.9),
                    rr(66, 18, 5, 16, 2.5, PAL["metal"], sw=SW * 0.6),
                    rr(66, 50, 5, 16, 2.5, PAL["metal"], sw=SW * 0.6),
                    rr(30, 14, 10, 8, 2, PAL["sky"], sw=SW * 0.6)])


def f_oven():
    return "".join([ground(50, 90, 28, 5), rr(22, 22, 56, 64, 7, PAL["metal"]),
                    rr(28, 28, 44, 20, 4, "#3B3550"),
                    ci(34, 58, 4, PAL["ink"], sw=SW * 0.7), ci(50, 58, 4, PAL["ink"], sw=SW * 0.7),
                    ci(66, 58, 4, PAL["ink"], sw=SW * 0.7),
                    rr(30, 68, 40, 12, 4, PAL["metal_d"], sw=SW * 0.8)])


def f_washer():
    return "".join([ground(50, 90, 28, 5), rr(22, 18, 56, 68, 8, PAL["white"]),
                    ci(50, 54, 21, PAL["metal"]), ci(50, 54, 15, PAL["sky"]),
                    pa("M 40 54 q 6 -8 12 0 q 6 8 12 0", sw=SW * 0.7),
                    rr(30, 24, 16, 6, 3, PAL["mint"], sw=SW * 0.6),
                    ci(66, 27, 3, PAL["coral"], sw=SW * 0.6)])


def f_bathtub():
    return "".join([ground(50, 90, 38, 5),
                    pa("M 12 42 h 76 q 2 40 -38 40 q -40 0 -38 -40 z", fill=PAL["white"]),
                    pa("M 18 50 h 64 q -4 26 -32 26 q -28 0 -32 -26 z", fill=PAL["sky"], sw=SW * 0.7),
                    ln(50, 42, 50, 30, sw=2.4), pa("M 50 30 q 8 0 8 6", sw=SW * 0.9),
                    ln(18, 82, 14, 86), ln(82, 82, 86, 86)])


def f_shower():
    return "".join([ground(50, 90, 30, 5), rr(20, 8, 60, 6, 3, PAL["metal"]),
                    ln(30, 14, 30, 82, sw=2.4),
                    pa("M 22 32 q 8 -6 16 0 v 50 q -8 6 -16 0 z", fill=PAL["glass"], extra='opacity="0.55"'),
                    rr(56, 20, 26, 6, 3, PAL["metal"]),
                    "".join(ln(60 + i * 4, 26, 60 + i * 4, 34, sw=1.4) for i in range(6)),
                    "".join(ci(58 + i * 5, 44 + (i % 3) * 6, 2.2, PAL["sky"], sw=SW * 0.6) for i in range(6))])


def f_toilet():
    return "".join([ground(50, 90, 24, 5), rr(32, 40, 36, 26, 8, PAL["white"]),
                    el(50, 38, 22, 8, PAL["white"]),
                    rr(34, 20, 32, 16, 5, PAL["white"]),
                    rr(38, 24, 24, 5, 2.5, PAL["metal"], sw=SW * 0.6),
                    rr(38, 64, 24, 18, 6, PAL["white"])])


def f_sink():
    return "".join([ground(50, 90, 26, 5),
                    rr(22, 42, 56, 22, 10, PAL["white"]),
                    el(50, 44, 20, 6, PAL["sky"], sw=SW * 0.7),
                    ln(50, 42, 50, 30, sw=2.4), ln(50, 30, 62, 30, sw=2.4),
                    ln(56, 32, 56, 40, sw=2.0),
                    rr(40, 64, 20, 20, 4, PAL["mint"], sw=SW * 0.8)])


def f_mirror():
    return "".join([el(50, 46, 30, 34, PAL["sky"]),
                    el(50, 46, 26, 30, PAL["white"], sw=SW * 0.8),
                    pa("M 34 30 l 14 14 M 30 42 l 8 8", sw=SW * 0.7, stroke=PAL["metal"]),
                    el(50, 84, 6, 3, PAL["lilac"], sw=SW * 0.8)])


def f_lamp():
    return "".join([pa("M 30 44 h 40 l -8 -20 h -24 z", fill=PAL["lemon"]),
                    ci(50, 46, 4, PAL["sun"]), ln(50, 50, 50, 82, sw=2.6),
                    el(50, 84, 16, 5, PAL["metal"])])


def f_floorlamp():
    return "".join([ground(50, 92, 18, 3), el(50, 88, 14, 4, PAL["metal"]),
                    ln(50, 86, 50, 30, sw=2.6),
                    pa("M 34 30 h 32 l -6 -18 h -20 z", fill=PAL["lemon"]),
                    ci(50, 34, 3.6, PAL["sun"])])


def f_rug():
    return "".join([el(50, 56, 44, 26, PAL["pink"]),
                    el(50, 56, 34, 18, PAL["cream"], sw=SW * 0.8),
                    el(50, 56, 22, 11, PAL["lilac"], sw=SW * 0.7),
                    "".join(ln(14 + i * 10, 78, 14 + i * 10, 88, sw=SW * 0.6) for i in range(8))])


def f_curtain():
    return "".join([ln(8, 14, 92, 14, sw=3.0),
                    pa("M 12 16 q 10 30 2 68 q 14 -6 20 -2 q -2 -34 6 -66 z", fill=PAL["peach"]),
                    pa("M 88 16 q -10 30 -2 68 q -14 -6 -20 -2 q 2 -34 -6 -66 z", fill=PAL["peach"]),
                    "".join(ci(18 + i * 8, 26, 2.2, PAL["sun"], sw=SW * 0.5) for i in range(8))])


def f_door():
    return "".join([rr(24, 8, 52, 84, 6, PAL["wood"]),
                    rr(32, 16, 36, 30, 4, PAL["wood_d"], sw=SW * 0.8),
                    rr(32, 52, 36, 30, 4, PAL["wood_d"], sw=SW * 0.8),
                    ci(68, 52, 3.2, PAL["sun"])])


def f_window():
    return "".join([rr(12, 16, 76, 60, 6, PAL["white"]),
                    rr(18, 22, 64, 48, 3, PAL["sky"], sw=SW * 0.8),
                    ci(64, 34, 6, PAL["sun"], sw=SW * 0.7),
                    ln(50, 22, 50, 70, sw=SW * 0.9), ln(18, 46, 82, 46, sw=SW * 0.9),
                    pa("M 20 62 q 10 -6 20 0 q 10 6 20 0 v 8 h -40 z", fill=PAL["mint"], sw=SW * 0.6)])


def f_shelf():
    return "".join([rr(10, 30, 80, 8, 3, PAL["wood"]), rr(10, 58, 80, 8, 3, PAL["wood"]),
                    pa("M 16 30 v -6 h 6 v 6 M 76 30 v -6 h 6 v 6", sw=SW * 0.7),
                    rr(20, 14, 10, 16, 2, PAL["pink"], sw=SW * 0.7),
                    rr(34, 12, 8, 18, 2, PAL["sky"], sw=SW * 0.7),
                    rr(46, 16, 12, 14, 2, PAL["lemon"], sw=SW * 0.7),
                    rr(24, 42, 12, 16, 2, PAL["mint"], sw=SW * 0.7),
                    rr(44, 40, 16, 18, 2, PAL["lilac"], sw=SW * 0.7),
                    rr(66, 44, 10, 14, 2, PAL["coral"], sw=SW * 0.7)])


FURNITURE = [
    ("bed_sky", "Bed — sky", f_bed_sky, ("bed", "sleep")),
    ("bed_pink", "Bed — pink canopy", f_bed_pink, ("bed", "sleep", "pink")),
    ("sofa_mint", "Sofa — mint", f_sofa_mint, ("sofa", "living")),
    ("armchair", "Armchair — coral", f_armchair, ("chair", "living")),
    ("chair", "Chair — sun", f_chair, ("chair",)),
    ("stool", "Stool — lilac", f_stool, ("stool",)),
    ("table", "Table — wood", f_table, ("table",)),
    ("desk", "Desk", f_desk, ("desk", "study")),
    ("wardrobe", "Wardrobe", f_wardrobe, ("storage", "bedroom")),
    ("bookshelf", "Bookshelf", f_bookshelf, ("storage", "books")),
    ("cabinet", "Cabinet — mint", f_cabinet, ("storage", "kitchen")),
    ("drawers", "Chest of drawers", f_drawers, ("storage", "bedroom")),
    ("nightstand", "Nightstand + lamp", f_nightstand, ("bedroom", "lamp")),
    ("counter", "Kitchen counter", f_counter, ("kitchen",)),
    ("island", "Kitchen island", f_kitchen_island, ("kitchen",)),
    ("fridge", "Refrigerator", f_fridge, ("kitchen", "appliance")),
    ("oven", "Oven", f_oven, ("kitchen", "appliance")),
    ("washer", "Washing machine", f_washer, ("bathroom", "appliance")),
    ("bathtub", "Bathtub", f_bathtub, ("bathroom",)),
    ("shower", "Shower", f_shower, ("bathroom",)),
    ("toilet", "Toilet", f_toilet, ("bathroom",)),
    ("sink", "Sink", f_sink, ("bathroom",)),
    ("mirror", "Mirror", f_mirror, ("decor", "bathroom")),
    ("lamp", "Table lamp", f_lamp, ("lamp", "light")),
    ("floorlamp", "Floor lamp", f_floorlamp, ("lamp", "light")),
    ("rug", "Round rug", f_rug, ("decor", "rug")),
    ("curtain", "Curtains", f_curtain, ("decor", "window")),
    ("door", "Door", f_door, ("architecture",)),
    ("window", "Window", f_window, ("architecture",)),
    ("shelf", "Wall shelf", f_shelf, ("storage", "decor")),
]

# ================================================================== objects
def o_phone():
    return "".join([rr(32, 8, 36, 84, 8, INK),
                    rr(35, 14, 30, 68, 4, PAL["sky"]),
                    rr(43, 10, 14, 3, 1.5, PAL["metal"], sw=SW * 0.5),
                    rr(45, 16, 10, 22, 2, PAL["white"], sw=SW * 0.6),
                    rr(45, 44, 10, 10, 2, PAL["sun"], sw=SW * 0.6),
                    rr(45, 58, 10, 10, 2, PAL["pink"], sw=SW * 0.6),
                    ci(50, 74, 3, PAL["white"])])


def o_tablet():
    return "".join([rr(14, 18, 72, 64, 8, INK),
                    rr(18, 22, 64, 56, 4, PAL["lilac"]),
                    rr(24, 28, 52, 20, 3, PAL["white"], sw=SW * 0.6),
                    "".join(rr(24 + i * 18, 54, 14, 18, 2, [PAL["pink"], PAL["mint"], PAL["sun"]][i], sw=SW * 0.6)
                            for i in range(3)),
                    ci(50, 15, 2.4, PAL["metal"])])


def o_computer():
    return "".join([rr(12, 14, 76, 48, 6, INK),
                    rr(16, 18, 68, 40, 3, PAL["sky"]),
                    pa("M 26 46 q 12 -18 24 0 q 12 10 24 -6", sw=SW * 0.9, stroke=PAL["white"]),
                    rr(40, 62, 20, 10, 3, PAL["metal"]),
                    rr(24, 72, 52, 8, 4, PAL["metal"]),
                    ci(50, 76, 2.0, PAL["white"])])


def o_console():
    return "".join([rr(16, 34, 68, 34, 14, PAL["grape"]),
                    ci(32, 48, 5, PAL["ink"]), ci(32, 56, 5, PAL["ink"]),
                    ci(44, 52, 5, PAL["ink"]),
                    ci(66, 48, 4, PAL["pink"]), ci(74, 54, 4, PAL["sun"]),
                    ln(60, 34, 60, 26, sw=2.4), rr(52, 18, 18, 8, 4, PAL["ink"]),
                    rr(28, 62, 44, 6, 3, _darken(PAL["grape"], .8), sw=SW * 0.7)])


def o_tv():
    return "".join([rr(8, 14, 84, 56, 8, INK),
                    rr(12, 18, 76, 48, 4, PAL["sky"]),
                    pa("M 20 54 q 14 -22 26 0 q 12 12 26 -8 v 12 h -52 z", fill=PAL["mint"], sw=SW * 0.7),
                    rr(46, 70, 8, 10, 2, PAL["metal"]),
                    rr(28, 80, 44, 6, 3, PAL["metal"])])


def o_camera():
    return "".join([rr(12, 30, 76, 46, 10, PAL["sun"]),
                    rr(26, 22, 22, 12, 4, PAL["sun"]),
                    ci(50, 53, 18, PAL["ink"]), ci(50, 53, 12, PAL["sky"]), ci(50, 53, 6, INK),
                    ci(50, 53, 2.4, PAL["white"], sw=0),
                    rr(66, 36, 12, 6, 3, PAL["coral"], sw=SW * 0.6)])


def o_book():
    return "".join([pa("M 14 22 q 20 -8 36 0 v 56 q -16 -8 -36 0 z", fill=PAL["sky"]),
                    pa("M 86 22 q -20 -8 -36 0 v 56 q 16 -8 36 0 z", fill=PAL["pink"]),
                    ln(50, 22, 50, 78, sw=SW * 0.9),
                    "".join(ln(24, 34 + i * 8, 44, 34 + i * 8, sw=SW * 0.5) for i in range(4))])


def o_notebook():
    return "".join([rr(20, 12, 60, 78, 6, PAL["mint"]),
                    rr(30, 12, 4, 78, 2, _darken(PAL["mint"], .85), sw=SW * 0.5),
                    "".join(ln(40, 28 + i * 12, 72, 28 + i * 12, sw=SW * 0.5) for i in range(5)),
                    pa("M 64 20 l 12 0 l 0 12 z", fill=PAL["white"], sw=SW * 0.6)])


def o_backpack_school():
    return "".join([rr(24, 26, 52, 60, 12, PAL["sky"]),
                    rr(34, 18, 32, 12, 6, _darken(PAL["sky"], .85)),
                    rr(32, 54, 36, 22, 6, _darken(PAL["sky"], .93), sw=SW * 0.8),
                    rr(40, 60, 20, 4, 2, PAL["white"], sw=SW * 0.5),
                    ci(50, 44, 3, PAL["sun"])])


def o_teddy():
    """Plump teddy: round head with muzzle, wide pear body, stitched tummy patch."""
    return "".join([
        ground(50, 92, 26, 3.5),
        # ears behind the head
        ci(34, 22, 9, PAL["wood"]), ci(66, 22, 9, PAL["wood"]),
        ci(34, 22, 4.6, PAL["peach"], sw=0), ci(66, 22, 4.6, PAL["peach"], sw=0),
        # body + arms + legs
        el(50, 68, 27, 24, PAL["wood"]),
        el(23, 62, 8, 11, PAL["wood"]), el(77, 62, 8, 11, PAL["wood"]),
        el(36, 86, 10, 7, PAL["wood"]), el(64, 86, 10, 7, PAL["wood"]),
        el(50, 70, 15, 13, PAL["cream"], sw=SW * 0.8),
        # head
        ci(50, 30, 22, PAL["wood"]),
        el(50, 35, 11, 8, PAL["peach"], sw=SW * 0.8),
        ci(42, 27, 3.2, INK, sw=0), ci(58, 27, 3.2, INK, sw=0),
        el(50, 33, 4.2, 3.0, INK, sw=0),
        pa("M 50 36 v 3 M 46 41 q 4 3 8 0", fill="none", sw=SW * 0.6),
        # seams
        pa("M 50 56 v 8", fill="none", sw=SW * 0.5),
    ])


def o_doll():
    return "".join([ci(50, 22, 14, "#FFE3C9"),
                    pa("M 36 22 q 14 -20 28 0 q -6 -6 -14 -6 q -8 0 -14 6 z", fill=PAL["pink_d"]),
                    ci(45, 22, 2.2, INK, sw=0), ci(55, 22, 2.2, INK, sw=0),
                    pa("M 46 28 q 4 3 8 0", sw=SW * 0.6),
                    pa("M 36 40 h 28 l 6 32 q -20 6 -40 0 z", fill=PAL["pink"]),
                    ln(40, 72, 36, 86, sw=SW * 0.8), ln(60, 72, 64, 86, sw=SW * 0.8)])


def o_ball():
    """Beach ball: colour wedges clipped to the circle, thin rim on top."""
    wedges = [("M 50 50 L 50 16 A 34 34 0 0 1 79.4 33 Z", PAL["white"]),
              ("M 50 50 L 79.4 33 A 34 34 0 0 1 79.4 67 Z", PAL["sun"]),
              ("M 50 50 L 79.4 67 A 34 34 0 0 1 50 84 Z", PAL["white"]),
              ("M 50 50 L 50 84 A 34 34 0 0 1 20.6 67 Z", PAL["sky"]),
              ("M 50 50 L 20.6 67 A 34 34 0 0 1 20.6 33 Z", PAL["white"]),
              ("M 50 50 L 20.6 33 A 34 34 0 0 1 50 16 Z", PAL["coral"])]
    out = [ci(50, 50, 34, PAL["white"])]
    out += [pa(d, fill=c, sw=0) for d, c in wedges]
    out.append(ci(50, 50, 34, "none", sw=SW))          # clean rim on top
    out.append(ci(50, 50, 34, "none", sw=SW, extra='opacity="0"'))
    out.append(el(38, 32, 9, 6, "#FFFFFF", sw=0, extra='opacity="0.55"'))
    return "".join(out)


def o_bike():
    return "".join([ci(28, 62, 16, sw=2.6), ci(74, 62, 16, sw=2.6),
                    ln(28, 62, 44, 40, sw=2.2), ln(44, 40, 62, 40, sw=2.2),
                    ln(62, 40, 74, 62, sw=2.2), ln(44, 40, 40, 62, sw=2.2),
                    ln(40, 62, 28, 62, sw=2.2), ln(62, 40, 60, 28, sw=2.2),
                    ln(52, 28, 68, 28, sw=2.2), rr(36, 34, 10, 5, 2, PAL["coral"], sw=SW * 0.7),
                    ci(28, 62, 3, INK), ci(74, 62, 3, INK)])


def o_skateboard():
    """Deck with kicked nose/tail, trucks and wheels directly underneath."""
    return "".join([
        # wheels
        ci(32, 72, 8, PAL["cream"]), ci(68, 72, 8, PAL["cream"]),
        ci(32, 72, 3, PAL["metal_d"], sw=0), ci(68, 72, 3, PAL["metal_d"], sw=0),
        # trucks, touching the deck bottom
        rr(26, 56, 14, 8, 3, PAL["metal_d"], sw=SW * 0.7),
        rr(60, 56, 14, 8, 3, PAL["metal_d"], sw=SW * 0.7),
        # deck: kicked ends
        pa("M 14 40 q -6 4 2 8 l 60 3 q 16 2 10 -8 l -4 -12 q -4 -6 -10 0 l -46 2 q -8 0 -12 8 z",
           fill=PAL["sun"]),
        pa("M 22 44 h 56", fill="none", sw=SW * 0.55, stroke=PAL["sun_d"]),
    ])


def o_guitar():
    """Acoustic guitar: one silhouette path for the body, then neck and details."""
    body = ("M 40 20 C 22 22 18 40 26 52 C 14 60 14 84 30 90 "
            "C 46 96 62 88 62 74 C 62 64 56 58 50 54 "
            "C 58 46 58 24 40 20 Z")
    return "".join([
        ground(46, 94, 22, 3.2),
        # neck behind the body
        rr(46, 4, 10, 34, 3, PAL["wood_d"]),
        rr(42, 0, 18, 8, 3, PAL["wood_d"]),
        # body
        pa(body, fill=PAL["sun"]),
        # sound hole + bridge
        ci(38, 46, 9, PAL["wood_d"], sw=SW * 0.9),
        ci(38, 46, 5, INK, sw=0),
        rr(28, 72, 22, 7, 3, PAL["wood_d"], sw=SW * 0.85),
        # strings from headstock to bridge
        *[ln(48 + i * 2.4, 10, 34 + i * 5, 74, sw=0.9) for i in range(3)],
    ])


def o_broom():
    return "".join([ln(58, 8, 40, 62, sw=2.6),
                    pa("M 36 56 q 16 -4 22 8 l -8 26 q -16 4 -24 -8 z", fill=PAL["sun"]),
                    "".join(ln(34 + i * 5, 70, 32 + i * 5, 88, sw=1.2) for i in range(5))])


def o_towel():
    """A folded stack of three towels with soft edges and a seam line."""
    return "".join([
        ground(50, 92, 26, 3.5),
        rr(26, 70, 48, 18, 6, PAL["lilac"]),
        rr(24, 52, 52, 18, 6, PAL["pink"]),
        rr(28, 34, 44, 18, 6, PAL["sky"]),
        pa("M 28 41 q 22 6 44 0", fill="none", sw=SW * 0.6),
        pa("M 24 59 q 26 7 52 0", fill="none", sw=SW * 0.6),
        pa("M 26 77 q 24 6 48 0", fill="none", sw=SW * 0.6),
        el(50, 32, 18, 3.4, "#FFFFFF", sw=0, extra='opacity="0.6"'),
    ])


def o_vase():
    return "".join([pa("M 36 40 q -6 30 6 46 q 16 6 22 -4 q 8 -18 2 -42 z", fill=PAL["lilac"]),
                    el(50, 40, 12, 4, _darken(PAL["lilac"], .85), sw=SW * 0.7),
                    ln(50, 40, 50, 20, sw=1.8), ln(50, 24, 38, 12, sw=1.6), ln(50, 22, 62, 10, sw=1.6),
                    ci(38, 10, 5, PAL["pink"]), ci(62, 8, 5, PAL["sun"]), ci(50, 16, 4, PAL["coral"])])


def o_plant_small():
    return "".join([pa("M 36 58 h 28 l -4 28 q -10 4 -20 0 z", fill=PAL["peach"]),
                    pa("M 50 58 q -2 -22 -16 -28 q 12 -2 16 14", fill=PAL["grass"]),
                    pa("M 50 58 q 2 -24 16 -30 q -12 -2 -16 16", fill=PAL["grass_d"]),
                    pa("M 50 58 q 0 -18 0 -34", sw=SW * 0.8)])


def o_phone_stand():
    return "".join([pa("M 30 84 q -6 -30 20 -30 q 26 0 20 30 z", fill=PAL["metal"]),
                    rr(38, 30, 24, 30, 5, INK),
                    rr(41, 34, 18, 20, 2, PAL["sky"], sw=SW * 0.6),
                    ci(46, 38, 1.6, PAL["white"], sw=0)])


# ================================================================== food set
def o_plate():
    return "".join([ground(50, 92, 26, 3.5),
                    ci(50, 56, 34, PAL["white"]),
                    ci(50, 56, 26, PAL["cream"], sw=0),
                    ci(50, 56, 9, "#F6C7A8", sw=SW * 0.6),
                    ci(50, 56, 4.4, "#E8A07C", sw=0),
                    pa("M 26 50 q 8 -10 20 -8", fill="none", stroke=PAL["sky"], sw=SW * 0.8)])


def o_cup():
    return "".join([ground(50, 92, 20, 3.5),
                    rr(28, 40, 36, 46, 9, PAL["white"]),
                    el(46, 40, 18, 5, PAL["cream"]),
                    pa("M 64 48 q 16 2 14 14 q -2 10 -14 10", fill="none", sw=SW * 1.3),
                    pa("M 34 32 q -4 -8 2 -12 M 44 32 q -4 -8 2 -12", fill="none", sw=SW * 0.8),
                    rr(36, 58, 20, 8, 4, PAL["pink_l"], sw=0)])


def o_bottle():
    return "".join([ground(50, 94, 16, 3.5),
                    rr(44, 12, 12, 14, 4, PAL["metal"]),
                    pa("M 40 26 q 10 -6 20 0 l 4 10 v 46 q -14 5 -28 0 v -46 z", fill=PAL["sky"]),
                    rr(38, 52, 24, 18, 3, PAL["white"], sw=SW * 0.8),
                    ln(44, 60, 56, 60, sw=SW * 0.6)])


def o_cake():
    return "".join([ground(50, 94, 30, 3.5),
                    rr(20, 54, 60, 32, 7, PAL["cream"]),
                    rr(20, 54, 60, 12, 7, PAL["pink"]),
                    pa("M 20 62 q 30 12 60 0", fill="none", sw=SW * 0.8),
                    rr(24, 40, 52, 16, 7, PAL["pink_l"]),
                    *[pa(f"M {x} 40 q -5 -10 0 -16 q 5 6 0 16 z", fill=PAL["coral"])
                      for x in (34, 50, 66)],
                    *[ci(x, 33, 2.6, PAL["sun"], sw=SW * 0.4) for x in (34, 50, 66)]])


def o_pizza():
    return "".join([ground(50, 94, 26, 3.2),
                    pa("M 50 14 L 88 84 Q 50 96 12 84 Z", fill=PAL["sun"]),
                    pa("M 18 80 Q 50 90 82 80", fill="none", stroke=PAL["wood_d"], sw=SW * 1.6),
                    ci(50, 42, 4.6, PAL["coral"], sw=SW * 0.5),
                    ci(38, 62, 4.6, PAL["coral"], sw=SW * 0.5),
                    ci(62, 62, 4.6, PAL["coral"], sw=SW * 0.5),
                    ci(50, 74, 4.2, PAL["coral"], sw=SW * 0.5)])


def o_burger():
    return "".join([ground(50, 94, 26, 3.2),
                    pa("M 16 48 q 34 -34 68 0 z", fill=PAL["sun"]),
                    *[ci(x, 34, 1.6, PAL["white"], sw=0) for x in (34, 44, 56, 66)],
                    rr(16, 48, 68, 8, 3, PAL["grass"], sw=SW * 0.7),
                    rr(18, 56, 64, 12, 4, "#B4703F"),
                    pa("M 16 68 q 34 16 68 0 z", fill=PAL["sun"])])


def o_icecream():
    return "".join([ground(50, 94, 20, 3.2),
                    pa("M 34 62 L 50 94 L 66 62 Z", fill=PAL["wood"]),
                    *[ln(40 + i * 5, 66 + i * 6, 56 + i * 2, 76 + i * 4, sw=SW * 0.5) for i in range(3)],
                    ci(38, 56, 13, PAL["pink_l"]),
                    ci(62, 56, 13, PAL["mint"]),
                    ci(50, 38, 14, PAL["cream"]),
                    ci(50, 24, 5, PAL["coral"]),
                    ln(50, 19, 50, 24, sw=SW * 0.6)])


def o_drink():
    return "".join([ground(50, 94, 20, 3.2),
                    pa("M 32 34 h 36 l -6 58 q -12 4 -24 0 z", fill=PAL["sky"]),
                    el(50, 34, 18, 5, PAL["cream"]),
                    ln(56, 12, 48, 36, sw=SW * 1.4, stroke=PAL["coral"]),
                    rr(30, 56, 40, 10, 3, PAL["pink_l"], sw=SW * 0.7)])


# ================================================================== electronics set
def e_console_small():
    return "".join([rr(24, 44, 52, 26, 10, PAL["teal"]),
                    ci(38, 54, 4, PAL["ink"]), ci(38, 62, 4, PAL["ink"]), ci(46, 58, 4, PAL["ink"]),
                    ci(62, 54, 3.4, PAL["sun"]), ci(70, 60, 3.4, PAL["pink"]),
                    ln(50, 44, 50, 34, sw=2.2), rr(42, 28, 16, 6, 3, PAL["ink"])])


def e_headphones():
    return "".join([pa("M 24 60 q 0 -36 26 -36 q 26 0 26 36", fill="none", sw=SW * 2.2),
                    rr(14, 52, 18, 30, 8, PAL["grape"]),
                    rr(68, 52, 18, 30, 8, PAL["grape"]),
                    rr(18, 57, 10, 20, 5, INK, sw=SW * 0.7),
                    rr(72, 57, 10, 20, 5, INK, sw=SW * 0.7)])


def e_clock():
    return "".join([ci(50, 52, 32, PAL["mint"]),
                    ci(50, 52, 25, PAL["white"], sw=SW * 0.8),
                    "".join(ci(50 + 18 * __import__("math").cos(a * 3.14159 / 6),
                               52 + 18 * __import__("math").sin(a * 3.14159 / 6), 1.8, INK, sw=0)
                            for a in range(12)),
                    ln(50, 52, 50, 36, sw=2.4), ln(50, 52, 62, 56, sw=2.4),
                    rr(28, 14, 8, 10, 3, PAL["mint"], sw=SW * 0.7),
                    rr(64, 14, 8, 10, 3, PAL["mint"], sw=SW * 0.7)])


def e_laptop():
    return "".join([pa("M 22 70 q -4 -34 2 -40 h 52 q 6 6 2 40 z", fill=INK),
                    rr(28, 34, 44, 28, 3, PAL["sky"]),
                    pa("M 34 56 q 10 -14 18 0", sw=SW * 0.8, stroke=PAL["white"]),
                    rr(10, 70, 80, 8, 4, PAL["metal"]),
                    ln(50, 74, 50, 74.5, sw=2.0)])


# ================================================================== food set
def food_apple():
    return "".join([ci(50, 58, 28, PAL["coral"]),
                    pa("M 50 32 q -2 -12 8 -18 q 2 12 -8 18", fill=PAL["grass"], sw=SW * 0.9),
                    el(42, 44, 7, 5, PAL["white"], sw=0, extra='opacity="0.5"')])


def food_carrot():
    return "".join([pa("M 60 24 q 20 8 14 34 q -6 20 -22 28 q -8 -18 -6 -34 q 2 -20 14 -28 z",
                       fill=PAL["coral"]),
                    pa("M 62 24 q -2 -12 -8 -16 q 8 0 12 8 q 4 -8 12 -8 q -8 6 -10 16 z",
                       fill=PAL["grass"]),
                    "".join(ln(54 + i * 6, 44 + i * 4, 62 + i * 6, 46 + i * 4, sw=SW * 0.5) for i in range(3))])


def food_strawberry():
    return "".join([pa("M 50 30 q 26 2 24 24 q -2 22 -24 34 q -22 -12 -24 -34 q -2 -22 24 -24 z",
                       fill=PAL["coral"]),
                    pa("M 38 28 q 12 -10 24 0 q -12 -2 -24 0 z", fill=PAL["grass"]),
                    "".join(ci(x, y, 1.8, PAL["lemon"], sw=0)
                            for x, y in [(42, 48), (58, 50), (50, 58), (40, 62), (60, 64), (50, 72)])])


def food_cupcake():
    return "".join([pa("M 30 52 h 40 l -6 34 q -12 6 -28 0 z", fill=PAL["lemon"]),
                    "".join(ln(34 + i * 8, 56, 32 + i * 8, 82, sw=SW * 0.5) for i in range(4)),
                    ci(50, 40, 18, PAL["pink"]),
                    ci(40, 32, 8, PAL["cream"]), ci(60, 32, 8, PAL["cream"]),
                    ci(50, 26, 7, PAL["coral"]), ci(50, 14, 3, PAL["sun"])])


def food_sushi():
    return "".join([rr(20, 44, 26, 32, 8, PAL["white"]),
                    rr(20, 40, 26, 8, 4, PAL["grass"]),
                    rr(52, 44, 26, 32, 8, PAL["white"]),
                    rr(52, 38, 26, 12, 5, PAL["coral"]),
                    ln(58, 54, 72, 54, sw=SW * 0.6),
                    pa("M 12 78 q 38 8 76 0", sw=SW * 0.9)])


FOOD = [
    ("plate", "Plate with food", o_plate, ("plate", "dish")),
    ("cup", "Mug", o_cup, ("cup", "drink")),
    ("bottle", "Bottle", o_bottle, ("bottle", "drink")),
    ("cake", "Birthday cake", o_cake, ("cake", "dessert", "party")),
    ("pizza", "Pizza", o_pizza, ("pizza", "food")),
    ("burger", "Burger", o_burger, ("burger", "food")),
    ("icecream", "Ice cream", o_icecream, ("icecream", "dessert")),
    ("drink", "Milkshake", o_drink, ("drink", "dessert")),
    ("apple", "Apple", food_apple, ("fruit", "food")),
    ("carrot", "Carrot", food_carrot, ("vegetable", "food")),
    ("strawberry", "Strawberry", food_strawberry, ("fruit", "food")),
    ("cupcake", "Cupcake", food_cupcake, ("dessert", "food")),
    ("sushi", "Sushi set", food_sushi, ("food", "japanese")),
]

OBJECTS = [
    ("camera", "Camera", o_camera, ("tech", "camera")),
    ("book", "Open book", o_book, ("book", "school")),
    ("notebook", "Notebook", o_notebook, ("school", "notebook")),
    ("teddy", "Teddy bear", o_teddy, ("toy", "teddy")),
    ("doll", "Doll", o_doll, ("toy", "doll")),
    ("ball", "Ball", o_ball, ("toy", "sport")),
    ("bike", "Bicycle", o_bike, ("vehicle", "bike")),
    ("skateboard", "Skateboard", o_skateboard, ("sport", "skate")),
    ("guitar", "Guitar", o_guitar, ("music", "instrument")),
    ("hammer", "Hammer", lambda: "".join([
        el(44, 82, 10, 4, PAL["metal"], sw=SW * 0.6),
        ln(52, 22, 44, 74, sw=SW * 1.5),
        rr(34, 14, 38, 18, 5, PAL["metal"]),
        rr(34, 14, 12, 18, 4, PAL["metal_d"])]), ("tool", "diy")),
    ("screwdriver", "Screwdriver", lambda: "".join([
        ln(50, 24, 50, 54, sw=SW * 1.1),
        rr(42, 52, 16, 30, 6, PAL["grape"]),
        rr(42, 78, 16, 12, 5, PAL["grape_d"]),
        ci(50, 20, 4, PAL["metal"], sw=SW * 0.7)]), ("tool", "diy")),
    ("paintbrush", "Paint brush", lambda: "".join([
        pa("M 56 18 q 8 14 -4 26 l -12 12 -10 -10 12 -12 q 12 -12 14 -16 z",
           fill=PAL["sun"]),
        rr(24, 44, 16, 14, 4, PAL["metal"], extra='transform="rotate(-45 32 51)"'),
        pa("M 38 52 q -12 10 -14 30 q 20 -2 30 -14 z", fill=PAL["pink"])]),
     ("tool", "art")),
    ("broom", "Broom", o_broom, ("cleaning",)),
    ("towel", "Towels", o_towel, ("bathroom", "cleaning")),
    ("vase", "Vase with flowers", o_vase, ("decor", "flowers")),
    ("plant", "Potted plant", o_plant_small, ("plant", "decor")),
    ("phone_stand", "Phone stand", o_phone_stand, ("tech", "decor")),
]

ELECTRONICS = [
    ("console", "Console + pad", o_console, ("gaming", "tech")),
    ("console_pad", "Game controller", e_console_small, ("gaming", "tech")),
    ("headphones_e", "Headphones", e_headphones, ("audio", "tech")),
    ("fan", "Fan", lambda: "".join([
        ci(50, 50, 34, PAL["sky_l"]), ci(50, 50, 30, "white", sw=0),
        *[pa(f"M 50 50 q {dx*26:.1f} {dy*26:.1f} {dx*10:.1f} {dy*34:.1f} "
             f"q {-dx*22:.1f} {-dy*6:.1f} {-dx*10:.1f} {-dy*34:.1f} z",
             fill=PAL["sky"], sw=SW * 0.75)
          for dx, dy in ((1, -0.45), (-0.35, 1), (-0.65, -0.9))],
        ci(50, 50, 8, PAL["metal"]),
        ln(50, 84, 50, 92, sw=SW * 1.2)]), ("appliance", "cooling")),
    ("clock", "Wall clock", e_clock, ("decor", "time")),
    ("laptop", "Laptop", e_laptop, ("tech", "work")),
]

# ================================================================== animals
def _animal(base, inner=PAL["cream"], ears="round", tail="curl", muzzle=True, stripes=None):
    out = [ground(50, 92, 30, 4)]
    if tail == "curl":
        out.append(pa("M 74 70 q 18 -2 12 -16 q -4 -8 -10 -2", fill="none", sw=SW * 1.4))
    elif tail == "long":
        out.append(pa("M 74 66 q 20 4 16 20", fill="none", sw=SW * 1.6))
    elif tail == "stub":
        out.append(ci(76, 68, 6, base))
    if ears == "round":
        out += [ci(34, 30, 9, base), ci(66, 30, 9, base)]
        out += [ci(34, 30, 4.5, inner, sw=SW * 0.6), ci(66, 30, 4.5, inner, sw=SW * 0.6)]
    elif ears == "pointy":
        out += [pa("M 26 36 l 4 -20 l 14 12 z", fill=base),
                pa("M 74 36 l -4 -20 l -14 12 z", fill=base)]
    elif ears == "floppy":
        out += [el(28, 38, 8, 14, base), el(72, 38, 8, 14, base)]
    out.append(el(50, 50, 28, 26, base))
    if stripes:
        out += [pa(f"M 30 {40+i*8} q 20 -6 40 0", sw=SW * 1.2, stroke=stripes) for i in range(3)]
    if muzzle:
        out.append(el(50, 62, 16, 12, inner, sw=SW * 0.8))
    out += [ci(41, 46, 3.4, INK, sw=0), ci(59, 46, 3.4, INK, sw=0),
            ci(42.4, 44.8, 1.2, PAL["white"], sw=0), ci(60.4, 44.8, 1.2, PAL["white"], sw=0)]
    if muzzle:
        out += [pa("M 46 58 q 4 4 8 0", sw=SW * 0.7),
                pa("M 50 60 v 4", sw=SW * 0.6),
                pa("M 45 64 q 5 3 10 0", sw=SW * 0.6)]
    out += [el(36, 60, 3.4, 2.2, PAL["pink"], sw=0, extra='opacity="0.6"'),
            el(64, 60, 3.4, 2.2, PAL["pink"], sw=0, extra='opacity="0.6"')]
    return "".join(out)


def a_cat():
    return _animal("#F7C77A", ears="pointy", tail="long", stripes="#D98C3E")


def a_dog():
    return _animal("#C98E5A", ears="floppy", tail="curl")


def a_rabbit():
    out = [ground(50, 92, 28, 4),
           el(42, 22, 7, 20, "#F4F1F7"), el(58, 22, 7, 20, "#F4F1F7"),
           el(42, 22, 3.4, 14, PAL["pink"], sw=SW * 0.6), el(58, 22, 3.4, 14, PAL["pink"], sw=SW * 0.6),
           el(50, 56, 26, 28, "#F8F5FA"),
           ci(41, 52, 3.4, INK, sw=0), ci(59, 52, 3.4, INK, sw=0),
           ci(42.4, 50.8, 1.2, PAL["white"], sw=0), ci(60.4, 50.8, 1.2, PAL["white"], sw=0),
           pa("M 46 62 q 4 4 8 0", sw=SW * 0.7), pa("M 50 60 v 3", sw=SW * 0.6),
           el(38, 62, 3.4, 2.2, PAL["pink"], sw=0, extra='opacity="0.6"'),
           el(62, 62, 3.4, 2.2, PAL["pink"], sw=0, extra='opacity="0.6"')]
    return "".join(out)


def a_bird():
    return "".join([ground(50, 92, 22, 4),
                    el(50, 56, 26, 24, PAL["sky"]),
                    el(46, 52, 14, 12, PAL["white"], sw=SW * 0.8),
                    ci(44, 48, 3.2, INK, sw=0), ci(56, 48, 3.2, INK, sw=0),
                    pa("M 50 52 l 10 4 l -10 4 z", fill=PAL["sun"]),
                    pa("M 34 58 q 14 12 30 6", sw=SW * 1.4, stroke=PAL["sky_d"]),
                    ln(46, 80, 46, 88, sw=2.0), ln(54, 80, 54, 88, sw=2.0)])


def a_fish():
    return "".join([el(46, 52, 30, 20, PAL["coral"]),
                    pa("M 76 52 l 18 -14 v 28 z", fill=PAL["coral"]),
                    el(34, 46, 10, 12, PAL["peach"], sw=SW * 0.7),
                    ci(34, 46, 3.4, INK, sw=0), ci(35.2, 45, 1.2, PAL["white"], sw=0),
                    pa("M 30 46 q 6 10 0 18", sw=SW * 0.6),
                    pa("M 44 34 q 10 6 20 0", sw=SW * 1.2, stroke=PAL["white"]),
                    pa("M 44 70 q 10 -6 20 0", sw=SW * 1.2, stroke=PAL["white"])])


def a_turtle():
    return "".join([ground(50, 90, 30, 4),
                    el(50, 60, 30, 20, PAL["grass_d"]),
                    pa("M 26 58 q 24 -14 48 0", sw=SW * 0.9, stroke=PAL["grass"]),
                    ln(50, 42, 50, 78, sw=SW * 0.7), ln(30, 62, 70, 62, sw=SW * 0.7),
                    el(24, 74, 8, 5, PAL["grass"]), el(76, 76, 8, 5, PAL["grass"]),
                    ci(82, 44, 10, PAL["grass"], sw=SW * 0.9),
                    ci(79, 42, 2.6, INK, sw=0), ci(86, 42, 2.6, INK, sw=0),
                    pa("M 79 50 q 3 3 6 0", sw=SW * 0.6),
                    el(80, 47, 2.4, 1.6, PAL["pink"], sw=0, extra='opacity="0.6"'),
                    el(87, 47, 2.4, 1.6, PAL["pink"], sw=0, extra='opacity="0.6"')])


ANIMALS = [
    ("cat", "Cat", a_cat, ("pet", "cat", "animal")),
    ("dog", "Dog", a_dog, ("pet", "dog", "animal")),
    ("rabbit", "Rabbit", a_rabbit, ("pet", "rabbit", "animal")),
    ("bird", "Bird", a_bird, ("pet", "bird", "animal")),
    ("fish", "Fish", a_fish, ("pet", "fish", "animal")),
    ("turtle", "Turtle", a_turtle, ("pet", "turtle", "animal")),
]

# ================================================================== vehicles
def v_car():
    return "".join([ground(50, 62, 40, 4),
                    pa("M 10 50 q 2 -18 18 -20 h 44 q 16 2 18 20 q 0 8 -8 8 h -64 q -8 0 -8 -8 z",
                       fill=PAL["coral"]),
                    rr(28, 26, 44, 12, 6, PAL["glass"]),
                    ln(50, 26, 50, 38, sw=SW * 0.8),
                    ci(28, 60, 9, INK), ci(28, 60, 4, PAL["metal"]),
                    ci(72, 60, 9, INK), ci(72, 60, 4, PAL["metal"]),
                    rr(78, 44, 8, 6, 2, PAL["sun"], sw=SW * 0.6),
                    ci(14, 44, 3, PAL["sun"], sw=SW * 0.6)])


def v_bus():
    return "".join([ground(50, 64, 44, 4),
                    rr(6, 16, 88, 44, 8, PAL["sun"]),
                    "".join(rr(12 + i * 15, 22, 12, 12, 3, PAL["sky"], sw=SW * 0.8) for i in range(5)),
                    rr(6, 40, 88, 6, 2, PAL["white"], sw=SW * 0.6),
                    ci(24, 62, 8, INK), ci(24, 62, 3.4, PAL["metal"]),
                    ci(76, 62, 8, INK), ci(76, 62, 3.4, PAL["metal"])])


def v_taxi():
    out = v_car().replace(PAL["coral"], PAL["sun"])
    return out + rr(34, 16, 32, 8, 3, PAL["white"]) + pa("M 34 24 h 32", sw=SW * 0.6)


def v_moto():
    return "".join([ci(24, 58, 13, sw=2.8), ci(76, 58, 13, sw=2.8),
                    ci(24, 58, 3.2, PAL["metal"]), ci(76, 58, 3.2, PAL["metal"]),
                    # frame
                    pa("M 24 58 l 16 -16 h 20 l 16 16", fill="none", sw=SW * 2.6),
                    pa("M 44 42 q 10 -10 22 -4", fill="none", sw=SW * 2.0),
                    # seat + tank
                    rr(30, 34, 26, 9, 4, PAL["grape"]),
                    rr(56, 30, 12, 12, 4, PAL["coral"]),
                    # handlebar + mirror
                    ln(72, 30, 78, 44, sw=2.4),
                    ln(66, 28, 82, 28, sw=2.4),
                    # headlight
                    ci(80, 44, 4, PAL["sun"], sw=SW * 0.8),
                    # exhaust
                    rr(52, 56, 18, 5, 2.5, PAL["metal"], sw=SW * 0.8)])


def v_scooter():
    return "".join([ci(24, 62, 10, sw=2.4), ci(74, 62, 10, sw=2.4),
                    rr(18, 46, 44, 10, 5, PAL["mint"]),
                    ln(62, 46, 70, 22, sw=2.4), ln(58, 22, 80, 22, sw=2.4),
                    rr(26, 38, 18, 8, 3, PAL["white"], sw=SW * 0.7)])


def v_van():
    return "".join([ground(50, 62, 40, 4),
                    pa("M 8 50 v -22 q 0 -6 6 -6 h 44 l 14 14 v 14 q -4 8 -12 8 h -44 q -8 0 -8 -8 z",
                       fill=PAL["teal"]),
                    rr(48, 26, 16, 12, 3, PAL["glass"]),
                    rr(20, 40, 20, 10, 2, PAL["white"], sw=SW * 0.6),
                    ci(26, 60, 8, INK), ci(74, 60, 8, INK),
                    ci(26, 60, 3.4, PAL["metal"]), ci(74, 60, 3.4, PAL["metal"])])


def c_trafficlight():
    return "".join([rr(38, 8, 24, 52, 8, INK),
                    ci(50, 20, 6, PAL["coral"]), ci(50, 34, 6, PAL["sun"]),
                    ci(50, 48, 6, PAL["grass"]),
                    ln(50, 60, 50, 88, sw=3.0), ln(38, 88, 62, 88, sw=3.0)])


def c_bench():
    return "".join([ground(50, 88, 34, 4),
                    rr(14, 34, 72, 10, 4, PAL["wood"]),
                    rr(14, 48, 72, 10, 4, PAL["wood"]),
                    ln(24, 58, 20, 82, sw=2.6), ln(76, 58, 80, 82, sw=2.6),
                    ln(24, 58, 76, 58, sw=2.2)])


def c_streetlamp():
    return "".join([ln(50, 20, 50, 86, sw=3.0), ln(38, 86, 62, 86, sw=3.0),
                    pa("M 34 20 h 32 l -6 -12 h -20 z", fill=PAL["sun"]),
                    ci(50, 26, 4, PAL["sun"])])


def c_tree():
    return "".join([ground(50, 92, 24, 4),
                    rr(46, 60, 8, 30, 3, PAL["wood_d"]),
                    ci(50, 44, 26, PAL["grass"]),
                    ci(32, 52, 14, PAL["grass_d"]),
                    ci(68, 52, 14, PAL["grass_d"]),
                    "".join(ci(44 + i * 10, 36 + (i % 2) * 8, 2.4, PAL["coral"], sw=0) for i in range(4))])


def c_bush():
    return "".join([ground(50, 88, 26, 4),
                    ci(36, 62, 16, PAL["grass"]), ci(64, 62, 16, PAL["grass"]),
                    ci(50, 52, 18, PAL["grass_d"]),
                    "".join(ci(40 + i * 12, 66, 2.4, PAL["pink"], sw=0) for i in range(3))])


def c_fence():
    return "".join([ln(8, 46, 92, 46, sw=2.6), ln(8, 70, 92, 70, sw=2.6)] +
                   [pa(f"M {14 + i * 18} 36 l 10 0 l -2 50 l -6 0 z", fill=PAL["white"])
                    for i in range(5)])


def c_sign():
    return "".join([ln(50, 52, 50, 90, sw=3.0),
                    ci(50, 34, 22, PAL["sky"]),
                    pa("M 40 40 h 20 l -4 0 v 10 h 4 l -10 8 l -10 -8 h 4 v -10 z", fill=PAL["white"],
                       sw=SW * 0.6)])


def c_busstop():
    return "".join([ground(50, 90, 34, 4),
                    rr(10, 20, 80, 12, 4, PAL["pink"]),
                    ln(18, 32, 18, 78, sw=2.6), ln(82, 32, 82, 78, sw=2.6),
                    rr(26, 44, 48, 18, 4, PAL["white"]),
                    pa("M 32 52 h 16 M 32 56 h 10", sw=SW * 0.7)])


VEHICLES = [
    ("car", "Car", v_car, ("vehicle", "car")),
    ("bus", "Bus", v_bus, ("vehicle", "bus")),
    ("taxi", "Taxi", v_taxi, ("vehicle", "taxi")),
    ("moto", "Motorcycle", v_moto, ("vehicle", "moto")),
    ("scooter", "Scooter", v_scooter, ("vehicle", "scooter")),
    ("van", "Delivery van", v_van, ("vehicle", "van")),
]

CITY = [
    ("trafficlight", "Traffic light", c_trafficlight, ("street", "city")),
    ("bench", "Bench", c_bench, ("street", "park")),
    ("streetlamp", "Street lamp", c_streetlamp, ("street", "city")),
    ("tree", "Tree", c_tree, ("nature", "plant")),
    ("bush", "Bush", c_bush, ("nature", "plant")),
    ("fence", "Fence", c_fence, ("street", "garden")),
    ("sign", "Road sign", c_sign, ("street", "city")),
    ("parking_sign", "Parking sign", lambda: "".join([
        ground(50, 90, 22, 3.5), ln(50, 88, 50, 46, sw=SW * 1.1),
        rr(26, 16, 48, 34, 7, PAL["sky"]),
        pa("M 38 44 v -20 h 12 q 9 0 9 8 q 0 8 -9 8 h -7", fill="none", sw=SW * 1.2)]),
     ("sign", "street")),
    ("trash_bin", "Trash bin", lambda: "".join([
        ground(50, 90, 20, 3.5), rr(32, 30, 36, 52, 8, PAL["teal"]),
        rr(29, 22, 42, 12, 5, PAL["teal_d"]),
        ln(50, 40, 50, 70, sw=SW * 0.7),
        ln(38, 46, 46, 46, sw=SW * 0.6), ln(54, 46, 62, 46, sw=SW * 0.6)]),
     ("street", "clean")),
    ("mailbox", "Mailbox", lambda: "".join([
        ground(50, 92, 18, 3.5), rr(44, 58, 12, 32, 3, PAL["metal"]),
        rr(24, 26, 52, 30, 12, PAL["coral"]),
        rr(24, 26, 52, 12, 8, PAL["coral_d"]),
        rr(56, 40, 12, 8, 2, PAL["cream"], sw=SW * 0.7)]), ("street", "post")),
    ("hydrant", "Fire hydrant", lambda: "".join([
        ground(50, 92, 18, 3.5), rr(38, 36, 24, 48, 8, PAL["coral"]),
        rr(30, 44, 8, 10, 3, PAL["coral_d"]), rr(62, 44, 8, 10, 3, PAL["coral_d"]),
        el(50, 34, 13, 6, PAL["coral_d"]),
        ci(50, 28, 5, PAL["coral"], sw=SW * 0.8)]), ("street", "city")),
    ("busstop", "Bus stop", c_busstop, ("street", "city")),
]

# ================================================================== plants
def p_cactus():
    return "".join([pa("M 38 88 h 24 l -2 -14 h -20 z", fill=PAL["coral"]),
                    rr(42, 26, 16, 50, 8, PAL["grass"]),
                    pa("M 42 54 q -12 0 -12 -12 v -6", fill="none", sw=SW * 1.6, stroke=PAL["grass"]),
                    pa("M 58 60 q 12 0 12 -12 v -8", fill="none", sw=SW * 1.6, stroke=PAL["grass"]),
                    "".join(ln(46 + (i % 2) * 8, 36 + i * 10, 50 + (i % 2) * 8, 36 + i * 10, sw=1.0)
                            for i in range(4))])


def p_flowers():
    return "".join([rr(38, 62, 24, 26, 4, PAL["peach"]),
                    ln(50, 62, 50, 30, sw=1.8),
                    ci(50, 26, 10, PAL["pink"]), ci(50, 26, 4, PAL["sun"]),
                    ln(50, 46, 38, 34, sw=1.6), ci(38, 32, 7, PAL["lilac"]), ci(38, 32, 3, PAL["sun"]),
                    ln(50, 50, 62, 40, sw=1.6), ci(62, 38, 7, PAL["sky"]), ci(62, 38, 3, PAL["sun"])])


def p_leafy():
    return "".join([pa("M 34 84 h 32 l -4 -22 h -24 z", fill=PAL["mint"]),
                    pa("M 50 62 q -20 -10 -18 -34 q 20 4 18 34", fill=PAL["grass"]),
                    pa("M 50 62 q 20 -12 18 -36 q -20 6 -18 36", fill=PAL["grass_d"]),
                    pa("M 50 62 q -2 -26 0 -44", sw=SW * 0.7)])


def p_bonsai():
    return "".join([rr(34, 70, 32, 18, 4, PAL["sun"]),
                    pa("M 50 70 q -6 -14 2 -22 q 2 8 8 4 q 8 -6 2 -14", fill="none", sw=SW * 1.6),
                    ci(38, 34, 12, PAL["grass_d"]),
                    ci(60, 28, 14, PAL["grass"]),
                    ci(66, 40, 9, PAL["grass_d"])])


PLANTS = [
    ("cactus", "Cactus", p_cactus, ("plant", "decor")),
    ("flowers", "Flower pot", p_flowers, ("plant", "flowers")),
    ("leafy", "Leafy plant", p_leafy, ("plant", "decor")),
    ("bonsai", "Bonsai", p_bonsai, ("plant", "japanese")),
]

# ================================================================== UI
def ui_button():
    return "".join([rr(8, 30, 84, 40, 18, PAL["mint_d"]),
                    rr(8, 34, 84, 32, 16, PAL["mint_d"], sw=0),
                    shade("M 16 36 q 44 -6 68 0 v 10 q -34 -6 -68 0 z", fill="#FFFFFF", opacity=.28),
                    pa("M 34 50 h 32", sw=4.0, stroke=PAL["white"]),
                    pa("M 58 42 l 10 8 l -10 8", sw=4.0, stroke=PAL["white"])])


def ui_heart():
    return pa("M 50 86 C 6 54 16 22 34 20 C 44 19 50 28 50 32 C 50 28 56 19 66 20 "
              "C 84 22 94 54 50 86 Z", fill=PAL["pink"], sw=SW * 1.3)


def ui_coin():
    return "".join([ci(50, 52, 34, PAL["sun"]),
                    ci(50, 52, 26, PAL["lemon"], sw=SW * 0.9),
                    pa("M 50 34 l 5 12 l 13 1 l -10 9 l 3 13 l -11 -7 l -11 7 l 3 -13 l -10 -9 l 13 -1 z",
                       fill=PAL["sun"], sw=SW * 0.8)])


def ui_star():
    return pa("M 50 12 l 11 26 l 28 2 l -21 19 l 7 28 l -25 -15 l -25 15 l 7 -28 l -21 -19 l 28 -2 z",
              fill=PAL["sun"], sw=SW * 1.2)


def ui_bubble():
    return "".join([pa("M 14 30 q 0 -14 14 -14 h 44 q 14 0 14 14 v 24 q 0 14 -14 14 h -26 l -14 14 v -14 h -4 "
                       "q -14 0 -14 -14 z", fill=PAL["white"]),
                    pa("M 34 46 q 8 -10 16 0 q 8 10 16 -2", sw=SW * 0.9)])


UI = [
    ("btn_play", "Button — play", ui_button, ("ui", "button")),
    ("heart", "Heart", ui_heart, ("ui", "icon", "like")),
    ("coin", "Coin", ui_coin, ("ui", "icon", "money")),
    ("star", "Star", ui_star, ("ui", "icon", "favorite")),
    ("bubble", "Speech bubble", ui_bubble, ("ui", "icon", "dialogue")),
]


# ================================================================== registry
# ------------------------------------------------------------------ hairstyles
# Character heads wearing each HAIR_SHAPES style — drag-and-drop wigs for the chibi bases.
def hairstyle_assets():
    from .characters import CHARACTERS, HAIR_SHAPES, body

    styles = [
        ("short", "Short crop"),
        ("bob", "Bob"),
        ("buns", "Space buns"),
        ("long", "Long waves"),
        ("curly", "Curls"),
        ("buzz", "Buzz cut"),
        ("ponytail", "Ponytail"),
        ("curl_baby", "Baby sprout"),
    ]
    colours = [("black", "#3B2E4A"), ("brown", "#8A5A3B"), ("gold", "#E8C063"),
               ("auburn", "#B85C3E"), ("blue", "#5AA6D8"), ("pink", "#F58FB8"),
               ("mint", "#8FD9C4"), ("lilac", "#B79CF0"), ("silver", "#D9DDE6")]
    out = []
    base = dict(CHARACTERS[0])
    base.update(top="#FFFFFF", bottom="#FFFFFF", skirt=False, glasses=False, cap=None,
                apron=False)
    for key, label in styles:
        cfg = dict(base)
        cfg["hair_style"] = key
        cfg["hair"] = colours[0][1]
        out.append(Asset(f"hair_{key}", "hairstyles", f"Hair — {label}",
                         (lambda c=cfg: body(c, "happy")), 100, 100,
                         ("hair", "hairstyle", key)))
    for key, label in styles[:4]:
        for cname, cval in colours[1:]:
            cfg = dict(base)
            cfg["hair_style"] = key
            cfg["hair"] = cval
            out.append(Asset(f"hair_{key}_{cname}", "hairstyles",
                             f"Hair — {label} ({cname})",
                             (lambda c=cfg: body(c, "happy")), 100, 100,
                             ("hair", "hairstyle", key, cname)))
    return out


# ------------------------------------------------------------------ base bodies
HAIRLESS = [
    # (id, name, cfg overrides, tags)
    ("base_kid_girl", "Base body — kid (girl)", dict(skirt=True), ("base", "kid", "girl")),
    ("base_kid_boy", "Base body — kid (boy)", dict(), ("base", "kid", "boy")),
    ("base_teen_girl", "Base body — teen (girl)", dict(skirt=True), ("base", "teen", "girl")),
    ("base_teen_boy", "Base body — teen (boy)", dict(), ("base", "teen", "boy")),
    ("base_adult_woman", "Base body — adult (woman)", dict(skirt=True), ("base", "adult", "woman")),
    ("base_adult_man", "Base body — adult (man)", dict(), ("base", "adult", "man")),
    ("base_senior", "Base body — senior", dict(skirt=True), ("base", "senior")),
    ("base_baby", "Base body — baby", dict(), ("base", "baby")),
    ("base_doctor", "Base body — doctor", dict(), ("base", "adult", "doctor")),
]


def base_body_assets():
    from .characters import CHARACTERS, body, EXPRESSIONS

    skins = [(c["skin"], c["id"]) for c in CHARACTERS]
    out = []
    for bid, name, overrides, tags in HAIRLESS:
        cfg = dict(CHARACTERS[0])
        cfg.update(top="#FFFFFF", bottom="#FFFFFF", skirt=False, glasses=False,
                   cap=None, apron=False, hair_style="buzz")
        cfg.update(overrides)
        idx = 0
        skin = skins[idx][0]
        # pick a skin per base so the set reads as a family without repeating
        pick = {"base_kid_girl": 0, "base_kid_boy": 1, "base_teen_girl": 2,
                "base_teen_boy": 3, "base_adult_woman": 1, "base_adult_man": 4,
                "base_senior": 0, "base_baby": 0, "base_doctor": 2}[bid]
        cfg["skin"] = skins[pick][0]
        out.append(Asset(bid, "hairstyles", name,
                         (lambda c=cfg: body(c, "happy")), 100, 100,
                         tuple(dict.fromkeys(tags + ("bald", "wig-less")))))
    # expression faces on a transparent background (eyes/mouth only, no head disc)
    return out


# ------------------------------------------------------------------ decor
DECOR = [
    ("poster", "Wall poster", lambda: "".join([
        rr(26, 20, 48, 62, 5, PAL["cream"]),
        rr(32, 28, 36, 30, 3, PAL["sky"], sw=SW * 0.8),
        ci(60, 34, 6, PAL["sun"], sw=SW * 0.8),
        pa("M 32 58 l 14 -14 8 8 8 -10 6 16 z", fill=PAL["mint"], sw=SW * 0.8),
        ln(38, 70, 62, 70, sw=SW * 0.8)]), ("wall", "art")),
    ("wall_clock", "Wall clock", lambda: "".join([
        ci(50, 50, 34, "white"), ci(50, 50, 28, PAL["cream"], sw=0),
        ln(50, 50, 50, 30, sw=SW), ln(50, 50, 62, 56, sw=SW), ci(50, 50, 3.4, INK)]),
     ("wall", "time")),
    ("picture_frame", "Picture frame", lambda: "".join([
        rr(16, 22, 68, 58, 6, PAL["wood"]), rr(23, 29, 54, 44, 3, "white", sw=SW * 0.8),
        ci(38, 42, 7, PAL["sun"], sw=SW * 0.7),
        pa("M 23 66 l 16 -18 10 9 8 -8 20 17 z", fill=PAL["mint"], sw=SW * 0.8)]),
     ("wall", "art")),
    ("string_lights", "String lights", lambda: "".join([
        pa("M 10 34 q 20 22 40 0 q 20 -22 40 0", fill="none", sw=SW * 0.8),
        *[ci(x, y, 5.5, PAL[c]) for x, y, c in
          ((22, 46, "lemon"), (36, 50, "pink"), (50, 48, "sky"), (64, 50, "mint"),
           (78, 44, "coral"))]]), ("wall", "light")),
    ("cushion", "Cushion", lambda: "".join([
        rr(20, 28, 60, 46, 14, PAL["pink"]),
        rr(30, 36, 40, 30, 9, PAL["pink"], sw=SW * 0.8, extra='fill-opacity="0.35"'),
        ci(20, 28, 3.2, PAL["pink"]), ci(80, 28, 3.2, PAL["pink"]),
        ci(20, 74, 3.2, PAL["pink"]), ci(80, 74, 3.2, PAL["pink"]),
        pa("M 42 52 q 8 -6 16 0", fill="none", sw=SW * 0.7)]), ("soft", "pillow")),
    ("candle", "Candle", lambda: "".join([
        ground(50, 88, 20, 3.5), rr(40, 46, 20, 42, 6, PAL["cream"]),
        el(50, 46, 10, 4, PAL["cream"]),
        pa("M 50 44 q -6 -8 0 -14 q 6 6 0 14 z", fill=PAL["sun"]),
        ln(50, 30, 50, 26, sw=SW * 0.6)]), ("light", "cozy")),
    ("balloon", "Balloon", lambda: "".join([
        el(50, 34, 24, 28, PAL["coral"]),
        pa("M 45 60 l 10 0 -5 7 z", fill=PAL["coral"], sw=SW * 0.7),
        pa("M 50 67 q 7 12 0 22 q -7 -10 0 -22", fill="none", sw=SW * 0.8)]),
     ("party", "decor")),
    ("banner", "Party banner", lambda: "".join([
        pa("M 12 30 q 38 20 76 0", fill="none", sw=SW * 0.8),
        *[pa(f"M {x} 34 l 11 0 -5.5 15 z", fill=PAL[c], sw=SW * 0.75)
          for x, c in ((16, "pink"), (34, "lemon"), (52, "mint"), (70, "sky"))]]),
     ("party", "decor")),
    ("snow_globe", "Snow globe", lambda: "".join([
        ground(50, 90, 24, 4), rr(30, 74, 40, 14, 6, PAL["wood"]),
        ci(50, 48, 24, PAL["sky"], extra='fill-opacity="0.55"'),
        pa("M 38 62 l 8 -14 8 14 z", fill=PAL["grass"], sw=SW * 0.7),
        ci(60, 40, 3, "#FFFFFF", sw=0), ci(40, 34, 2.4, "#FFFFFF", sw=0),
        ci(58, 30, 2.0, "#FFFFFF", sw=0)]), ("shelf", "cozy")),
]

# ------------------------------------------------------------------ registry
SECTIONS = [
    # (category id, title, asset count is derived)
    "rooms", "characters", "expressions", "hairstyles", "clothing",
    "furniture", "objects", "electronics", "food", "animals",
    "vehicles", "outdoor", "decor", "ui",
]


def make_assets():
    from .characters import character_assets, clothing_assets, EXPRESSIONS
    from .style import doc, face as draw_face, el as ellipse
    from .rooms import ROOMS

    assets = []
    # rooms: interiors + outdoor scenes share one section, tagged for filtering
    for a in ROOMS:
        if a.category == "outdoor":
            a.category = "rooms"
            a.tags = tuple(dict.fromkeys(tuple(a.tags) + ("outdoor",)))
        assets.append(a)
    assets += character_assets()
    assets += clothing_assets()
    assets += hairstyle_assets()
    assets += base_body_assets()
    for cat, rows in (("furniture", FURNITURE), ("objects", OBJECTS),
                      ("electronics", ELECTRONICS), ("food", FOOD),
                      ("animals", ANIMALS), ("vehicles", VEHICLES),
                      ("outdoor", CITY), ("outdoor", PLANTS),
                      ("decor", DECOR), ("ui", UI)):
        for i, n, f, t in rows:
            assets.append(Asset(i, cat, n, f, 100, 100, t))
    for e in EXPRESSIONS:
        def _f(ee=e):
            return ellipse(50, 50, 34, 34, fill="#FFE3C9") + draw_face(50, 50, 30, ee)
        assets.append(Asset(f"expr_{e}", "expressions", f"Expression — {e}", _f, 100, 100,
                            ("expression", e)))
    return assets
