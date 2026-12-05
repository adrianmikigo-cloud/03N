#!/usr/bin/env python3
"""NATAN STUDIO ANIME — Automatic Media Scanner & Index Builder.

Recursively scans the repository for videos and images across ALL project
directories (including newly created folders such as GOOGLE-FLOW/NEW-EPISODE/),
tracks unique IDs + SHA-256 checksums to prevent duplicates, generates video
thumbnails via ffmpeg when available, prunes removed files cleanly, and writes
the canonical `media-index.json` consumed by MASTER MEDIA GALLERY and
GOOGLE FLOW ORIGINALS on GitHub Pages.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
INDEX_PATH = REPO_ROOT / "media-index.json"
THUMBS_DIR = REPO_ROOT / "assets" / "media-thumbs"

VIDEO_EXTS = {".mp4", ".mov", ".webm", ".mkv", ".m4v", ".avi"}
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif", ".svg"}

IGNORED_DIR_NAMES = {
    ".git",
    ".github",
    ".agents",
    ".claude",
    "node_modules",
    "_site",
    ".venv",
    "__pycache__",
    ".cache",
}

IGNORED_REL_PREFIXES = (
    "assets/media-thumbs/",
    "NATAN_STUDIO_ANIME/01_SOURCE/",
    "NATAN_STUDIO_ANIME/10_TRAILER_BUILD/",
)


def find_ffmpeg() -> str | None:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg  # type: ignore

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return None


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def stable_id(rel_path: str) -> str:
    return hashlib.sha1(rel_path.encode("utf-8")).hexdigest()[:12]


def human_title(filename: str) -> str:
    stem = Path(filename).stem
    # Strip trailing 8-hex Google Flow ID if present for cleaner display title
    clean = re.sub(r"[_-][0-9a-f]{8}$", "", stem, flags=re.IGNORECASE)
    clean = clean.replace("_", " ").replace("-", " ")
    clean = re.sub(r"\s+", " ", clean).strip()
    return clean or stem


def extract_flow_id(filename: str) -> str:
    m = re.search(r"[_-]([0-9a-f]{8})\.[^.]+$", filename, flags=re.IGNORECASE)
    return m.group(1).lower() if m else ""


def to_utc_iso(iso_str: str | None) -> str:
    if not iso_str:
        return ""
    try:
        dt = datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        return dt.astimezone(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    except Exception:
        return iso_str


def git_commit_dates() -> dict[str, str]:
    """Build a map of repo-relative path -> latest commit ISO date in one fast git pass."""
    dates: dict[str, str] = {}
    try:
        proc = subprocess.run(
            ["git", "log", "--name-only", "--format=COMMIT:%cI", "--no-renames", "-n", "120"],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            timeout=20,
            check=False,
        )
        if proc.returncode != 0:
            return dates
        current_date = ""
        for raw_line in proc.stdout.splitlines():
            line = raw_line.strip()
            if not line:
                continue
            if line.startswith("COMMIT:"):
                current_date = to_utc_iso(line[len("COMMIT:") :].strip())
            elif current_date:
                # Decode git quoted octal paths if present
                path_str = line
                if path_str.startswith('"') and path_str.endswith('"'):
                    try:
                        path_str = (
                            path_str[1:-1]
                            .encode("latin1")
                            .decode("unicode_escape")
                            .encode("latin1")
                            .decode("utf-8")
                        )
                    except Exception:
                        path_str = path_str.strip('"')
                if path_str not in dates:
                    dates[path_str] = current_date
    except Exception:
        pass
    return dates


def probe_video(ffmpeg_bin: str | None, file_path: Path) -> dict[str, Any]:
    meta: dict[str, Any] = {
        "duration": None,
        "width": None,
        "height": None,
        "fps": None,
        "bitrateKbps": None,
        "codec": "",
        "audio": False,
        "encoder": "",
    }
    if not ffmpeg_bin:
        return meta
    try:
        proc = subprocess.run(
            [ffmpeg_bin, "-hide_banner", "-i", str(file_path)],
            capture_output=True,
            text=True,
            timeout=20,
            check=False,
        )
        stderr = proc.stderr or ""
        m_enc = re.search(r"encoder\s*:\s*([^\r\n]+)", stderr, re.IGNORECASE)
        if m_enc:
            meta["encoder"] = m_enc.group(1).strip()

        m_dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", stderr)
        if m_dur:
            h, mn, sec = int(m_dur.group(1)), int(m_dur.group(2)), float(m_dur.group(3))
            meta["duration"] = round(h * 3600 + mn * 60 + sec, 2)

        m_br = re.search(r"bitrate:\s*(\d+)\s*kb/s", stderr)
        if m_br:
            meta["bitrateKbps"] = int(m_br.group(1))

        m_vid = re.search(r"Video:\s*([a-zA-Z0-9_]+).*?,\s*(\d{2,5})x(\d{2,5})", stderr)
        if m_vid:
            meta["codec"] = m_vid.group(1).lower()
            meta["width"] = int(m_vid.group(2))
            meta["height"] = int(m_vid.group(3))

        m_fps = re.search(r"(\d+(?:\.\d+)?)\s*fps", stderr)
        if m_fps:
            fps_val = float(m_fps.group(1))
            meta["fps"] = int(fps_val) if fps_val.is_integer() else round(fps_val, 2)

        meta["audio"] = bool(re.search(r"Stream\s+#\d+:\d+.*?Audio:", stderr))
    except Exception:
        pass
    return meta


def probe_image_size(file_path: Path) -> tuple[int | None, int | None]:
    try:
        from PIL import Image  # type: ignore

        with Image.open(file_path) as im:
            return int(im.width), int(im.height)
    except Exception:
        return None, None


def find_existing_video_thumb(rel_path: str) -> str | None:
    p = Path(rel_path)
    stem = p.stem
    # 50 Shot Collection thumbnails
    if rel_path.startswith("NATAN_STUDIO_ANIME/08_FINAL_RENDERS/"):
        cand = REPO_ROOT / "NATAN_STUDIO_ANIME" / "09_THUMBNAILS" / f"{stem}.jpg"
        if cand.exists():
            return cand.relative_to(REPO_ROOT).as_posix()
    # NEW SEASON trailers posters/thumbnails
    if rel_path.startswith("01-WEBSITES/NATAN-STUDIO-ANIME/assets/new-season/trailers/"):
        for sub in ("posters", "thumbnails"):
            cand = REPO_ROOT / "01-WEBSITES/NATAN-STUDIO-ANIME/assets/new-season" / sub / f"{stem}.jpg"
            if cand.exists():
                return cand.relative_to(REPO_ROOT).as_posix()
    # Same-folder matching poster image
    for ext in (".jpg", ".jpeg", ".png", ".webp"):
        cand = REPO_ROOT / p.parent / f"{stem}{ext}"
        if cand.exists():
            return cand.relative_to(REPO_ROOT).as_posix()
    return None


def generate_video_thumb(
    ffmpeg_bin: str | None,
    video_path: Path,
    item_id: str,
    duration: float | None,
) -> str | None:
    if not ffmpeg_bin:
        return None
    THUMBS_DIR.mkdir(parents=True, exist_ok=True)
    out_file = THUMBS_DIR / f"{item_id}.jpg"
    seek = 1.2
    if duration and duration > 0:
        seek = round(min(max(duration * 0.28, 0.2), max(duration - 0.2, 0.1)), 2)

    cmd = [
        ffmpeg_bin,
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-ss",
        str(seek),
        "-i",
        str(video_path),
        "-frames:v",
        "1",
        "-vf",
        "scale=640:-2:force_original_aspect_ratio=decrease",
        "-q:v",
        "4",
        str(out_file),
    ]
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=25, check=False)
        if proc.returncode == 0 and out_file.exists() and out_file.stat().st_size > 500:
            return out_file.relative_to(REPO_ROOT).as_posix()
        # Fallback at 0.0s for very short test clips (< 0.3s)
        cmd[cmd.index("-ss") + 1] = "0"
        proc2 = subprocess.run(cmd, capture_output=True, timeout=25, check=False)
        if proc2.returncode == 0 and out_file.exists() and out_file.stat().st_size > 200:
            return out_file.relative_to(REPO_ROOT).as_posix()
    except Exception:
        pass
    return None


def classify_item(rel_path: str, media_type: str, encoder: str) -> tuple[str, str]:
    low = rel_path.lower()
    parts = rel_path.split("/")
    top = parts[0] if len(parts) > 1 else "root"

    # Project name
    if top == "01-WEBSITES" and len(parts) > 1:
        project = f"01-WEBSITES / {parts[1]}"
    elif top == "03-ANIMATION" and len(parts) > 1:
        project = f"03-ANIMATION / {parts[1]}"
    elif top == "NATAN_STUDIO" and len(parts) > 1:
        project = f"NATAN_STUDIO / {parts[1]}"
    elif top == "NATAN_STUDIO_ANIME":
        project = "NATAN_STUDIO_ANIME (50 Shots)"
    else:
        project = top

    if media_type == "video":
        if "08_final_renders" in low or "/shots/" in low:
            return "shots-50", project
        if "new-season/trailers" in low or "trailer" in low:
            return "trailers", project
        if (
            low.startswith("03-animation/natananime001/")
            or "google-flow" in low
            or "google_flow" in low
            or "/flow" in low
            or Path(rel_path).name.lower().startswith("flow_")
            or encoder.lower() == "google"
        ):
            return "google-flow-raw", project
        if "assets/video/" in low or "/series/" in low or "/episodes/" in low:
            return "series-video", project
        return "videos-other", project

    # Images
    if "20-character-assets" in low or "/characters/" in low or "reference sheet" in low:
        return "characters", project
    if "/environments/" in low:
        return "environments", project
    if "/screenshots/" in low:
        return "bts-screenshots", project
    if "/posters/" in low or "/thumbnails/" in low or "09_thumbnails" in low:
        return "posters-thumbs", project
    return "images-other", project


def load_existing_index() -> dict[str, dict[str, Any]]:
    if not INDEX_PATH.exists():
        return {}
    try:
        data = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
        items = data.get("items", [])
        return {it["path"]: it for it in items if isinstance(it, dict) and "path" in it}
    except Exception:
        return {}


def canonical_priority(rel_path: str, media_type: str) -> tuple[int, str]:
    """Lower tuple wins as canonical entry when binary SHA-256 duplicates exist."""
    low = rel_path.lower()
    if media_type == "video":
        if low.startswith("03-animation/natananime001/"):
            return (0, rel_path)
        if "google-flow" in low or "google_flow" in low:
            return (1, rel_path)
        if low.startswith("01-websites/natan-studio-anime/assets/new-season/"):
            return (2, rel_path)
        if low.startswith("natan_studio_anime/08_final_renders/"):
            return (3, rel_path)
        return (5, rel_path)
    # Images: prefer direct web portfolio assets, avoid redundant gallery/ copies
    if "/gallery/" in low or "/05-character-gallery/" in low:
        return (8, rel_path)
    if low.startswith("01-websites/natan-studio-anime/"):
        return (1, rel_path)
    if low.startswith("03-animation/"):
        return (3, rel_path)
    if low.startswith("natan_studio/"):
        return (4, rel_path)
    return (5, rel_path)


def scan() -> dict[str, Any]:
    now_iso = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    ffmpeg_bin = find_ffmpeg()
    existing_by_path = load_existing_index()
    commit_dates = git_commit_dates()

    found_files: list[tuple[Path, str, str]] = []
    scanned_dirs: set[str] = set()

    for dirpath, dirnames, filenames in os.walk(REPO_ROOT):
        rel_dir = Path(dirpath).relative_to(REPO_ROOT).as_posix()
        rel_dir_clean = "" if rel_dir == "." else rel_dir

        # Prune ignored directories in-place
        kept_dirs = []
        for d in sorted(dirnames):
            if d in IGNORED_DIR_NAMES:
                continue
            child_rel = f"{rel_dir_clean}/{d}/" if rel_dir_clean else f"{d}/"
            if any(child_rel.startswith(pref) for pref in IGNORED_REL_PREFIXES):
                continue
            kept_dirs.append(d)
        dirnames[:] = kept_dirs

        if rel_dir_clean:
            scanned_dirs.add(rel_dir_clean)

        for fname in sorted(filenames):
            fpath = Path(dirpath) / fname
            if fpath.is_symlink():
                continue
            ext = fpath.suffix.lower()
            if ext not in VIDEO_EXTS and ext not in IMAGE_EXTS:
                continue
            rel_path = fpath.relative_to(REPO_ROOT).as_posix()
            if any(rel_path.startswith(pref) for pref in IGNORED_REL_PREFIXES):
                continue
            media_type = "video" if ext in VIDEO_EXTS else "image"
            found_files.append((fpath, rel_path, media_type))

    items: list[dict[str, Any]] = []
    active_thumb_names: set[str] = set()
    added_count = 0
    updated_count = 0

    for fpath, rel_path, media_type in found_files:
        stat = fpath.stat()
        size = int(stat.st_size)
        checksum = sha256_file(fpath)
        item_id = stable_id(rel_path)
        prev = existing_by_path.get(rel_path)
        unchanged = bool(prev and prev.get("sha256") == checksum and prev.get("size") == size)

        if unchanged:
            # Keep existing metadata & firstSeenAt without re-probing!
            entry = dict(prev)
            # Ensure auto-generated thumb still exists on disk if referenced
            thumb = entry.get("thumbnail")
            if media_type == "video":
                if not thumb or not (REPO_ROOT / thumb).exists():
                    thumb = find_existing_video_thumb(rel_path) or generate_video_thumb(
                        ffmpeg_bin, fpath, item_id, entry.get("duration")
                    )
                    entry["thumbnail"] = thumb
                if thumb and thumb.startswith("assets/media-thumbs/"):
                    active_thumb_names.add(Path(thumb).name)
            items.append(entry)
            continue

        if prev:
            updated_count += 1
        else:
            added_count += 1

        ext = fpath.suffix.lower().lstrip(".")
        folder = Path(rel_path).parent.as_posix()
        if folder == ".":
            folder = "/"

        vmeta: dict[str, Any] = {}
        width: int | None = None
        height: int | None = None
        thumb_rel: str | None = None

        if media_type == "video":
            vmeta = probe_video(ffmpeg_bin, fpath)
            width = vmeta.get("width")
            height = vmeta.get("height")
            thumb_rel = find_existing_video_thumb(rel_path) or generate_video_thumb(
                ffmpeg_bin, fpath, item_id, vmeta.get("duration")
            )
            if thumb_rel and thumb_rel.startswith("assets/media-thumbs/"):
                active_thumb_names.add(Path(thumb_rel).name)
        else:
            width, height = probe_image_size(fpath)
            thumb_rel = rel_path

        category, project = classify_item(rel_path, media_type, vmeta.get("encoder", ""))
        git_date = commit_dates.get(rel_path)
        first_seen = (prev.get("firstSeenAt") if prev else None) or git_date or now_iso
        updated_at = now_iso if prev else (git_date or now_iso)

        entry = {
            "id": item_id,
            "name": fpath.name,
            "title": human_title(fpath.name),
            "path": rel_path,
            "folder": folder,
            "project": project,
            "type": media_type,
            "category": category,
            "ext": ext,
            "size": size,
            "sha256": checksum,
            "thumbnail": thumb_rel,
            "width": width,
            "height": height,
            "flowId": extract_flow_id(fpath.name) if media_type == "video" else "",
            "firstSeenAt": first_seen,
            "updatedAt": updated_at,
        }
        if media_type == "video":
            entry.update(
                {
                    "duration": vmeta.get("duration"),
                    "fps": vmeta.get("fps"),
                    "bitrateKbps": vmeta.get("bitrateKbps"),
                    "codec": vmeta.get("codec", ""),
                    "audio": bool(vmeta.get("audio")),
                    "encoder": vmeta.get("encoder", ""),
                }
            )
        items.append(entry)

    # Prune orphaned auto-generated thumbnails for deleted videos
    removed_count = len(set(existing_by_path.keys()) - {it["path"] for it in items})
    if THUMBS_DIR.exists():
        for thumb_file in THUMBS_DIR.glob("*.jpg"):
            if thumb_file.name not in active_thumb_names:
                try:
                    thumb_file.unlink()
                except Exception:
                    pass

    # Detect binary duplicates by SHA-256 and mark non-canonical copies cleanly
    by_sha: dict[str, list[dict[str, Any]]] = {}
    for it in items:
        by_sha.setdefault(it["sha256"], []).append(it)
    for sha, group in by_sha.items():
        if len(group) == 1:
            group[0]["duplicateOf"] = None
            group[0]["mirrors"] = []
            continue
        group.sort(key=lambda x: canonical_priority(x["path"], x["type"]))
        canonical = group[0]
        canonical["duplicateOf"] = None
        canonical["mirrors"] = [g["path"] for g in group[1:]]
        for dup in group[1:]:
            dup["duplicateOf"] = canonical["path"]
            dup["mirrors"] = []

    # Sort newest first (normalized UTC timestamp desc, then path asc)
    items.sort(key=lambda x: (to_utc_iso(x.get("updatedAt")), x["path"]), reverse=True)

    videos = [i for i in items if i["type"] == "video"]
    images = [i for i in items if i["type"] == "image"]
    unique_videos = [i for i in videos if not i.get("duplicateOf")]
    unique_images = [i for i in images if not i.get("duplicateOf")]

    cat_counts: dict[str, int] = {}
    for it in items:
        if not it.get("duplicateOf"):
            cat_counts[it["category"]] = cat_counts.get(it["category"], 0) + 1

    # Preserve previous generatedAt & revision if zero items changed to prevent noisy diffs
    prev_doc: dict[str, Any] = {}
    if INDEX_PATH.exists():
        try:
            prev_doc = json.loads(INDEX_PATH.read_text(encoding="utf-8"))
        except Exception:
            prev_doc = {}

    prev_items = prev_doc.get("items", [])
    content_changed = (added_count > 0) or (updated_count > 0) or (removed_count > 0) or (len(prev_items) != len(items))
    revision = int(prev_doc.get("revision", 0)) + (1 if content_changed else 0)
    if revision == 0:
        revision = 1
    generated_at = now_iso if content_changed or not prev_doc.get("generatedAt") else prev_doc["generatedAt"]

    doc = {
        "schemaVersion": 1,
        "repository": "adrianmikigo-cloud/03N",
        "branch": "main",
        "revision": revision,
        "generatedAt": generated_at,
        "ffmpegAvailable": bool(ffmpeg_bin),
        "stats": {
            "totalFiles": len(items),
            "uniqueFiles": len(unique_videos) + len(unique_images),
            "totalVideos": len(videos),
            "uniqueVideos": len(unique_videos),
            "totalImages": len(images),
            "uniqueImages": len(unique_images),
            "scannedDirectories": len(scanned_dirs),
            "mediaFolders": len({it["folder"] for it in items}),
            "categories": cat_counts,
            "lastDelta": {
                "added": added_count,
                "updated": updated_count,
                "removed": removed_count,
            },
        },
        "items": items,
    }

    INDEX_PATH.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"MEDIA SCAN COMPLETE (rev {revision}): "
        f"{len(unique_videos)} unique videos ({len(videos)} total), "
        f"{len(unique_images)} unique images ({len(images)} total), "
        f"{len(scanned_dirs)} dirs scanned | "
        f"delta: +{added_count} ~{updated_count} -{removed_count}"
    )
    return doc


if __name__ == "__main__":
    scan()
