#!/usr/bin/env python3
"""03N – ULTIMATE COMMAND CENTER Index Builder.

Recursively inspects the 03N repository (and reuses media-index.json produced by
scripts/scan_media.py) to generate real, zero-fiction JSON indexes under /data/:

  - data/dashboard-index.json  (KPI counters, repo info, recent commits, recent activity)
  - data/websites-index.json   (all detected HTML websites, subpages, tools, shortcuts)
  - data/projects-index.json   (all detected projects, descriptions from README/HTML, tech, media)
  - data/media-index.json      (images, videos, animations, audio, documents with categories)
  - data/links-index.json      (all GitHub Pages URLs, repo URLs, project links, extracted docs links)
  - data/files-index.json      (complete searchable index of all tracked/workspace files)

No secrets or tokens are ever written to any output file.
"""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import subprocess
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = REPO_ROOT / "data"
ROOT_MEDIA_INDEX = REPO_ROOT / "media-index.json"

OWNER = "adrianmikigo-cloud"
REPO_NAME = "03N"
BRANCH = "main"
PAGES_BASE = f"https://{OWNER}.github.io/{REPO_NAME}"
GH_BASE = f"https://github.com/{OWNER}/{REPO_NAME}"

IGNORED_DIRS = {
    ".git",
    "node_modules",
    "_site",
    ".venv",
    "__pycache__",
    ".cache",
}

HIDDEN_EXPLORER_DIRS = {".agents", ".claude", ".github"}

IMAGE_EXTS = {"jpg", "jpeg", "png", "webp", "svg", "avif"}
ANIM_EXTS = {"gif", "apng"}
VIDEO_EXTS = {"mp4", "mov", "webm", "m4v", "mkv", "avi"}
AUDIO_EXTS = {"mp3", "wav", "ogg", "m4a", "flac"}
DOC_EXTS = {"pdf", "txt", "md", "docx", "xlsx", "pptx", "csv"}
CODE_EXTS = {"html", "htm", "css", "scss", "js", "cjs", "mjs", "ts", "tsx", "json", "py", "sh", "yml", "yaml", "xml"}


def stable_id(seed: str) -> str:
    return hashlib.sha1(seed.encode("utf-8")).hexdigest()[:12]


def to_utc_iso(iso_str: str | None) -> str:
    if not iso_str:
        return ""
    try:
        dt = datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        return dt.astimezone(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    except Exception:
        return iso_str


def rel_posix(path: Path) -> str:
    return path.relative_to(REPO_ROOT).as_posix()


def git_commit_history(limit: int = 80) -> tuple[list[dict[str, Any]], dict[str, str]]:
    """Return recent commit entries and a map of repo path -> latest commit ISO date."""
    commits: list[dict[str, Any]] = []
    file_dates: dict[str, str] = {}
    try:
        proc = subprocess.run(
            [
                "git",
                "log",
                f"-n{limit}",
                "--no-renames",
                "--name-status",
                "--format=COMMIT|%H|%h|%cI|%an|%s",
            ],
            cwd=REPO_ROOT,
            capture_output=True,
            text=True,
            timeout=25,
            check=False,
        )
        if proc.returncode != 0:
            return commits, file_dates
        current: dict[str, Any] | None = None
        for raw_line in proc.stdout.splitlines():
            line = raw_line.strip()
            if not line:
                continue
            if line.startswith("COMMIT|"):
                parts = line.split("|", 5)
                if len(parts) == 6:
                    _, full_sha, short_sha, date_raw, author, subject = parts
                    iso = to_utc_iso(date_raw)
                    current = {
                        "sha": short_sha,
                        "fullSha": full_sha,
                        "date": iso,
                        "author": author,
                        "message": subject,
                        "filesCount": 0,
                        "addedFiles": [],
                        "modifiedFiles": [],
                        "url": f"{GH_BASE}/commit/{full_sha}",
                    }
                    commits.append(current)
            elif current is not None and "\t" in raw_line:
                status, fpath = raw_line.split("\t", 1)
                fpath = fpath.strip()
                current["filesCount"] += 1
                if status.startswith("A") and len(current["addedFiles"]) < 8:
                    current["addedFiles"].append(fpath)
                elif len(current["modifiedFiles"]) < 8:
                    current["modifiedFiles"].append(fpath)
                if fpath not in file_dates:
                    file_dates[fpath] = current["date"]
    except Exception:
        pass
    return commits, file_dates


def file_mtime_iso(path: Path) -> str:
    try:
        return datetime.fromtimestamp(path.stat().st_mtime, tz=timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    except Exception:
        return ""


def read_text_safe(path: Path, max_bytes: int = 120_000) -> str:
    try:
        data = path.read_bytes()[:max_bytes]
        return data.decode("utf-8", errors="replace")
    except Exception:
        return ""


def extract_html_meta(html_text: str) -> dict[str, Any]:
    title_m = re.search(r"<title[^>]*>(.*?)</title>", html_text, flags=re.IGNORECASE | re.DOTALL)
    title = html.unescape(re.sub(r"\s+", " ", title_m.group(1)).strip()) if title_m else ""
    desc = ""
    for m in re.finditer(r"<meta\s+[^>]*>", html_text, flags=re.IGNORECASE):
        tag = m.group(0)
        if re.search(r'name=["\']description["\']', tag, flags=re.IGNORECASE):
            cm = re.search(r'content=["\']([^"\']+)["\']', tag, flags=re.IGNORECASE)
            if cm:
                desc = html.unescape(re.sub(r"\s+", " ", cm.group(1)).strip())
                break
    is_refresh = bool(re.search(r'http-equiv=["\']refresh["\']', html_text, flags=re.IGNORECASE))
    refresh_target = ""
    if is_refresh:
        rm = re.search(r'url=([^"\'>;\s]+)', html_text, flags=re.IGNORECASE)
        if rm:
            refresh_target = rm.group(1).strip()
    return {
        "title": title,
        "description": desc,
        "isRedirect": is_refresh,
        "redirectTarget": refresh_target,
    }


def extract_readme_summary(md_text: str) -> tuple[str, str]:
    title = ""
    paragraphs: list[str] = []
    in_code = False
    for raw_line in md_text.splitlines():
        line = raw_line.strip()
        if line.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            continue
        if not title and line.startswith("#"):
            title = re.sub(r"^#+\s*", "", line).strip()
            continue
        if not line or line.startswith("#") or line.startswith("|") or line.startswith("![") or line.startswith("---"):
            continue
        if line.startswith("- ") or line.startswith("* "):
            if not paragraphs:
                continue
            else:
                break
        clean = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)
        clean = re.sub(r"[`*_]", "", clean).strip()
        if clean:
            paragraphs.append(clean)
            if len(" ".join(paragraphs)) >= 170:
                break
    desc = " ".join(paragraphs)[:240].strip()
    return title, desc


def detect_file_group(ext: str) -> str:
    if ext in IMAGE_EXTS or ext in ANIM_EXTS:
        return "IMAGES"
    if ext in VIDEO_EXTS:
        return "VIDEOS"
    if ext in {"html", "htm"}:
        return "HTML"
    if ext in {"css", "scss"}:
        return "CSS"
    if ext in {"js", "cjs", "mjs", "ts", "tsx"}:
        return "JS"
    if ext == "json":
        return "JSON"
    if ext == "pdf":
        return "PDF"
    if ext in DOC_EXTS:
        return "DOCUMENTS"
    return "OTHER"


def detect_media_type(ext: str) -> str | None:
    if ext in VIDEO_EXTS:
        return "video"
    if ext in ANIM_EXTS:
        return "animation"
    if ext in IMAGE_EXTS:
        return "image"
    if ext in AUDIO_EXTS:
        return "audio"
    if ext in DOC_EXTS:
        return "document"
    return None


def classify_media_categories(rel_path: str, mtype: str, ext: str, encoder: str = "") -> list[str]:
    low = rel_path.lower()
    cats: list[str] = []
    if mtype == "image":
        cats.append("IMAGES")
    elif mtype == "video":
        cats.append("VIDEOS")
    elif mtype == "animation":
        cats.extend(["IMAGES", "ANIMATIONS"])
    elif mtype == "audio":
        cats.append("AUDIO")
    elif mtype == "document":
        cats.append("DOCUMENTS")

    is_google_flow = (
        "google-flow" in low
        or "google_flow" in low
        or "natananime001" in low
        or "flow_" in low
        or encoder.lower() == "google"
        or bool(re.search(r"[_-][0-9a-f]{8}\.mp4$", low))
    )
    if is_google_flow:
        cats.append("GOOGLE FLOW")

    if "anime" in low or "natan_studio" in low or "natan-studio" in low or "natananime" in low:
        cats.append("ANIME")

    if any(k in low for k in ("character", "20-character", "natan_ref", "lena_", "animals/", "/natan/", "/lena/")):
        cats.append("CHARACTERS")

    if any(k in low for k in ("08_final_renders", "shots/", "scene", "env_", "environments", "trailer", "natananime001")):
        cats.append("SCENES")

    if any(k in low for k in ("poster", "key-visual", "key_visual", "keyart", "09_thumbnails", "thumbnail", "cover")):
        cats.append("POSTERS")

    if any(k in low for k in ("logo", "mark.svg", "brand", "emblem", "icon")):
        cats.append("LOGOS")

    if any(k in low for k in ("promo", "trailer", "banner", "social", "marketing", "teaser", "bts", "05_bts")):
        cats.append("PROMOTIONAL")

    # Deduplicate preserving order
    seen: set[str] = set()
    return [c for c in cats if not (c in seen or seen.add(c))]


def classify_google_flow_kind(rel_path: str, mtype: str) -> str:
    low = rel_path.lower()
    if "trailer" in low or "zwiastun" in low:
        return "Zwiastun"
    if "episode" in low or "ep0" in low or "odcinek" in low:
        return "Odcinek"
    if "20-character" in low or "character" in low or "reference" in low:
        return "Postacie / Referencje"
    if "shot_" in low or "08_final_renders" in low:
        return "Ujęcie"
    if mtype == "video":
        return "Scena Google Flow (RAW)"
    return "Materiał referencyjny"


def classify_website_category(rel_path: str, title: str, desc: str) -> str:
    low_path = rel_path.lower()
    blob = f"{rel_path} {title} {desc}".lower()
    if low_path in ("index.html", "repo-explorer", "repo-explorer/index.html", "repo.html") or "admin.html" in low_path:
        return "TOOLS"
    if low_path.startswith(("gallery", "image-library")):
        return "MEDIA"
    if low_path.startswith("google-flow"):
        return "AI PROJECTS"
    if "natan-studio-anime" in low_path or "natan_studio" in low_path or "natananime" in low_path or "03-animation" in low_path:
        return "ANIME"
    if re.search(r"\b(mma|fighting|ufc|boxing)\b", blob):
        return "MMA / FIGHTING"
    if re.search(r"\b(06-games|browser-game|games|arcade)\b", blob):
        return "GAMES"
    if re.search(r"\b(google-flow|google flow|ai-generation|ai-powered)\b", blob):
        return "AI PROJECTS"
    if re.search(r"\b(anime|shots|environments|warrior)\b", blob):
        return "ANIME"
    if re.search(r"\b(gallery|image-library|media|video-production|audio-studio)\b", blob):
        return "MEDIA"
    if re.search(r"\b(akbau|aksos|erp|numipro|business|client-projects|company)\b", blob):
        return "BUSINESS"
    if re.search(r"\b(repo-explorer|explorer|dashboard|command center|securechat|tools|software)\b", blob):
        return "TOOLS"
    if re.search(r"\b(portfolio|showcase)\b", blob):
        return "PORTFOLIO"
    if re.search(r"\b(experiments|sandbox|demo)\b", blob):
        return "EXPERIMENTS"
    return "OTHER"


def find_project_thumbnail(folder_rel: str, media_by_path: dict[str, dict[str, Any]], media_items: list[dict[str, Any]]) -> str:
    """Pick the best existing real thumbnail inside or related to a project folder."""
    explicit_map = {
        "": "assets/media-thumbs/a42094dc2640.jpg",
        "gallery": "assets/media-thumbs/a42094dc2640.jpg",
        "google-flow": "assets/media-thumbs/0f9113f07c7d.jpg",
        "image-library": "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-rooftop-mask-reveal.jpg",
        "repo-explorer": "assets/img/mark.svg",
        "01-WEBSITES/NATAN-STUDIO-ANIME": "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-rooftop-mask-reveal.jpg",
        "01-WEBSITES/NATAN-STUDIO-ANIME/shots": "NATAN_STUDIO_ANIME/09_THUMBNAILS/SHOT_001.jpg",
        "01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior": "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/warrior-rescue.jpg",
        "01-WEBSITES/NATAN-STUDIO-ANIME/assets/environments": "NATAN_STUDIO/ENVIRONMENTS/ENV_001_BEDROOM/env_001.jpg",
        "03-ANIMATION/NatanAnime001": "assets/media-thumbs/a42094dc2640.jpg",
        "03-ANIMATION/NatanAnime001/20-CHARACTER-ASSETS": "03-ANIMATION/NatanAnime001/Anime Character Reference Sheet(1).png",
        "NATAN_STUDIO/ENVIRONMENTS": "NATAN_STUDIO/ENVIRONMENTS/ENV_001_BEDROOM/env_001.jpg",
        "NATAN_STUDIO_ANIME": "NATAN_STUDIO_ANIME/09_THUMBNAILS/SHOT_001.jpg",
    }
    if folder_rel in explicit_map and (REPO_ROOT / explicit_map[folder_rel]).exists():
        return explicit_map[folder_rel]

    prefix = f"{folder_rel}/" if folder_rel else ""
    # Prefer poster/thumbnail/image inside folder
    candidates = [
        m for m in media_items
        if (not prefix or m["path"].startswith(prefix))
        and m.get("thumbnail")
        and m["type"] in ("image", "video")
    ]
    for pref_kw in ("poster", "thumb", "cover", "hero", "env_001", "shot_001"):
        for c in candidates:
            if pref_kw in c["path"].lower():
                return c["thumbnail"]
    if candidates:
        return candidates[0]["thumbnail"]
    return "assets/img/mark.svg"


def load_root_media_lookup() -> dict[str, dict[str, Any]]:
    if not ROOT_MEDIA_INDEX.exists():
        return {}
    try:
        doc = json.loads(ROOT_MEDIA_INDEX.read_text(encoding="utf-8"))
        return {it["path"]: it for it in doc.get("items", []) if isinstance(it, dict) and it.get("path")}
    except Exception:
        return {}


def fetch_github_repos_snapshot() -> list[dict[str, Any]]:
    """Best-effort public GitHub repos snapshot (no secrets). Falls back gracefully if offline."""
    url = f"https://api.github.com/users/{OWNER}/repos?per_page=100&sort=updated"
    req = urllib.request.Request(
        url,
        headers={
            "Accept": "application/vnd.github+json",
            "User-Agent": "03N-Command-Center-Scanner",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            raw = json.loads(resp.read().decode("utf-8"))
            if not isinstance(raw, list):
                return []
            out = []
            for r in raw:
                if r.get("private"):
                    continue
                name = r.get("name", "")
                has_pages = bool(r.get("has_pages"))
                pages_url = f"https://{OWNER}.github.io/{name}/" if has_pages else ""
                out.append({
                    "name": name,
                    "fullName": r.get("full_name", f"{OWNER}/{name}"),
                    "description": r.get("description") or "",
                    "htmlUrl": r.get("html_url", f"https://github.com/{OWNER}/{name}"),
                    "homepage": r.get("homepage") or "",
                    "pagesUrl": pages_url,
                    "hasPages": has_pages,
                    "defaultBranch": r.get("default_branch", "main"),
                    "language": r.get("language") or "",
                    "sizeKb": r.get("size", 0),
                    "stars": r.get("stargazers_count", 0),
                    "forks": r.get("forks_count", 0),
                    "pushedAt": to_utc_iso(r.get("pushed_at")),
                    "updatedAt": to_utc_iso(r.get("updated_at")),
                    "topics": r.get("topics") or [],
                })
            return out
    except Exception:
        return []


def infer_project_for_path(rel_path: str, project_folders: list[str]) -> str:
    best = ""
    for pf in project_folders:
        if not pf:
            continue
        if rel_path == pf or rel_path.startswith(pf + "/"):
            if len(pf) > len(best):
                best = pf
    if best:
        return best
    parts = rel_path.split("/")
    return parts[0] if len(parts) > 1 else "03N Root"


def detect_tech_from_exts(exts: set[str], files: list[str]) -> list[str]:
    tech: list[str] = []
    if "html" in exts or "htm" in exts:
        tech.append("HTML5")
    if "css" in exts or "scss" in exts:
        tech.append("CSS3")
    if exts & {"js", "cjs", "mjs"}:
        tech.append("JavaScript")
    if exts & {"ts", "tsx"}:
        tech.append("TypeScript")
    if "json" in exts:
        tech.append("JSON")
    if "py" in exts:
        tech.append("Python")
    if "mp4" in exts or "webm" in exts or "mov" in exts:
        tech.append("Video MP4")
    if exts & {"jpg", "jpeg", "png", "webp", "svg"}:
        tech.append("Visual Assets")
    if "md" in exts:
        tech.append("Markdown")
    if any(f.endswith("package.json") for f in files):
        tech.append("Node/NPM")
    return tech[:6]


def list_repo_files() -> list[str]:
    """Return tracked + non-ignored workspace files so gitignored scratch renders are never indexed."""
    try:
        tracked = subprocess.check_output(
            ["git", "ls-files", "-z"], cwd=REPO_ROOT, timeout=20
        ).decode("utf-8", errors="replace").split("\0")
        untracked = subprocess.check_output(
            ["git", "ls-files", "--others", "--exclude-standard", "-z"], cwd=REPO_ROOT, timeout=20
        ).decode("utf-8", errors="replace").split("\0")
        combined = sorted({p for p in (tracked + untracked) if p})
        return combined
    except Exception:
        out: list[str] = []
        for dirpath, dirnames, filenames in os.walk(REPO_ROOT):
            dirnames[:] = sorted(d for d in dirnames if d not in IGNORED_DIRS)
            cur = Path(dirpath)
            for fname in sorted(filenames):
                fp = cur / fname
                if fp.is_file():
                    out.append(rel_posix(fp))
        return out


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    now_iso = datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    commits, git_dates = git_commit_history(limit=80)
    root_media_lookup = load_root_media_lookup()

    # 1. Enumerate all real repository files (respecting .gitignore)
    all_files_raw: list[dict[str, Any]] = []
    all_dirs: set[str] = set()
    for rel in list_repo_files():
        fpath = REPO_ROOT / rel
        if not fpath.is_file():
            continue
        if rel.startswith("data/") and rel.endswith("-index.json"):
            continue
        parts = rel.split("/")
        if any(p in IGNORED_DIRS for p in parts[:-1]):
            continue
        for i in range(1, len(parts)):
            all_dirs.add("/".join(parts[:i]))
        rel_dir = "/".join(parts[:-1])
        fname = parts[-1]
        ext = fpath.suffix.lower().lstrip(".")
        size = fpath.stat().st_size
        updated = git_dates.get(rel) or file_mtime_iso(fpath)
        all_files_raw.append({
            "path": rel,
            "name": fname,
            "ext": ext,
            "folder": rel_dir or ".",
            "size": size,
            "updatedAt": updated,
            "group": detect_file_group(ext),
            "hidden": any(rel.startswith(h + "/") or rel == h for h in HIDDEN_EXPLORER_DIRS),
        })

    # 2. Build unified MEDIA index (images, videos, animations, audio, documents)
    media_items: list[dict[str, Any]] = []
    for f in all_files_raw:
        rel = f["path"]
        if f["hidden"]:
            continue
        if rel.startswith("assets/media-thumbs/"):
            continue
        if rel.startswith("NATAN_STUDIO_ANIME/01_SOURCE/") or rel.startswith("NATAN_STUDIO_ANIME/10_TRAILER_BUILD/"):
            continue
        if rel.startswith("skills/") or rel == "skills-lock.json":
            continue

        mtype = detect_media_type(f["ext"])
        if not mtype:
            continue

        existing = root_media_lookup.get(rel, {})
        encoder = existing.get("encoder", "")
        cats = classify_media_categories(rel, mtype, f["ext"], encoder)

        thumb = existing.get("thumbnail")
        if not thumb:
            if mtype in ("image", "animation"):
                thumb = rel
            elif mtype == "video":
                cand = f"assets/media-thumbs/{stable_id(rel)}.jpg"
                if (REPO_ROOT / cand).exists():
                    thumb = cand

        item: dict[str, Any] = {
            "id": existing.get("id") or stable_id(rel),
            "name": f["name"],
            "title": existing.get("title") or Path(f["name"]).stem.replace("_", " ").replace("-", " ").strip(),
            "path": rel,
            "folder": f["folder"],
            "repo": REPO_NAME,
            "type": mtype,
            "format": f["ext"].upper(),
            "ext": f["ext"],
            "categories": cats,
            "size": f["size"],
            "updatedAt": existing.get("updatedAt") or f["updatedAt"],
            "thumbnail": thumb or "",
            "duplicateOf": existing.get("duplicateOf"),
            "githubUrl": f"{GH_BASE}/blob/{BRANCH}/{rel}",
            "pagesUrl": f"{PAGES_BASE}/{rel}",
        }
        if existing.get("width"):
            item["width"] = existing["width"]
        if existing.get("height"):
            item["height"] = existing["height"]
        if existing.get("duration") is not None:
            item["duration"] = existing["duration"]
        if existing.get("fps") is not None:
            item["fps"] = existing["fps"]
        if existing.get("codec"):
            item["codec"] = existing["codec"]
        if encoder:
            item["encoder"] = encoder
        if existing.get("flowId"):
            item["flowId"] = existing["flowId"]
        if "GOOGLE FLOW" in cats:
            item["googleFlowKind"] = classify_google_flow_kind(rel, mtype)
        media_items.append(item)

    media_items.sort(key=lambda m: (to_utc_iso(m.get("updatedAt")), m["path"]), reverse=True)
    media_by_path = {m["path"]: m for m in media_items}

    # 3. Detect ALL WEBSITES (HTML entry points, subpages, tools, shortcuts)
    websites: list[dict[str, Any]] = []
    # Pages workflow published prefixes (confirmed published on GitHub Pages)
    # Since GitHub Pages for 03N uses legacy main:/ root AND pages.yml, root paths are served directly.
    html_files = [f for f in all_files_raw if f["ext"] in ("html", "htm") and not f["hidden"]]
    for f in html_files:
        rel = f["path"]
        full = REPO_ROOT / rel
        meta = extract_html_meta(read_text_safe(full, 30_000))
        folder = "" if f["folder"] == "." else f["folder"]

        if meta["isRedirect"]:
            page_role = "shortcut"
        elif rel == "index.html":
            page_role = "root-hub"
        elif rel.endswith("/index.html"):
            depth = rel.count("/")
            if depth == 1 or rel == "01-WEBSITES/NATAN-STUDIO-ANIME/index.html":
                page_role = "main-site"
            else:
                page_role = "subpage"
        else:
            page_role = "subpage"

        # Compute real GitHub Pages URL
        if rel == "index.html":
            pages_url = f"{PAGES_BASE}/"
            rel_href = "./"
        elif rel.endswith("/index.html"):
            dir_url = rel[: -len("index.html")]
            pages_url = f"{PAGES_BASE}/{dir_url}"
            rel_href = dir_url
        else:
            pages_url = f"{PAGES_BASE}/{rel}"
            rel_href = rel

        # Derive clean name and description from HTML or sibling README.md
        name = meta["title"] or (Path(folder).name if folder else "03N Command Center")
        desc = meta["description"]
        if not desc and folder:
            readme_p = REPO_ROOT / folder / "README.md"
            if readme_p.exists():
                _, rdesc = extract_readme_summary(read_text_safe(readme_p, 20_000))
                desc = rdesc
        if not desc and page_role == "shortcut" and meta["redirectTarget"]:
            desc = f"Skrót przekierowujący do {meta['redirectTarget']}."
        if not desc:
            desc = f"Strona HTML w katalogu {folder or '/'}."

        category = classify_website_category(rel, name, desc)
        thumb = find_project_thumbnail(folder, media_by_path, media_items)
        # Specific thumbnail refinements for subpages
        if rel.endswith("environments.html") or "assets/environments/" in rel:
            if (REPO_ROOT / "NATAN_STUDIO/ENVIRONMENTS/ENV_001_BEDROOM/env_001.jpg").exists():
                thumb = "NATAN_STUDIO/ENVIRONMENTS/ENV_001_BEDROOM/env_001.jpg"
        elif rel.endswith("admin.html"):
            thumb = "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-rooftop-mask-reveal.jpg"
        elif rel.endswith("screenplay.html") and (REPO_ROOT / "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-discovered.jpg").exists():
            thumb = "01-WEBSITES/NATAN-STUDIO-ANIME/assets/images/posters/natan-discovered.jpg"

        role_label = {
            "root-hub": "Strona główna (Hub)",
            "main-site": "Strona główna",
            "subpage": "Podstrona",
            "shortcut": "Skrót / Redirect",
        }[page_role]

        websites.append({
            "id": stable_id("web:" + rel),
            "name": name,
            "description": desc,
            "path": rel,
            "folder": folder or "/",
            "repo": REPO_NAME,
            "branch": BRANCH,
            "role": page_role,
            "roleLabel": role_label,
            "category": category,
            "pagesUrl": pages_url,
            "localHref": rel_href,
            "githubUrl": f"{GH_BASE}/tree/{BRANCH}/{folder}" if folder else GH_BASE,
            "sourceUrl": f"{GH_BASE}/blob/{BRANCH}/{rel}",
            "thumbnail": thumb,
            "updatedAt": f["updatedAt"],
            "status": "LIVE · GitHub Pages",
            "isRedirect": meta["isRedirect"],
            "redirectTarget": meta["redirectTarget"],
        })

    # Fetch external GitHub repositories snapshot (including other GitHub Pages sites on adrianmikigo-cloud)
    repos_snapshot = fetch_github_repos_snapshot()
    for r in repos_snapshot:
        if r["name"] == REPO_NAME or not r["hasPages"]:
            continue
        desc = r["description"] or f"Opublikowana strona GitHub Pages z repozytorium {r['fullName']} ({r['language'] or 'Web'})."
        websites.append({
            "id": stable_id("repo-web:" + r["name"]),
            "name": f"{r['name']} — GitHub Pages",
            "description": desc,
            "path": "/",
            "folder": r["name"],
            "repo": r["name"],
            "branch": r["defaultBranch"],
            "role": "external-pages",
            "roleLabel": "Repo GitHub Pages",
            "category": classify_website_category(r["name"], r["name"], desc),
            "pagesUrl": r["pagesUrl"],
            "localHref": r["pagesUrl"],
            "githubUrl": r["htmlUrl"],
            "sourceUrl": r["htmlUrl"],
            "thumbnail": "assets/img/mark.svg",
            "updatedAt": r["pushedAt"] or r["updatedAt"],
            "status": "LIVE · GitHub Pages",
            "isRedirect": False,
            "redirectTarget": "",
        })

    role_order = {"root-hub": 0, "main-site": 1, "subpage": 2, "external-pages": 3, "shortcut": 4}
    websites.sort(key=lambda w: (role_order.get(w["role"], 9), w["name"].lower()))

    # 4. Detect ALL PROJECTS automatically from folder structure, README.md, index.html, package.json, media
    # Candidate project roots:
    #  - Active standalone web apps/tools in root: gallery, google-flow, image-library, repo-explorer
    #  - Concrete subprojects inside numbered areas (e.g. 01-WEBSITES/NATAN-STUDIO-ANIME, 03-ANIMATION/NatanAnime001)
    #  - Major production roots: NATAN_STUDIO/ENVIRONMENTS, NATAN_STUDIO_ANIME
    #  - Numbered studio area directories (01-WEBSITES .. 15-DOCUMENTATION) that have README.md
    #  - Template kits under 10-TEMPLATES/*
    project_candidates: list[tuple[str, str]] = []
    # Root standalone apps with index.html
    for child in sorted(REPO_ROOT.iterdir()):
        if not child.is_dir() or child.name in IGNORED_DIRS or child.name in HIDDEN_EXPLORER_DIRS:
            continue
        rel = child.name
        if (child / "index.html").exists():
            project_candidates.append((rel, "app"))
        elif re.match(r"^\d{2}-", rel):
            if rel == "15-DOCUMENTATION":
                project_candidates.append((rel, "docs"))
                continue
            # Check child subprojects inside numbered area
            sub_found = False
            for sub in sorted(child.iterdir()):
                if sub.is_dir() and not sub.name.startswith("."):
                    if any((sub / m).exists() for m in ("index.html", "README.md", "package.json")) or any(sub.iterdir()):
                        if rel == "10-TEMPLATES":
                            project_candidates.append((f"{rel}/{sub.name}", "template"))
                        else:
                            project_candidates.append((f"{rel}/{sub.name}", "project"))
                        sub_found = True
            if not sub_found and (child / "README.md").exists():
                project_candidates.append((rel, "workspace-area"))
        elif rel in ("NATAN_STUDIO_ANIME", "NATAN_STUDIO"):
            if rel == "NATAN_STUDIO" and (child / "ENVIRONMENTS").is_dir():
                project_candidates.append(("NATAN_STUDIO/ENVIRONMENTS", "media-library"))
            else:
                project_candidates.append((rel, "media-library"))

    # Add key sub-deliverables inside NATAN-STUDIO-ANIME & NatanAnime001 if they have own index.html or README
    extra_subprojects = [
        ("01-WEBSITES/NATAN-STUDIO-ANIME/shots", "subproject"),
        ("01-WEBSITES/NATAN-STUDIO-ANIME/series/natan-the-hidden-warrior", "subproject"),
        ("03-ANIMATION/NatanAnime001/20-CHARACTER-ASSETS", "media-library"),
    ]
    seen_proj_folders = {p[0] for p in project_candidates}
    for ep, kind in extra_subprojects:
        if (REPO_ROOT / ep).is_dir() and ep not in seen_proj_folders:
            project_candidates.append((ep, kind))
            seen_proj_folders.add(ep)

    projects: list[dict[str, Any]] = []
    all_project_folders = [p[0] for p in project_candidates]

    for folder_rel, kind in project_candidates:
        fdir = REPO_ROOT / folder_rel
        p_files = [f for f in all_files_raw if f["path"].startswith(folder_rel + "/") and not f["hidden"]]
        p_media = [m for m in media_items if m["path"].startswith(folder_rel + "/")]
        p_videos = [m for m in p_media if m["type"] == "video"]
        p_images = [m for m in p_media if m["type"] in ("image", "animation")]
        p_docs = [m for m in p_media if m["type"] == "document"]
        exts = {f["ext"] for f in p_files if f["ext"]}
        tech = detect_tech_from_exts(exts, [f["path"] for f in p_files])

        # Extract real title & description from README.md or index.html
        title = ""
        desc = ""
        readme_rel = ""
        readme_excerpt = ""
        readme_path = fdir / "README.md"
        if readme_path.exists():
            readme_rel = rel_posix(readme_path)
            md_txt = read_text_safe(readme_path, 40_000)
            r_title, r_desc = extract_readme_summary(md_txt)
            title = r_title
            desc = r_desc
            readme_excerpt = md_txt[:4000]

        idx_path = fdir / "index.html"
        has_index = idx_path.exists()
        if has_index:
            hmeta = extract_html_meta(read_text_safe(idx_path, 30_000))
            if not title and hmeta["title"]:
                title = hmeta["title"]
            if not desc and hmeta["description"]:
                desc = hmeta["description"]

        if not title:
            title = Path(folder_rel).name.replace("-", " ").replace("_", " ").strip()
        if not desc:
            desc = f"Katalog {folder_rel} ({len(p_files)} plików)."

        # Subfolders directly inside project
        subfolders = sorted(
            d.name for d in fdir.iterdir()
            if d.is_dir() and d.name not in IGNORED_DIRS and not d.name.startswith(".")
        )[:20]

        # Website URL only if confirmed index.html exists
        live_url = f"{PAGES_BASE}/{folder_rel}/" if has_index else ""
        local_href = f"{folder_rel}/" if has_index else ""

        # Confirmed status based on actual repository contents
        if has_index:
            status = "LIVE · GitHub Pages"
        elif kind == "template":
            status = "Template Ready"
        elif len(p_videos) > 0 or len(p_images) > 0:
            status = "Active Media"
        elif len(p_files) <= 2 and kind == "workspace-area":
            status = "Workspace Ready"
        else:
            status = "Active"

        # Category
        cat = classify_website_category(folder_rel, title, desc)
        if kind == "template":
            cat = "TOOLS"
        elif kind == "docs":
            cat = "TOOLS"
        elif folder_rel.startswith("06-GAMES"):
            cat = "GAMES"
        elif folder_rel.startswith("02-WEB-APPS") or folder_rel.startswith("09-TOOLS"):
            cat = "TOOLS"
        elif folder_rel.startswith("05-AI-GENERATION"):
            cat = "AI PROJECTS"
        elif folder_rel.startswith("12-CLIENT-PROJECTS"):
            cat = "BUSINESS"
        elif folder_rel.startswith("13-EXPERIMENTS"):
            cat = "EXPERIMENTS"
        elif folder_rel.startswith("14-PORTFOLIO"):
            cat = "PORTFOLIO"

        updated_dates = [f["updatedAt"] for f in p_files if f["updatedAt"]]
        updated_at = max(updated_dates) if updated_dates else file_mtime_iso(fdir)

        # Recent commits touching this folder
        p_commits = []
        for c in commits:
            touched = [fp for fp in (c["addedFiles"] + c["modifiedFiles"]) if fp.startswith(folder_rel + "/")]
            if touched:
                p_commits.append({
                    "sha": c["sha"],
                    "date": c["date"],
                    "message": c["message"],
                    "url": c["url"],
                })
                if len(p_commits) >= 5:
                    break

        projects.append({
            "id": stable_id("proj:" + folder_rel),
            "name": title,
            "description": desc,
            "folder": folder_rel,
            "repo": REPO_NAME,
            "kind": kind,
            "category": cat,
            "status": status,
            "tech": tech,
            "thumbnail": find_project_thumbnail(folder_rel, media_by_path, media_items),
            "liveUrl": live_url,
            "localHref": local_href,
            "githubUrl": f"{GH_BASE}/tree/{BRANCH}/{folder_rel}",
            "readmePath": readme_rel,
            "readmeExcerpt": readme_excerpt,
            "filesCount": len(p_files),
            "videosCount": len(p_videos),
            "imagesCount": len(p_images),
            "docsCount": len(p_docs),
            "totalSize": sum(f["size"] for f in p_files),
            "subfolders": subfolders,
            "sampleMedia": [
                {
                    "id": m["id"],
                    "name": m["name"],
                    "path": m["path"],
                    "type": m["type"],
                    "thumbnail": m["thumbnail"],
                }
                for m in p_media[:18]
            ],
            "recentCommits": p_commits,
            "updatedAt": updated_at,
        })

    # Sort active/rich projects first, then workspace areas & templates
    kind_rank = {"app": 0, "project": 1, "subproject": 2, "media-library": 3, "docs": 4, "workspace-area": 5, "template": 6}
    projects.sort(key=lambda p: (kind_rank.get(p["kind"], 9), -p["filesCount"], p["name"].lower()))

    # 5. Enrich ALL FILES index
    files_index: list[dict[str, Any]] = []
    for f in all_files_raw:
        if f["hidden"]:
            continue
        rel = f["path"]
        proj = infer_project_for_path(rel, all_project_folders)
        m = media_by_path.get(rel)
        files_index.append({
            "path": rel,
            "name": f["name"],
            "ext": f["ext"],
            "folder": f["folder"],
            "project": proj,
            "repo": REPO_NAME,
            "group": f["group"],
            "category": (m["categories"][0] if m and m["categories"] else f["group"]),
            "size": f["size"],
            "updatedAt": f["updatedAt"],
            "thumbnail": (m["thumbnail"] if m else ""),
            "type": (m["type"] if m else "file"),
        })

    # 6. Build CENTRAL LINKS LIBRARY
    links: list[dict[str, Any]] = []
    seen_urls: set[str] = set()

    def add_link(name: str, desc: str, url: str, category: str, project: str, source: str, pinned: bool = False) -> None:
        if not url or url in seen_urls:
            return
        seen_urls.add(url)
        links.append({
            "id": stable_id("link:" + url),
            "name": name,
            "description": desc,
            "url": url,
            "category": category,
            "project": project,
            "source": source,
            "pinned": pinned,
        })

    # Primary GitHub Pages & key modules
    pinned_paths = {"index.html", "gallery/index.html", "google-flow/index.html", "image-library/index.html", "repo-explorer/index.html", "01-WEBSITES/NATAN-STUDIO-ANIME/index.html"}
    for w in websites:
        if w["role"] == "shortcut":
            continue
        add_link(
            w["name"],
            w["description"],
            w["pagesUrl"],
            w["category"],
            w["folder"],
            "GitHub Pages" if w["repo"] == REPO_NAME else f"GitHub Pages ({w['repo']})",
            pinned=(w["repo"] == REPO_NAME and w["path"] in pinned_paths),
        )

    # Repository links
    add_link(
        "03N — GitHub Repository",
        "Główne repozytorium NATAN STUDIO / 03N Command Center.",
        GH_BASE,
        "TOOLS",
        "03N",
        "GitHub",
        pinned=True,
    )
    add_link(
        "adrianmikigo-cloud — GitHub Profile",
        "Profil GitHub ze wszystkimi repozytoriami właściciela.",
        f"https://github.com/{OWNER}",
        "TOOLS",
        OWNER,
        "GitHub",
        pinned=True,
    )
    add_link(
        "03N — media-index.json (Auto-Sync)",
        "Automatycznie generowany przez GitHub Actions indeks wszystkich multimediów.",
        f"{PAGES_BASE}/media-index.json",
        "MEDIA",
        "gallery",
        "GitHub Actions JSON",
    )
    for r in repos_snapshot:
        if r["name"] == REPO_NAME:
            continue
        add_link(
            f"Repo: {r['name']}",
            r["description"] or f"Repozytorium GitHub ({r['language'] or 'Multi'})",
            r["htmlUrl"],
            classify_website_category(r["name"], r["name"], r["description"]),
            r["name"],
            "GitHub API",
        )

    # Project folder links
    for p in projects:
        if p["kind"] in ("app", "project", "subproject", "media-library", "docs"):
            add_link(
                f"{p['name']} (GitHub Folder)",
                p["description"],
                p["githubUrl"],
                p["category"],
                p["folder"],
                "Project Directory",
            )

    # 7. Build RECENT ACTIVITY feed from real commits + latest media + websites
    activity: list[dict[str, Any]] = []
    for c in commits[:35]:
        msg_low = c["message"].lower()
        act_type = "commit"
        if any(fp.lower().endswith((".mp4", ".webm", ".mov")) for fp in c["addedFiles"]):
            act_type = "video"
        elif any(fp.lower().endswith((".jpg", ".jpeg", ".png", ".webp", ".gif")) for fp in c["addedFiles"]):
            act_type = "image"
        elif any(fp.lower().endswith(".html") for fp in c["addedFiles"]):
            act_type = "website"
        elif "feat(" in msg_low or "project" in msg_low:
            act_type = "project"

        activity.append({
            "id": stable_id("act:c:" + c["fullSha"]),
            "type": act_type,
            "title": c["message"],
            "detail": f"{c['author']} · {c['filesCount']} plików · {c['sha']}",
            "date": c["date"],
            "url": c["url"],
            "path": (c["addedFiles"][0] if c["addedFiles"] else (c["modifiedFiles"][0] if c["modifiedFiles"] else "")),
        })

    # Add latest unique videos & websites into activity feed for quick filtering
    unique_videos = [m for m in media_items if m["type"] == "video" and not m.get("duplicateOf")]
    unique_images = [m for m in media_items if m["type"] in ("image", "animation") and not m.get("duplicateOf")]
    unique_audio = [m for m in media_items if m["type"] == "audio"]
    unique_docs = [m for m in media_items if m["type"] == "document"]
    google_flow_media = [m for m in media_items if "GOOGLE FLOW" in m["categories"] and not m.get("duplicateOf")]

    for v in unique_videos[:12]:
        activity.append({
            "id": stable_id("act:v:" + v["path"]),
            "type": "video",
            "title": f"Wideo: {v['title']}",
            "detail": f"{v['folder']} · {v['format']} · {round(v['size'] / 1048576, 2)} MB",
            "date": v["updatedAt"],
            "url": v["pagesUrl"],
            "path": v["path"],
            "thumbnail": v["thumbnail"],
        })

    activity.sort(key=lambda a: to_utc_iso(a.get("date")), reverse=True)

    # 8. Compute REAL KPI stats (zero fake numbers)
    published_pages_03n = [w for w in websites if w["repo"] == REPO_NAME and w["role"] != "shortcut"]
    all_github_pages = [w for w in websites if w["role"] != "shortcut"]
    games_projects = [p for p in projects if p["category"] == "GAMES"]
    tools_projects = [p for p in projects if p["category"] == "TOOLS"]

    # Media category counts (unique)
    media_cat_counts: dict[str, int] = {}
    unique_media = [m for m in media_items if not m.get("duplicateOf")]
    for m in unique_media:
        for c in m["categories"]:
            media_cat_counts[c] = media_cat_counts.get(c, 0) + 1

    dashboard_index = {
        "schemaVersion": 1,
        "generatedAt": now_iso,
        "owner": OWNER,
        "repo": REPO_NAME,
        "branch": BRANCH,
        "pagesBase": PAGES_BASE,
        "githubBase": GH_BASE,
        "latestCommit": commits[0] if commits else None,
        "stats": {
            "totalProjects": len(projects),
            "websites": len(published_pages_03n),
            "githubPages": len(all_github_pages),
            "repositories": len(repos_snapshot) if repos_snapshot else 1,
            "videos": len(unique_videos),
            "images": len(unique_images),
            "animations": len([m for m in unique_media if m["type"] == "animation"]),
            "audio": len(unique_audio),
            "documents": len(unique_docs),
            "googleFlow": len(google_flow_media),
            "games": len(games_projects),
            "tools": len(tools_projects),
            "totalFiles": len(files_index),
            "totalLinks": len(links),
            "totalDirectories": len(all_dirs),
        },
        "mediaCategoryCounts": media_cat_counts,
        "repositories": repos_snapshot,
        "recentCommits": commits[:25],
        "recentActivity": activity[:50],
    }

    # Write all JSON indexes cleanly
    def write_json(filename: str, payload: Any) -> None:
        out_path = DATA_DIR / filename
        out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    write_json("dashboard-index.json", dashboard_index)
    write_json(
        "websites-index.json",
        {
            "schemaVersion": 1,
            "generatedAt": now_iso,
            "owner": OWNER,
            "repo": REPO_NAME,
            "count": len(websites),
            "items": websites,
        },
    )
    write_json(
        "projects-index.json",
        {
            "schemaVersion": 1,
            "generatedAt": now_iso,
            "owner": OWNER,
            "repo": REPO_NAME,
            "count": len(projects),
            "items": projects,
        },
    )
    write_json(
        "media-index.json",
        {
            "schemaVersion": 1,
            "generatedAt": now_iso,
            "owner": OWNER,
            "repo": REPO_NAME,
            "count": len(media_items),
            "uniqueCount": len(unique_media),
            "categoryCounts": media_cat_counts,
            "items": media_items,
        },
    )
    write_json(
        "links-index.json",
        {
            "schemaVersion": 1,
            "generatedAt": now_iso,
            "owner": OWNER,
            "repo": REPO_NAME,
            "count": len(links),
            "items": links,
        },
    )
    write_json(
        "files-index.json",
        {
            "schemaVersion": 1,
            "generatedAt": now_iso,
            "owner": OWNER,
            "repo": REPO_NAME,
            "count": len(files_index),
            "items": files_index,
        },
    )

    print(
        f"[build_command_center] generated 6 indexes in data/ | "
        f"projects={len(projects)} websites={len(published_pages_03n)} pages={len(all_github_pages)} "
        f"repos={dashboard_index['stats']['repositories']} videos={len(unique_videos)} "
        f"images={len(unique_images)} docs={len(unique_docs)} googleFlow={len(google_flow_media)} "
        f"links={len(links)} files={len(files_index)}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
