#!/usr/bin/env python3
"""Kawaii Dollhouse asset pack builder.

Pipeline
--------
SVG (code) --resvg--> RGBA PNG (trimmed) --Pillow--> atlas sheets 3840×2160

Outputs (all under the pack folder):
  assets/png/<category>/<id>.png      individual transparent PNGs
  exports/atlas_<category>.png        one 4K UHD sheet per category
  exports/atlas_manifest.json         grid geometry + files + sha256
  exports/contact_sheet.png           overview (1/4 scale, all categories)

Usage
  python3 build_atlas.py                # build everything
  python3 build_atlas.py --only rooms   # one category
  python3 build_atlas.py --check        # rebuild manifest only, no PNG writes

Requires: Pillow, resvg-py  (see requirements.txt)
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from PIL import Image, ImageDraw, ImageFont  # noqa: E402

from kawaii.style import doc, render_png  # noqa: E402
from kawaii.props import make_assets  # noqa: E402

PACK = Path(__file__).resolve().parent.parent
PNG_DIR = PACK / "assets" / "png"
EXPORT_DIR = PACK / "exports"

ATLAS_W, ATLAS_H = 3840, 2160
MARGIN = 24
LABEL_H = 34
SHEET_BG = (255, 253, 248, 255)   # atlases are opaque; sprites stay transparent

CAT_LAYOUT = {
    # id: (title, cols, rows, cell_w, cell_h, show_labels)
    "rooms":         ("Rooms & Outdoor Scenes", 5, 5, 760, 380, True),
    "characters":    ("Characters", 11, 12, 346, 148, False),
    "expressions":   ("Facial Expressions", 7, 2, 544, 960, True),
    "hairstyles":    ("Hairstyles & Base Bodies", 10, 5, 380, 401, True),
    "clothing":      ("Clothing & Accessories", 10, 3, 380, 600, True),
    "furniture":     ("Furniture", 10, 3, 380, 600, True),
    "objects":       ("Everyday Objects", 9, 2, 424, 940, True),
    "electronics":   ("Electronics", 6, 1, 630, 940, True),
    "food":          ("Food & Drinks", 7, 2, 544, 940, True),
    "animals":       ("Animals & Pets", 6, 1, 630, 940, True),
    "vehicles":      ("Vehicles", 6, 1, 630, 940, True),
    "outdoor":       ("Outdoor, City & Plants", 8, 2, 476, 940, True),
    "decor":         ("Home Decor", 5, 2, 760, 940, True),
    "ui":            ("Game UI", 5, 1, 760, 940, True),
}
CAT_ORDER = ["rooms", "characters", "expressions", "hairstyles", "clothing",
             "furniture", "objects", "electronics", "food", "animals",
             "vehicles", "outdoor", "decor", "ui"]

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]


def font(size: int):
    for p in FONT_CANDIDATES:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


PALETTE_SIZE = 256  # 8-bit palette: visually identical, ~4x smaller files


def save_png(im: Image.Image, path: Path, quantize: bool = True) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if quantize:
        im = im.quantize(colors=PALETTE_SIZE, method=Image.FASTOCTREE,
                         dither=Image.Dither.NONE)
    im.save(path, "PNG", optimize=True)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def cell_png_size(asset) -> tuple[int, int]:
    """Render target: fill the atlas cell minus padding, capped for repo size."""
    cat = asset.category
    if cat in CAT_LAYOUT:
        _, _, _, cw, chh, _ = CAT_LAYOUT[cat]
    else:
        cw = chh = 380
    return max(96, int(min(cw * 0.92, 640))), max(96, int(min(chh * 0.90, 640)))


def build_category(cat: str, assets: list, write_pngs: bool = True) -> dict:
    title, cols, rows, cw, ch, labels = CAT_LAYOUT[cat]
    items = [a for a in assets if a.category == cat]
    if not items:
        return {}
    sheet = Image.new("RGBA", (ATLAS_W, ATLAS_H), SHEET_BG)
    draw = ImageDraw.Draw(sheet)
    head = font(44)
    lbl = font(22)
    sub = font(26)

    # header band
    draw.rectangle([0, 0, ATLAS_W, 110], fill=(46, 36, 64, 255))
    draw.text((MARGIN + 8, 22), title, font=head, fill=(255, 255, 255, 255))
    draw.text((ATLAS_W - 470, 34), f"KAWAII DOLLHOUSE · {len(items):02d} assets",
              font=sub, fill=(205, 180, 255, 255))
    draw.text((ATLAS_W - 470, 68), f"{ATLAS_W}×{ATLAS_H} · transparent PNG per asset",
              font=lbl, fill=(155, 217, 255, 255))

    grid_top = 130
    grid_h = ATLAS_H - grid_top - MARGIN
    cell_w = (ATLAS_W - MARGIN * 2) / cols
    cell_h = grid_h / rows

    records = []
    for idx, a in enumerate(items):
        if idx >= cols * rows:
            raise SystemExit(f"{cat}: {len(items)} assets do not fit {cols}×{rows} cells")
        r, c = divmod(idx, cols)
        cx0 = MARGIN + c * cell_w
        cy0 = grid_top + r * cell_h
        # guide box (very light)
        draw.rounded_rectangle([cx0 + 5, cy0 + 5, cx0 + cell_w - 5, cy0 + cell_h - 5],
                               radius=14, outline=(46, 36, 64, 22), width=2)
        png_path = PNG_DIR / cat / f"{a.id}.png"
        if write_pngs and not png_path.exists():
            h = 70 if a.id in {"car", "bus", "taxi", "moto", "scooter", "van"} else 100
            mw, mh = cell_png_size(a)
            render_png(doc(a.draw(), a.w, h), str(png_path), max(mw, mh), postprocess=save_png)
        if not png_path.exists():
            continue
        im = Image.open(png_path).convert("RGBA")
        pad = 26
        avail_w = cell_w - pad * 2
        avail_h = cell_h - pad * 2 - (LABEL_H if labels else 0)
        k = min(avail_w / im.width, avail_h / im.height)
        im2 = im.resize((max(1, int(im.width * k)), max(1, int(im.height * k))), Image.LANCZOS)
        px = int(cx0 + (cell_w - im2.width) / 2)
        py = int(cy0 + (cell_h - im2.height - (LABEL_H if labels else 0)) / 2) + 6
        sheet.alpha_composite(im2, (px, py))
        if labels:
            text = a.name
            tw = draw.textlength(text, font=lbl)
            draw.rounded_rectangle([cx0 + (cell_w - tw) / 2 - 10, cy0 + cell_h - LABEL_H - 2,
                                    cx0 + (cell_w + tw) / 2 + 10, cy0 + cell_h - 6],
                                   radius=9, fill=(46, 36, 64, 190))
            draw.text((cx0 + (cell_w - tw) / 2, cy0 + cell_h - LABEL_H + 2),
                      text, font=lbl, fill=(255, 255, 255, 255))
        records.append({
            "id": a.id,
            "category": cat,
            "name": a.name,
            "tags": list(a.tags),
            "png": f"assets/png/{cat}/{a.id}.png",
            "png_size": [im.width, im.height],
            "sha256": sha256(png_path),
            "cell": idx,
            "grid": {"col": c, "row": r, "cols": cols, "rows": rows},
            "atlas_rect": {
                "x": int(cx0), "y": int(cy0),
                "w": int(cell_w), "h": int(cell_h),
                "x_sprite": px - int(cx0), "y_sprite": py - int(cy0),
                "w_sprite": im2.width, "h_sprite": im2.height,
            },
        })

    out = EXPORT_DIR / f"atlas_{cat}.png"
    save_png(sheet, out)
    print(f"  atlas_{cat}.png  {cols}×{rows} cells · {len(records)} assets · "
          f"{int(out.stat().st_size / 1024)} KB")
    return {
        "category": cat,
        "title": title,
        "file": f"exports/atlas_{cat}.png",
        "size": [ATLAS_W, ATLAS_H],
        "grid": {"cols": cols, "rows": rows,
                 "cell_w": round(cell_w, 2), "cell_h": round(cell_h, 2),
                 "origin_x": MARGIN, "origin_y": grid_top},
        "count": len(records),
        "assets": records,
    }


def contact_sheet(assets) -> None:
    cols = 10
    cell = 190
    rows = math.ceil(len(assets) / cols)
    sheet = Image.new("RGBA", (cols * cell, rows * cell), (255, 255, 255, 255))
    for i, a in enumerate(assets):
        p = PNG_DIR / a.category / f"{a.id}.png"
        if not p.exists():
            continue
        im = Image.open(p).convert("RGBA")
        im.thumbnail((cell - 20, cell - 20))
        sheet.alpha_composite(im, ((i % cols) * cell + (cell - im.width) // 2,
                                   (i // cols) * cell + (cell - im.height) // 2))
    save_png(sheet.resize((sheet.width // 2, sheet.height // 2), Image.LANCZOS),
             EXPORT_DIR / "contact_sheet.png")
    print(f"  contact_sheet.png  {len(assets)} assets")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default=None)
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    PNG_DIR.mkdir(parents=True, exist_ok=True)
    EXPORT_DIR.mkdir(parents=True, exist_ok=True)
    assets = make_assets()

    cats = [args.only] if args.only else CAT_ORDER
    records = []
    print(f"Building {len(assets)} assets")
    for cat in cats:
        for a in [x for x in assets if x.category == cat]:
            (PNG_DIR / cat).mkdir(parents=True, exist_ok=True)
        rec = build_category(cat, assets, write_pngs=not args.check)
        if rec:
            records.append(rec)

    if not args.check:
        contact_sheet(assets)

    manifest = {
        "pack": "Kawaii Dollhouse — Toca-style 2D life sim asset pack",
        "version": "1.0.0",
        "style": {
            "ink": "#2E2440", "stroke": 3.2, "outline": "thick smooth",
            "palette": "pastel + vibrant", "view": "front / flat 2D",
        },
        "atlas": {"width": ATLAS_W, "height": ATLAS_H, "format": "PNG RGBA"},
        "license": "original artwork by NATAN STUDIO — see LICENSE.md",
        "counts": {c["category"]: c["count"] for c in records},
        "total": sum(c["count"] for c in records),
        "categories": records,
    }
    # merge with an existing manifest so `--only` never drops other categories
    manifest_path = EXPORT_DIR / "atlas_manifest.json"
    if args.only and manifest_path.exists():
        try:
            prev = json.loads(manifest_path.read_text(encoding="utf-8"))
            keep = {c["category"]: c for c in prev.get("categories", [])}
            for c in records:
                keep[c["category"]] = c
            merged = [keep[k] for k in CAT_ORDER if k in keep]
            manifest["categories"] = merged
            manifest["counts"] = {c["category"]: c["count"] for c in merged}
            manifest["total"] = sum(c["count"] for c in merged)
        except (json.JSONDecodeError, KeyError):
            pass
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  atlas_manifest.json — {manifest['total']} assets in "
          f"{len(records)} atlases")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
