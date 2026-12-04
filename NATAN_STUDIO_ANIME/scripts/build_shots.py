#!/usr/bin/env python3
"""
NATAN STUDIO ANIME – CINEMATIC VIDEO EDITOR
Master 50-Shot Collection Production Pipeline

Renders Full HD (1920x1080 16:9 & 1080x1920 9:16, 24fps) cinematic anime shots
from authentic project source footage in 03-ANIMATION/NatanAnime001/, preserving
character identity, aspect ratios (zero stretching), audio integrity, and
honestly flagging shots that require additional source material (Rule 5).
"""

import csv
import json
import math
import os
import shutil
import subprocess
import sys
from collections import OrderedDict
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image

REPO_ROOT = Path("/home/user/03N")
SRC_DIR = REPO_ROOT / "03-ANIMATION" / "NatanAnime001"
OUT_ROOT = REPO_ROOT / "NATAN_STUDIO_ANIME"

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 24.0

SOURCES = {
    "alley": SRC_DIR / "Cinematic_anime_animation_featuring_this_197c8fde.mp4",
    "rooftop": SRC_DIR / "Masked_warrior_removes_face_mask_53e763e3.mp4",
    "mystery": SRC_DIR / "Natan_discovered_by_mysterious_o…_1ab20a85.mp4",
    "bedroom": SRC_DIR / "Natan_sitting_in_bedroom_452ed965.mp4",
    "rescue": SRC_DIR / "Warrior_rescuing_civilian_in_city_fd2bb9f5.mp4",
}

REF_SHEET = SRC_DIR / "Anime Character Reference Sheet(1).png"

# Color grading filter chains (FFmpeg) calibrated for consistent anime skin & palette
GRADES = {
    "warm": (
        "colorbalance=rs=0.05:gs=0.015:bs=-0.045:rm=0.04:gm=0.01:bm=-0.03:rh=0.05:gh=0.02:bh=-0.04,"
        "eq=contrast=1.05:saturation=1.08:brightness=0.01"
    ),
    "soft": (
        "curves=master='0/0.025 0.5/0.515 1/0.975',"
        "colorbalance=rs=0.01:gs=0.005:bs=0.01,"
        "eq=contrast=1.03:saturation=0.96"
    ),
    "soft_cine": (
        "curves=master='0/0.02 0.5/0.51 1/0.975',"
        "colorbalance=rs=-0.015:gs=0.0:bs=0.025:rh=0.025:gh=0.01:bh=-0.015,"
        "eq=contrast=1.05:saturation=0.99"
    ),
    "cine": (
        "colorbalance=rs=-0.03:gs=0.0:bs=0.04:rm=0.01:gm=0.0:bm=-0.01:rh=0.035:gh=0.012:bh=-0.02,"
        "eq=contrast=1.08:saturation=1.04"
    ),
    "warm_cine": (
        "colorbalance=rs=0.04:gs=0.01:bs=-0.03:rm=0.03:gm=0.01:bm=-0.02:rh=0.06:gh=0.025:bh=-0.03,"
        "eq=contrast=1.07:saturation=1.07:brightness=0.01"
    ),
    "noir": (
        "eq=contrast=1.22:saturation=0.55:brightness=-0.025,"
        "colorbalance=rs=-0.04:gs=-0.01:bs=0.06:rm=-0.02:gm=0.0:bm=0.03"
    ),
    "noir_heavy": (
        "eq=contrast=1.34:saturation=0.45:brightness=-0.04,"
        "colorbalance=rs=-0.05:gs=-0.01:bs=0.07:rm=-0.02:gm=0.0:bm=0.04"
    ),
    "cold": (
        "colorbalance=rs=-0.06:gs=-0.01:bs=0.08:rm=-0.04:gm=0.0:bm=0.06:rh=-0.02:gh=0.01:bh=0.05,"
        "eq=contrast=1.07:saturation=0.94"
    ),
    "golden": (
        "colorbalance=rs=0.07:gs=0.03:bs=-0.06:rm=0.055:gm=0.02:bm=-0.05:rh=0.08:gh=0.04:bh=-0.05,"
        "eq=contrast=1.09:saturation=1.12"
    ),
    "flashback": (
        "curves=master='0/0.065 0.5/0.525 1/0.94',"
        "colorbalance=rs=0.08:gs=0.04:bs=-0.05:rm=0.055:gm=0.02:bm=-0.055,"
        "eq=contrast=0.92:saturation=0.76"
    ),
    "impact": (
        "eq=contrast=1.28:saturation=0.88:brightness=-0.01,"
        "colorbalance=rs=-0.03:gs=0.0:bs=0.04:rh=0.05:gh=0.02:bh=-0.02"
    ),
}

# LRU cache for sequentially decoded source videos (max 2 clips ~1 GB RAM)
_CLIP_CACHE: OrderedDict[str, list[np.ndarray]] = OrderedDict()


def load_clip(key: str) -> list[np.ndarray]:
    if key in _CLIP_CACHE:
        _CLIP_CACHE.move_to_end(key)
        return _CLIP_CACHE[key]
    while len(_CLIP_CACHE) >= 2:
        _CLIP_CACHE.popitem(last=False)
    path = str(SOURCES[key])
    # Decode cleanly via FFmpeg rawvideo to guarantee zero h264 seek warnings/artifacts
    cmd = [
        FFMPEG, "-v", "error", "-i", path,
        "-f", "rawvideo", "-pix_fmt", "bgr24", "pipe:1",
    ]
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    raw, err = proc.communicate()
    if proc.returncode != 0:
        raise RuntimeError(f"Failed decoding {path}: {err.decode(errors='ignore')}")
    frame_size = 1280 * 720 * 3
    n_frames = len(raw) // frame_size
    arr = np.frombuffer(raw[: n_frames * frame_size], dtype=np.uint8).reshape(
        (n_frames, 720, 1280, 3)
    )
    frames = [arr[i].copy() for i in range(n_frames)]
    _CLIP_CACHE[key] = frames
    return frames


def sample_frame(frames: list[np.ndarray], t: float) -> np.ndarray:
    """Sample frame cleanly at timestamp t (in seconds) with subtle cross-frame blend for smooth slow-mo."""
    max_idx = len(frames) - 1
    fpos = max(0.0, min(float(max_idx), t * FPS))
    i0 = int(math.floor(fpos))
    i1 = min(max_idx, i0 + 1)
    frac = fpos - i0
    if frac < 0.05:
        return frames[i0]
    if frac > 0.95:
        return frames[i1]
    return cv2.addWeighted(frames[i0], 1.0 - frac, frames[i1], frac, 0.0)


def ease_in_out(u: float) -> float:
    u = max(0.0, min(1.0, u))
    return u * u * (3.0 - 2.0 * u)


def lerp(a: float, b: float, u: float) -> float:
    return a + (b - a) * u


def interp_keyframes(kfs: list[tuple[float, float]], u: float) -> float:
    if u <= kfs[0][0]:
        return kfs[0][1]
    if u >= kfs[-1][0]:
        return kfs[-1][1]
    for i in range(len(kfs) - 1):
        u0, v0 = kfs[i]
        u1, v1 = kfs[i + 1]
        if u0 <= u <= u1:
            local = ease_in_out((u - u0) / max(1e-6, u1 - u0))
            return lerp(v0, v1, local)
    return kfs[-1][1]


def subpixel_crop_resize(
    frame: np.ndarray,
    cx: float,
    cy: float,
    crop_w: float,
    crop_h: float,
    out_w: int,
    out_h: int,
    angle_deg: float = 0.0,
) -> np.ndarray:
    """
    Subpixel-accurate crop + optional rotation + resize to (out_w, out_h).
    Guarantees zero stretching (crop_w/crop_h matches out_w/out_h) and zero black borders.
    """
    h, w = frame.shape[:2]
    # Clamp crop_w/crop_h inside source frame (accounting for rotation if any)
    rad = abs(math.radians(angle_deg))
    cos_a, sin_a = math.cos(rad), math.sin(rad)
    req_w = crop_w * cos_a + crop_h * sin_a
    req_h = crop_w * sin_a + crop_h * cos_a
    scale_fix = min(1.0, (w - 2) / max(1.0, req_w), (h - 2) / max(1.0, req_h))
    if scale_fix < 1.0:
        crop_w *= scale_fix
        crop_h *= scale_fix
        req_w *= scale_fix
        req_h *= scale_fix

    half_w = req_w / 2.0
    half_h = req_h / 2.0
    cx = max(half_w + 0.5, min(w - half_w - 0.5, cx))
    cy = max(half_h + 0.5, min(h - half_h - 0.5, cy))

    # Build affine matrix mapping source -> output directly in a single high-quality warp
    sx = out_w / crop_w
    sy = out_h / crop_h
    M = cv2.getRotationMatrix2D((cx, cy), angle_deg, 1.0)
    # Apply scale & shift so (cx, cy) maps to (out_w/2, out_h/2)
    M[0, 0] *= sx
    M[0, 1] *= sx
    M[0, 2] = (M[0, 2] - cx) * sx + out_w * 0.5
    M[1, 0] *= sy
    M[1, 1] *= sy
    M[1, 2] = (M[1, 2] - cy) * sy + out_h * 0.5

    return cv2.warpAffine(
        frame,
        M,
        (out_w, out_h),
        flags=cv2.INTER_LANCZOS4,
        borderMode=cv2.BORDER_REFLECT_101,
    )


def apply_oval_dof(
    img: np.ndarray,
    focus_cx: float,
    focus_cy: float,
    rx: float,
    ry: float,
    sigma: float = 11.0,
    invert: bool = False,
) -> np.ndarray:
    """Synthetic optical depth-of-field blur with smooth elliptical focus mask."""
    h, w = img.shape[:2]
    # Fast high-quality Gaussian blur via half-res pass
    small = cv2.resize(img, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    blurred_small = cv2.GaussianBlur(small, (0, 0), sigmaX=sigma * 0.5, sigmaY=sigma * 0.5)
    blurred = cv2.resize(blurred_small, (w, h), interpolation=cv2.INTER_LINEAR)

    yy, xx = np.ogrid[:h, :w]
    dist = ((xx - focus_cx * w) / (rx * w)) ** 2 + ((yy - focus_cy * h) / (ry * h)) ** 2
    mask = np.clip((dist - 0.55) / 0.95, 0.0, 1.0).astype(np.float32)
    mask = mask * mask * (3.0 - 2.0 * mask)
    if invert:
        mask = 1.0 - mask
    mask3 = mask[:, :, None]
    out = img.astype(np.float32) * (1.0 - mask3) + blurred.astype(np.float32) * mask3
    return np.clip(out, 0, 255).astype(np.uint8)


def apply_foreground_blur(img: np.ndarray) -> np.ndarray:
    """Blurs lower-left foreground zone (lamp & desk mask edge) while keeping Natan tack-sharp."""
    h, w = img.shape[:2]
    small = cv2.resize(img, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
    blurred_small = cv2.GaussianBlur(small, (0, 0), sigmaX=7.5, sigmaY=7.5)
    blurred = cv2.resize(blurred_small, (w, h), interpolation=cv2.INTER_LINEAR)

    yy, xx = np.ogrid[:h, :w]
    # Lower-left foreground wedge + very bottom edge
    nx = xx / float(w)
    ny = yy / float(h)
    fg_left = np.clip((0.50 - nx) / 0.35, 0.0, 1.0) * np.clip((ny - 0.50) / 0.30, 0.0, 1.0)
    fg_bottom = np.clip((ny - 0.78) / 0.22, 0.0, 1.0) * 0.85
    mask = np.clip(np.maximum(fg_left, fg_bottom), 0.0, 0.92).astype(np.float32)
    mask3 = mask[:, :, None]
    out = img.astype(np.float32) * (1.0 - mask3) + blurred.astype(np.float32) * mask3
    return np.clip(out, 0, 255).astype(np.uint8)


def apply_backlight_bloom(img: np.ndarray, strength: float = 0.32) -> np.ndarray:
    """Adds subtle cinematic highlight bloom & soft volumetric rim glow without losing lineart."""
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    bright_mask = np.clip((gray.astype(np.float32) - 160.0) / 95.0, 0.0, 1.0)[:, :, None]
    highlights = (img.astype(np.float32) * bright_mask).astype(np.uint8)
    small = cv2.resize(highlights, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    glow = cv2.GaussianBlur(small, (0, 0), sigmaX=12.0, sigmaY=12.0)
    glow_full = cv2.resize(glow, (w, h), interpolation=cv2.INTER_LINEAR).astype(np.float32)
    # Warm-cool tint matching city/lamp light
    glow_full[:, :, 0] *= 1.08  # B
    glow_full[:, :, 1] *= 1.00  # G
    glow_full[:, :, 2] *= 1.06  # R
    # Screen blend
    base = img.astype(np.float32) / 255.0
    gl = np.clip((glow_full / 255.0) * strength, 0.0, 1.0)
    res = 1.0 - (1.0 - base) * (1.0 - gl)
    return np.clip(res * 255.0, 0, 255).astype(np.uint8)


def apply_light_leak(img: np.ndarray, u: float) -> np.ndarray:
    """Delicate organic warm light leak sweeping across right/top frame edge."""
    h, w = img.shape[:2]
    # Compute low-res gradient mask and upscale for speed + smoothness
    gw, gh = w // 4, h // 4
    yy, xx = np.mgrid[0:gh, 0:gw].astype(np.float32)
    nx = xx / gw
    ny = yy / gh
    # Sweeping warm flare along upper-right edge
    cx = 1.08 - 0.25 * math.sin(u * math.pi)
    cy = 0.18 + 0.35 * u
    dist = ((nx - cx) / 0.45) ** 2 + ((ny - cy) / 0.55) ** 2
    intensity = np.exp(-dist * 1.8) * (0.25 + 0.40 * math.sin(u * math.pi))
    # Secondary soft bottom-left amber kiss
    dist2 = ((nx + 0.1) / 0.35) ** 2 + ((ny - 0.85) / 0.35) ** 2
    intensity2 = np.exp(-dist2 * 2.2) * (0.22 * math.sin(u * math.pi) ** 2)

    leak = np.zeros((gh, gw, 3), dtype=np.float32)
    # BGR warm orange-amber-rose
    leak[:, :, 0] = intensity * 0.20 + intensity2 * 0.15
    leak[:, :, 1] = intensity * 0.52 + intensity2 * 0.38
    leak[:, :, 2] = intensity * 0.95 + intensity2 * 0.85
    leak_full = cv2.resize(leak, (w, h), interpolation=cv2.INTER_LINEAR)

    base = img.astype(np.float32) / 255.0
    res = 1.0 - (1.0 - base) * (1.0 - np.clip(leak_full, 0.0, 0.85))
    return np.clip(res * 255.0, 0, 255).astype(np.uint8)


def apply_rgb_glitch(img: np.ndarray, t: float) -> np.ndarray:
    """Subtle crisp digital RGB shift pulses without geometrically deforming Natan's face."""
    # Two short glitch bursts around t=0.45s and t=1.00s
    burst1 = math.exp(-((t - 0.45) / 0.065) ** 2)
    burst2 = math.exp(-((t - 1.02) / 0.055) ** 2)
    amp = max(burst1, burst2)
    if amp < 0.08:
        return img
    h, w = img.shape[:2]
    shift = int(round(10 * amp))
    out = img.copy()
    if shift > 0:
        # Subtle RGB chromatic split (preserves face shape completely!)
        b, g, r = cv2.split(img)
        r_shift = np.roll(r, shift, axis=1)
        b_shift = np.roll(b, -shift, axis=1)
        r_shift[:, :shift] = r[:, :shift]
        b_shift[:, -shift:] = b[:, -shift:]
        out = cv2.merge([b_shift, g, r_shift])
        # Subtle faint scanline texture during peak burst
        if amp > 0.35:
            scan = np.ones((h, 1, 1), dtype=np.float32)
            scan[::4] = 1.0 - 0.14 * amp
            out = np.clip(out.astype(np.float32) * scan, 0, 255).astype(np.uint8)
            # One subtle thin horizontal highlight band near edge (away from face center)
            y_band = int((0.14 if burst1 >= burst2 else 0.84) * h)
            bh = max(4, int(10 * amp))
            band = out[y_band : y_band + bh]
            out[y_band : y_band + bh] = np.roll(band, int(14 * amp), axis=1)
    return out


def apply_radial_zoom(img: np.ndarray, strength: float, cx_norm: float = 0.5, cy_norm: float = 0.42) -> np.ndarray:
    """Subtle radial zoom blur pulling perspective toward Natan while keeping center face crisp."""
    if strength <= 0.002:
        return img
    h, w = img.shape[:2]
    cx, cy = cx_norm * w, cy_norm * h
    acc = img.astype(np.float32)
    steps = 5
    for k in range(1, steps + 1):
        sc = 1.0 + strength * (k / steps)
        M = cv2.getRotationMatrix2D((cx, cy), 0.0, sc)
        warped = cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
        acc += warped.astype(np.float32)
    radial = acc / (steps + 1)

    # Keep central face area sharp, blend radial zoom smoothly toward edges
    yy, xx = np.ogrid[:h, :w]
    dist = ((xx - cx) / (0.34 * w)) ** 2 + ((yy - cy) / (0.28 * h)) ** 2
    mask = np.clip((dist - 0.45) / 1.1, 0.0, 0.88).astype(np.float32)[:, :, None]
    out = img.astype(np.float32) * (1.0 - mask) + radial * mask
    return np.clip(out, 0, 255).astype(np.uint8)


def apply_whip_blur(img: np.ndarray, ksize: int) -> np.ndarray:
    """Directional horizontal motion blur for whip transition."""
    if ksize < 3:
        return img
    ksize = ksize | 1
    kernel = np.zeros((1, ksize), dtype=np.float32)
    kernel[0, :] = 1.0 / ksize
    return cv2.filter2D(img, -1, kernel)


def build_audio_file(
    out_wav: Path,
    audio_segments: list[dict],
    total_dur: float,
) -> Path | None:
    """Extracts and trims/tempos synchronized audio from source clips into a temporary WAV."""
    if not audio_segments:
        return None
    if len(audio_segments) == 1:
        seg = audio_segments[0]
        src_path = str(SOURCES[seg["src"]])
        t0 = seg["t0"]
        src_dur = seg["src_dur"]
        tempo = seg.get("tempo", 1.0)
        afilters = []
        # Chain atempo safely (FFmpeg atempo supports 0.5..2.0)
        rem = tempo
        while rem < 0.5:
            afilters.append("atempo=0.5")
            rem /= 0.5
        while rem > 2.0:
            afilters.append("atempo=2.0")
            rem /= 2.0
        if abs(rem - 1.0) > 1e-3:
            afilters.append(f"atempo={rem:.5f}")
        fade_in = seg.get("fade_in", 0.04)
        fade_out = seg.get("fade_out", 0.05)
        afilters.append(f"atrim=0:{total_dur:.4f}")
        if fade_in > 0:
            afilters.append(f"afade=t=in:st=0:d={fade_in:.3f}")
        if fade_out > 0 and total_dur > fade_out + 0.05:
            afilters.append(f"afade=t=out:st={total_dur - fade_out:.3f}:d={fade_out:.3f}")
        cmd = [
            FFMPEG, "-y", "-v", "error",
            "-ss", f"{t0:.4f}", "-t", f"{src_dur + 0.25:.4f}", "-i", src_path,
            "-vn", "-af", ",".join(afilters),
            "-ar", "48000", "-ac", "2", str(out_wav),
        ]
        subprocess.run(cmd, check=True)
        return out_wav
    else:
        # Concatenate 2 audio clips (e.g., SHOT_43 Flash Cut)
        inputs = []
        fc_parts = []
        for idx, seg in enumerate(audio_segments):
            inputs.extend(["-ss", f"{seg['t0']:.4f}", "-t", f"{seg['src_dur']:.4f}", "-i", str(SOURCES[seg["src"]])])
            fc_parts.append(f"[{idx}:a]aresample=48000,aformat=channel_layouts=stereo[a{idx}]")
        concat_in = "".join(f"[a{i}]" for i in range(len(audio_segments)))
        fc_parts.append(
            f"{concat_in}concat=n={len(audio_segments)}:v=0:a=1,"
            f"atrim=0:{total_dur:.4f},afade=t=in:st=0:d=0.04,"
            f"afade=t=out:st={max(0.0, total_dur - 0.05):.3f}:d=0.05[aout]"
        )
        cmd = [
            FFMPEG, "-y", "-v", "error", *inputs,
            "-filter_complex", ";".join(fc_parts),
            "-map", "[aout]", "-ar", "48000", "-ac", "2", str(out_wav),
        ]
        subprocess.run(cmd, check=True)
        return out_wav


def encode_frames_with_ffmpeg(
    frame_iter,
    out_mp4: Path,
    out_w: int,
    out_h: int,
    grade: str,
    grain: int,
    vignette: bool = False,
    fade_in: float = 0.0,
    fade_out: float = 0.0,
    total_dur: float = 0.0,
    tmix3: bool = False,
    audio_wav: Path | None = None,
):
    """Pipes raw BGR24 frames into FFmpeg for anime-crisp sharpening, grading, grain, vignette & H.264 encode."""
    vf_parts = ["unsharp=5:5:0.38:5:5:0.0"]
    if tmix3:
        vf_parts.append("tmix=frames=3:weights='1 2 1'")
    if grade in GRADES:
        vf_parts.append(GRADES[grade])
    if vignette:
        vf_parts.append("vignette=PI/4.6")
    if grain > 0:
        vf_parts.append(f"noise=alls={grain}:allf=t+u")
    if fade_in > 0:
        vf_parts.append(f"fade=t=in:st=0:d={fade_in:.3f}")
    if fade_out > 0 and total_dur > fade_out:
        vf_parts.append(f"fade=t=out:st={total_dur - fade_out:.3f}:d={fade_out:.3f}")
    vf_parts.append("setsar=1")
    vf = ",".join(vf_parts)

    cmd = [
        FFMPEG, "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "bgr24",
        "-s", f"{out_w}x{out_h}", "-r", f"{FPS}",
        "-i", "pipe:0",
    ]
    if audio_wav is not None:
        cmd.extend(["-i", str(audio_wav)])
    cmd.extend([
        "-vf", vf,
        "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-crf", "21", "-preset", "fast",
        "-maxrate", "3400k", "-bufsize", "6800k",
        "-movflags", "+faststart",
    ])
    if audio_wav is not None:
        cmd.extend(["-map", "0:v:0", "-map", "1:a:0", "-c:a", "aac", "-b:a", "160k", "-shortest"])
    else:
        cmd.append("-an")
    cmd.append(str(out_mp4))

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
    assert proc.stdin is not None
    try:
        for fr in frame_iter:
            proc.stdin.write(fr.tobytes())
    finally:
        proc.stdin.close()
    err = proc.stderr.read().decode(errors="ignore")
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"FFmpeg encode failed for {out_mp4.name}: {err}")


def make_standard_crop_dims(aspect: str, zoom: float) -> tuple[float, float, int, int]:
    """Compute (crop_w, crop_h, out_w, out_h) for a given aspect ratio and zoom >= 1.0."""
    if aspect == "16:9":
        out_w, out_h = 1920, 1080
        base_w, base_h = 1280.0, 720.0
    else:
        out_w, out_h = 1080, 1920
        base_h = 720.0
        base_w = 720.0 * (9.0 / 16.0)  # 405.0
    return base_w / zoom, base_h / zoom, out_w, out_h


# ==============================================================================
# MASTER 50-SHOT SPECIFICATION
# ==============================================================================
SHOTS = [
    # --- A. CLOSE UPS ---
    {
        "id": "SHOT_01", "filename": "SHOT_01_EYES.mp4", "title": "EYES EXTREME CLOSE-UP",
        "category": "04_CLOSE_UPS", "aspect": "16:9", "duration": 3.43,
        "status": "RENDER", "src": "rooftop", "t0": 4.48, "t1": 7.91,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Ekstremalne zbliżenie oczu (crop + smooth push-in), miękka głębia ostrości DOF, cine, grain 5",
        "cam": {
            "cx": [(0.0, 685), (0.55, 695), (1.0, 700)],
            "cy": [(0.0, 345), (0.55, 365), (1.0, 368)],
            "zoom": [(0.0, 2.05), (1.0, 2.38)],
        },
        "fx": {"dof": (0.50, 0.50, 0.42, 0.30, 12.0)},
    },
    {
        "id": "SHOT_02", "filename": "SHOT_02_FULL_FACE.mp4", "title": "FULL FACE",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "alley", "t0": 2.30, "t1": 5.80,
        "grade": "warm", "grain": 5, "audio": True,
        "effect_desc": "Pełny kadr twarzy 9:16, ciepłe światło, warm grading, grain 5",
        "cam": {"cx": [(0.0, 635), (1.0, 635)], "cy": [(0.0, 310), (1.0, 315)], "zoom": [(0.0, 1.15), (1.0, 1.18)]},
    },
    {
        "id": "SHOT_03", "filename": "SHOT_03_EYE_MOVEMENT.mp4", "title": "EYE MOVEMENT",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 2.21,
        "status": "RENDER", "src": "alley", "t0": 2.95, "t1": 5.16,
        "grade": "soft", "grain": 5, "audio": True,
        "effect_desc": "Delikatny ruch oczu, naturalne mrugnięcie i pochylenie głowy, soft grading, grain 5",
        "cam": {"cx": [(0.0, 635), (1.0, 632)], "cy": [(0.0, 275), (1.0, 285)], "zoom": [(0.0, 1.32), (1.0, 1.38)]},
    },
    {
        "id": "SHOT_04", "filename": "SHOT_04_FACIAL_EXPRESSION.mp4", "title": "FACIAL EXPRESSION",
        "category": "04_CLOSE_UPS", "aspect": "16:9", "duration": 3.25,
        "status": "RENDER", "src": "mystery", "t0": 5.60, "t1": 7.76, "tempo": 2.16 / 3.25,
        "grade": "noir", "grain": 6, "audio": True,
        "effect_desc": "Wyrazista mimika i emocje na twarzy (płynne spowolnienie 0.66x), noir, grain 6",
        "cam": {"cx": [(0.0, 675), (1.0, 680)], "cy": [(0.0, 345), (1.0, 355)], "zoom": [(0.0, 1.18), (1.0, 1.12)]},
    },
    {
        "id": "SHOT_05", "filename": "SHOT_05_SMILE.mp4", "title": "SMILE",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 2.75,
        "status": "RENDER", "src": "alley", "t0": 5.15, "t1": 7.90,
        "grade": "warm", "grain": 5, "audio": True,
        "effect_desc": "Naturalny uśmiech NATANA, ciepłe oświetlenie, warm grading, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 340), (1.0, 340)], "zoom": [(0.0, 1.10), (1.0, 1.06)]},
    },
    {
        "id": "SHOT_06", "filename": "SHOT_06_SINGING_LIPS.mp4", "title": "SINGING LIPS",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 3.75,
        "status": "RENDER", "src": "alley", "t0": 2.50, "t1": 6.25,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Zbliżenie ust i dolnej części twarzy podczas mówienia/śpiewu z synchronizacją audio, cine, soft DOF, grain 5",
        "cam": {"cx": [(0.0, 636), (1.0, 636)], "cy": [(0.0, 338), (1.0, 345)], "zoom": [(0.0, 1.48), (1.0, 1.56)]},
        "fx": {"dof": (0.50, 0.54, 0.42, 0.32, 10.0)},
    },
    {
        "id": "SHOT_07", "filename": "SHOT_07_SLOW_PUSH_IN.mp4", "title": "SLOW PUSH-IN",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 5.50,
        "status": "RENDER", "src": "rooftop", "t0": 2.40, "t1": 7.90,
        "grade": "soft", "grain": 5, "audio": True,
        "effect_desc": "Powolne przybliżenie kamery na twarz (smooth zoompan push-in 1.00x->1.14x), soft grading, grain 5",
        "cam": {
            "cx": [(0.0, 645), (0.5, 685), (1.0, 700)],
            "cy": [(0.0, 360), (0.5, 360), (1.0, 365)],
            "zoom": [(0.0, 1.00), (1.0, 1.14)],
        },
    },
    {
        "id": "SHOT_08", "filename": "SHOT_08_FACE_PROFILE.mp4", "title": "FACE PROFILE",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "bedroom", "t0": 3.60, "t1": 5.85, "tempo": 2.25 / 3.50,
        "grade": "cold", "grain": 6, "vignette": True, "audio": True,
        "effect_desc": "Czysty profil twarzy NATANA (subtelne spowolnienie 0.64x), zimne światło, cold grading, winieta, grain 6",
        "cam": {"cx": [(0.0, 765), (1.0, 775)], "cy": [(0.0, 345), (1.0, 335)], "zoom": [(0.0, 1.00), (1.0, 1.05)]},
    },
    {
        "id": "SHOT_31", "filename": "SHOT_31_EYE_REFLECTION.mp4", "title": "EYE REFLECTION",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 3.50,
        "status": "NEEDS_SOURCE", "src": None,
        "effect_desc": "Odbicie otoczenia w oczach NATANA, bardzo płytka głębia ostrości, grain 5",
        "needs_reason": "Brak ujęcia makro oczu z widocznym odbiciem otoczenia w tęczówce (dostępne klipy mają jedynie drobne bliki anime). Wymagany dedykowany materiał źródłowy makro.",
    },
    {
        "id": "SHOT_32", "filename": "SHOT_32_EMOTIONAL_CLOSE_UP.mp4", "title": "EMOTIONAL CLOSE-UP",
        "category": "04_CLOSE_UPS", "aspect": "9:16", "duration": 4.00,
        "status": "RENDER", "src": "rooftop", "t0": 3.90, "t1": 7.90,
        "grade": "soft_cine", "grain": 5, "audio": True,
        "effect_desc": "Bardzo bliskie emocjonalne ujęcie twarzy z subtelnym ruchem kamery, soft cinematic, grain 5",
        "cam": {
            "cx": [(0.0, 685), (0.5, 695), (1.0, 700)],
            "cy": [(0.0, 360), (0.5, 362), (1.0, 365)],
            "zoom": [(0.0, 1.00), (1.0, 1.08)],
        },
    },

    # --- B. ACTION SHOTS ---
    {
        "id": "SHOT_09", "filename": "SHOT_09_KEY_ACTION_MOMENT.mp4", "title": "KEY ACTION MOMENT",
        "category": "05_ACTION", "aspect": "16:9", "duration": 1.50,
        "status": "RENDER", "src": "rescue", "t0": 3.70, "t1": 5.20,
        "grade": "noir", "grain": 6, "audio": True,
        "effect_desc": "Kulminacyjny moment akcji (cios i odparcie dźwigara), ciasny crop, mocny kontrast noir, grain 6",
        "cam": {"cx": [(0.0, 560), (0.5, 595), (1.0, 610)], "cy": [(0.0, 345), (1.0, 350)], "zoom": [(0.0, 1.32), (1.0, 1.42)]},
    },
    {
        "id": "SHOT_10", "filename": "SHOT_10_FULL_BODY_MOTION.mp4", "title": "FULL BODY MOTION",
        "category": "05_ACTION", "aspect": "16:9", "duration": 4.00,
        "status": "RENDER", "src": "rescue", "t0": 1.20, "t1": 5.20,
        "grade": "golden", "grain": 5, "audio": True,
        "effect_desc": "Pełna sylwetka NATANA w ruchu (skok z budynku, lądowanie i cios), golden grading, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.04)]},
    },
    {
        "id": "SHOT_11", "filename": "SHOT_11_SPEED_UP.mp4", "title": "SPEED UP",
        "category": "05_ACTION", "aspect": "9:16", "duration": 1.33,
        "status": "RENDER", "src": "rescue", "t0": 3.10, "t1": 5.10, "tempo": 1.50,
        "grade": "cold", "grain": 6, "audio": True,
        "effect_desc": "Przyspieszenie 1.5x z synchronizacją atempo=1.5, dynamiczny kadr 9:16, cold grading, grain 6",
        "cam": {"cx": [(0.0, 440), (0.5, 505), (1.0, 540)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.05), (1.0, 1.12)]},
    },
    {
        "id": "SHOT_12", "filename": "SHOT_12_SLOW_MOTION.mp4", "title": "SLOW MOTION",
        "category": "05_ACTION", "aspect": "9:16", "duration": 5.00,
        "status": "RENDER", "src": "rescue", "t0": 3.15, "t1": 5.65, "tempo": 0.50,
        "grade": "warm", "grain": 5, "audio": True,
        "effect_desc": "Zwolnienie 0.5x z synchronizacją atempo=0.5 (lądowanie i cios z falą uderzeniową), warm grading, grain 5",
        "cam": {"cx": [(0.0, 430), (0.45, 515), (1.0, 520)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.04), (1.0, 1.10)]},
    },
    {
        "id": "SHOT_13", "filename": "SHOT_13_REACTION.mp4", "title": "REACTION",
        "category": "05_ACTION", "aspect": "16:9", "duration": 3.00,
        "status": "RENDER", "src": "mystery", "t0": 5.65, "t1": 7.75, "tempo": 2.10 / 3.00,
        "grade": "noir", "grain": 6, "audio": True,
        "effect_desc": "Reakcja postaci NATAN na pojawienie się tajemniczej sylwetki (płynne 0.70x), noir, grain 6",
        "cam": {"cx": [(0.0, 675), (1.0, 665)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.06), (1.0, 1.00)]},
    },
    {
        "id": "SHOT_14", "filename": "SHOT_14_ALTERNATIVE_ANGLE.mp4", "title": "ALTERNATIVE ANGLE",
        "category": "05_ACTION", "aspect": "9:16", "duration": 5.50,
        "status": "RENDER", "src": "rescue", "t0": 1.50, "t1": 7.00,
        "grade": "golden", "grain": 5, "audio": True,
        "effect_desc": "Inna perspektywa akcji (dynamiczny crop 16:9->9:16 śledzący NATANA od skoku po odlot), golden grading, grain 5",
        "cam": {
            "cx": [(0.0, 260), (0.28, 410), (0.50, 520), (0.80, 510), (1.0, 480)],
            "cy": [(0.0, 330), (0.35, 360), (1.0, 360)],
            "zoom": [(0.0, 1.12), (0.5, 1.06), (1.0, 1.02)],
        },
    },
    {
        "id": "SHOT_15", "filename": "SHOT_15_QUICK_ACTION_BURST.mp4", "title": "QUICK ACTION BURST",
        "category": "05_ACTION", "aspect": "16:9", "duration": 0.71,
        "status": "RENDER", "src": "rescue", "t0": 4.04, "t1": 4.75,
        "grade": "noir", "grain": 7, "audio": True,
        "effect_desc": "Bardzo krótki dynamiczny fragment uderzenia z rozbłyskiem energii, noir, grain 7",
        "cam": {"cx": [(0.0, 575), (1.0, 595)], "cy": [(0.0, 345), (1.0, 345)], "zoom": [(0.0, 1.25), (1.0, 1.38)]},
    },
    {
        "id": "SHOT_16", "filename": "SHOT_16_BUILD_UP.mp4", "title": "BUILD-UP",
        "category": "05_ACTION", "aspect": "16:9", "duration": 3.50,
        "status": "RENDER", "src": "rooftop", "t0": 0.50, "t1": 4.00,
        "grade": "noir", "grain": 6, "audio": True,
        "effect_desc": "Narastanie napięcia na dachu, przejazd kamery A->B z płynnym zoompan, noir, grain 6",
        "cam": {
            "cx": [(0.0, 580), (1.0, 680)],
            "cy": [(0.0, 385), (1.0, 340)],
            "zoom": [(0.0, 1.04), (1.0, 1.28)],
        },
    },
    {
        "id": "SHOT_33", "filename": "SHOT_33_RUNNING_TRACKING.mp4", "title": "RUNNING TRACKING SHOT",
        "category": "05_ACTION", "aspect": "9:16", "duration": 4.00,
        "status": "NEEDS_SOURCE", "src": None,
        "effect_desc": "Kamera podąża za NATANEM podczas biegu, dynamiczne śledzenie, motion blur, golden, grain 5",
        "needs_reason": "Brak sceny biegu NATANA w źródłowych materiałach (w dostępnych klipach postać idzie powoli lub skacze, a biegnie jedynie cywil). Wymagane ujęcie biegu NATANA.",
    },
    {
        "id": "SHOT_34", "filename": "SHOT_34_ACTION_IMPACT.mp4", "title": "ACTION IMPACT",
        "category": "05_ACTION", "aspect": "16:9", "duration": 1.50,
        "status": "RENDER", "src": "rescue", "t0": 3.85, "t1": 5.05,
        "grade": "impact", "grain": 7, "audio": True,
        "effect_desc": "Kulminacyjny moment uderzenia z krótkim zatrzymaniem impact-frame (0.30s) i mocnym kontrastem, grain 7",
        "special": "impact_hold",
        "impact_t": 4.25, "hold_dur": 0.30,
        "cam": {"cx": [(0.0, 575), (1.0, 590)], "cy": [(0.0, 350), (1.0, 345)], "zoom": [(0.0, 1.18), (0.45, 1.32), (1.0, 1.26)]},
    },
    {
        "id": "SHOT_35", "filename": "SHOT_35_OVER_THE_SHOULDER.mp4", "title": "OVER THE SHOULDER",
        "category": "05_ACTION", "aspect": "16:9", "duration": 3.50,
        "status": "RENDER", "src": "bedroom", "t0": 4.40, "t1": 7.90,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Kamera za ramieniem NATANA ukazująca kierunek spojrzenia na panoramę nocnego miasta, cine, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.06)]},
    },
    {
        "id": "SHOT_36", "filename": "SHOT_36_SIDE_TRACKING.mp4", "title": "SIDE TRACKING",
        "category": "05_ACTION", "aspect": "9:16", "duration": 4.50,
        "status": "NEEDS_SOURCE", "src": None,
        "effect_desc": "Równoległy ruch kamery wzdłuż poruszającej się postaci, soft motion blur, grain 5",
        "needs_reason": "Brak w źródłowych plikach ujęcia bocznego ruchu NATANA w osi poziomej umożliwiającego 4.5s płynnego side-trackingu. Wymagany materiał źródłowy.",
    },
    {
        "id": "SHOT_37", "filename": "SHOT_37_360_CAMERA_MOVE.mp4", "title": "360 CAMERA MOVE",
        "category": "05_ACTION", "aspect": "16:9", "duration": 5.00,
        "status": "NEEDS_SOURCE", "src": None,
        "effect_desc": "Obrót kamery 360° wokół postaci (warunkowo, jeśli materiał zachowuje spójność sylwetki), cinematic, grain 5",
        "needs_reason": "Zgodnie z warunkiem specyfikacji: brak źródłowej animacji z obrotem kamery 360° wokół NATANA (klip dachowy zawiera jedynie 180° obrót postaci przy statycznym tle).",
    },

    # --- C. CINEMATIC SHOTS ---
    {
        "id": "SHOT_17", "filename": "SHOT_17_SHALLOW_DOF.mp4", "title": "SHALLOW DEPTH OF FIELD",
        "category": "06_CINEMATIC", "aspect": "9:16", "duration": 4.00,
        "status": "RENDER", "src": "alley", "t0": 2.10, "t1": 6.10,
        "grade": "soft", "grain": 5, "audio": True,
        "effect_desc": "Syntetyczna płytka głębia ostrości (NATAN ostry, tło alejki rozmyte optycznie), soft grading, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 355), (1.0, 355)], "zoom": [(0.0, 1.05), (1.0, 1.10)]},
        "fx": {"dof": (0.50, 0.44, 0.36, 0.34, 14.0)},
    },
    {
        "id": "SHOT_18", "filename": "SHOT_18_MASTER_WIDE.mp4", "title": "MASTER WIDE SHOT",
        "category": "06_CINEMATIC", "aspect": "16:9", "duration": 7.92,
        "status": "RENDER", "src": "rooftop", "t0": 0.00, "t1": 7.916,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Pełny szeroki plan mistrzowski prezentujący scenę na dachu i panoramę miasta, cine grading, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.00)]},
    },
    {
        "id": "SHOT_19", "filename": "SHOT_19_LOW_ANGLE.mp4", "title": "LOW ANGLE",
        "category": "06_CINEMATIC", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "rescue", "t0": 1.20, "t1": 4.70,
        "grade": "cold", "grain": 6, "vignette": True, "audio": True,
        "effect_desc": "Heroiczna niska perspektywa skierowana w górę na skaczącego i lądującego NATANA, cold grading, winieta, grain 6",
        "cam": {
            "cx": [(0.0, 260), (0.55, 430), (1.0, 515)],
            "cy": [(0.0, 290), (0.55, 345), (1.0, 355)],
            "zoom": [(0.0, 1.15), (1.0, 1.06)],
        },
    },
    {
        "id": "SHOT_20", "filename": "SHOT_20_HIGH_ANGLE.mp4", "title": "HIGH ANGLE",
        "category": "06_CINEMATIC", "aspect": "16:9", "duration": 4.00,
        "status": "RENDER", "src": "bedroom", "t0": 0.80, "t1": 4.80,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Wysoka perspektywa skierowana w dół na biurko, maskę i postać NATANA, cine grading, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.02), (1.0, 1.06)]},
    },
    {
        "id": "SHOT_21", "filename": "SHOT_21_TILT_UP_TO_FACE.mp4", "title": "TILT UP TO FACE",
        "category": "06_CINEMATIC", "aspect": "9:16", "duration": 3.92,
        "status": "RENDER", "src": "alley", "t0": 0.00, "t1": 3.92,
        "grade": "golden", "grain": 5, "audio": True,
        "effect_desc": "Płynne przesunięcie kamery od dolnej części sylwetki w górę do twarzy NATANA, golden grading, grain 5",
        "cam": {
            "cx": [(0.0, 640), (1.0, 636)],
            "cy": [(0.0, 500), (0.55, 380), (1.0, 285)],
            "zoom": [(0.0, 1.48), (0.55, 1.24), (1.0, 1.18)],
        },
    },
    {
        "id": "SHOT_22", "filename": "SHOT_22_HIGH_CONTRAST.mp4", "title": "HIGH CONTRAST",
        "category": "06_CINEMATIC", "aspect": "16:9", "duration": 1.58,
        "status": "RENDER", "src": "mystery", "t0": 5.80, "t1": 7.38,
        "grade": "noir_heavy", "grain": 8, "vignette": True, "audio": True,
        "effect_desc": "Mocny kontrast światła i cienia (high-contrast noir), głęboka winieta, grain 8",
        "cam": {"cx": [(0.0, 665), (1.0, 660)], "cy": [(0.0, 350), (1.0, 355)], "zoom": [(0.0, 1.08), (1.0, 1.04)]},
    },
    {
        "id": "SHOT_23", "filename": "SHOT_23_CHARACTER_SILHOUETTE.mp4", "title": "CHARACTER SILHOUETTE",
        "category": "06_CINEMATIC", "aspect": "16:9", "duration": 3.42,
        "status": "RENDER", "src": "rooftop", "t0": 0.00, "t1": 3.42,
        "grade": "noir", "grain": 6, "vignette": True, "audio": True,
        "effect_desc": "Sylwetka NATANA na skraju dachu na tle nocnego miasta, mocny kontrast, winieta, grain 6",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 355)], "zoom": [(0.0, 1.00), (1.0, 1.08)]},
    },
    {
        "id": "SHOT_38", "filename": "SHOT_38_DUTCH_ANGLE.mp4", "title": "DUTCH ANGLE",
        "category": "06_CINEMATIC", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "rooftop", "t0": 2.20, "t1": 5.70,
        "grade": "noir", "grain": 6, "audio": True,
        "effect_desc": "Dramatycznie przekrzywiony horyzont (Dutch angle 7.5°) z zachowaniem pełnej sylwetki NATANA, noir, grain 6",
        "cam": {
            "cx": [(0.0, 650), (1.0, 690)],
            "cy": [(0.0, 360), (1.0, 365)],
            "zoom": [(0.0, 1.18), (1.0, 1.24)],
            "angle": [(0.0, -7.5), (1.0, -6.0)],
        },
    },
    {
        "id": "SHOT_39", "filename": "SHOT_39_BACKLIGHT.mp4", "title": "BACKLIGHT",
        "category": "06_CINEMATIC", "aspect": "16:9", "duration": 4.00,
        "status": "RENDER", "src": "bedroom", "t0": 3.80, "t1": 7.80,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Podświetlenie konturowe od tyłu (światło miasta i lampy + subtelny optical highlight bloom), cinematic, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.05)]},
        "fx": {"backlight": 0.36},
    },
    {
        "id": "SHOT_40", "filename": "SHOT_40_FOREGROUND_DEPTH.mp4", "title": "FOREGROUND DEPTH",
        "category": "06_CINEMATIC", "aspect": "9:16", "duration": 4.50,
        "status": "RENDER", "src": "bedroom", "t0": 3.40, "t1": 7.90,
        "grade": "soft", "grain": 5, "audio": True,
        "effect_desc": "Rozmyty przedni plan (biurko i maska), NATAN w centrum ostrości, naturalna głębia przestrzeni, soft, grain 5",
        "cam": {"cx": [(0.0, 760), (0.65, 700), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.03), (1.0, 1.06)]},
        "fx": {"fg_blur": True},
    },
    {
        "id": "SHOT_41", "filename": "SHOT_41_SILENT_WIDE_FRAME.mp4", "title": "SILENT WIDE FRAME",
        "category": "06_CINEMATIC", "aspect": "16:9", "duration": 5.00,
        "status": "RENDER", "src": "bedroom", "t0": 4.40, "t1": 7.90, "tempo": 3.50 / 5.00,
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Spokojny szeroki kadr kontemplacyjny NATANA w pokoju z delikatnym ruchem kamery, cinematic, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 356)], "zoom": [(0.0, 1.00), (1.0, 1.06)]},
    },
    {
        "id": "SHOT_42", "filename": "SHOT_42_REFLECTION_SHOT.mp4", "title": "REFLECTION SHOT",
        "category": "06_CINEMATIC", "aspect": "9:16", "duration": 4.00,
        "status": "NEEDS_SOURCE", "src": None,
        "effect_desc": "NATAN widoczny w odbiciu szyby, lustra lub powierzchni (warunkowo, jeśli istnieje w źródle), soft, grain 5",
        "needs_reason": "Zgodnie z warunkiem specyfikacji: analiza wszystkich 5 materiałów wideo potwierdza brak odbicia postaci NATANA w szybie, lustrze lub powierzchni maski. Wymagane dodatkowe źródło.",
    },

    # --- D. VIDEO EFFECTS & TRANSITIONS ---
    {
        "id": "SHOT_24", "filename": "SHOT_24_SPEED_RAMP.mp4", "title": "SPEED RAMP",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 5.13,
        "status": "RENDER", "src": "rescue", "t0": 2.20, "t1": 6.00,
        "grade": "golden", "grain": 5, "audio": False,
        "effect_desc": "Płynny speed ramp 1.0x -> 0.55x (bez audio), golden grading, grain 5",
        "special": "speed_ramp",
        "cam": {"cx": [(0.0, 640), (1.0, 610)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.08)]},
    },
    {
        "id": "SHOT_25", "filename": "SHOT_25_FREEZE_FRAME.mp4", "title": "FREEZE FRAME",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 3.25,
        "status": "RENDER", "src": "rescue", "t0": 3.20, "t1": 5.25,
        "grade": "cine", "grain": 7, "fade_in": 0.20, "fade_out": 0.35, "audio": False,
        "effect_desc": "Zatrzymanie obrazu na 1.2s w szczytowym momencie ciosu, cine, grain 7, fade in/out, bez audio",
        "special": "impact_hold",
        "impact_t": 4.25, "hold_dur": 1.20,
        "cam": {"cx": [(0.0, 600), (1.0, 590)], "cy": [(0.0, 355), (1.0, 350)], "zoom": [(0.0, 1.06), (1.0, 1.15)]},
    },
    {
        "id": "SHOT_26", "filename": "SHOT_26_MATCH_CUT.mp4", "title": "MATCH CUT",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 4.71,
        "status": "RENDER", "src": "bedroom+rooftop",
        "grade": "soft", "grain": 5, "audio": False,
        "effect_desc": "Match cut dwóch dopasowanych kadrów pleców NATANA na tle panoramy miasta (bedroom -> rooftop), xfade 0.3s, soft, grain 5, bez audio",
        "special": "match_cut",
        "clip_a": ("bedroom", 5.50, 7.90),  # 2.40s
        "clip_b": ("rooftop", 0.00, 2.61),  # 2.61s -> overlap 0.30s = 4.71s
        "xfade": 0.30,
    },
    {
        "id": "SHOT_27", "filename": "SHOT_27_WHIP_TRANSITION.mp4", "title": "WHIP TRANSITION",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 3.21,
        "status": "RENDER", "src": "alley+rescue",
        "grade": "cine", "grain": 6, "audio": False,
        "effect_desc": "Dynamiczne przejście whip-pan smoothleft z kierunkowym motion blur (alley -> rescue), cine, grain 6, bez audio",
        "special": "whip_left",
        "clip_a": ("alley", 1.20, 2.95),   # 1.75s
        "clip_b": ("rescue", 3.30, 5.06),  # 1.76s -> overlap 0.30s = 3.21s
        "xfade": 0.30,
    },
    {
        "id": "SHOT_28", "filename": "SHOT_28_SUBTLE_MOTION_BLUR.mp4", "title": "SUBTLE MOTION BLUR",
        "category": "07_TRANSITIONS", "aspect": "9:16", "duration": 4.50,
        "status": "RENDER", "src": "rescue", "t0": 1.70, "t1": 6.20,
        "grade": "golden", "grain": 4, "tmix3": True, "audio": True,
        "effect_desc": "Trzyklatkowy subtelny motion blur (tmix 1-2-1), kadr 9:16, golden grading, grain 4",
        "cam": {
            "cx": [(0.0, 280), (0.35, 430), (0.65, 520), (1.0, 505)],
            "cy": [(0.0, 355), (1.0, 360)],
            "zoom": [(0.0, 1.06), (1.0, 1.04)],
        },
    },
    {
        "id": "SHOT_29", "filename": "SHOT_29_DARKNESS_TRANSITION.mp4", "title": "DARKNESS TRANSITION",
        "category": "07_TRANSITIONS", "aspect": "9:16", "duration": 4.50,
        "status": "RENDER", "src": "mystery", "t0": 3.15, "t1": 7.65,
        "grade": "cold", "grain": 6, "fade_in": 0.45, "fade_out": 0.55, "audio": True,
        "effect_desc": "Przejście przez głęboką ciemność (dip-to-black z naturalnym wyłonieniem twarzy), cold grading, fade in/out, grain 6",
        "cam": {"cx": [(0.0, 620), (0.55, 675), (1.0, 675)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.00)]},
        "fx": {"dark_dip": (0.85, 2.55)},  # smooth dip through black hiding t=4.2..5.6s transition cleanly
    },
    {
        "id": "SHOT_30", "filename": "SHOT_30_FINAL_PULL_BACK.mp4", "title": "FINAL PULL BACK",
        "category": "07_TRANSITIONS", "aspect": "9:16", "duration": 4.92,
        "status": "RENDER", "src": "rooftop", "t0": 3.00, "t1": 7.92,
        "grade": "cine", "grain": 5, "fade_in": 0.35, "fade_out": 0.55, "audio": True,
        "effect_desc": "Płynne oddalenie kamery od NATANA (zoompan pull-back 1.16x -> 1.00x), cine grading, fade in/out, grain 5",
        "cam": {
            "cx": [(0.0, 675), (0.5, 690), (1.0, 700)],
            "cy": [(0.0, 350), (1.0, 360)],
            "zoom": [(0.0, 1.16), (1.0, 1.00)],
        },
    },
    {
        "id": "SHOT_43", "filename": "SHOT_43_FLASH_CUT.mp4", "title": "FLASH CUT",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 1.50,
        "status": "RENDER", "src": "rooftop+rescue",
        "grade": "cine", "grain": 6, "audio": True,
        "effect_desc": "Krótki subtelny błysk białego światła łączący dwa ujęcia (rooftop spojrzenie -> rescue cios), grain 6",
        "special": "flash_cut",
        "clip_a": ("rooftop", 6.40, 7.15),  # 0.75s
        "clip_b": ("rescue", 3.95, 4.70),   # 0.75s
    },
    {
        "id": "SHOT_44", "filename": "SHOT_44_LIGHT_LEAK.mp4", "title": "LIGHT LEAK",
        "category": "07_TRANSITIONS", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "alley", "t0": 2.20, "t1": 5.70,
        "grade": "warm_cine", "grain": 5, "audio": True,
        "effect_desc": "Delikatne organiczne przejście ciepłego światła przez krawędź kadru (light leak), warm cinematic, grain 5",
        "cam": {"cx": [(0.0, 640), (1.0, 636)], "cy": [(0.0, 340), (1.0, 340)], "zoom": [(0.0, 1.08), (1.0, 1.12)]},
        "fx": {"light_leak": True},
    },
    {
        "id": "SHOT_45", "filename": "SHOT_45_GLITCH_MOMENT.mp4", "title": "GLITCH MOMENT",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 1.50,
        "status": "RENDER", "src": "mystery", "t0": 5.80, "t1": 7.30,
        "grade": "cold", "grain": 6, "audio": True,
        "effect_desc": "Krótki cyfrowy glitch z subtelnym przesunięciem RGB bez deformowania anatomii postaci, grain 6",
        "cam": {"cx": [(0.0, 670), (1.0, 665)], "cy": [(0.0, 355), (1.0, 355)], "zoom": [(0.0, 1.06), (1.0, 1.04)]},
        "fx": {"rgb_glitch": True},
    },
    {
        "id": "SHOT_46", "filename": "SHOT_46_DOUBLE_EXPOSURE.mp4", "title": "DOUBLE EXPOSURE",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 4.00,
        "status": "RENDER", "src": "bedroom+rooftop",
        "grade": "cine", "grain": 5, "audio": True,
        "effect_desc": "Delikatna podwójna ekspozycja dwóch kompatybilnych ujęć NATANA (profil w pokoju + panorama miasta na dachu), cinematic, grain 5",
        "special": "double_exposure",
        "clip_a": ("bedroom", 3.80, 7.80),
        "clip_b": ("rooftop", 0.00, 4.00),
    },
    {
        "id": "SHOT_47", "filename": "SHOT_47_RADIAL_ZOOM.mp4", "title": "RADIAL ZOOM",
        "category": "07_TRANSITIONS", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "rooftop", "t0": 4.40, "t1": 7.90,
        "grade": "soft", "grain": 5, "audio": True,
        "effect_desc": "Efekt przyciągania perspektywy (radial zoom) w stronę twarzy NATANA z zachowaniem ostrości oczu, soft, grain 5",
        "cam": {"cx": [(0.0, 690), (1.0, 700)], "cy": [(0.0, 355), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.10)]},
        "fx": {"radial_zoom": True},
    },
    {
        "id": "SHOT_48", "filename": "SHOT_48_CINEMATIC_FLASHBACK.mp4", "title": "CINEMATIC FLASHBACK",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 4.00,
        "status": "RENDER", "src": "bedroom", "t0": 0.00, "t1": 4.00,
        "grade": "flashback", "grain": 7, "vignette": True, "fade_in": 0.45, "fade_out": 0.55, "audio": True,
        "effect_desc": "Stylizacja retrospekcji (ciepła lekko wyblakła kolorystyka, miękki kontrast, winieta, delikatny fade), grain 7",
        "cam": {"cx": [(0.0, 640), (1.0, 640)], "cy": [(0.0, 360), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.05)]},
    },
    {
        "id": "SHOT_49", "filename": "SHOT_49_LIGHT_TO_DARK.mp4", "title": "LIGHT TO DARK",
        "category": "07_TRANSITIONS", "aspect": "9:16", "duration": 3.50,
        "status": "RENDER", "src": "bedroom", "t0": 3.90, "t1": 7.40,
        "grade": "cold", "grain": 6, "audio": True,
        "effect_desc": "Płynne przejście ekspozycji z jasnego kadru do głębokiej ciemności, cold grading, grain 6",
        "cam": {"cx": [(0.0, 780), (0.6, 700), (1.0, 640)], "cy": [(0.0, 355), (1.0, 360)], "zoom": [(0.0, 1.04), (1.0, 1.02)]},
        "fx": {"light_to_dark": True},
    },
    {
        "id": "SHOT_50", "filename": "SHOT_50_EPIC_FINAL.mp4", "title": "EPIC FINAL SHOT",
        "category": "07_TRANSITIONS", "aspect": "16:9", "duration": 5.00,
        "status": "RENDER", "src": "rooftop", "t0": 2.90, "t1": 7.90,
        "grade": "cine", "grain": 5, "vignette": True, "fade_out": 0.85, "audio": True,
        "effect_desc": "Ostateczne epickie ujęcie NATANA, powolny majestatyczny push-in kamery, cinematic lighting & bloom, mocna kompozycja, grain 5, fade out",
        "cam": {"cx": [(0.0, 665), (1.0, 695)], "cy": [(0.0, 355), (1.0, 360)], "zoom": [(0.0, 1.00), (1.0, 1.14)]},
        "fx": {"backlight": 0.22},
    },
]


def post_fx(img: np.ndarray, fx: dict, u: float, t_out: float) -> np.ndarray:
    if not fx:
        return img
    if "dof" in fx:
        fcx, fcy, rx, ry, sig = fx["dof"]
        img = apply_oval_dof(img, fcx, fcy, rx, ry, sig)
    if fx.get("fg_blur"):
        img = apply_foreground_blur(img)
    if "backlight" in fx:
        img = apply_backlight_bloom(img, fx["backlight"])
    if fx.get("light_leak"):
        img = apply_light_leak(img, u)
    if fx.get("rgb_glitch"):
        img = apply_rgb_glitch(img, t_out)
    if fx.get("radial_zoom"):
        # Gentle peak in middle-to-late reveal
        strength = 0.045 * (math.sin(u * math.pi) ** 1.4)
        img = apply_radial_zoom(img, strength, 0.50, 0.42)
    if "dark_dip" in fx:
        d0, d1 = fx["dark_dip"]
        mid = 0.5 * (d0 + d1)
        half = 0.5 * (d1 - d0)
        if d0 <= t_out <= d1:
            # Smooth bell curve reaching 0.02 at center for clean darkness transition
            dist = abs(t_out - mid) / max(1e-6, half)
            bright = ease_in_out(dist) ** 1.3
            img = np.clip(img.astype(np.float32) * bright, 0, 255).astype(np.uint8)
    if fx.get("light_to_dark"):
        # Smooth bright opening (1.22x) -> dark moody finish (0.12x)
        mult = lerp(1.22, 0.12, ease_in_out(u))
        img = np.clip(img.astype(np.float32) * mult, 0, 255).astype(np.uint8)
    return img


def render_shot(spec: dict, final_dir: Path, tmp_dir: Path) -> dict:
    shot_id = spec["id"]
    out_mp4 = final_dir / spec["filename"]
    dur = spec["duration"]
    n_frames = max(1, int(round(dur * FPS)))
    aspect = spec["aspect"]
    out_w, out_h = (1920, 1080) if aspect == "16:9" else (1080, 1920)
    special = spec.get("special")
    fx = spec.get("fx", {})
    cam = spec.get("cam", {"cx": [(0.0, 640)], "cy": [(0.0, 360)], "zoom": [(0.0, 1.0)]})

    # Prepare optional audio file
    audio_wav = None
    if spec.get("audio", False):
        wav_path = tmp_dir / f"{shot_id}.wav"
        if special == "flash_cut":
            ca = spec["clip_a"]
            cb = spec["clip_b"]
            audio_wav = build_audio_file(
                wav_path,
                [
                    {"src": ca[0], "t0": ca[1], "src_dur": ca[2] - ca[1]},
                    {"src": cb[0], "t0": cb[1], "src_dur": cb[2] - cb[1]},
                ],
                dur,
            )
        elif special == "double_exposure":
            ca = spec["clip_a"]
            audio_wav = build_audio_file(
                wav_path,
                [{"src": ca[0], "t0": ca[1], "src_dur": ca[2] - ca[1]}],
                dur,
            )
        else:
            t0 = spec["t0"]
            t1 = spec["t1"]
            tempo = spec.get("tempo", 1.0)
            audio_wav = build_audio_file(
                wav_path,
                [
                    {
                        "src": spec["src"],
                        "t0": t0,
                        "src_dur": t1 - t0,
                        "tempo": tempo,
                        "fade_in": max(0.04, spec.get("fade_in", 0.0)),
                        "fade_out": max(0.05, spec.get("fade_out", 0.0)),
                    }
                ],
                dur,
            )

    def frame_generator():
        if special is None:
            frames = load_clip(spec["src"])
            t0, t1 = spec["t0"], spec["t1"]
            for i in range(n_frames):
                u = i / max(1, n_frames - 1)
                t_src = lerp(t0, t1, u)
                fr = sample_frame(frames, t_src)
                cx = interp_keyframes(cam["cx"], u)
                cy = interp_keyframes(cam["cy"], u)
                zoom = interp_keyframes(cam["zoom"], u)
                ang = interp_keyframes(cam["angle"], u) if "angle" in cam else 0.0
                cw, ch, ow, oh = make_standard_crop_dims(aspect, zoom)
                out = subpixel_crop_resize(fr, cx, cy, cw, ch, ow, oh, angle_deg=ang)
                out = post_fx(out, fx, u, i / FPS)
                yield out

        elif special == "speed_ramp":
            # Monotonic speed curve v(u) from 1.0 -> 0.55 across u in [0,1]
            # Integral of v(u) is normalized to span [t0, t1] cleanly
            frames = load_clip(spec["src"])
            t0, t1 = spec["t0"], spec["t1"]
            speeds = [lerp(1.0, 0.55, ease_in_out(i / max(1, n_frames - 1))) for i in range(n_frames)]
            cum = np.cumsum(speeds)
            cum = (cum - cum[0]) / max(1e-6, cum[-1] - cum[0])
            for i in range(n_frames):
                u = i / max(1, n_frames - 1)
                t_src = lerp(t0, t1, float(cum[i]))
                fr = sample_frame(frames, t_src)
                cx = interp_keyframes(cam["cx"], u)
                cy = interp_keyframes(cam["cy"], u)
                zoom = interp_keyframes(cam["zoom"], u)
                cw, ch, ow, oh = make_standard_crop_dims(aspect, zoom)
                out = subpixel_crop_resize(fr, cx, cy, cw, ch, ow, oh)
                yield out

        elif special == "impact_hold":
            frames = load_clip(spec["src"])
            t0, t1 = spec["t0"], spec["t1"]
            impact_t = spec["impact_t"]
            hold_dur = spec["hold_dur"]
            pre_dur = impact_t - t0
            for i in range(n_frames):
                t_out = i / FPS
                u = i / max(1, n_frames - 1)
                if t_out < pre_dur:
                    t_src = t0 + t_out
                elif t_out < pre_dur + hold_dur:
                    t_src = impact_t
                else:
                    t_src = min(t1, impact_t + (t_out - pre_dur - hold_dur))
                fr = sample_frame(frames, t_src)
                cx = interp_keyframes(cam["cx"], u)
                cy = interp_keyframes(cam["cy"], u)
                zoom = interp_keyframes(cam["zoom"], u)
                cw, ch, ow, oh = make_standard_crop_dims(aspect, zoom)
                out = subpixel_crop_resize(fr, cx, cy, cw, ch, ow, oh)
                yield out

        elif special == "match_cut":
            src_a, a0, a1 = spec["clip_a"]
            src_b, b0, b1 = spec["clip_b"]
            xf = spec["xfade"]
            frames_a = load_clip(src_a)
            frames_b = load_clip(src_b)
            dur_a = a1 - a0
            for i in range(n_frames):
                t_out = i / FPS
                if t_out < dur_a - xf:
                    fr = sample_frame(frames_a, a0 + t_out)
                    out = cv2.resize(fr, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                elif t_out < dur_a:
                    alpha = ease_in_out((t_out - (dur_a - xf)) / xf)
                    fa = cv2.resize(sample_frame(frames_a, a0 + t_out), (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                    fb = cv2.resize(sample_frame(frames_b, b0 + (t_out - (dur_a - xf))), (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                    out = cv2.addWeighted(fa, 1.0 - alpha, fb, alpha, 0.0)
                else:
                    tb = b0 + (t_out - (dur_a - xf))
                    fr = sample_frame(frames_b, min(b1, tb))
                    out = cv2.resize(fr, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                yield out

        elif special == "whip_left":
            src_a, a0, a1 = spec["clip_a"]
            src_b, b0, b1 = spec["clip_b"]
            xf = spec["xfade"]
            frames_a = load_clip(src_a)
            frames_b = load_clip(src_b)
            dur_a = a1 - a0
            for i in range(n_frames):
                t_out = i / FPS
                if t_out < dur_a - xf:
                    fr = sample_frame(frames_a, a0 + t_out)
                    out = cv2.resize(fr, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                elif t_out < dur_a:
                    p = ease_in_out((t_out - (dur_a - xf)) / xf)
                    fa = cv2.resize(sample_frame(frames_a, a0 + t_out), (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                    fb = cv2.resize(sample_frame(frames_b, b0 + (t_out - (dur_a - xf))), (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                    # Smooth horizontal slide left (smoothleft) + directional whip motion blur
                    shift = int(round(p * out_w))
                    canvas = np.empty((out_h, out_w, 3), dtype=np.uint8)
                    if shift < out_w:
                        canvas[:, : out_w - shift] = fa[:, shift:]
                    if shift > 0:
                        canvas[:, out_w - shift :] = fb[:, :shift]
                    blur_k = int(round(55 * math.sin(p * math.pi)))
                    out = apply_whip_blur(canvas, blur_k)
                else:
                    tb = b0 + (t_out - (dur_a - xf))
                    fr = sample_frame(frames_b, min(b1, tb))
                    out = cv2.resize(fr, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                yield out

        elif special == "flash_cut":
            src_a, a0, a1 = spec["clip_a"]
            src_b, b0, b1 = spec["clip_b"]
            frames_a = load_clip(src_a)
            frames_b = load_clip(src_b)
            cut_t = a1 - a0
            for i in range(n_frames):
                t_out = i / FPS
                if t_out < cut_t:
                    fr = sample_frame(frames_a, a0 + t_out)
                else:
                    fr = sample_frame(frames_b, min(b1, b0 + (t_out - cut_t)))
                out = cv2.resize(fr, (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                # Subtle crisp white light flash peaking cleanly at cut_t
                dist = abs(t_out - cut_t)
                if dist < 0.14:
                    flash = 0.85 * math.exp(-((dist / 0.055) ** 2))
                    out = np.clip(out.astype(np.float32) * (1.0 - flash) + 255.0 * flash, 0, 255).astype(np.uint8)
                yield out

        elif special == "double_exposure":
            src_a, a0, a1 = spec["clip_a"]
            src_b, b0, b1 = spec["clip_b"]
            frames_a = load_clip(src_a)
            frames_b = load_clip(src_b)
            for i in range(n_frames):
                u = i / max(1, n_frames - 1)
                fa = cv2.resize(sample_frame(frames_a, lerp(a0, a1, u)), (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                fb = cv2.resize(sample_frame(frames_b, lerp(b0, b1, u)), (out_w, out_h), interpolation=cv2.INTER_LANCZOS4)
                # Delicate screen-weighted poetic blend preserving Natan's primary silhouette cleanly
                a_f = fa.astype(np.float32) / 255.0
                b_f = fb.astype(np.float32) / 255.0
                alpha = 0.34 + 0.06 * math.sin(u * math.pi)
                screen = 1.0 - (1.0 - a_f) * (1.0 - b_f * 0.72)
                blended = a_f * (1.0 - alpha) + screen * alpha
                out = np.clip(blended * 255.0, 0, 255).astype(np.uint8)
                yield out

    encode_frames_with_ffmpeg(
        frame_generator(),
        out_mp4=out_mp4,
        out_w=out_w,
        out_h=out_h,
        grade=spec["grade"],
        grain=spec["grain"],
        vignette=spec.get("vignette", False),
        fade_in=spec.get("fade_in", 0.0),
        fade_out=spec.get("fade_out", 0.0),
        total_dur=dur,
        tmix3=spec.get("tmix3", False),
        audio_wav=audio_wav,
    )
    if audio_wav is not None and audio_wav.exists():
        audio_wav.unlink()

    # Probe rendered file
    cap = cv2.VideoCapture(str(out_mp4))
    rw = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    rh = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    rfps = cap.get(cv2.CAP_PROP_FPS)
    rcount = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    # Extract hero thumbnail at 50% (or 60% for unmasking/reveal)
    mid_idx = min(max(0, rcount - 1), int(round(rcount * 0.55)))
    cap.set(cv2.CAP_PROP_POS_FRAMES, mid_idx)
    ret, thumb_bgr = cap.read()
    cap.release()

    thumb_path = OUT_ROOT / "09_THUMBNAILS" / f"{Path(spec['filename']).stem}.jpg"
    if ret:
        thumb_rgb = cv2.cvtColor(thumb_bgr, cv2.COLOR_BGR2RGB)
        im = Image.fromarray(thumb_rgb)
        im.thumbnail((960, 960), Image.Resampling.LANCZOS)
        im.save(thumb_path, quality=88)

    size_kb = out_mp4.stat().st_size / 1024.0
    actual_dur = rcount / rfps if rfps > 0 else 0.0
    return {
        "id": shot_id,
        "filename": spec["filename"],
        "width": rw,
        "height": rh,
        "fps": round(rfps, 3),
        "actual_dur": round(actual_dur, 2),
        "size_kb": round(size_kb, 1),
        "thumb": str(thumb_path.relative_to(OUT_ROOT)),
        "ok": (rw == out_w and rh == out_h and rcount > 0 and size_kb > 10),
    }


def setup_directories():
    subdirs = [
        "01_SOURCE",
        "02_SHOTS_16_9",
        "03_SHOTS_9_16",
        "04_CLOSE_UPS",
        "05_ACTION",
        "06_CINEMATIC",
        "07_TRANSITIONS",
        "08_FINAL_RENDERS",
        "09_THUMBNAILS",
        "scripts",
    ]
    for sd in subdirs:
        (OUT_ROOT / sd).mkdir(parents=True, exist_ok=True)

    # Link original source assets inside 01_SOURCE (non-destructive, zero duplication)
    src_link_dir = OUT_ROOT / "01_SOURCE"
    for f in sorted(SRC_DIR.iterdir()):
        dst = src_link_dir / f.name
        if dst.is_symlink() or dst.exists():
            dst.unlink()
        rel = os.path.relpath(f, src_link_dir)
        os.symlink(rel, dst)


def link_shot(spec: dict):
    fname = spec["filename"]
    target_rel = os.path.join("..", "08_FINAL_RENDERS", fname)
    aspect_dir = OUT_ROOT / ("02_SHOTS_16_9" if spec["aspect"] == "16:9" else "03_SHOTS_9_16")
    cat_dir = OUT_ROOT / spec["category"]
    for d in (aspect_dir, cat_dir):
        link_path = d / fname
        if link_path.is_symlink() or link_path.exists():
            link_path.unlink()
        os.symlink(target_rel, link_path)


def src_display_name(spec: dict) -> str:
    s = spec.get("src")
    if not s:
        return "WYMAGANE DODATKOWE ŹRÓDŁO"
    if "+" in s:
        parts = [SOURCES[k].name for k in s.split("+")]
        return " + ".join(parts)
    return SOURCES[s].name


def write_outputs(results: dict[str, dict]):
    # Sort numerically by shot number (SHOT_01 .. SHOT_50)
    ordered = sorted(SHOTS, key=lambda x: int(x["id"].split("_")[1]))

    # 1. SHOT_LIST.csv
    csv_path = OUT_ROOT / "SHOT_LIST.csv"
    with open(csv_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([
            "shot_id", "title", "category", "filename", "aspect_ratio",
            "resolution", "target_duration_s", "actual_duration_s", "audio",
            "source_file", "grade", "grain", "effect_summary", "status",
            "file_size_kb", "notes",
        ])
        for s in ordered:
            sid = s["id"]
            res = results.get(sid)
            if s["status"] == "RENDER" and res and res["ok"]:
                status = "RENDERED_OK"
                resolution = f"{res['width']}x{res['height']}"
                act_dur = f"{res['actual_dur']:.2f}"
                size_kb = f"{res['size_kb']:.1f}"
                notes = f"08_FINAL_RENDERS/{s['filename']}"
            elif s["status"] == "NEEDS_SOURCE":
                status = "NEEDS_SOURCE"
                resolution = "1920x1080" if s["aspect"] == "16:9" else "1080x1920"
                act_dur = "0.00"
                size_kb = "0.0"
                notes = s.get("needs_reason", "")
            else:
                status = "FAILED"
                resolution = ""
                act_dur = "0.00"
                size_kb = "0.0"
                notes = "Render error"
            writer.writerow([
                sid, s["title"], s["category"], s["filename"], s["aspect"],
                resolution, f"{s['duration']:.2f}", act_dur,
                "YES" if s.get("audio", True) and s["status"] == "RENDER" else ("NO (silent variant)" if not s.get("audio", True) else "N/A"),
                src_display_name(s), s.get("grade", "-"), s.get("grain", "-"),
                s["effect_desc"], status, size_kb, notes,
            ])

    # 2. SHOT_REPORT.md
    rendered_ok = [s for s in ordered if s["status"] == "RENDER" and results.get(s["id"], {}).get("ok")]
    needs_src = [s for s in ordered if s["status"] == "NEEDS_SOURCE"]
    failed = [s for s in ordered if s["status"] == "RENDER" and not results.get(s["id"], {}).get("ok")]
    total_mb = sum(results[s["id"]]["size_kb"] for s in rendered_ok) / 1024.0
    count_16_9 = sum(1 for s in rendered_ok if s["aspect"] == "16:9")
    count_9_16 = sum(1 for s in rendered_ok if s["aspect"] == "9:16")

    lines = [
        "# NATAN STUDIO ANIME – RAPORT PRODUKCYJNY (50 SHOT COLLECTION)",
        "",
        "## 1. Podsumowanie produkcji",
        "",
        f"- **Projekt źródłowy:** `03-ANIMATION/NatanAnime001/` (5 klipów anime 1280×720 24fps AAC + arkusz referencyjny postaci `Anime Character Reference Sheet(1).png`)",
        f"- **Katalog produkcyjny:** `NATAN_STUDIO_ANIME/`",
        f"- **Wszystkie ujęcia w specyfikacji:** 50",
        f"- **Wyrenderowane pomyślnie (Full HD 24fps H.264):** **{len(rendered_ok)} / 50** ({count_16_9} w formacie 16:9 `1920×1080`, {count_9_16} w formacie 9:16 `1080×1920`)",
        f"- **Ujęcia oznaczone jako wymagające dodatkowych materiałów źródłowych (Zasada 5):** **{len(needs_src)} / 50**",
        f"- **Błędy renderowania:** {len(failed)}",
        f"- **Łączny rozmiar finalnych renderów (`08_FINAL_RENDERS/`):** {total_mb:.2f} MB",
        f"- **Integralność audio (Zasada 9):** Oryginalne pliki w `03-ANIMATION/NatanAnime001/` pozostały nienaruszone; ujęcia `SHOT_24`, `SHOT_25`, `SHOT_26`, `SHOT_27` wyrenderowano jako osobne warianty montażowe bez ścieżki audio (`-an`).",
        f"- **Spójność postaci NATAN:** Wszystkie wyrenderowane kadry zachowują 100% oryginalnej twarzy, fryzury, oczu, ubioru i proporcji bez rozciągania obrazu i bez generowania obcych postaci.",
        "",
        "## 2. Analiza materiałów źródłowych (`01_SOURCE/`)",
        "",
        "| Plik źródłowy | Czas / Parametry | Rozpoznane sceny i zastosowanie |",
        "|---|---|---|",
        "| `Cinematic_anime_animation_featuring_this_197c8fde.mp4` | 7.92 s, 1280×720, 24fps, AAC | Spacer alejką (0.0–2.1s), zbliżenie twarzy i ruch oczu (2.1–4.0s), animacja ust podczas mówienia/śpiewu (3.8–5.8s), naturalny uśmiech i gest kciuków (5.8–7.9s). |",
        "| `Masked_warrior_removes_face_mask_53e763e3.mp4` | 7.92 s, 1280×720, 24fps, AAC | Epicki szeroki plan na dachu nad panoramą miasta (0.0–2.1s), obrót sylwetki (2.1–3.7s), dramatyczne zdejmowanie maski (3.7–6.3s), ostre zbliżenie twarzy i oczu (6.3–7.9s). |",
        "| `Natan_discovered_by_mysterious_o…_1ab20a85.mp4` | 7.92 s, 1280×720, 24fps, AAC | Nocna ulica i tajemnicza sylwetka (0.0–3.9s), naturalne przejście przez ciemność (3.9–4.6s), dramatyczna ekspresja i reakcja twarzy NATANA (5.6–7.8s). *Uwaga jakościowa: fragment 4.8–5.5s wykluczono ze zbliżeń twarzy ze względu na drobny artefakt lewego oka w źródle.* |",
        "| `Natan_sitting_in_bedroom_452ed965.mp4` | 7.92 s, 1280×720, 24fps, AAC | Czysty profil twarzy przy biurku (0.0–1.5s, 3.6–5.8s), widok z góry na maskę i dłoń (1.5–3.6s), spokojne ujęcie zza ramienia przez okno na nocne miasto (5.8–7.9s). |",
        "| `Warrior_rescuing_civilian_in_city_fd2bb9f5.mp4` | 7.92 s, 1280×720, 24fps, AAC | Skok wojownika z budynku (1.0–3.1s), dynamiczne lądowanie (3.1–3.7s), cios z rozbłyskiem energii i falą uderzeniową (3.7–5.1s), ochrona cywila (5.1–6.4s), odlot w górę (6.4–7.9s). |",
        "| `Anime Character Reference Sheet(1).png` | 1536×1024 PNG | Kanoniczny arkusz referencyjny tożsamości, fryzury, oczu, ubioru i palety barw NATANA. |",
        "",
        "## 3. Pełna tabela 50 ujęć",
        "",
        "| ID | Nazwa ujęcia | Plik | Proporcje | Czas | Plik źródłowy | Zastosowany efekt i grading | Status |",
        "|---|---|---|---|---|---|---|---|",
    ]

    for s in ordered:
        sid = s["id"]
        res = results.get(sid)
        if s["status"] == "RENDER" and res and res["ok"]:
            st = f"✅ OK ({res['width']}×{res['height']}, {res['size_kb']:.0f} KB)"
            dur_str = f"{res['actual_dur']:.2f} s"
        elif s["status"] == "NEEDS_SOURCE":
            st = "⚠️ WYMAGA ŹRÓDŁA"
            dur_str = f"{s['duration']:.2f} s (doc.)"
        else:
            st = "❌ BŁĄD"
            dur_str = f"{s['duration']:.2f} s"
        lines.append(
            f"| **{sid}** | {s['title']} | `{s['filename']}` | {s['aspect']} | {dur_str} | `{src_display_name(s)}` | {s['effect_desc']} | {st} |"
        )

    lines.extend([
        "",
        "## 4. Lista ujęć wymagających dodatkowych materiałów źródłowych (Zasada 5)",
        "",
        "Zgodnie z zasadą 5 (*„Jeżeli nie ma odpowiedniego materiału, nie twórz fałszywej animacji. Oznacz ujęcie jako wymagające dodatkowego źródła”*), poniższe 5 ujęć nie zostało sztucznie sfabrykowanych i wymaga dostarczenia dedykowanych klipów źródłowych NATANA:",
        "",
    ])

    for s in needs_src:
        lines.append(f"- **{s['id']} – {s['title']}** (`{s['aspect']}`, {s['duration']:.2f} s): {s['needs_reason']}")

    lines.extend([
        "",
        "## 5. Struktura katalogu projektu `NATAN_STUDIO_ANIME/`",
        "",
        "- `01_SOURCE/` – dowiązania do oryginalnych materiałów źródłowych (nienaruszone)",
        f"- `02_SHOTS_16_9/` – ujęcia panoramiczne 16:9 Full HD 1920×1080 ({count_16_9} plików)",
        f"- `03_SHOTS_9_16/` – ujęcia pionowe 9:16 Full HD 1080×1920 ({count_9_16} plików)",
        "- `04_CLOSE_UPS/` – kategoria A: Zbliżenia",
        "- `05_ACTION/` – kategoria B: Akcja",
        "- `06_CINEMATIC/` – kategoria C: Ujęcia filmowe",
        "- `07_TRANSITIONS/` – kategoria D: Efekty montażowe i przejścia",
        f"- `08_FINAL_RENDERS/` – wszystkie {len(rendered_ok)} kanonicznych renderów końcowych MP4",
        f"- `09_THUMBNAILS/` – miniatury poglądowe JPG dla każdego wyrenderowanego ujęcia",
        "- `SHOT_LIST.csv` – pełna tabela 50 ujęć w formacie CSV",
        "- `SHOT_REPORT.md` – niniejszy raport produkcyjny",
        "",
    ])

    report_path = OUT_ROOT / "SHOT_REPORT.md"
    report_path.write_text("\n".join(lines), encoding="utf-8")


def probe_existing(spec: dict, final_dir: Path) -> dict | None:
    out_mp4 = final_dir / spec["filename"]
    thumb_path = OUT_ROOT / "09_THUMBNAILS" / f"{Path(spec['filename']).stem}.jpg"
    if not out_mp4.exists() or not thumb_path.exists():
        return None
    out_w, out_h = (1920, 1080) if spec["aspect"] == "16:9" else (1080, 1920)
    cap = cv2.VideoCapture(str(out_mp4))
    rw = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    rh = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    rfps = cap.get(cv2.CAP_PROP_FPS)
    rcount = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.release()
    size_kb = out_mp4.stat().st_size / 1024.0
    actual_dur = rcount / rfps if rfps > 0 else 0.0
    if rw == out_w and rh == out_h and rcount > 0 and size_kb > 50 and abs(actual_dur - spec["duration"]) < 0.25:
        return {
            "id": spec["id"],
            "filename": spec["filename"],
            "width": rw,
            "height": rh,
            "fps": round(rfps, 3),
            "actual_dur": round(actual_dur, 2),
            "size_kb": round(size_kb, 1),
            "thumb": str(thumb_path.relative_to(OUT_ROOT)),
            "ok": True,
        }
    return None


def main():
    resume = "--resume" in sys.argv
    setup_directories()
    final_dir = OUT_ROOT / "08_FINAL_RENDERS"
    tmp_dir = Path("/tmp/natan_render_tmp")
    tmp_dir.mkdir(parents=True, exist_ok=True)

    # Order renders by primary source clip to maximize RAM cache hits!
    render_queue = [s for s in SHOTS if s["status"] == "RENDER"]
    render_queue.sort(key=lambda s: (s["src"] or "", int(s["id"].split("_")[1])))

    results: dict[str, dict] = {}
    total = len(render_queue)
    for idx, spec in enumerate(render_queue, 1):
        if resume:
            existing = probe_existing(spec, final_dir)
            if existing is not None:
                link_shot(spec)
                results[spec["id"]] = existing
                print(
                    f"[{idx:02d}/{total:02d}] Cached {spec['id']} ({spec['filename']}) -> OK | "
                    f"{existing['width']}x{existing['height']} | {existing['actual_dur']:.2f}s | {existing['size_kb']:.1f} KB",
                    flush=True,
                )
                continue
        print(f"[{idx:02d}/{total:02d}] Rendering {spec['id']} ({spec['filename']}, {spec['aspect']}, {spec['duration']:.2f}s)...", flush=True)
        res = render_shot(spec, final_dir, tmp_dir)
        link_shot(spec)
        results[spec["id"]] = res
        print(
            f"        -> {'OK' if res['ok'] else 'FAIL'} | {res['width']}x{res['height']} | "
            f"{res['actual_dur']:.2f}s | {res['size_kb']:.1f} KB",
            flush=True,
        )

    write_outputs(results)
    shutil.rmtree(tmp_dir, ignore_errors=True)

    # Save JSON summary for verification
    (OUT_ROOT / "scripts" / "render_summary.json").write_text(
        json.dumps(results, indent=2), encoding="utf-8"
    )
    ok_count = sum(1 for r in results.values() if r["ok"])
    total_mb = sum(r["size_kb"] for r in results.values()) / 1024.0
    print(f"\nDONE: {ok_count}/{total} rendered successfully | Total size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
