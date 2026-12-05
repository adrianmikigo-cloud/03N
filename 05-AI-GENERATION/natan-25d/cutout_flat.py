#!/usr/bin/env python3
"""Wycina postac NATAN z jednolitego szarego tla -> PNG z alfa.

Tlo jest jednorodne (gradient szary), wiec nie trzeba modelu AI:
  1. probkuje kolor tla z naroznikow
  2. liczy odleglosc kazdego piksela od probki
  3. prog + feathering -> alfa
  4. przycina do bounding boxa postaci

  python3 cutout_flat.py IN.jpg OUT.png [--tol 38] [--feather 1.6]
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter


def main():
    src = sys.argv[1]
    dst = sys.argv[2]
    tol = 38.0
    feather = 1.6
    args = sys.argv[3:]
    i = 0
    while i < len(args):
        if args[i] == '--tol' and i + 1 < len(args):
            tol = float(args[i + 1]); i += 2
        elif args[i] == '--feather' and i + 1 < len(args):
            feather = float(args[i + 1]); i += 2
        else:
            i += 1

    im = Image.open(src).convert('RGB')
    a = np.asarray(im, dtype=np.float32)
    h, w = a.shape[:2]

    # --- probki tla: narozniki + krawedzie ---
    patch = 40
    corners = np.concatenate([
        a[:patch, :patch].reshape(-1, 3),
        a[:patch, -patch:].reshape(-1, 3),
        a[-patch:, :patch].reshape(-1, 3),
        a[-patch:, -patch:].reshape(-1, 3),
    ])
    bg = np.median(corners, axis=0)
    bg_std = float(np.median(np.std(corners, axis=0)))

    # --- odleglosc od tla: kolor ORAZ luminancja (kluczowe dla szarych spodni) ---
    rgb_dist = np.sqrt(((a - bg[None, None, :]) ** 2).sum(axis=2))
    lum = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    bg_lum = float(bg @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))
    lum_dist = np.abs(lum - bg_lum) * 1.55   # luminancja wazniejsza niz kolor

    dist = np.maximum(rgb_dist, lum_dist)

    # --- FLOOD FILL od krawedzi: tlo = to, co osiagalne z brzegu ---
    # odporniejsze niz sam prog: spodnie sa otoczone konturem,
    # wiec flood-fill nie wlewa sie do srodka mimo podobnego koloru.
    from scipy import ndimage
    bg_like = dist < max(tol, 30.0)
    seed = np.zeros_like(bg_like)
    seed[0, :] = seed[-1, :] = True
    seed[:, 0] = seed[:, -1] = True
    seed &= bg_like
    filled_bg = ndimage.binary_propagation(seed, mask=bg_like)
    filled_bg = ndimage.binary_dilation(filled_bg, iterations=1)

    # --- alfa: twarda maska + miekka granica ---
    lo = max(7.0, bg_std * 1.15)
    hi = tol
    soft = np.clip((dist - lo) / max(hi - lo, 1.0), 0.0, 1.0) ** 0.70
    alpha = np.where(filled_bg, 0.0, 1.0).astype(np.float32)
    edge_zone = ndimage.binary_dilation(filled_bg, iterations=2) & ~ndimage.binary_erosion(filled_bg, iterations=1)
    alpha = np.where(edge_zone, soft, alpha)

    # --- domknij male dziury w postaci ---
    solid_m = ndimage.binary_fill_holes(alpha > 0.5)
    alpha = np.where(solid_m & (alpha < 0.5), 1.0, alpha)

    A = Image.fromarray((alpha * 255).astype(np.uint8), mode='L')
    if feather > 0:
        A = A.filter(ImageFilter.GaussianBlur(feather))

    out = im.convert('RGBA')
    out.putalpha(A)

    # --- przycien do bboxa postaci ---
    bbox = A.point(lambda p: 255 if p > 12 else 0).getbbox()
    if bbox:
        # margines 6 px
        x0, y0, x1, y1 = bbox
        x0, y0 = max(0, x0 - 6), max(0, y0 - 6)
        x1, y1 = min(w, x1 + 6), min(h, y1 + 6)
        out = out.crop((x0, y0, x1, y1))

    out.save(dst, optimize=True)

    arr = np.asarray(out)
    al = arr[:, :, 3]
    solid = float((al > 200).mean() * 100)
    print(f"  IN     {src}  {im.size}")
    print(f"  tlo    RGB{tuple(int(x) for x in bg)}  szum={bg_std:.1f}")
    print(f"  OUT    {dst}  {out.size}  {os.path.getsize(dst)} B")
    print(f"  alfa   solid={solid:.1f}%  semi={float(((al>12)&(al<=200)).mean()*100):.1f}%")


if __name__ == '__main__':
    main()
