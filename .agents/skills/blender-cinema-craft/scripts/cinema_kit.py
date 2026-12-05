#!/usr/bin/env python3
"""
cinema_kit.py — Blender 5.3 (Apple M4 / Cycles METAL) 电影级建模、着色、摄影与资产清洗工具模块
在 Blender Python 脚本中引入：
    import sys
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import cinema_kit as ck

已通过 Blender 5.3.0 单行探针实测验证：
  - Cycles METAL GPU + OpenImageDenoise + AgX 色彩管理
  - Blender 5.x 新版 Compositor (scene.compositing_node_group + NodeGroupOutput)
  - MPFB2 真人体生成与绑骨（严禁调用 read_factory_settings 卸载扩展）
  - Anti-Tiling 反平铺材质 + AO 缝隙积灰 + Z 轴墙脚泥水渐变 + 真几何置换
  - 硬表面 Edge Wear 装甲磨损 + 皮肤真实 SSS 节点
  - Geometry Nodes 地面接触过渡物散射（消除 90° 硬插穿帮）
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import Iterable

import bpy
from mathutils import Vector


def clear_scene_objects() -> None:
    """安全清空当前场景物体与孤立数据块（严禁使用 read_factory_settings，以免卸载 MPFB2 等已启用扩展）"""
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col)
    for block_attr in ("meshes", "materials", "lights", "cameras", "curves", "armatures", "node_groups"):
        coll = getattr(bpy.data, block_attr, None)
        if coll is None:
            continue
        for item in list(coll):
            if item.users == 0:
                coll.remove(item)


def setup_cycles_metal(
    samples: int = 64,
    res_x: int = 1920,
    res_y: int = 1080,
    look: str = "AgX - Medium High Contrast",
    exposure: float = 0.0,
    use_denoising: bool = True,
    add_compositor_glare: bool = True,
) -> bpy.types.Scene:
    """配置 Cycles METAL GPU 渲染、AgX 电影色彩管理与 Blender 5.3 合成器轻度辉光"""
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.02
    scene.cycles.use_denoising = use_denoising
    scene.cycles.max_bounces = 8
    scene.cycles.diffuse_bounces = 4
    scene.cycles.glossy_bounces = 4
    scene.cycles.transmission_bounces = 6
    scene.cycles.volume_bounces = 1
    scene.cycles.sample_clamp_indirect = 10.0

    # 启用 Apple Silicon METAL 设备
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    devices = prefs.get_devices_for_type("METAL")
    gpu_ready = False
    for dev in devices:
        dev.use = dev.type == "METAL"
        if dev.type == "METAL":
            gpu_ready = True
    scene.cycles.device = "GPU" if gpu_ready else "CPU"

    # 分辨率与色彩管理
    scene.render.resolution_x = res_x
    scene.render.resolution_y = res_y
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = look
    except Exception:
        scene.view_settings.look = "None"
    scene.view_settings.exposure = exposure

    # Blender 5.3 Compositor (compositing_node_group + NodeGroupOutput)
    if add_compositor_glare:
        nt = bpy.data.node_groups.new("BCC_Compositor", "CompositorNodeTree")
        scene.compositing_node_group = nt
        nt.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        rl = nt.nodes.new("CompositorNodeRLayers")
        gl = nt.nodes.new("CompositorNodeGlare")
        out = nt.nodes.new("NodeGroupOutput")
        rl.location = (-300, 0)
        gl.location = (0, 0)
        out.location = (300, 0)

        # 轻度电影雾化高光（不刺眼、不泛塑料白雾）
        if "Type" in gl.inputs:
            try:
                gl.inputs["Type"].default_value = "Fog Glow"
            except Exception:
                pass
        if "Threshold" in gl.inputs:
            gl.inputs["Threshold"].default_value = 1.6
        if "Strength" in gl.inputs:
            gl.inputs["Strength"].default_value = 0.22
        if "Size" in gl.inputs:
            gl.inputs["Size"].default_value = 0.65

        nt.links.new(rl.outputs["Image"], gl.inputs["Image"])
        nt.links.new(gl.outputs["Image"], out.inputs["Image"])

    return scene


def setup_physical_sky(
    sun_elevation_deg: float = 22.0,
    sun_rotation_deg: float = 35.0,
    air_density: float = 1.3,
    dust_density: float = 1.8,
    strength: float = 0.7,
    hdri_path: str | None = None,
) -> bpy.types.World:
    """建立物理 HDRI 或 Nishita 真实大气天空（禁止默认单色灰底世界光）"""
    scene = bpy.context.scene
    world = scene.world or bpy.data.worlds.new("BCC_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    if hdri_path and Path(hdri_path).exists():
        tex_coord = nt.nodes.new("ShaderNodeTexCoord")
        mapping = nt.nodes.new("ShaderNodeMapping")
        mapping.inputs["Rotation"].default_value = (0.0, 0.0, math.radians(sun_rotation_deg))
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(hdri_path), check_existing=True)
        nt.links.new(tex_coord.outputs["Generated"], mapping.inputs["Vector"])
        nt.links.new(mapping.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        sky = nt.nodes.new("ShaderNodeTexSky")
        # Blender 5.x 将 NISHITA 升级为 MULTIPLE_SCATTERING（向后兼容降级到 SINGLE_SCATTERING/NISHITA）
        for candidate in ("MULTIPLE_SCATTERING", "SINGLE_SCATTERING", "NISHITA"):
            try:
                sky.sky_type = candidate
                break
            except TypeError:
                continue
        if hasattr(sky, "sun_disc"):
            sky.sun_disc = True
        sky.sun_elevation = math.radians(sun_elevation_deg)
        sky.sun_rotation = math.radians(sun_rotation_deg)
        if hasattr(sky, "air_density"):
            sky.air_density = air_density
        if hasattr(sky, "dust_density"):
            sky.dust_density = dust_density
        nt.links.new(sky.outputs["Color"], bg.inputs["Color"])

    return world


def _find_tex_file(tex_dir: Path, keywords: Iterable[str]) -> Path | None:
    """在贴图目录中模糊匹配对应通道贴图文件"""
    if not tex_dir.exists():
        return None
    exts = {".jpg", ".jpeg", ".png", ".exr", ".tif", ".tiff", ".webp"}
    files = [p for p in sorted(tex_dir.iterdir()) if p.is_file() and p.suffix.lower() in exts]
    for kw in keywords:
        k = kw.lower()
        for f in files:
            if k in f.stem.lower():
                return f
    return None


def make_anti_tiling_pbr(
    name: str,
    tex_dir: str | Path,
    uv_scale: float = 1.0,
    box_blend: float = 0.25,
    macro_variation: float = 0.35,
    ao_grime: float = 0.45,
    z_mud_height: float = 0.9,
    z_mud_strength: float = 0.55,
    bump_strength: float = 0.45,
    displacement_scale: float = 0.03,
    rough_bias: float = 0.0,
) -> bpy.types.Material:
    """
    构建电影级 Anti-Tiling 反平铺 + 三层做旧 PBR 材质：
      1. Object 坐标 Box 投影 + 大尺度 Voronoi/Noise UV 扰动打破砖石网格周期感；
      2. Ambient Occlusion 缝隙压暗积灰 + 世界 Z 轴墙脚潮湿泥垢渐变；
      3. Roughness 非均匀磨损变化 + Normal/True Displacement 真几何凹凸。
    """
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    tdir = Path(tex_dir)
    diff_path = _find_tex_file(tdir, ["diff", "color", "albedo", "basecolor"])
    rough_path = _find_tex_file(tdir, ["rough"])
    nor_path = _find_tex_file(tdir, ["nor_gl", "normalgl", "normal", "nor"])
    disp_path = _find_tex_file(tdir, ["disp", "height", "bump"])

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    # 坐标与反平铺微扰：使用 Object 坐标 + 低频噪声偏移 UV，消除大面墙体重复方格
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    anti_noise = nt.nodes.new("ShaderNodeTexNoise")
    anti_noise.inputs["Scale"].default_value = 0.45
    anti_noise.inputs["Detail"].default_value = 3.0
    nt.links.new(tc.outputs["Object"], anti_noise.inputs["Vector"])

    # 仅在宏尺度叠加极小 UV 扭曲（0.08），保留砖缝直线同时打散重复感
    vec_mix = nt.nodes.new("ShaderNodeMix")
    vec_mix.data_type = "VECTOR"
    vec_mix.inputs["Factor"].default_value = 0.04
    nt.links.new(mp.outputs["Vector"], vec_mix.inputs["A"])
    nt.links.new(anti_noise.outputs["Color"], vec_mix.inputs["B"])
    uv_vec = vec_mix.outputs["Result"]

    # 1. Base Color（漫反射 + 大尺度色差 + AO 积灰 + Z 轴墙脚泥水渐变）
    if diff_path:
        tex_diff = nt.nodes.new("ShaderNodeTexImage")
        tex_diff.image = bpy.data.images.load(str(diff_path), check_existing=True)
        tex_diff.projection = "BOX"
        tex_diff.projection_blend = box_blend
        nt.links.new(uv_vec, tex_diff.inputs["Vector"])
        color_socket = tex_diff.outputs["Color"]
    else:
        # 兜底程序化噪声基色（绝不输出死纯色）
        proc = nt.nodes.new("ShaderNodeTexNoise")
        proc.inputs["Scale"].default_value = 6.0 * uv_scale
        proc.inputs["Detail"].default_value = 8.0
        proc.inputs["Roughness"].default_value = 0.65
        nt.links.new(uv_vec, proc.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].color = (0.14, 0.13, 0.11, 1.0)
        ramp.color_ramp.elements[1].color = (0.28, 0.25, 0.21, 1.0)
        nt.links.new(proc.outputs["Fac"], ramp.inputs["Fac"])
        color_socket = ramp.outputs["Color"]

    # 大尺度污渍明暗破重复
    macro_noise = nt.nodes.new("ShaderNodeTexNoise")
    macro_noise.inputs["Scale"].default_value = 0.22
    macro_noise.inputs["Detail"].default_value = 6.0
    macro_noise.inputs["Roughness"].default_value = 0.6
    nt.links.new(tc.outputs["Object"], macro_noise.inputs["Vector"])

    macro_ramp = nt.nodes.new("ShaderNodeValToRGB")
    macro_ramp.color_ramp.elements[0].position = 0.30
    macro_ramp.color_ramp.elements[0].color = (0.55, 0.52, 0.48, 1.0)
    macro_ramp.color_ramp.elements[1].position = 0.72
    macro_ramp.color_ramp.elements[1].color = (1.05, 1.02, 0.98, 1.0)
    nt.links.new(macro_noise.outputs["Fac"], macro_ramp.inputs["Fac"])

    mix_macro = nt.nodes.new("ShaderNodeMix")
    mix_macro.data_type = "RGBA"
    mix_macro.blend_type = "MULTIPLY"
    mix_macro.inputs["Factor"].default_value = macro_variation
    nt.links.new(color_socket, mix_macro.inputs["A"])
    nt.links.new(macro_ramp.outputs["Color"], mix_macro.inputs["B"])

    # AO 缝隙积灰
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = 0.65
    ao_ramp = nt.nodes.new("ShaderNodeValToRGB")
    ao_ramp.color_ramp.elements[0].position = 0.25
    ao_ramp.color_ramp.elements[0].color = (0.22, 0.20, 0.17, 1.0)
    ao_ramp.color_ramp.elements[1].position = 0.85
    ao_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(ao.outputs["AO"], ao_ramp.inputs["Fac"])

    mix_ao = nt.nodes.new("ShaderNodeMix")
    mix_ao.data_type = "RGBA"
    mix_ao.blend_type = "MULTIPLY"
    mix_ao.inputs["Factor"].default_value = ao_grime
    nt.links.new(mix_macro.outputs["Result"], mix_ao.inputs["A"])
    nt.links.new(ao_ramp.outputs["Color"], mix_ao.inputs["B"])

    # Z 轴墙脚潮湿泥垢渐变（消除墙底硬插生硬感）
    geom = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geom.outputs["Position"], sep.inputs["Vector"])

    z_map = nt.nodes.new("ShaderNodeMapRange")
    z_map.clamp = True
    z_map.inputs["From Min"].default_value = 0.0
    z_map.inputs["From Max"].default_value = max(0.05, z_mud_height)
    z_map.inputs["To Min"].default_value = z_mud_strength
    z_map.inputs["To Max"].default_value = 0.0
    nt.links.new(sep.outputs["Z"], z_map.inputs["Value"])

    # 用噪声把 Z 高度边缘打毛，避免形成水平一刀切黑线
    mud_mul = nt.nodes.new("ShaderNodeMath")
    mud_mul.operation = "MULTIPLY"
    nt.links.new(z_map.outputs["Result"], mud_mul.inputs[0])
    nt.links.new(macro_noise.outputs["Fac"], mud_mul.inputs[1])

    mix_mud = nt.nodes.new("ShaderNodeMix")
    mix_mud.data_type = "RGBA"
    mix_mud.blend_type = "MIX"
    nt.links.new(mud_mul.outputs["Value"], mix_mud.inputs["Factor"])
    nt.links.new(mix_ao.outputs["Result"], mix_mud.inputs["A"])
    mix_mud.inputs["B"].default_value = (0.045, 0.038, 0.030, 1.0)
    nt.links.new(mix_mud.outputs["Result"], bsdf.inputs["Base Color"])

    # 2. Roughness（贴图 + 偏置 + 墙脚潮湿降粗糙）
    if rough_path:
        tex_r = nt.nodes.new("ShaderNodeTexImage")
        tex_r.image = bpy.data.images.load(str(rough_path), check_existing=True)
        tex_r.image.colorspace_settings.name = "Non-Color"
        tex_r.projection = "BOX"
        tex_r.projection_blend = box_blend
        nt.links.new(uv_vec, tex_r.inputs["Vector"])
        r_src = tex_r.outputs["Color"]
    else:
        r_map = nt.nodes.new("ShaderNodeMapRange")
        r_map.inputs["To Min"].default_value = 0.55
        r_map.inputs["To Max"].default_value = 0.90
        nt.links.new(macro_noise.outputs["Fac"], r_map.inputs["Value"])
        r_src = r_map.outputs["Result"]

    r_add = nt.nodes.new("ShaderNodeMath")
    r_add.operation = "ADD"
    r_add.use_clamp = True
    nt.links.new(r_src, r_add.inputs[0])
    r_add.inputs[1].default_value = rough_bias
    nt.links.new(r_add.outputs["Value"], bsdf.inputs["Roughness"])

    # 3. Normal & True Displacement
    if nor_path:
        tex_n = nt.nodes.new("ShaderNodeTexImage")
        tex_n.image = bpy.data.images.load(str(nor_path), check_existing=True)
        tex_n.image.colorspace_settings.name = "Non-Color"
        tex_n.projection = "BOX"
        tex_n.projection_blend = box_blend
        nt.links.new(uv_vec, tex_n.inputs["Vector"])
        n_map = nt.nodes.new("ShaderNodeNormalMap")
        n_map.inputs["Strength"].default_value = bump_strength
        nt.links.new(tex_n.outputs["Color"], n_map.inputs["Color"])
        nt.links.new(n_map.outputs["Normal"], bsdf.inputs["Normal"])

    if disp_path and displacement_scale > 0.0:
        tex_d = nt.nodes.new("ShaderNodeTexImage")
        tex_d.image = bpy.data.images.load(str(disp_path), check_existing=True)
        tex_d.image.colorspace_settings.name = "Non-Color"
        tex_d.projection = "BOX"
        tex_d.projection_blend = box_blend
        nt.links.new(uv_vec, tex_d.inputs["Vector"])
        disp = nt.nodes.new("ShaderNodeDisplacement")
        disp.inputs["Scale"].default_value = displacement_scale
        disp.inputs["Midlevel"].default_value = 0.5
        nt.links.new(tex_d.outputs["Color"], disp.inputs["Height"])
        nt.links.new(disp.outputs["Displacement"], out.inputs["Displacement"])
        mat.displacement_method = "BOTH"

    return mat


def list_local_pbr(keyword: str = "") -> list[dict]:
    """查询本地离线 2K CC0 写实 PBR 材质库（默认 $BLENDER_ASSET_LIBRARY/materials/manifest.json）"""
    import json

    mpath = Path(os.environ.get("BLENDER_ASSET_LIBRARY", str(Path.home() / "Blender_Asset_Library"))) / "materials" / "manifest.json"
    if not mpath.exists():
        return []
    entries = json.loads(mpath.read_text(encoding="utf-8"))
    kw = keyword.strip().lower()
    if not kw:
        return entries
    return [
        e
        for e in entries
        if kw in e["id"].lower() or kw in e.get("label", "").lower() or kw in e.get("category", "").lower()
    ]


def load_local_pbr(query_or_id: str, mat_name: str | None = None, **kwargs) -> bpy.types.Material:
    """一键从本地离线 2K CC0 写实材质库按 ID/中文标签加载 Anti-Tiling + AO 做旧 PBR 材质"""
    hits = list_local_pbr(query_or_id)
    if not hits:
        raise FileNotFoundError(f"本地材质库未匹配到: {query_or_id!r}")
    # 优先精确匹配 id，否则取首条模糊命中
    chosen = next((h for h in hits if h["id"].lower() == query_or_id.strip().lower()), hits[0])
    return make_anti_tiling_pbr(mat_name or f"Mat_{chosen['id']}", chosen["path"], **kwargs)


def make_edge_wear_metal(
    name: str,
    paint_color: tuple[float, float, float] = (0.11, 0.12, 0.08),
    bare_metal: tuple[float, float, float] = (0.42, 0.43, 0.45),
    paint_rough: float = 0.58,
    metal_rough: float = 0.28,
    wear_strength: float = 0.65,
) -> bpy.types.Material:
    """硬表面漆面磨损 + 边缘露金属 + 缝隙油泥着色器（适合载具、装甲、工业机械）"""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    geom = nt.nodes.new("ShaderNodeNewGeometry")
    tc = nt.nodes.new("ShaderNodeTexCoord")

    # Pointiness 边缘磨漆遮罩 + 高频刮痕噪声
    scratch = nt.nodes.new("ShaderNodeTexNoise")
    scratch.inputs["Scale"].default_value = 18.0
    scratch.inputs["Detail"].default_value = 10.0
    scratch.inputs["Roughness"].default_value = 0.72
    nt.links.new(tc.outputs["Object"], scratch.inputs["Vector"])

    edge_ramp = nt.nodes.new("ShaderNodeValToRGB")
    edge_ramp.color_ramp.elements[0].position = 0.51
    edge_ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    edge_ramp.color_ramp.elements[1].position = 0.58
    edge_ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    nt.links.new(geom.outputs["Pointiness"], edge_ramp.inputs["Fac"])

    wear_mul = nt.nodes.new("ShaderNodeMath")
    wear_mul.operation = "MULTIPLY"
    wear_mul.use_clamp = True
    nt.links.new(edge_ramp.outputs["Color"], wear_mul.inputs[0])
    nt.links.new(scratch.outputs["Fac"], wear_mul.inputs[1])

    wear_scale = nt.nodes.new("ShaderNodeMath")
    wear_scale.operation = "MULTIPLY"
    wear_scale.use_clamp = True
    nt.links.new(wear_mul.outputs["Value"], wear_scale.inputs[0])
    wear_scale.inputs[1].default_value = wear_strength * 2.0

    # AO 缝隙油污压暗
    ao = nt.nodes.new("ShaderNodeAmbientOcclusion")
    ao.samples = 16
    ao.inputs["Distance"].default_value = 0.35

    col_mix = nt.nodes.new("ShaderNodeMix")
    col_mix.data_type = "RGBA"
    nt.links.new(wear_scale.outputs["Value"], col_mix.inputs["Factor"])
    col_mix.inputs["A"].default_value = (*paint_color, 1.0)
    col_mix.inputs["B"].default_value = (*bare_metal, 1.0)

    ao_mix = nt.nodes.new("ShaderNodeMix")
    ao_mix.data_type = "RGBA"
    ao_mix.blend_type = "MULTIPLY"
    ao_mix.inputs["Factor"].default_value = 0.55
    nt.links.new(col_mix.outputs["Result"], ao_mix.inputs["A"])
    nt.links.new(ao.outputs["Color"], ao_mix.inputs["B"])
    nt.links.new(ao_mix.outputs["Result"], bsdf.inputs["Base Color"])

    # Metallic & Roughness 随磨漆区域同步切换
    nt.links.new(wear_scale.outputs["Value"], bsdf.inputs["Metallic"])

    r_mix = nt.nodes.new("ShaderNodeMapRange")
    r_mix.clamp = True
    r_mix.inputs["From Min"].default_value = 0.0
    r_mix.inputs["From Max"].default_value = 1.0
    r_mix.inputs["To Min"].default_value = paint_rough
    r_mix.inputs["To Max"].default_value = metal_rough
    nt.links.new(wear_scale.outputs["Value"], r_mix.inputs["Value"])
    nt.links.new(r_mix.outputs["Result"], bsdf.inputs["Roughness"])

    # 微观橘皮/铸造金属凹凸
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.14
    bump.inputs["Distance"].default_value = 0.004
    nt.links.new(scratch.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def make_sss_skin(
    name: str = "BCC_SSS_Skin",
    base_tone: tuple[float, float, float] = (0.48, 0.31, 0.23),
    roughness: float = 0.46,
    sss_weight: float = 0.35,
    sss_scale: float = 0.012,
) -> bpy.types.Material:
    """Cycles 真实皮肤着色器（Subsurface Scattering + 毛孔微凹凸 + 油光 Roughness 变化）"""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = nt.nodes.new("ShaderNodeTexCoord")
    pores = nt.nodes.new("ShaderNodeTexNoise")
    pores.inputs["Scale"].default_value = 180.0
    pores.inputs["Detail"].default_value = 8.0
    nt.links.new(tc.outputs["Object"], pores.inputs["Vector"])

    # 肤色微斑变化，避免像塑料假人
    var_mix = nt.nodes.new("ShaderNodeMix")
    var_mix.data_type = "RGBA"
    var_mix.inputs["Factor"].default_value = 0.12
    var_mix.inputs["A"].default_value = (*base_tone, 1.0)
    var_mix.inputs["B"].default_value = (base_tone[0] * 0.82, base_tone[1] * 0.72, base_tone[2] * 0.68, 1.0)
    nt.links.new(var_mix.outputs["Result"], bsdf.inputs["Base Color"])

    bsdf.inputs["Subsurface Weight"].default_value = sss_weight
    bsdf.inputs["Subsurface Scale"].default_value = sss_scale
    bsdf.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.20)
    bsdf.inputs["Specular IOR Level"].default_value = 0.42

    r_map = nt.nodes.new("ShaderNodeMapRange")
    r_map.inputs["To Min"].default_value = max(0.25, roughness - 0.10)
    r_map.inputs["To Max"].default_value = min(0.75, roughness + 0.10)
    nt.links.new(pores.outputs["Fac"], r_map.inputs["Value"])
    nt.links.new(r_map.outputs["Result"], bsdf.inputs["Roughness"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06
    bump.inputs["Distance"].default_value = 0.0015
    nt.links.new(pores.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def apply_smooth_and_weighted_normals(obj: bpy.types.Object, angle_deg: float = 35.0, weighted_normal: bool = True) -> None:
    """对网格启用平滑着色 + Blender 5.3 自动平滑（避免 8 边形硬棱面塑料感）"""
    if obj.type != "MESH" or obj.data is None:
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    try:
        bpy.ops.object.shade_auto_smooth(angle=math.radians(angle_deg))
    except Exception:
        pass
    if weighted_normal and "WeightedNormal" not in obj.modifiers:
        wn = obj.modifiers.new("WeightedNormal", "WEIGHTED_NORMAL")
        wn.keep_sharp = True
    obj.select_set(False)


def normalize_and_clean_mesh(
    objs: list[bpy.types.Object],
    target_height: float | None = None,
    weld_dist: float = 0.0005,
    auto_smooth_deg: float = 35.0,
) -> list[bpy.types.Object]:
    """清洗外部导入的高模（AI 生成 GLB / Sketchfab）：焊接重顶点、应用缩放、平滑法线、底部归零 Z=0"""
    meshes = [o for o in objs if o.type == "MESH"]
    if not meshes:
        return objs

    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        m.select_set(True)
        bpy.context.view_layer.objects.active = m
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        if weld_dist > 0 and "BCC_Weld" not in m.modifiers:
            w = m.modifiers.new("BCC_Weld", "WELD")
            w.merge_threshold = weld_dist
            bpy.ops.object.modifier_apply(modifier=w.name)
        apply_smooth_and_weighted_normals(m, angle_deg=auto_smooth_deg, weighted_normal=False)
        m.select_set(False)

    # 计算整体世界包围盒
    deps = bpy.context.evaluated_depsgraph_get()
    all_pts: list[Vector] = []
    for m in meshes:
        em = m.evaluated_get(deps)
        all_pts.extend(m.matrix_world @ Vector(corner) for corner in em.bound_box)

    if not all_pts:
        return objs
    min_x = min(p.x for p in all_pts)
    max_x = max(p.x for p in all_pts)
    min_y = min(p.y for p in all_pts)
    max_y = max(p.y for p in all_pts)
    min_z = min(p.z for p in all_pts)
    max_z = max(p.z for p in all_pts)

    cur_h = max_z - min_z
    cx = 0.5 * (min_x + max_x)
    cy = 0.5 * (min_y + max_y)
    scale_factor = (target_height / cur_h) if (target_height and cur_h > 1e-4) else 1.0

    roots = [o for o in objs if o.parent is None]
    for r in roots:
        r.location.x = (r.location.x - cx) * scale_factor
        r.location.y = (r.location.y - cy) * scale_factor
        r.location.z = (r.location.z - min_z) * scale_factor
        r.scale = (r.scale.x * scale_factor, r.scale.y * scale_factor, r.scale.z * scale_factor)

    return objs


def import_and_clean_glb(glb_path: str | Path, target_height: float | None = None) -> list[bpy.types.Object]:
    """导入 .glb/.gltf 并自动执行拓扑与尺寸归一化清洗"""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    imported = [o for o in bpy.data.objects if o not in before]
    return normalize_and_clean_mesh(imported, target_height=target_height)


def create_mpfb_human(
    name: str = "Hero_Human",
    with_rig: bool = True,
    skin_tone: tuple[float, float, float] = (0.48, 0.31, 0.23),
) -> tuple[bpy.types.Object, bpy.types.Object | None]:
    """使用官方 MPFB2 扩展生成 18,486 面真实解剖人体并可选挂接标准骨骼（禁用圆锥/圆柱拼人）"""
    before = set(bpy.data.objects)
    bpy.ops.mpfb.create_human()
    created = [o for o in bpy.data.objects if o not in before]
    human = next((o for o in created if o.type == "MESH"), None)
    if human is None:
        raise RuntimeError("MPFB2 未生成人体网格，请检查 mpfb 扩展是否启用")
    human.name = name

    rig = None
    if with_rig:
        bpy.ops.object.select_all(action="DESELECT")
        human.select_set(True)
        bpy.context.view_layer.objects.active = human
        before_rig = set(bpy.data.objects)
        bpy.ops.mpfb.add_standard_rig()
        rig = next((o for o in bpy.data.objects if o not in before_rig and o.type == "ARMATURE"), None)
        if rig:
            rig.name = f"{name}_Rig"

    # 挂接基础 SSS 皮肤材质，避免默认素白塑胶观感
    if not human.data.materials:
        human.data.materials.append(make_sss_skin(f"{name}_SkinMat", base_tone=skin_tone))
    for p in human.data.polygons:
        p.use_smooth = True
    return human, rig


def bind_mesh_to_single_bone(obj: bpy.types.Object, rig: bpy.types.Object, bone_name: str) -> None:
    """用 ARMATURE 修改器 + 权重 1.0 顶点组把帽子/眼球/眼镜绑定到单骨骼（消除 parent_type='BONE' 骨尾偏移）"""
    obj.parent = rig
    vg = obj.vertex_groups.get(bone_name) or obj.vertex_groups.new(name=bone_name)
    vg.add(list(range(len(obj.data.vertices))), 1.0, "REPLACE")
    arm = obj.modifiers.new("BCC_Armature", "ARMATURE")
    arm.object = rig


def attach_by_vertex_parent(
    acc_obj: bpy.types.Object,
    host_mesh: bpy.types.Object,
    anchor_world: Vector | tuple[float, float, float] | None = None,
    z_offset: float = 0.0,
) -> tuple[int, int, int]:
    """
    三顶点三角面父子吸附（VERTEX_3）：将帽子/头盔/眼镜直接锁死在宿主真实网格（如颅顶）的 3 个最近顶点上。
    无论角色身高 Shape Key 如何变化或转头低头，附属件均随真实头皮三角面刚性贴合，彻底告别算坐标偏移。
    """
    mask_mods = [m for m in host_mesh.modifiers if m.type == "MASK"]
    for mm in mask_mods:
        mm.show_viewport = False
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    eval_obj = host_mesh.evaluated_get(deps)
    eval_mesh = eval_obj.to_mesh()
    mw = eval_obj.matrix_world

    helper_vg = host_mesh.vertex_groups.get("HelperGeometry")
    helper_idx = helper_vg.index if helper_vg else -1

    # 仅在真实表皮顶点（剔除 HelperGeometry）中找距离锚点最近的 3 个非共线顶点
    real_verts: list[tuple[int, Vector]] = []
    for v in host_mesh.data.vertices:
        if v.index >= len(eval_mesh.vertices):
            continue
        if helper_idx >= 0 and any(g.group == helper_idx and g.weight > 0.5 for g in v.groups):
            continue
        real_verts.append((v.index, mw @ eval_mesh.vertices[v.index].co))
    eval_obj.to_mesh_clear()
    for mm in mask_mods:
        mm.show_viewport = True

    if len(real_verts) < 3:
        raise RuntimeError(f"宿主网格 {host_mesh.name} 有效顶点数不足 3 个，无法建立 VERTEX_3 吸附")

    if anchor_world is None:
        # 默认自动锚定宿主最高颅顶点
        top_v = max(real_verts, key=lambda item: item[1].z)
        target_pt = top_v[1]
    else:
        target_pt = Vector(anchor_world)

    real_verts.sort(key=lambda item: (item[1] - target_pt).length)
    v0_idx, v0_co = real_verts[0]
    v1_idx, v1_co = real_verts[1]
    # 第 3 个点避开与前两点共线，保证法线旋转稳定
    v2_idx, v2_co = real_verts[2]
    for cand_idx, cand_co in real_verts[2:30]:
        if (v1_co - v0_co).cross(cand_co - v0_co).length > 1e-6:
            v2_idx, v2_co = cand_idx, cand_co
            break

    tri_center = (v0_co + v1_co + v2_co) / 3.0
    desired_world = acc_obj.matrix_world.copy()
    if z_offset != 0.0:
        desired_world.translation = tri_center + Vector((0.0, 0.0, z_offset))

    acc_obj.parent = host_mesh
    acc_obj.parent_type = "VERTEX_3"
    acc_obj.parent_vertices = (v0_idx, v1_idx, v2_idx)
    bpy.context.view_layer.update()
    # 写入精确的 matrix_parent_inverse 保持目标世界位置零跳变
    acc_obj.matrix_parent_inverse = (acc_obj.parent.matrix_world).inverted() @ acc_obj.matrix_world
    acc_obj.matrix_world = desired_world
    bpy.context.view_layer.update()
    return (v0_idx, v1_idx, v2_idx)


def add_eye_look_at(
    rig: bpy.types.Object,
    target_world_pos: Vector | tuple[float, float, float],
    target_name: str = "Hero_EyeLookAt",
    influence: float = 0.85,
) -> bpy.types.Object:
    """给 MPFB2 角色左右眼球骨骼（eye.L / eye.R）挂载统一视线焦点（TRACK_TO +Y），彻底消除双目无神假人感"""
    target = bpy.data.objects.get(target_name) or bpy.data.objects.new(target_name, None)
    if target.name not in bpy.context.scene.collection.objects:
        bpy.context.scene.collection.objects.link(target)
    target.location = Vector(target_world_pos)
    target.empty_display_size = 0.08

    for bname in ("eye.L", "eye.R"):
        pb = rig.pose.bones.get(bname)
        if pb is None:
            continue
        for c in list(pb.constraints):
            if c.name == "BCC_EyeTrackTo":
                pb.constraints.remove(c)
        con = pb.constraints.new("TRACK_TO")
        con.name = "BCC_EyeTrackTo"
        con.target = target
        con.track_axis = "TRACK_Y"
        con.up_axis = "UP_Z"
        con.influence = influence
    bpy.context.view_layer.update()
    return target


def list_bvh_poses(keyword: str = "") -> list[dict]:
    """查询本机 CC0 真实人体 BVH 姿态/动作库（优先读 Studio manifest，兼容扫描 MPFB2 poses 目录）"""
    import json

    manifest_path = Path(os.environ.get("BLENDER_ASSET_LIBRARY", str(Path.home() / "Blender_Asset_Library"))) / "bvh" / "manifest.json"
    entries: list[dict] = []
    if manifest_path.exists():
        entries = json.loads(manifest_path.read_text(encoding="utf-8"))
    else:
        mh_poses = Path(bpy.utils.user_resource("EXTENSIONS")) / ".user" / "blender_org" / "mpfb" / "data" / "poses"
        if mh_poses.exists():
            entries = [{"name": p.stem, "path": str(p), "category": "poses"} for p in sorted(mh_poses.rglob("*.bvh"))]
    kw = keyword.strip().lower()
    if not kw:
        return entries
    return [e for e in entries if kw in e["name"].lower() or kw in e.get("category", "").lower()]


def apply_bvh_pose(
    rig: bpy.types.Object,
    pose_query_or_path: str | Path,
    frame: int = 1,
    auto_ground_z: float | None = 0.0,
) -> str:
    """一键从本地 CC0 BVH 库按关键词或路径给 MPFB2 骨骼套真实人体动捕姿态，并自动修正脚底落地 Z 高度"""
    from bl_ext.blender_org.mpfb.services.animationservice import AnimationService

    p = Path(pose_query_or_path)
    if not p.exists():
        hits = list_bvh_poses(str(pose_query_or_path))
        if not hits:
            raise FileNotFoundError(f"本地 BVH 库未匹配到姿态: {pose_query_or_path!r}")
        p = Path(hits[0]["path"])

    AnimationService.import_bvh_file_as_pose(rig, str(p))
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()

    # 不同 BVH 动捕原点高度略有差异，按变形后真实脚底自动对齐目标地面 Z（防悬空或陷地）
    if auto_ground_z is not None:
        child_meshes = [o for o in bpy.data.objects if o.type == "MESH" and o.parent == rig]
        if child_meshes:
            min_z = min(get_evaluated_bounds(m)[0].z for m in child_meshes)
            rig.location.z += auto_ground_z - min_z
            bpy.context.view_layer.update()
    return str(p)


def make_side_by_side_compare(
    ref_image_path: str | Path,
    render_image_path: str | Path,
    out_path: str | Path,
) -> Path:
    """将参考基准图与当前渲染图等高拼接为左右 1:1 对比图（兼容系统 Pillow 与 Blender 内置 bpy+numpy）"""
    out_p = Path(out_path)
    out_p.parent.mkdir(parents=True, exist_ok=True)
    divider = 6

    try:
        from PIL import Image

        ref_im = Image.open(ref_image_path).convert("RGB")
        ren_im = Image.open(render_image_path).convert("RGB")
        target_h = min(max(ref_im.height, ren_im.height), 1080)
        ref_w = int(round(ref_im.width * (target_h / ref_im.height)))
        ren_w = int(round(ren_im.width * (target_h / ren_im.height)))
        ref_im = ref_im.resize((ref_w, target_h), Image.Resampling.LANCZOS)
        ren_im = ren_im.resize((ren_w, target_h), Image.Resampling.LANCZOS)
        canvas = Image.new("RGB", (ref_w + divider + ren_w, target_h), (24, 24, 24))
        canvas.paste(ref_im, (0, 0))
        canvas.paste(ren_im, (ref_w + divider, 0))
        canvas.save(out_p)
        return out_p
    except ImportError:
        import numpy as np

        im_ref = bpy.data.images.load(str(ref_image_path), check_existing=False)
        im_ren = bpy.data.images.load(str(render_image_path), check_existing=False)
        try:
            target_h = min(max(im_ref.size[1], im_ren.size[1]), 1080)
            ref_w = max(1, int(round(im_ref.size[0] * (target_h / max(1, im_ref.size[1])))))
            ren_w = max(1, int(round(im_ren.size[0] * (target_h / max(1, im_ren.size[1])))))
            im_ref.scale(ref_w, target_h)
            im_ren.scale(ren_w, target_h)
            a = np.array(im_ref.pixels[:], dtype=np.float32).reshape((target_h, ref_w, 4))
            b = np.array(im_ren.pixels[:], dtype=np.float32).reshape((target_h, ren_w, 4))
            div = np.full((target_h, divider, 4), [0.09, 0.09, 0.09, 1.0], dtype=np.float32)
            merged = np.concatenate([a, div, b], axis=1)
            out_img = bpy.data.images.new("BCC_Compare", width=merged.shape[1], height=target_h, alpha=False)
            out_img.pixels.foreach_set(merged.ravel())
            out_img.filepath_raw = str(out_p)
            out_img.file_format = "PNG"
            out_img.save()
            bpy.data.images.remove(out_img)
        finally:
            bpy.data.images.remove(im_ref)
            bpy.data.images.remove(im_ren)
        return out_p


def get_evaluated_bounds(obj: bpy.types.Object) -> tuple[Vector, Vector, Vector, Vector]:
    """
    获取应用了全部 Shape Key、Armature 姿势与修改器后的真实渲染态世界包围盒：
    返回 (min_v, max_v, center, dims)。严禁读取未变形的 obj.data.vertices 做空间对齐。
    """
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    eval_obj = obj.evaluated_get(deps)
    mesh = eval_obj.to_mesh()
    if not mesh.vertices:
        eval_obj.to_mesh_clear()
        z = Vector((0.0, 0.0, 0.0))
        return z, z, z, z
    mw = eval_obj.matrix_world
    pts = [mw @ v.co for v in mesh.vertices]
    eval_obj.to_mesh_clear()
    min_v = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    max_v = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return min_v, max_v, 0.5 * (min_v + max_v), max_v - min_v


def assert_grounded(
    obj: bpy.types.Object,
    support_z: float = 0.0,
    max_gap: float = 0.025,
    max_sink: float = 0.035,
) -> dict:
    """0.05 秒前置空间契约断言：验证物体真实底部与支撑面贴合，无悬空也无严重深陷"""
    min_v, max_v, _, _ = get_evaluated_bounds(obj)
    delta = min_v.z - support_z
    if delta > max_gap:
        raise AssertionError(
            f"[SPATIAL_FLOAT] {obj.name} 悬空 {delta*100:.1f}cm（底面 Z={min_v.z:.3f}m，支撑面 {support_z:.3f}m）"
        )
    if delta < -max_sink:
        raise AssertionError(
            f"[SPATIAL_SINK] {obj.name} 深陷地面 {-delta*100:.1f}cm（底面 Z={min_v.z:.3f}m，支撑面 {support_z:.3f}m）"
        )
    return {"object": obj.name, "min_z": round(min_v.z, 4), "max_z": round(max_v.z, 4), "gap_cm": round(delta * 100.0, 2)}


def assert_accessory_fit(
    acc_obj: bpy.types.Object,
    host_obj: bpy.types.Object,
    max_xy_offset: float = 0.04,
    min_z_overlap: float = 0.02,
) -> dict:
    """
    0.05 秒前置贴合契约断言：验证帽子/头盔/眼镜等附属件与宿主头顶存在足够真实包覆重叠，
    绝不出现“浮在头顶像小碟子”或“掉在胸口”。
    """
    acc_min, acc_max, acc_c, _ = get_evaluated_bounds(acc_obj)
    host_min, host_max, host_c, _ = get_evaluated_bounds(host_obj)
    xy_dist = math.hypot(acc_c.x - host_c.x, acc_c.y - host_c.y)
    # 帽底需低于宿主头顶至少 min_z_overlap，同时不能掉到胸口（低于头顶 28cm）
    overlap_below_top = host_max.z - acc_min.z
    if xy_dist > max_xy_offset:
        raise AssertionError(
            f"[ACCESSORY_DRIFT] {acc_obj.name} 相对 {host_obj.name} 水平偏心 {xy_dist*100:.1f}cm > {max_xy_offset*100:.1f}cm"
        )
    if overlap_below_top < min_z_overlap:
        raise AssertionError(
            f"[ACCESSORY_FLOATING] {acc_obj.name} 浮在头顶未包覆（仅深入头顶 {overlap_below_top*100:.1f}cm < {min_z_overlap*100:.1f}cm）"
        )
    if overlap_below_top > 0.28:
        raise AssertionError(
            f"[ACCESSORY_DROPPED] {acc_obj.name} 严重下沉（低于头顶 {overlap_below_top*100:.1f}cm，疑似读了未变形坐标）"
        )
    return {
        "accessory": acc_obj.name,
        "xy_offset_cm": round(xy_dist * 100.0, 2),
        "overlap_below_top_cm": round(overlap_below_top * 100.0, 2),
    }


def pose_relaxed_standing(rig: bpy.types.Object, head_yaw_deg: float = -12.0, head_pitch_deg: float = -3.0) -> None:
    """锁骨+上臂+前臂+手指协同自然站姿（锁骨联动下沉 8° 避免西装肩缝被大角度拧皱）"""
    from mathutils import Matrix

    def _rot(bname: str, axis: str, deg: float) -> None:
        pb = rig.pose.bones.get(bname)
        rb = rig.data.bones.get(bname)
        if pb is None or rb is None:
            return
        pb.rotation_mode = "QUATERNION"
        rot_w = Matrix.Rotation(math.radians(deg), 3, axis)
        bm = rb.matrix_local.to_3x3()
        pb.rotation_quaternion = pb.rotation_quaternion @ (bm.inverted() @ rot_w @ bm).to_quaternion()

    _rot("clavicle.L", "Y", 8.0)
    _rot("clavicle.R", "Y", -8.0)
    _rot("upperarm01.L", "Y", 32.0)
    _rot("upperarm01.R", "Y", -31.0)
    _rot("lowerarm01.L", "X", -12.0)
    _rot("lowerarm01.R", "X", -18.0)
    _rot("spine03", "Y", 2.0)
    _rot("neck01", "Z", head_yaw_deg * 0.4)
    _rot("head", "Z", head_yaw_deg * 0.6)
    _rot("head", "X", head_pitch_deg)
    for pb in rig.pose.bones:
        if "finger" in pb.name.lower() and any(k in pb.name for k in ("01", "02", "03")):
            pb.rotation_mode = "XYZ"
            pb.rotation_euler.x += math.radians(16.0)


def assemble_full_mpfb_character(
    name: str = "Hero_Human",
    macro_overrides: dict | None = None,
    skin_name: str = "middleage_asian_male",
    clothes_name: str | None = "toigo_male_suit_tie_and_jacket",
    hair_name: str | None = "short01",
    eyebrow_name: str | None = "eyebrow002",
    eyelash_name: str | None = "eyelashes01",
    add_eyes: bool = True,
    natural_pose: bool = True,
) -> dict:
    """
    Asset-First 一键装配完整电影级 MPFB2 角色：
    自动挂接本地已安装的官方 CC0 写实皮肤(ENHANCED_SSS)、高精眼球、眉毛、睫毛、发型、真实服装与自然站姿。
    """
    from bl_ext.blender_org.mpfb.services.humanservice import HumanService
    from bl_ext.blender_org.mpfb.services.targetservice import TargetService

    mh_root = Path(bpy.utils.user_resource("EXTENSIONS")) / ".user" / "blender_org" / "mpfb" / "data"
    macro = TargetService.get_default_macro_info_dict()
    if macro_overrides:
        macro.update(macro_overrides)

    human = HumanService.create_human(
        mask_helpers=True,
        detailed_helpers=True,
        extra_vertex_groups=True,
        feet_on_ground=True,
        scale=0.1,
        macro_detail_dict=macro,
    )
    human.name = f"{name}_Body"

    # 1. 写实皮肤贴图（ENHANCED_SSS）
    skin_dir = mh_root / "skins" / skin_name
    skin_mhmat = next(skin_dir.glob("*.mhmat"), None) if skin_dir.exists() else None
    if skin_mhmat:
        HumanService.set_character_skin(str(skin_mhmat), human, skin_type="ENHANCED_SSS")
    else:
        human.data.materials.append(make_sss_skin(f"{name}_SkinMat"))

    # 2. 标准骨骼
    rig = HumanService.add_builtin_rig(human, "default")
    rig.name = f"{name}_Rig"

    parts: dict[str, bpy.types.Object | None] = {"body": human, "rig": rig}

    def _equip(sub: str, folder: str | None, asset_type: str, key: str, subdiv: int = 1) -> None:
        if not folder:
            parts[key] = None
            return
        d = mh_root / sub / folder
        mhclo = next(d.glob("*.mhclo"), None) if d.exists() else next((mh_root / sub).rglob(f"*{folder}*.mhclo"), None)
        if mhclo is None:
            parts[key] = None
            return
        obj = HumanService.add_mhclo_asset(
            str(mhclo),
            human,
            asset_type=asset_type,
            subdiv_levels=subdiv,
            material_type="MAKESKIN",
            set_up_rigging=True,
            interpolate_weights=True,
        )
        obj.name = f"{name}_{key.capitalize()}"
        for p in obj.data.polygons:
            p.use_smooth = True
        parts[key] = obj

    if add_eyes:
        _equip("eyes", "high-poly", "Eyes", "eyes", subdiv=1)
    _equip("eyebrows", eyebrow_name, "Eyebrows", "eyebrows", subdiv=0)
    _equip("eyelashes", eyelash_name, "Eyelashes", "eyelashes", subdiv=0)
    _equip("hair", hair_name, "Hair", "hair", subdiv=0)
    _equip("clothes", clothes_name, "Clothes", "clothes", subdiv=1)

    for p in human.data.polygons:
        p.use_smooth = True
    if natural_pose:
        pose_relaxed_standing(rig)
    return parts


def create_mpfb_dressed_human(
    name: str = "Hero_Human",
    macro_overrides: dict | None = None,
    clothes_mhclo: str | Path | None = None,
    skin_tone: tuple[float, float, float] = (0.45, 0.29, 0.22),
) -> tuple[bpy.types.Object, bpy.types.Object, bpy.types.Object | None]:
    """向后兼容别名：推荐使用 assemble_full_mpfb_character() 一次性装配完整皮肤/眼球/眉睫/发型/服装"""
    res = assemble_full_mpfb_character(
        name=name,
        macro_overrides=macro_overrides,
        clothes_name=Path(clothes_mhclo).stem if clothes_mhclo else None,
        natural_pose=False,
    )
    return res["body"], res["rig"], res.get("clothes")


def add_ground_contact_scatter(
    ground_obj: bpy.types.Object,
    debris_collection: bpy.types.Collection,
    density: float = 6.0,
    min_scale: float = 0.45,
    max_scale: float = 1.35,
    seed: int = 42,
) -> bpy.types.Modifier:
    """用 Geometry Nodes 在地面自动随机散射碎石/落叶/瓦砾，破除建筑与地面 90° 硬插感"""
    mod = ground_obj.modifiers.new("BCC_ContactScatter", "NODES")
    ng = bpy.data.node_groups.new(f"GN_Scatter_{ground_obj.name}", "GeometryNodeTree")
    mod.node_group = ng
    ng.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")

    n_in = ng.nodes.new("NodeGroupInput")
    n_out = ng.nodes.new("NodeGroupOutput")
    n_dist = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
    n_dist.distribute_method = "POISSON"
    n_dist.inputs["Distance Min"].default_value = 0.22
    n_dist.inputs["Density Max"].default_value = density
    n_dist.inputs["Seed"].default_value = seed

    n_col = ng.nodes.new("GeometryNodeCollectionInfo")
    n_col.inputs["Collection"].default_value = debris_collection
    n_col.inputs["Separate Children"].default_value = True
    n_col.inputs["Reset Children"].default_value = True

    n_rot = ng.nodes.new("FunctionNodeRandomValue")
    n_rot.data_type = "FLOAT_VECTOR"
    n_rot.inputs["Min"].default_value = (-0.15, -0.15, 0.0)
    n_rot.inputs["Max"].default_value = (0.15, 0.15, math.tau)
    n_rot.inputs["Seed"].default_value = seed + 1

    n_scl = ng.nodes.new("FunctionNodeRandomValue")
    n_scl.data_type = "FLOAT"
    n_scl.inputs["Min"].default_value = min_scale
    n_scl.inputs["Max"].default_value = max_scale
    n_scl.inputs["Seed"].default_value = seed + 2

    n_inst = ng.nodes.new("GeometryNodeInstanceOnPoints")
    n_inst.inputs["Pick Instance"].default_value = True

    n_join = ng.nodes.new("GeometryNodeJoinGeometry")

    ng.links.new(n_in.outputs["Geometry"], n_dist.inputs["Mesh"])
    ng.links.new(n_dist.outputs["Points"], n_inst.inputs["Points"])
    ng.links.new(n_col.outputs["Instances"], n_inst.inputs["Instance"])
    ng.links.new(n_rot.outputs["Value"], n_inst.inputs["Rotation"])
    ng.links.new(n_scl.outputs["Value"], n_inst.inputs["Scale"])
    ng.links.new(n_in.outputs["Geometry"], n_join.inputs["Geometry"])
    ng.links.new(n_inst.outputs["Instances"], n_join.inputs["Geometry"])
    ng.links.new(n_join.outputs["Geometry"], n_out.inputs["Geometry"])
    return mod
