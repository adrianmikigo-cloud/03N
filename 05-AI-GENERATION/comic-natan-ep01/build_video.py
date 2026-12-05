#!/usr/bin/env python3
"""NATAN EP01 — wideo z komiksu: panning po 10 panelach + lektor + napisy.

Sekwencja:
  Page 01: panele 1-5  (5 x 3.0 s)
  Page 02: panele 1-5  (5 x 3.0 s)
  total 30 s wideo 1920x1080, lektor voice-04, napisy PL (drawtext)

Kazdy panel: zoompan (Ken Burns) — powolny push-in albo pull-out,
kierunek zalezny od numeru panelu. Napisy: linia narracji + numer efektu.

  python3 build_video.py
"""
import json, os, subprocess, sys, math, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(HERE, 'out')
AUDIO = os.path.join(ROOT, '01-WEBSITES', 'NATAN-STUDIO-ANIME', 'assets', 'audio', 'episode-01')
FPS = 25
W, H = 1920, 1080
PANEL_S = 3.0

# geometria z build_comic2.py (identyczna dla obu stron)
PAGE_W, PAGE_H = 1600, 2400
MARGIN, GUTTER = 40, 18
LABEL_H, ROW_GAP = 30, 12
BOTTOM_BAR, BOTTOM_PAD = 70, 46
TOP = 160
BODY_H = PAGE_H - TOP - BOTTOM_BAR - 20 - BOTTOM_PAD
AVAIL = BODY_H - 2 * LABEL_H - 2 * ROW_GAP
P1_H = int(AVAIL * 0.36)
P23_H = int(AVAIL * 0.32)
P45_H = AVAIL - P1_H - P23_H
W_FULL = PAGE_W - 2 * MARGIN
W_HALF = (W_FULL - GUTTER) // 2
ROW1_Y = TOP
ROW2_Y = ROW1_Y + P1_H + LABEL_H + ROW_GAP
ROW3_Y = ROW2_Y + P23_H + LABEL_H + ROW_GAP

PANEL_BOXES = [
    (MARGIN, ROW1_Y, W_FULL, P1_H),
    (MARGIN, ROW2_Y, W_HALF, P23_H),
    (MARGIN + W_HALF + GUTTER, ROW2_Y, W_HALF, P23_H),
    (MARGIN, ROW3_Y, W_HALF, P45_H),
    (MARGIN + W_HALF + GUTTER, ROW3_Y, W_HALF, P45_H),
]

SUBS = {
    1: [("Panel 1 — SPEED LINES", "Linie predkosci prowadza wzrok za ciosem."),
        ("Panel 2 — IMPACT PANEL", "Dominujacy kadr uderzenia. Bialy rdzen."),
        ("Panel 3 — DEPTH / DOF", "Ostry pierwszy plan, rozmyte tlo."),
        ("Panel 4 — DUTCH ANGLE", "Przechyl 7,5 stopnia. Rzeczywistosc sie przekrzywia."),
        ("Panel 5 — EPIC FINAL", "Natan. Ukryty Wojownik.")],
    2: [("Panel 1 — RADIAL ZOOM", "Perspektywa wciaga ku oczom."),
        ("Panel 2 — LIGHT LEAK", "Cieplo przeciska sie przez krawedz kadru."),
        ("Panel 3 — MOTION BLUR", "Ruch rozmywa wszystko poza srodkiem."),
        ("Panel 4 — DOUBLE EXPOSURE", "Dwie rzeczywistosci naraz. Dwie tozsamosci."),
        ("Panel 5 — GLITCH", "Sygnal sie rwie. Ktos patrzy.")],
}


def run(cmd, quiet=True):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print("STDERR:", r.stderr[-3000:])
        raise SystemExit(f"ffmpeg failed: {' '.join(cmd[:6])}...")
    return r


def extract_panels(page, outdir):
    from PIL import Image
    os.makedirs(outdir, exist_ok=True)
    src = os.path.join(OUT, f'comic-page-0{page}.png')
    im = Image.open(src).convert('RGB')
    paths = []
    for i, (x, y, w, h) in enumerate(PANEL_BOXES, start=1):
        crop = im.crop((x + 6, y + 6, x + w - 6, y + h - 6))  # bez ramki
        # upscale do 1080p wysokosci, zachowaj proporcje
        scale = H / crop.height
        nw = int(crop.width * scale)
        crop = crop.resize((max(nw, 640), H), Image.LANCZOS)
        p = os.path.join(outdir, f'p{page}_{i}.png')
        crop.save(p)
        paths.append((p, page, i))
    return paths


def build_clip(src, dst, idx, dur):
    """zoompan Ken Burns: parzyste push-in, nieparzyste pull-out."""
    frames = int(dur * FPS)
    if idx % 2 == 1:
        z = f"min(1.0+0.0011*on,1.14)"
    else:
        z = f"max(1.14-0.0011*on,1.0)"
    vf = (
        f"scale={W*2}:{H*2}:force_original_aspect_ratio=increase,"
        f"crop={W*2}:{H*2},"
        f"zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        f":d=1:s={W}x{H}:fps={FPS},"
        f"format=yuv420p"
    )
    run(['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-i', src,
         '-t', f'{dur}', '-vf', vf, '-r', str(FPS),
         '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', dst])


def main():
    clipdir = os.path.join(OUT, 'clips')
    panels = []
    for pg in (1, 2):
        panels += extract_panels(pg, os.path.join(OUT, 'panels'))
    print(f"[1/4] paneli: {len(panels)}")

    clips = []
    for n, (p, pg, idx) in enumerate(panels, start=1):
        c = os.path.join(clipdir, f'clip_{n:02d}.mp4')
        os.makedirs(clipdir, exist_ok=True)
        build_clip(p, c, n, PANEL_S)
        clips.append(c)
    print(f"[2/4] klipy: {len(clips)}")

    lst = os.path.join(clipdir, 'list.txt')
    with open(lst, 'w') as f:
        for c in clips:
            f.write(f"file '{c}'\n")

    silent = os.path.join(OUT, 'video-silent.mp4')
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst,
         '-c', 'copy', silent])
    print(f"[3/4] video bez dzwieku: {silent}")

    # --- napisy: drawtext per panel ---
    filters = []
    for n in range(len(panels)):
        pg = 1 if n < 5 else 2
        i = (n % 5) + 1
        title, body = SUBS[pg][i - 1]
        st = n * PANEL_S
        en = st + PANEL_S
        esc = lambda s: s.replace(':', r'\:').replace("'", r"\'")
        filters.append(
            f"drawtext=text='{esc(title)}':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
            f":fontsize=42:fontcolor=white:borderw=3:bordercolor=black@0.85"
            f":x=(w-tw)/2:y=h-190"
            f":enable='gte(t,{st:.3f})*lt(t,{en:.3f})'"
        )
        filters.append(
            f"drawtext=text='{esc(body)}':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
            f":fontsize=32:fontcolor=0xD8E4F8:borderw=2:bordercolor=black@0.8"
            f":x=(w-tw)/2:y=h-135"
            f":enable='gte(t,{st:.3f})*lt(t,{en:.3f})'"
        )
    # pasek numeru strony
    for pg in (1, 2):
        st = (pg - 1) * 5 * PANEL_S
        en = st + 5 * PANEL_S
        filters.append(
            f"drawtext=text='NATAN  ·  EP 01  ·  PAGE 0{pg}/2':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
            f":fontsize=28:fontcolor=0x93A4C8:x=40:y=36"
            f":enable='gte(t,{st:.3f})*lt(t,{en:.3f})'"
        )
    # fade in/out
    total = len(panels) * PANEL_S
    filters.append(f"fade=t=in:st=0:d=0.6")
    filters.append(f"fade=t=out:st={total-1.0:.2f}:d=1.0")

    vf = ','.join(filters)
    subbed = os.path.join(OUT, 'video-subbed.mp4')
    run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-vf', vf,
         '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
         '-c:a', 'copy', subbed])
    print(f"[4/4] napisy: {subbed}")

    # --- audio: lektor + delikatne tlo ---
    narr = os.path.join(AUDIO, 'scene-01-narrator.mp3')
    natan = os.path.join(AUDIO, 'scene-01-natan.mp3')
    final = os.path.join(OUT, 'comic-video.mp4')

    # narrator 20.29s na poczatku, potem Natan, potem cisza do konca
    afilter = (
        f"[1:a]aresample=48000,adelay=800|800,volume=1.0[v1];"
        f"[2:a]aresample=48000,adelay=22500|22500,volume=1.0[v2];"
        f"[v1][v2]amix=inputs=2:duration=longest:normalize=0,"
        f"aresample=48000,apad=whole_dur={total}[aout]"
    )
    run(['ffmpeg', '-v', 'error', '-y',
         '-i', subbed, '-i', narr, '-i', natan,
         '-filter_complex', afilter,
         '-map', '0:v', '-map', '[aout]',
         '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
         '-shortest', final])

    # raport
    dur = total
    rep = dict(output=final, duration_s=dur, fps=FPS, size=[W, H],
               panels=len(panels), panel_seconds=PANEL_S,
               narration='voice-04', natan='voice-05',
               subtitles=[s for pg in (1, 2) for s in SUBS[pg]])
    with open(os.path.join(OUT, 'comic-video.report.json'), 'w') as f:
        json.dump(rep, f, indent=2, ensure_ascii=False)
    print(json.dumps({'out': final, 'bytes': os.path.getsize(final)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
