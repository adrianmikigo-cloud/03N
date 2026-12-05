#!/usr/bin/env python3
"""
lookdev_gate.py — 电影级 3D 资产“反积木化”自动化拓扑/材质审计与 4 视角白模/材质转台渲染器

在 Blender 中运行：
  blender -b scene.blend --python lookdev_gate.py -- --out /tmp/gate_report --hero-prefix Hero_ --render

硬红线拦截项（命中任意 CRITICAL 即返回 Exit Code 2，严禁交付）：
  1. [LOW_POLY_HERO] 英雄资产/角色总面数过低（默认角色 < 1500 面、通用英雄资产 < 400 面），疑似基本体拼积木；
  2. [FACETED_PRIMITIVE] 英雄资产存在大比例未平滑棱面（Flat Shading > 60% 且无 Bevel/Subsurf 修改器）；
  3. [FLAT_PLASTIC_MAT] 材质仅有单色 Principled BSDF，未接入任何贴图或程序化纹理节点驱动颜色/粗糙度/法线；
  4. [MISSING_MATERIAL] 网格物体完全未赋材质。

启用 --render 时，自动以 Cycles METAL + AgX 渲染：
  - turntable_clay_grid.png（2x2 灰白黏土素模四视角：前/3-4/侧/背，用于肉眼查积木轮廓与拓扑）
  - lookdev_shaded.png（完整材质与光影特写图，并校验亮度标准差 sigma > 2.0）
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))


TEXTURE_NODE_TYPES = {
    "TEX_IMAGE",
    "TEX_NOISE",
    "TEX_VORONOI",
    "TEX_MUSGRAVE",
    "TEX_WAVE",
    "TEX_BRICK",
    "TEX_GRADIENT",
    "AMBIENT_OCCLUSION",
    "NEW_GEOMETRY",
}

SMOOTH_MOD_TYPES = {"BEVEL", "SUBSURF", "MULTIRES", "WEIGHTED_NORMAL", "REMESH"}


def parse_blender_args() -> argparse.Namespace:
    """解析 `--` 之后的自定义命令行参数"""
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Blender 反积木 Look-Dev 审计与转台渲染门禁")
    parser.add_argument("--out", default="/tmp/bcc_lookdev_gate", help="审计报告与转台图输出目录")
    parser.add_argument("--hero-prefix", default="", help="只重点审计名称含该前缀的英雄资产（留空审计全部可见网格）")
    parser.add_argument("--category", choices=["character", "vehicle", "prop", "scene"], default="prop")
    parser.add_argument(
        "--style",
        choices=["photoreal", "stylized"],
        default="photoreal",
        help="审美模式：photoreal（默认，严格反积木）或 stylized（风格化几何/3D 图标，面数与纯色材质降为提醒，仍严守接地与非黑屏）",
    )
    parser.add_argument("--min-hero-polys", type=int, default=0, help="自定义英雄资产最低面数门槛（0 则按 category 自动设）")
    parser.add_argument("--ground-z", type=float, default=None, help="若提供地面 Z 坐标（米），自动拦截悬空 > 3cm 或深陷 > 5cm 的实体")
    parser.add_argument("--fast-geo", action="store_true", help="用 1 秒 BLENDER_WORKBENCH MatCap+Cavity 快拍前/侧/头/脚几何贴合图（挡在 Cycles 前）")
    parser.add_argument("--render", action="store_true", help="渲染 4 视角 Cycles 白模转台图、材质特写与 1:1 头/脚局部放大图")
    parser.add_argument("--ref", default="", help="可选参考基准图路径，自动生成左右 1:1 视觉对比拼图 compare_vs_ref.png")
    parser.add_argument("--samples", type=int, default=24, help="Cycles 转台预览采样数")
    return parser.parse_args(argv)


def _collect_all_nodes(nt: bpy.types.NodeTree, visited: set[int] | None = None) -> list[bpy.types.Node]:
    """递归展开材质节点树及内部 ShaderNodeGroup（防止 MPFB2 ENHANCED_SSS 节点组被误判为纯色材质）"""
    if visited is None:
        visited = set()
    if nt is None or id(nt) in visited:
        return []
    visited.add(id(nt))
    out: list[bpy.types.Node] = []
    for n in nt.nodes:
        out.append(n)
        if n.type == "GROUP" and getattr(n, "node_tree", None) is not None:
            out.extend(_collect_all_nodes(n.node_tree, visited))
    return out


def analyze_material(mat: bpy.types.Material) -> tuple[bool, list[str]]:
    """检查材质是否属于“死纯色塑料”（支持递归穿透 ShaderNodeGroup 检查贴图与程序化纹理）"""
    reasons: list[str] = []
    if not mat.use_nodes or mat.node_tree is None:
        return False, ["未启用节点材质"]
    nodes = _collect_all_nodes(mat.node_tree)
    if any(n.type in ("BSDF_HAIR_PRINCIPLED", "BSDF_HAIR", "VOLUME_PRINCIPLED") for n in nodes):
        return True, []
    tex_nodes = [n for n in nodes if n.type in TEXTURE_NODE_TYPES]
    bsdfs = [n for n in nodes if n.type == "BSDF_PRINCIPLED"]

    if not tex_nodes:
        reasons.append("无任何图像贴图或程序化纹理/AO 节点（疑似纯色积木材质）")
    if bsdfs:
        any_linked = any(
            b.inputs["Roughness"].is_linked or b.inputs["Normal"].is_linked or b.inputs["Base Color"].is_linked
            for b in bsdfs
        )
        if not any_linked:
            reasons.append("Principled BSDF 的颜色/粗糙度/法线全部未连线")
    return len(reasons) == 0, reasons


def audit_scene(args: argparse.Namespace) -> dict:
    """执行网格拓扑、面数、平滑着色与材质复杂度静态体检"""
    min_poly_map = {"character": 1500, "vehicle": 800, "prop": 250, "scene": 1000}
    min_polys = args.min_hero_polys or min_poly_map[args.category]

    targets = [
        o
        for o in bpy.data.objects
        if o.type == "MESH"
        and not o.hide_render
        and (not args.hero_prefix or o.name.startswith(args.hero_prefix))
    ]
    issues: list[dict] = []
    warnings: list[dict] = []
    total_polys = 0
    mesh_reports: list[dict] = []

    if not targets:
        issues.append({"code": "NO_TARGET_MESH", "severity": "CRITICAL", "detail": f"未找到匹配的可见网格（prefix={args.hero_prefix!r}）"})

    deps = bpy.context.evaluated_depsgraph_get()
    for obj in targets:
        eval_obj = obj.evaluated_get(deps)
        mesh = eval_obj.to_mesh()
        poly_count = len(mesh.polygons)
        total_polys += poly_count
        flat_count = sum(1 for p in mesh.polygons if not p.use_smooth)
        flat_ratio = (flat_count / poly_count) if poly_count else 1.0
        mod_types = {m.type for m in obj.modifiers}
        has_detail_mod = bool(mod_types & SMOOTH_MOD_TYPES)
        dims = [round(d, 3) for d in obj.dimensions]
        eval_obj.to_mesh_clear()

        mat_names = [m.name for m in obj.data.materials if m]
        mesh_reports.append(
            {
                "name": obj.name,
                "polys": poly_count,
                "flat_ratio": round(flat_ratio, 3),
                "modifiers": sorted(mod_types),
                "dims_m": dims,
                "materials": mat_names,
            }
        )

        # 检查是否缺失材质
        is_stylized = getattr(args, "style", "photoreal") == "stylized"
        if not mat_names:
            issues.append({"code": "MISSING_MATERIAL", "severity": "CRITICAL", "object": obj.name, "detail": "网格未赋予任何材质"})
        else:
            for m in obj.data.materials:
                if not m:
                    continue
                ok, mat_reasons = analyze_material(m)
                if not ok:
                    target_bucket = warnings if is_stylized else issues
                    target_bucket.append(
                        {
                            "code": "FLAT_PLASTIC_MAT",
                            "severity": "WARN" if is_stylized else "CRITICAL",
                            "object": obj.name,
                            "material": m.name,
                            "detail": "；".join(mat_reasons),
                        }
                    )

        # 检查未平滑的硬棱面低模（疑似裸圆柱/圆锥/方盒）
        if poly_count > 12 and poly_count < 600 and flat_ratio > 0.60 and not has_detail_mod:
            target_bucket = warnings if is_stylized else issues
            target_bucket.append(
                {
                    "code": "FACETED_PRIMITIVE",
                    "severity": "WARN" if is_stylized else "CRITICAL",
                    "object": obj.name,
                    "detail": f"仅 {poly_count} 面且 {flat_ratio*100:.0f}% 为硬平直着色（无 Bevel/Subsurf），疑似裸基本体拼装",
                }
            )
        elif flat_ratio > 0.80 and not has_detail_mod and args.category in ("character", "vehicle"):
            warnings.append(
                {
                    "code": "HIGH_FLAT_SHADING",
                    "object": obj.name,
                    "detail": f"{flat_ratio*100:.0f}% 多边形未启用平滑着色且无倒角修改器",
                }
            )

    # 汇总总面数门槛检查（防用几十个 14 边圆柱拼人形）
    is_stylized = getattr(args, "style", "photoreal") == "stylized"
    if targets and total_polys < min_polys:
        target_bucket = warnings if is_stylized else issues
        target_bucket.append(
            {
                "code": "LOW_POLY_HERO",
                "severity": "WARN" if is_stylized else "CRITICAL",
                "detail": f"{args.category} 目标总面数仅 {total_polys}（最低门槛 {min_polys}），疑似基本体积木拼装",
            }
        )

    # 0.2 秒前置空间契约审计（悬空 / 附属件浮头或掉胸口，不等渲染直接拦截！）
    import cinema_kit as ck

    spatial_checks: list[dict] = []
    if targets:
        bounds_map = {o.name: ck.get_evaluated_bounds(o) for o in targets}
        body_obj = next((o for o in targets if any(k in o.name.lower() for k in ("body", "human"))), None)

        # 1) 接地检查：人物整体最低脚底是否悬空或深陷
        if args.ground_z is not None:
            group_min_z = min(b[0].z for b in bounds_map.values())
            gap = group_min_z - args.ground_z
            spatial_checks.append({"check": "ground_contact", "min_z": round(group_min_z, 4), "gap_cm": round(gap * 100.0, 2)})
            if gap > 0.03:
                issues.append(
                    {
                        "code": "FLOATING_HERO",
                        "severity": "CRITICAL",
                        "detail": f"英雄资产整体悬空 {gap*100:.1f}cm（最低 Z={group_min_z:.3f}m，地面 Z={args.ground_z:.3f}m）",
                    }
                )
            elif gap < -0.05:
                issues.append(
                    {
                        "code": "SINKING_HERO",
                        "severity": "CRITICAL",
                        "detail": f"英雄资产深陷地面 {-gap*100:.1f}cm（最低 Z={group_min_z:.3f}m，地面 Z={args.ground_z:.3f}m）",
                    }
                )

        # 2) 头戴附属件（帽子/头盔/发饰）包覆贴合检查（拦截“像小碟子浮在头顶”或“掉在胸口”）
        if body_obj is not None:
            b_min, b_max, b_center, _ = bounds_map[body_obj.name]
            for o in targets:
                lname = o.name.lower()
                if o is body_obj or not any(k in lname for k in ("hat", "fedora", "helmet", "cap")):
                    continue
                a_min, a_max, a_center, _ = bounds_map[o.name]
                overlap_below_top = b_max.z - a_min.z
                xy_drift = math.hypot(a_center.x - b_center.x, a_center.y - b_center.y)
                spatial_checks.append(
                    {
                        "check": "headwear_fit",
                        "object": o.name,
                        "overlap_below_top_cm": round(overlap_below_top * 100.0, 2),
                        "xy_drift_cm": round(xy_drift * 100.0, 2),
                    }
                )
                if overlap_below_top < 0.035:
                    issues.append(
                        {
                            "code": "HEADWEAR_FLOATING",
                            "severity": "CRITICAL",
                            "object": o.name,
                            "detail": f"{o.name} 仅包覆头顶 {overlap_below_top*100:.1f}cm（需 >= 3.5cm），疑似浮在头顶像小碟子",
                        }
                    )
                elif overlap_below_top > 0.28:
                    issues.append(
                        {
                            "code": "HEADWEAR_DROPPED",
                            "severity": "CRITICAL",
                            "object": o.name,
                            "detail": f"{o.name} 下沿低于头顶 {overlap_below_top*100:.1f}cm，疑似掉在胸口/错读未变形坐标",
                        }
                    )
                if xy_drift > 0.08:
                    issues.append(
                        {
                            "code": "HEADWEAR_DRIFT",
                            "severity": "CRITICAL",
                            "object": o.name,
                            "detail": f"{o.name} 相对主体水平偏心 {xy_drift*100:.1f}cm",
                        }
                    )

    return {
        "category": args.category,
        "hero_prefix": args.hero_prefix,
        "mesh_count": len(targets),
        "total_polys": total_polys,
        "min_polys_required": min_polys,
        "passed": len(issues) == 0,
        "critical_issues": issues,
        "warnings": warnings,
        "spatial_checks": spatial_checks,
        "meshes": mesh_reports,
    }


def render_turntable_and_lookdev(targets: list[bpy.types.Object], out_dir: Path, samples: int) -> dict:
    """渲染 4 视角白模黏土图 + 完整材质特写图，并计算像素亮度标准差"""
    import cinema_kit as ck

    out_dir.mkdir(parents=True, exist_ok=True)
    if not targets:
        return {}

    # 计算包围盒中心与半径
    deps = bpy.context.evaluated_depsgraph_get()
    pts: list[Vector] = []
    for o in targets:
        eo = o.evaluated_get(deps)
        pts.extend(o.matrix_world @ Vector(c) for c in eo.bound_box)
    center = Vector(
        (
            0.5 * (min(p.x for p in pts) + max(p.x for p in pts)),
            0.5 * (min(p.y for p in pts) + max(p.y for p in pts)),
            0.5 * (min(p.z for p in pts) + max(p.z for p in pts)),
        )
    )
    radius = max(0.35, max((p - center).length for p in pts))

    scene = ck.setup_cycles_metal(samples=samples, res_x=960, res_y=720, add_compositor_glare=False)
    if not scene.world or not scene.world.use_nodes:
        ck.setup_physical_sky(sun_elevation_deg=32.0, sun_rotation_deg=40.0, strength=0.8)

    cam_data = bpy.data.cameras.new("BCC_GateCam")
    cam_data.lens = 50.0
    cam_obj = bpy.data.objects.new("BCC_GateCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def point_cam(azimuth_deg: float, elev_deg: float, dist_mul: float = 2.6) -> None:
        az = math.radians(azimuth_deg)
        el = math.radians(elev_deg)
        dist = radius * dist_mul
        cam_obj.location = center + Vector(
            (dist * math.cos(el) * math.sin(az), -dist * math.cos(el) * math.cos(az), dist * math.sin(el))
        )
        direction = center - cam_obj.location
        cam_obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()

    # 1. 材质特写 Look-Dev 视图
    point_cam(azimuth_deg=32.0, elev_deg=16.0, dist_mul=2.4)
    shaded_path = out_dir / "lookdev_shaded.png"
    scene.render.filepath = str(shaded_path)
    bpy.ops.render.render(write_still=True)

    # 1B. 1:1 关键细节区局部特写（头部帽檐/五官/肩缝 + 脚底接地接缝，彻底消除远景缩放盲区）
    min_z = min(p.z for p in pts)
    max_z = max(p.z for p in pts)
    height = max(0.2, max_z - min_z)
    head_focus = Vector((center.x, center.y, max_z - height * 0.14))
    feet_focus = Vector((center.x, center.y, min_z + height * 0.12))

    def render_closeup(focus_pt: Vector, dist: float, elev_deg: float, az_deg: float, fname: str) -> str:
        az = math.radians(az_deg)
        el = math.radians(elev_deg)
        cam_obj.location = focus_pt + Vector(
            (dist * math.cos(el) * math.sin(az), -dist * math.cos(el) * math.cos(az), dist * math.sin(el))
        )
        cam_obj.rotation_euler = (focus_pt - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
        out_p = out_dir / fname
        scene.render.filepath = str(out_p)
        bpy.ops.render.render(write_still=True)
        return str(out_p)

    head_closeup = render_closeup(head_focus, dist=max(0.55, height * 0.42), elev_deg=4.0, az_deg=24.0, fname="closeup_head.png")
    feet_closeup = render_closeup(feet_focus, dist=max(0.65, height * 0.50), elev_deg=10.0, az_deg=28.0, fname="closeup_feet.png")

    # 2. 黏土白模 4 视角（前 / 3-4 / 侧 / 背）检查真实几何体块与剪影
    clay_mat = bpy.data.materials.new("BCC_ClayOverride")
    clay_mat.use_nodes = True
    bsdf = clay_mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.52, 0.50, 0.48, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.65

    prev_override = scene.view_layers[0].material_override
    scene.view_layers[0].material_override = clay_mat
    clay_paths: list[str] = []
    for tag, az in [("front", 0.0), ("three_quarter", 38.0), ("side", 90.0), ("back", 180.0)]:
        point_cam(azimuth_deg=az, elev_deg=14.0, dist_mul=2.7)
        p = out_dir / f"clay_{tag}.png"
        scene.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        clay_paths.append(str(p))

    scene.view_layers[0].material_override = prev_override

    # 计算 lookdev_shaded.png 像素亮度标准差（防黑屏/纯色屏）
    img = bpy.data.images.load(str(shaded_path))
    px = list(img.pixels)
    lum = [0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2] for i in range(0, len(px), 4)]
    mean_l = sum(lum) / len(lum)
    std_l = math.sqrt(sum((v - mean_l) ** 2 for v in lum) / len(lum)) * 255.0
    bpy.data.images.remove(img)

    return {
        "lookdev_shaded": str(shaded_path),
        "closeup_head": head_closeup,
        "closeup_feet": feet_closeup,
        "clay_views": clay_paths,
        "luma_std_255": round(std_l, 2),
        "non_blank_ok": std_l > 2.0,
    }


def render_fast_workbench_geo(targets: list[bpy.types.Object], out_dir: Path) -> dict:
    """
    1 秒级 BLENDER_WORKBENCH 几何贴合快拍（MatCap + Cavity + 轮廓线）：
    在开 40 秒 Cycles 渲染之前，用 ~2.5 秒出齐前视、侧视、1:1 头部/帽檐/肩缝特写、1:1 脚底接地特写。
    """
    out_dir.mkdir(parents=True, exist_ok=True)
    if not targets:
        return {}

    deps = bpy.context.evaluated_depsgraph_get()
    pts: list[Vector] = []
    for o in targets:
        eo = o.evaluated_get(deps)
        pts.extend(o.matrix_world @ Vector(c) for c in eo.bound_box)
    min_z = min(p.z for p in pts)
    max_z = max(p.z for p in pts)
    height = max(0.25, max_z - min_z)
    center = Vector(
        (
            0.5 * (min(p.x for p in pts) + max(p.x for p in pts)),
            0.5 * (min(p.y for p in pts) + max(p.y for p in pts)),
            0.5 * (min_z + max_z),
        )
    )
    radius = max(0.35, max((p - center).length for p in pts))

    scene = bpy.context.scene
    prev_engine = scene.render.engine
    prev_rx, prev_ry = scene.render.resolution_x, scene.render.resolution_y
    prev_cam = scene.camera

    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "MATCAP"
    scene.display.shading.show_cavity = True
    scene.display.shading.show_object_outline = True
    scene.render.resolution_x = 640
    scene.render.resolution_y = 640
    scene.render.image_settings.file_format = "PNG"

    cam_data = bpy.data.cameras.new("BCC_FastGeoCam")
    cam_data.lens = 55.0
    cam_obj = bpy.data.objects.new("BCC_FastGeoCam", cam_data)
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj

    def snap(focus: Vector, dist: float, az_deg: float, el_deg: float, fname: str) -> str:
        az = math.radians(az_deg)
        el = math.radians(el_deg)
        cam_obj.location = focus + Vector(
            (dist * math.cos(el) * math.sin(az), -dist * math.cos(el) * math.cos(az), dist * math.sin(el))
        )
        cam_obj.rotation_euler = (focus - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
        p = out_dir / fname
        scene.render.filepath = str(p)
        bpy.ops.render.render(write_still=True)
        return str(p)

    head_pt = Vector((center.x, center.y, max_z - height * 0.14))
    feet_pt = Vector((center.x, center.y, min_z + height * 0.12))
    paths = {
        "geo_front": snap(center, radius * 3.3, 0.0, 6.0, "geo_front.png"),
        "geo_side": snap(center, radius * 3.3, 86.0, 6.0, "geo_side.png"),
        "geo_head_closeup": snap(head_pt, max(0.55, height * 0.44), 22.0, 4.0, "geo_head_closeup.png"),
        "geo_feet_closeup": snap(feet_pt, max(0.65, height * 0.50), 26.0, 10.0, "geo_feet_closeup.png"),
    }

    # 恢复原场景渲染设置
    scene.render.engine = prev_engine
    scene.render.resolution_x, scene.render.resolution_y = prev_rx, prev_ry
    scene.camera = prev_cam
    bpy.data.objects.remove(cam_obj, do_unlink=True)
    bpy.data.cameras.remove(cam_data)
    return paths


def main() -> int:
    args = parse_blender_args()
    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    report = audit_scene(args)
    targets = [
        o
        for o in bpy.data.objects
        if o.type == "MESH"
        and not o.hide_render
        and (not args.hero_prefix or o.name.startswith(args.hero_prefix))
    ]

    if args.fast_geo:
        report["fast_geo_renders"] = render_fast_workbench_geo(targets, out_dir)

    if args.render:
        report["renders"] = render_turntable_and_lookdev(targets, out_dir, args.samples)
        if report["renders"] and not report["renders"].get("non_blank_ok", True):
            report["passed"] = False
            report["critical_issues"].append(
                {
                    "code": "BLANK_RENDER",
                    "severity": "CRITICAL",
                    "detail": f"渲染图亮度标准差仅 {report['renders']['luma_std_255']} <= 2.0，疑似黑屏或纯色屏",
                }
            )

    if args.ref and Path(args.ref).exists():
        import cinema_kit as ck

        compare_src = None
        if report.get("renders", {}).get("lookdev_shaded"):
            compare_src = report["renders"]["lookdev_shaded"]
        elif report.get("fast_geo_renders", {}).get("geo_front"):
            compare_src = report["fast_geo_renders"]["geo_front"]
        if compare_src:
            cmp_path = ck.make_side_by_side_compare(args.ref, compare_src, out_dir / "compare_vs_ref.png")
            report["compare_vs_ref"] = str(cmp_path)

    report_path = out_dir / "lookdev_audit.json"
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("LOOKDEV_AUDIT_REPORT:", str(report_path))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["passed"] else 2


if __name__ == "__main__":
    sys.exit(main())
