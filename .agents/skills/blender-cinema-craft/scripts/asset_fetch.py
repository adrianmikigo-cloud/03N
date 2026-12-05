#!/usr/bin/env python3
"""
asset_fetch.py — 高精度 CC0 / 公开 3D 资产、PBR 贴图与 HDRI 自动检索下载工具
支持数据源：
  1. Poly Haven (完全免费 CC0，无 API Key)：3D 模型 (.blend + 贴图)、2K/4K PBR 材质、HDRI 天空
  2. ambientCG (完全免费 CC0，无 API Key)：2K/4K PBR 材质压缩包自动解压
  3. Sketchfab (需环境变量 SKETCHFAB_API_TOKEN)：可下载 CC 协议高精度 .glb/.gltf 模型

用法示例：
  python3 asset_fetch.py search polyhaven --type models --query "lamp,brick,crate"
  python3 asset_fetch.py fetch polyhaven --type models --id street_lamp_01 --res 2k --out ./assets
  python3 asset_fetch.py fetch polyhaven --type textures --id brick_wall_001 --res 2k --out ./assets
  python3 asset_fetch.py fetch polyhaven --type hdris --id overcast_soil_puresky --res 2k --out ./assets
  python3 asset_fetch.py search ambientcg --query "cobblestone"
  python3 asset_fetch.py fetch ambientcg --id Bricks075A --res 2K-JPG --out ./assets
  python3 asset_fetch.py search sketchfab --query "ww2 tank" --downloadable
  python3 asset_fetch.py fetch sketchfab --id <uid> --out ./assets
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

UA = "BlenderCinemaCraft/1.0 (https://blender.org)"


def http_get_bytes(url: str, headers: dict[str, str] | None = None, retries: int = 3, timeout: int = 45) -> bytes:
    """带重试机制的二进制 HTTP GET 下载"""
    req_headers = {"User-Agent": UA}
    if headers:
        req_headers.update(headers)
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=req_headers)
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except Exception as exc:
            if attempt == retries - 1:
                raise RuntimeError(f"下载失败 {url}: {exc}") from exc
            time.sleep(1.2 * (attempt + 1))
    raise RuntimeError(f"下载失败 {url}")


def http_get_json(url: str, headers: dict[str, str] | None = None) -> dict:
    """读取 JSON 响应"""
    return json.loads(http_get_bytes(url, headers=headers).decode("utf-8"))


def download_file(url: str, dest: Path, headers: dict[str, str] | None = None) -> Path:
    """下载到本地文件（已存在且大于 512 字节则跳过缓存复用）"""
    if dest.exists() and dest.stat().st_size > 512:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    data = http_get_bytes(url, headers=headers)
    tmp.write_bytes(data)
    tmp.replace(dest)
    return dest


# ---------------------------------------------------------------------------
# Poly Haven (CC0)
# ---------------------------------------------------------------------------
def search_polyhaven(asset_type: str, query: str, limit: int = 20) -> list[dict]:
    """按关键词搜索 Poly Haven 模型、材质或 HDRI"""
    url = f"https://api.polyhaven.com/assets?t={urllib.parse.quote(asset_type)}"
    catalog = http_get_json(url)
    terms = [t.strip().lower() for t in re_split_terms(query) if t.strip()]
    results = []
    for asset_id, meta in catalog.items():
        haystack = " ".join(
            [
                asset_id,
                str(meta.get("name", "")),
                " ".join(meta.get("tags", []) or []),
                " ".join(meta.get("categories", []) or []),
            ]
        ).lower()
        if not terms or any(t in haystack for t in terms):
            results.append(
                {
                    "id": asset_id,
                    "name": meta.get("name", asset_id),
                    "categories": meta.get("categories", []),
                    "tags": (meta.get("tags", []) or [])[:8],
                    "download_count": meta.get("download_count", 0),
                }
            )
    results.sort(key=lambda x: x["download_count"], reverse=True)
    return results[:limit]


def re_split_terms(query: str) -> list[str]:
    """用逗号或空格拆分多关键词"""
    return [p for chunk in query.split(",") for p in chunk.split()]


def fetch_polyhaven(asset_type: str, asset_id: str, res: str, out_dir: Path) -> dict:
    """下载 Poly Haven 模型(.blend + 贴图) / PBR 材质 / HDRI"""
    files_meta = http_get_json(f"https://api.polyhaven.com/files/{urllib.parse.quote(asset_id)}")
    jobs: list[tuple[str, Path]] = []
    target_root = out_dir / asset_type / asset_id
    target_root.mkdir(parents=True, exist_ok=True)

    if asset_type == "models":
        blend_block = files_meta.get("blend", {})
        chosen_res = res if res in blend_block else (next(iter(blend_block.keys()), None))
        if not chosen_res:
            raise RuntimeError(f"Poly Haven 模型 {asset_id} 无可用 .blend 分辨率")
        entry = blend_block[chosen_res]["blend"]
        main_blend = target_root / f"{asset_id}_{chosen_res}.blend"
        jobs.append((entry["url"], main_blend))
        for rel_path, inc in (entry.get("include") or {}).items():
            jobs.append((inc["url"], target_root / rel_path))
        primary_path = main_blend

    elif asset_type == "textures":
        # 拉取漫反射、法线、粗糙度、置换与 AO 通道（优先 jpg/png 兼顾体积与兼容）
        channel_map = [
            ("Diffuse", "diff"),
            ("nor_gl", "nor_gl"),
            ("Rough", "rough"),
            ("Displacement", "disp"),
            ("AO", "ao"),
            ("arm", "arm"),
        ]
        for ch, suffix in channel_map:
            ch_data = files_meta.get(ch)
            if not isinstance(ch_data, dict):
                continue
            chosen_res = res if res in ch_data else next(iter(ch_data.keys()), None)
            if not chosen_res:
                continue
            fmt = "png" if (ch == "Displacement" and "png" in ch_data[chosen_res]) else (
                "jpg" if "jpg" in ch_data[chosen_res] else next(iter(ch_data[chosen_res].keys()))
            )
            url = ch_data[chosen_res][fmt]["url"]
            jobs.append((url, target_root / f"{asset_id}_{suffix}.{fmt}"))
        primary_path = target_root

    elif asset_type == "hdris":
        hdri_block = files_meta.get("hdri", {})
        chosen_res = res if res in hdri_block else next(iter(hdri_block.keys()), None)
        if not chosen_res:
            raise RuntimeError(f"Poly Haven HDRI {asset_id} 无可用分辨率")
        fmt = "exr" if "exr" in hdri_block[chosen_res] else "hdr"
        url = hdri_block[chosen_res][fmt]["url"]
        primary_path = target_root / f"{asset_id}_{chosen_res}.{fmt}"
        jobs.append((url, primary_path))
    else:
        raise ValueError(f"不支持的 Poly Haven 类型: {asset_type}")

    with ThreadPoolExecutor(max_workers=6) as ex:
        futs = [ex.submit(download_file, u, p) for u, p in jobs]
        for f in as_completed(futs):
            f.result()

    return {"source": "polyhaven", "type": asset_type, "id": asset_id, "path": str(primary_path), "files": len(jobs)}


# ---------------------------------------------------------------------------
# ambientCG (CC0 PBR)
# ---------------------------------------------------------------------------
def search_ambientcg(query: str, limit: int = 15) -> list[dict]:
    """搜索 ambientCG 免费 CC0 PBR 材质"""
    params = urllib.parse.urlencode({"q": query, "type": "Material", "limit": limit})
    url = f"https://ambientcg.com/api/v2/full_json?{params}"
    data = http_get_json(url)
    out = []
    for item in data.get("foundAssets", [])[:limit]:
        out.append(
            {
                "id": item.get("assetId"),
                "category": item.get("category"),
                "tags": (item.get("tags") or [])[:8],
            }
        )
    return out


def fetch_ambientcg(asset_id: str, res: str, out_dir: Path) -> dict:
    """下载并解压 ambientCG PBR 材质压缩包（如 res='2K-JPG' 或 '4K-PNG'）"""
    target_dir = out_dir / "textures" / asset_id
    target_dir.mkdir(parents=True, exist_ok=True)
    zip_url = f"https://ambientcg.com/get?file={urllib.parse.quote(asset_id)}_{urllib.parse.quote(res)}.zip"
    zip_path = target_dir / f"{asset_id}_{res}.zip"
    download_file(zip_url, zip_path)
    with zipfile.ZipFile(zip_path, "r") as zf:
        zf.extractall(target_dir)
    zip_path.unlink(missing_ok=True)
    extracted = sorted(p.name for p in target_dir.iterdir() if p.is_file())
    return {"source": "ambientcg", "id": asset_id, "path": str(target_dir), "files": extracted}


# ---------------------------------------------------------------------------
# Sketchfab (需 SKETCHFAB_API_TOKEN)
# ---------------------------------------------------------------------------
def search_sketchfab(query: str, downloadable: bool = True, limit: int = 12) -> list[dict]:
    """搜索 Sketchfab 可下载 3D 模型（公开检索接口无需 token，下载才需 token）"""
    params = {
        "type": "models",
        "q": query,
        "downloadable": "true" if downloadable else "false",
        "sort_by": "-likeCount",
        "count": limit,
    }
    url = f"https://api.sketchfab.com/v3/search?{urllib.parse.urlencode(params)}"
    data = http_get_json(url)
    out = []
    for item in data.get("results", []):
        out.append(
            {
                "id": item.get("uid"),
                "name": item.get("name"),
                "faceCount": item.get("faceCount"),
                "vertexCount": item.get("vertexCount"),
                "license": (item.get("license") or {}).get("slug"),
                "viewerUrl": item.get("viewerUrl"),
            }
        )
    return out


def fetch_sketchfab(model_uid: str, out_dir: Path) -> dict:
    """使用 SKETCHFAB_API_TOKEN 下载 glTF/GLB 模型并解压"""
    token = os.environ.get("SKETCHFAB_API_TOKEN", "").strip()
    if not token:
        raise RuntimeError("未检测到环境变量 SKETCHFAB_API_TOKEN，无法下载 Sketchfab 模型。")
    headers = {"Authorization": f"Token {token}"}
    meta = http_get_json(f"https://api.sketchfab.com/v3/models/{model_uid}/download", headers=headers)
    dl_info = meta.get("glb") or meta.get("gltf")
    if not dl_info or "url" not in dl_info:
        raise RuntimeError(f"Sketchfab 模型 {model_uid} 未提供 glb/gltf 下载链接")

    target_dir = out_dir / "sketchfab" / model_uid
    target_dir.mkdir(parents=True, exist_ok=True)
    if "glb" in meta and meta["glb"]:
        out_file = target_dir / f"{model_uid}.glb"
        download_file(meta["glb"]["url"], out_file)
        return {"source": "sketchfab", "id": model_uid, "path": str(out_file)}
    zip_path = target_dir / f"{model_uid}_gltf.zip"
    download_file(meta["gltf"]["url"], zip_path)
    with zipfile.ZipFile(zip_path, "r") as zf:
        zf.extractall(target_dir)
    zip_path.unlink(missing_ok=True)
    gltfs = list(target_dir.rglob("*.gltf")) + list(target_dir.rglob("*.glb"))
    return {"source": "sketchfab", "id": model_uid, "path": str(gltfs[0] if gltfs else target_dir)}


def main() -> int:
    parser = argparse.ArgumentParser(description="Blender 高精度 CC0 / Sketchfab 资产检索与下载")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_search = sub.add_parser("search", help="搜索资产")
    p_search.add_argument("source", choices=["polyhaven", "ambientcg", "sketchfab"])
    p_search.add_argument("--type", default="models", choices=["models", "textures", "hdris"])
    p_search.add_argument("--query", required=True)
    p_search.add_argument("--limit", type=int, default=15)
    p_search.add_argument("--downloadable", action="store_true", default=True)

    p_fetch = sub.add_parser("fetch", help="下载指定资产")
    p_fetch.add_argument("source", choices=["polyhaven", "ambientcg", "sketchfab"])
    p_fetch.add_argument("--type", default="models", choices=["models", "textures", "hdris"])
    p_fetch.add_argument("--id", required=True)
    p_fetch.add_argument("--res", default="2k", help="Poly Haven 用 1k/2k/4k，ambientCG 用 2K-JPG/4K-PNG")
    p_fetch.add_argument("--out", default="./assets")

    args = parser.parse_args()
    if args.cmd == "search":
        if args.source == "polyhaven":
            res = search_polyhaven(args.type, args.query, args.limit)
        elif args.source == "ambientcg":
            res = search_ambientcg(args.query, args.limit)
        else:
            res = search_sketchfab(args.query, args.downloadable, args.limit)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0

    out_dir = Path(args.out).resolve()
    if args.source == "polyhaven":
        info = fetch_polyhaven(args.type, args.id, args.res, out_dir)
    elif args.source == "ambientcg":
        info = fetch_ambientcg(args.id, args.res, out_dir)
    else:
        info = fetch_sketchfab(args.id, out_dir)
    print(json.dumps(info, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
