"""Extract key frames from finished trailers and compose NEW SEASON posters."""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

NEWSEASON = "01-WEBSITES/NATAN-STUDIO-ANIME/assets/new-season"
FONT_DISPLAY = "/home/user/03N/.agents/skills/canvas-design/canvas-fonts/BigShoulders-Bold.ttf"
FONT_BODY = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

POSTERS = [
    # (trailer_file, absolute_seconds, tag, poster_name, social)
    ("official-season.mp4", 9.5, "01 · OFFICIAL SEASON ANNOUNCEMENT", "official-season.jpg", False),
    ("dark-cinematic.mp4", 28.0, "02 · DARK CINEMATIC", "dark-cinematic.jpg", False),
    ("epic-action.mp4", 14.5, "03 · EPIC ACTION", "epic-action.jpg", False),
    ("emotional-story.mp4", 26.0, "04 · EMOTIONAL STORY", "emotional-story.jpg", False),
    ("anime-opening.mp4", 2.5, "05 · ANIME OPENING / NEXT SEASON", "anime-opening.jpg", False),
    ("social-promo.mp4", 11.0, "06 · SOCIAL PROMO", "social-promo.jpg", True),
]

def duration_of(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", path], capture_output=True, text=True).stderr
    import re
    m = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", out)
    h, mi, s = int(m.group(1)), int(m.group(2)), float(m.group(3))
    return h * 3600 + mi * 60 + s

def grab(path, t):
    subprocess.run(["ffmpeg", "-hide_banner", "-y", "-ss", str(t), "-i", path, "-frames:v", "1", "-q:v", "2", "/tmp/trailers/poster_frame.jpg"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return Image.open("/tmp/trailers/poster_frame.jpg").convert("RGB")

def gradient(size, start=0.42):
    W, H = size
    g = Image.new("L", (1, H), 0)
    for y in range(H):
        f = max(0.0, (y / H - start) / (1 - start))
        g.putpixel((0, y), int(235 * (f ** 1.6)))
    return g.resize(size)

def draw_poster(img, tag, out_path, social=False):
    W, H = img.size
    black = Image.new("RGB", (W, H), (4, 6, 12))
    img = Image.composite(black, img, gradient((W, H), 0.34))
    d = ImageDraw.Draw(img, "RGBA")
    fs = 0.021 if not social else 0.020
    small = ImageFont.truetype(FONT_BODY, int(H * fs))
    def fit_font(font_path, size, text, max_w):
        f = ImageFont.truetype(font_path, size)
        while d.textlength(text, font=f) > max_w and size > 10:
            size -= 4
            f = ImageFont.truetype(font_path, size)
        return f
    max_w = W * 0.90
    big = fit_font(FONT_DISPLAY, int(H * 0.108), "HIDDEN WARRIOR", max_w)
    mid = fit_font(FONT_DISPLAY, int(H * 0.046), "N E W   S E A S O N", max_w)
    body = ImageFont.truetype(FONT_BODY, int(H * 0.0245))
    x0 = W * 0.055
    # tag with translucent plate
    tw = d.textlength(tag, font=small)
    d.rectangle([x0 - 12, H * 0.058, x0 + tw + 14, H * 0.058 + small.size + 22], fill=(0, 0, 0, 130))
    d.text((x0, H * 0.062), tag, font=small, fill=(255, 209, 102, 255))
    # gold divider
    y = H * 0.615
    d.rectangle([x0, y, W * 0.44, y + max(3, H // 340)], fill=(255, 209, 102, 255))
    d.text((x0, H * 0.635), "NATAN: THE", font=big, fill=(255, 255, 255, 255))
    d.text((x0, H * 0.748), "HIDDEN WARRIOR", font=big, fill=(120, 180, 255, 255))
    d.text((x0, H * 0.868), "N E W   S E A S O N", font=mid, fill=(255, 255, 255, 255))
    d.text((x0, H * 0.928), "COMING SOON", font=body, fill=(159, 180, 216, 255))
    d.text((W * 0.945, H * 0.048), "NATAN STUDIO", font=body, fill=(140, 158, 196, 255), anchor="rt")
    img.save(out_path, quality=88, optimize=True)
    print("poster:", out_path)

def main():
    os.makedirs(f"{NEWSEASON}/posters", exist_ok=True)
    os.makedirs(f"{NEWSEASON}/thumbnails", exist_ok=True)
    for trailer, frac, tag, name, social in POSTERS:
        src = f"{NEWSEASON}/trailers/{trailer}"
        dur = duration_of(src)
        t = min(max(0.5, frac), max(0.5, dur - 1.2))
        frame = grab(src, t)
        out = f"{NEWSEASON}/posters/{name}"
        draw_poster(frame, tag, out, social)
        thumb = Image.open(out)
        tw = 640
        th = int(thumb.height * tw / thumb.width)
        thumb.resize((tw, th), Image.LANCZOS).save(f"{NEWSEASON}/thumbnails/{name}", quality=85, optimize=True)

if __name__ == "__main__":
    main()
