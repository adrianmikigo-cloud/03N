# Kawaii Dollhouse — 4K 2D game asset pack

Status: **delivered (v1.0.0)**. Original artwork for life-sim / dollhouse games in the
spirit of popular mobile games — drawn procedurally from code, no third-party or
copyrighted material, no AI image generation in the pipeline.

- **348 assets** · **14 categories** · **14 PNG atlases @ 3840×2160 (4K UHD, 16:9)**
- every asset also exported as its own **trimmed transparent PNG**
- `exports/atlas_manifest.json` — id, category, name, tags, PNG path, SHA-256 and the
  exact cell/sprite rectangle inside its atlas
- browsable gallery: [`index.html`](index.html) (filter by category, search, download)

```
06-GAMES/KAWAII-DOLLHOUSE-PACK/
├── index.html                  asset browser (filters, search, PNG download)
├── assets/app.js               gallery logic, no dependencies
├── assets/png/<category>/*.png 348 transparent PNGs, trimmed
├── exports/atlas_<category>.png 14 atlases, 3840×2160 each
├── exports/atlas_manifest.json  sprite atlas metadata
├── exports/contact_sheet.png   one-screen overview of everything
└── source/                     the actual generator (SVG → PNG)
    ├── build_atlas.py          renders every asset, packs atlases, writes the manifest
    └── kawaii/{style,characters,rooms,props}.py
```

## What is inside

| Category | Assets | Contents |
| --- | --- | --- |
| `rooms` | 22 | 14 interiors (bedrooms, living, kitchen, bathroom, gaming, study, classroom, hospital, salon, café, supermarket, toy shop) + 8 outdoor scenes (garden, pool, playground, street, park, beach, house exterior, balcony) |
| `characters` | 126 | 9 chibi characters × 14 expressions |
| `expressions` | 14 | expression face sheets (happy, sad, angry, surprised, laughing, crying, sleeping, confused, excited, scared, blinking, talking, wink, love) |
| `hairstyles` | 49 | 8 hair shapes (short, bob, space buns, long waves, curls, buzz, ponytail, baby sprout) × 9 colours + 9 hairless base bodies |
| `clothing` | 29 | tops, hoodies, dresses, jeans, shorts, jackets, coats, shoes, socks, hats, glasses, bags, jewellery, hair accessories, headphones |
| `furniture` | 30 | beds, sofas, chairs, tables, wardrobes, shelves, kitchen units, white goods, bathroom fixtures, lamps, rug, curtains, door, window |
| `objects` | 17 | camera, books, toys, ball, bike, skateboard, guitar, tools, vase, plant, phone stand |
| `electronics` | 6 | console, pad, handheld, clock, laptop, fan |
| `food` | 13 | plate, cup, cake, pizza, burger, ice cream, drink, apple, carrot, strawberry, cupcake, sushi |
| `animals` | 6 | cat, dog, rabbit, bird, fish, turtle |
| `vehicles` | 6 | car, bus, taxi, moto, scooter, van |
| `outdoor` | 16 | traffic light, bench, street lamp, tree, bush, fence, signs, bus stop, bin, mailbox, hydrant, 4 plants |
| `decor` | 9 | poster, clock, frame, string lights, cushion, candle, balloon, banner, snow globe |
| `ui` | 5 | play button, heart, coin, star, speech bubble |

## Style contract

- flat 2D front view, thick smooth ink outline (`#2E2440`, 3.2 units), soft ground shadow
- pastel base colours with vibrant accents; consistent palette (`source/kawaii/style.py` → `PAL`)
- assets drawn in a 100×100 grid (rooms 160×90, vehicles 100×70), rasterised at 2× and
  trimmed, longest side ≤ 640 px, 8-bit palette PNG (visually identical, ~4× smaller)
- no text, logos, watermarks or copyrighted characters anywhere in the pack

## Use in a game

1. **Individual sprites** — drop `assets/png/<category>/*.png` into the project. Every file
   has a transparent background and is trimmed to its content.
2. **Atlases** — import `exports/atlas_<category>.png`, read cells from
   `exports/atlas_manifest.json`:
   ```json
   { "id": "bed_sky", "png": "assets/png/furniture/bed_sky.png",
     "atlas_rect": { "x": 24, "y": 130, "w": 379, "h": 668,
                     "x_sprite": 7, "y_sprite": 184, "w_sprite": 365, "h_sprite": 278 } }
   ```
   `x/y/w/h` = the cell in the atlas, `x_sprite/y_sprite/w_sprite/h_sprite` = the image
   inside that cell, relative to the cell corner.
3. **Recolour / new variants** — edit the Python drawing code and rebuild (below). Every
   asset is deterministic: same seed-free code in, same PNG out.

## Rebuild

```bash
python3 -m venv /tmp/venv
/tmp/venv/bin/pip install -r 06-GAMES/KAWAII-DOLLHOUSE-PACK/requirements.txt
cd 06-GAMES/KAWAII-DOLLHOUSE-PACK
/tmp/venv/bin/python source/build_atlas.py          # full rebuild, ~15 s
/tmp/venv/bin/python source/build_atlas.py --only food
```

Rasteriser: [resvg](https://github.com/thx/resvg-js) via `resvg-py` (Cairo, ImageMagick,
svglib all fail on this SVG subset — resvg is the only one that keeps the strokes clean).

## Verify locally

```bash
cd /home/user/03N
python3 -m http.server 8080 --bind 0.0.0.0
# open /06-GAMES/KAWAII-DOLLHOUSE-PACK/
```

## Rights

Original work created for NATAN STUDIO inside this repository. See [`LICENSE.md`](LICENSE.md).
No external image was downloaded, traced or sampled.
