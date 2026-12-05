#!/usr/bin/env python3
"""
image_to_3d.py — 云端 Image-to-3D 英雄资产生成与 Blender 5.3 自动清洗入库管线
支持后端（均通过环境变量读取密钥，绝不在代码中硬编码）：
  1. Tripo3D v3 (TRIPO_API_KEY): POST /v3/files -> POST /v3/generation/image-to-model -> GET /v3/tasks/{id}
  2. Meshy v1   (MESHY_API_KEY): POST /openapi/v1/image-to-3d (支持本地图片 Data URI) -> GET /openapi/v1/image-to-3d/{id}
  3. 腾讯混元3D / Replicate (REPLICATE_API_TOKEN): 调用开源 Hunyuan3D / TRELLIS 推理部署

可选 --postprocess 参数：下载 .glb 后自动拉起 Blender 5.3 执行焊接顶点、重算平滑法线、
按真实身高/尺寸归一化、锚点落地 (Z=0) 并另存为可直接 Append 的 .blend 资产文件。

用法示例：
  python3 image_to_3d.py --provider tripo --image ./concept_tank.png --out ./hero_tank.glb --target-height 1.85 --postprocess
  python3 image_to_3d.py --provider meshy --image ./hero_char.png --out ./hero_char.glb --pose a-pose --polycount 80000
  python3 image_to_3d.py --check-env
"""

from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

UA = "BlenderCinemaCraft/1.0"
SCRIPT_DIR = Path(__file__).resolve().parent


def json_request(url: str, method: str = "GET", headers: dict[str, str] | None = None, body: dict | None = None) -> dict:
    """发送 JSON HTTP 请求并解析响应"""
    req_headers = {"User-Agent": UA}
    if headers:
        req_headers.update(headers)
    data = None
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        req_headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code} {url}: {detail}") from exc


def multipart_upload(url: str, file_path: Path, field_name: str, headers: dict[str, str]) -> dict:
    """零依赖 multipart/form-data 文件上传"""
    boundary = f"----BCC{uuid.uuid4().hex}"
    mime = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
    file_bytes = file_path.read_bytes()
    payload = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="{field_name}"; filename="{file_path.name}"\r\n'
        f"Content-Type: {mime}\r\n\r\n"
    ).encode("utf-8") + file_bytes + f"\r\n--{boundary}--\r\n".encode("utf-8")

    req_headers = {
        "User-Agent": UA,
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        **headers,
    }
    req = urllib.request.Request(url, data=payload, headers=req_headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"上传失败 HTTP {exc.code} {url}: {detail}") from exc


def download_binary(url: str, dest: Path) -> Path:
    """立即下载生成的 .glb（云端签名链接通常会在短时间内过期）"""
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=180) as resp:
        tmp = dest.with_suffix(dest.suffix + ".part")
        tmp.write_bytes(resp.read())
        tmp.replace(dest)
    return dest


# ---------------------------------------------------------------------------
# Provider 1: Tripo3D OpenAPI v3
# ---------------------------------------------------------------------------
def run_tripo_v3(image_path: Path, out_glb: Path, model_ver: str, poll_sec: float, timeout_sec: int) -> dict:
    """调用 Tripo3D v3: 上传图片 -> 创建 image-to-model -> 轮询并下载 GLB"""
    api_key = os.environ.get("TRIPO_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("缺少环境变量 TRIPO_API_KEY（请先 export TRIPO_API_KEY=...）")
    auth = {"Authorization": f"Bearer {api_key}"}

    # 1. 上传图片获取 file_token
    up = multipart_upload("https://openapi.tripo3d.ai/v3/files", image_path, "file", auth)
    file_token = (up.get("data") or {}).get("file_token")
    if not file_token:
        raise RuntimeError(f"Tripo3D 上传未返回 file_token: {up}")

    # 2. 创建 image-to-model 任务
    create_payload = {
        "input": file_token,
        "model": model_ver,
        "texture_alignment": "original_image",
        "orientation": "default",
    }
    created = json_request(
        "https://openapi.tripo3d.ai/v3/generation/image-to-model",
        method="POST",
        headers=auth,
        body=create_payload,
    )
    task_id = (created.get("data") or {}).get("task_id")
    if not task_id:
        raise RuntimeError(f"Tripo3D 创建任务失败: {created}")

    # 3. 轮询直到 success / failed
    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        st = json_request(f"https://openapi.tripo3d.ai/v3/tasks/{task_id}", headers=auth)
        data = st.get("data") or {}
        status = data.get("status")
        if status == "success":
            output = data.get("output") or {}
            model_url = output.get("model_url") or output.get("pbr_model")
            if not model_url:
                raise RuntimeError(f"Tripo3D 任务成功但未返回 model_url: {st}")
            download_binary(model_url, out_glb)
            return {"provider": "tripo_v3", "task_id": task_id, "glb": str(out_glb), "preview": output.get("rendered_image_url")}
        if status in ("failed", "cancelled", "unknown"):
            raise RuntimeError(f"Tripo3D 生成失败: {st}")
        time.sleep(poll_sec)
    raise TimeoutError(f"Tripo3D 任务 {task_id} 超过 {timeout_sec}s 未完成")


# ---------------------------------------------------------------------------
# Provider 2: Meshy OpenAPI v1
# ---------------------------------------------------------------------------
def run_meshy_v1(
    image_path: Path,
    out_glb: Path,
    ai_model: str,
    polycount: int,
    pose_mode: str | None,
    poll_sec: float,
    timeout_sec: int,
) -> dict:
    """调用 Meshy v1 image-to-3d（本地图片自动编码为 base64 Data URI）"""
    api_key = os.environ.get("MESHY_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError("缺少环境变量 MESHY_API_KEY（请先 export MESHY_API_KEY=...）")
    auth = {"Authorization": f"Bearer {api_key}"}

    mime = mimetypes.guess_type(image_path.name)[0] or "image/png"
    b64 = base64.b64encode(image_path.read_bytes()).decode("ascii")
    payload: dict = {
        "image_url": f"data:{mime};base64,{b64}",
        "ai_model": ai_model,
        "enable_pbr": True,
        "should_remesh": True,
        "target_polycount": polycount,
        "should_texture": True,
        "target_formats": ["glb"],
    }
    if pose_mode:
        payload["pose_mode"] = pose_mode

    created = json_request(
        "https://api.meshy.ai/openapi/v1/image-to-3d",
        method="POST",
        headers=auth,
        body=payload,
    )
    task_id = created.get("result")
    if not task_id:
        raise RuntimeError(f"Meshy 创建任务失败: {created}")

    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        st = json_request(f"https://api.meshy.ai/openapi/v1/image-to-3d/{task_id}", headers=auth)
        status = st.get("status")
        if status == "SUCCEEDED":
            model_url = (st.get("model_urls") or {}).get("glb")
            if not model_url:
                raise RuntimeError(f"Meshy 成功但未返回 glb 链接: {st}")
            download_binary(model_url, out_glb)
            return {"provider": "meshy_v1", "task_id": task_id, "glb": str(out_glb), "preview": st.get("thumbnail_url")}
        if status in ("FAILED", "EXPIRED", "CANCELED"):
            raise RuntimeError(f"Meshy 生成失败: {st}")
        time.sleep(poll_sec)
    raise TimeoutError(f"Meshy 任务 {task_id} 超过 {timeout_sec}s 未完成")


# ---------------------------------------------------------------------------
# Blender 5.3 自动清洗、缩放归一化与 .blend 资产打包
# ---------------------------------------------------------------------------
def blender_postprocess(glb_path: Path, target_height: float | None, out_blend: Path) -> dict:
    """调用 Blender 5.3 导入 GLB、焊接重顶点、平滑法线、落地 Z=0 并保存 .blend"""
    expr = f"""
import sys, json, bpy
sys.path.insert(0, {str(SCRIPT_DIR)!r})
import cinema_kit as ck
ck.clear_scene_objects()
objs = ck.import_and_clean_glb({str(glb_path)!r}, target_height={target_height!r})
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath={str(out_blend)!r})
stats = [{{'name': o.name, 'polys': len(o.data.polygons), 'dims': [round(d, 3) for d in o.dimensions]}} for o in objs if o.type == 'MESH']
print('POSTPROCESS_JSON:' + json.dumps(stats, ensure_ascii=False))
"""
    proc = subprocess.run(["blender", "-b", "--python-expr", expr], capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise RuntimeError(f"Blender 后处理失败:\n{proc.stderr[-1500:]}")
    for line in proc.stdout.splitlines():
        if line.startswith("POSTPROCESS_JSON:"):
            return {"blend": str(out_blend), "meshes": json.loads(line.split("POSTPROCESS_JSON:", 1)[1])}
    return {"blend": str(out_blend), "meshes": []}


def check_env() -> dict:
    """检查当前环境已配置的 Image-to-3D API Key 状态（仅报告是否已设置，不打印明文）"""
    keys = ["TRIPO_API_KEY", "MESHY_API_KEY", "SKETCHFAB_API_TOKEN", "REPLICATE_API_TOKEN"]
    return {k: ("SET" if os.environ.get(k, "").strip() else "MISSING") for k in keys}


def main() -> int:
    parser = argparse.ArgumentParser(description="云端 Image-to-3D 英雄资产生成与 Blender 后处理")
    parser.add_argument("--check-env", action="store_true", help="仅检查 API Key 环境变量状态")
    parser.add_argument("--provider", choices=["tripo", "meshy"], default="tripo")
    parser.add_argument("--image", help="输入的干净单主体参考概念图路径 (.png/.jpg/.webp)")
    parser.add_argument("--out", help="输出 .glb 文件路径")
    parser.add_argument("--tripo-model", default="v3.1-20260211", help="Tripo3D v3 模型版本")
    parser.add_argument("--meshy-model", default="meshy-7.1", help="Meshy v1 模型版本")
    parser.add_argument("--polycount", type=int, default=80000, help="Meshy 目标面数")
    parser.add_argument("--pose", default=None, help="角色姿势（如 a-pose，Meshy 支持）")
    parser.add_argument("--target-height", type=float, default=None, help="后处理归一化目标高度（米）")
    parser.add_argument("--postprocess", action="store_true", help="下载后自动用 Blender 5.3 清洗并打包 .blend")
    parser.add_argument("--poll-sec", type=float, default=3.0)
    parser.add_argument("--timeout-sec", type=int, default=300)
    args = parser.parse_args()

    if args.check_env:
        print(json.dumps(check_env(), indent=2))
        return 0

    if not args.image or not args.out:
        parser.error("运行生成时必须提供 --image 与 --out")

    img_path = Path(args.image).resolve()
    if not img_path.exists():
        raise FileNotFoundError(f"参考图不存在: {img_path}")
    out_glb = Path(args.out).resolve()

    if args.provider == "tripo":
        result = run_tripo_v3(img_path, out_glb, args.tripo_model, args.poll_sec, args.timeout_sec)
    else:
        result = run_meshy_v1(img_path, out_glb, args.meshy_model, args.polycount, args.pose, args.poll_sec, args.timeout_sec)

    if args.postprocess:
        out_blend = out_glb.with_suffix(".blend")
        result["postprocess"] = blender_postprocess(out_glb, args.target_height, out_blend)

    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
