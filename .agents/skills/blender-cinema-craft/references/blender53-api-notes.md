# Blender 5.3 (Apple Silicon M4) 实测 API 备忘录

> 本备忘录内所有结论均已通过 `blender -b --python-expr` 在本机 `Blender 5.3.0 (2026-11-10)` 上实测验证，避免沿用 Blender 3.x / 4.x 废弃 API 踩坑（Accident 009）。

## 1. 严禁调用 `read_factory_settings`
- 调用 `bpy.ops.wm.read_factory_settings(use_empty=True)` 会**卸载已启用的用户扩展**（导致 `bpy.ops.mpfb.create_human()` 报 `AttributeError`）。
- 正确清空场景的做法：调用 `cinema_kit.clear_scene_objects()`，逐个 `bpy.data.objects.remove(obj, do_unlink=True)` 并清理零引用数据块。

## 2. 本机已预装并启用的官方扩展
- `mpfb`（MakeHuman Plugin for Blender，已永久安装官方 CC0 `makehuman_system_assets` + `suits01` + `makehuman_system_poses` + `poses01~05`：`28` 套服装、`23` 套写实皮肤贴图、`10` 套发型、`12` 套眉毛、`4` 套睫毛、`3` 套高精眼球、`6` 套牙齿与 **`117` 套真实人体 `.bvh` 姿态库**，BVH 清单索引在 `$BLENDER_ASSET_LIBRARY/bvh/manifest.json`）：
  - **推荐编程接口**（支持精确体态与官方 CC0 服装/动捕装配，严禁手写 `bmesh` 衣服或手拧僵硬关节）：
    - `cinema_kit.assemble_full_mpfb_character()`：一键配齐 `ENHANCED_SSS` 写实皮肤、高精眼球、眉睫、发型与 `.mhclo` 服装；
    - `cinema_kit.apply_bvh_pose(rig, "callharvey3d_standingnatural")`：直接调 MPFB2 `AnimationService.import_bvh_file_as_pose` 套用真实 CC0 `.bvh` 姿态；
    - `cinema_kit.add_eye_look_at(rig, target_world_pos)`：在 `eye.L / eye.R` 骨骼挂 `TRACK_TO (TRACK_Y, UP_Z)` 统一双瞳视线焦点；
    - `cinema_kit.attach_by_vertex_parent(acc_obj, host_mesh)`：用 Blender 原生 `VERTEX_3` 三顶点吸附把帽子/头盔/眼镜锁在真实头皮三角面上（随 Shape Key 与转头刚性贴合）。
  - **关键坑点**：读取 MPFB2 角色头顶或眼窝坐标时，必须读取 `human.evaluated_get(depsgraph).to_mesh()`（先临时关闭 `MASK` 再恢复），否则读到的是 Shape Key 变形前的基准身高；`BLENDER_WORKBENCH` 无头 MatCap+Cavity 快拍在本机 M4 实测仅 `0.69s/张`，必须在开 Cycles 慢渲染前先用来查几何贴合。
- `rigify`（内置绑定系统，已启用并保存至用户偏好）。
- `sapling_tree_gen`（`bpy.ops.curve.tree_add(do_update=True, bevel=True, levels=2, showLeaves=True)` 生成真实弯曲分枝与叶片）。
- `archimesh`（门窗、阶梯、屋顶、墙体构件）。
- `cell_fracture`（砖石破损、弹坑与裂块）。
- `scatter_objects`（表面物体散射）。
- **本地离线 2K CC0 写实材质库**：已下载并索引 **27 套** Poly Haven + ambientCG 实拍 2K PBR（墙面/路面/金属/布料/真皮/自然/室内）至 `$BLENDER_ASSET_LIBRARY/materials/manifest.json`，脚本中直接调用 `cinema_kit.load_local_pbr("Asphalt033")` 或按中文标签 `cinema_kit.load_local_pbr("真皮")` 秒级加载。
- 后续增装扩展命令：`blender --online-mode --command extension install -s -e <pkg1>,<pkg2>`（必须带 `--online-mode`）。

## 3. Blender 5.3 着色器与合成器变更
- **Compositor（合成器）**：不再使用 `scene.node_tree` + `CompositorNodeComposite`。改为：
  ```python
  nt = bpy.data.node_groups.new("BCC_Compositor", "CompositorNodeTree")
  scene.compositing_node_group = nt
  nt.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
  rl = nt.nodes.new("CompositorNodeRLayers")
  out = nt.nodes.new("NodeGroupOutput")
  ```
- **`CompositorNodeGlare`**：类型与强度均改为输入端口（`gl.inputs["Type"].default_value = "Fog Glow"`、`gl.inputs["Threshold"]`、`gl.inputs["Strength"]`、`gl.inputs["Size"]`）。
- **`Principled BSDF` 5.x 常用端口名**：`Base Color`、`Metallic`、`Roughness`、`IOR`、`Alpha`、`Normal`、`Subsurface Weight`、`Subsurface Radius`、`Subsurface Scale`、`Specular IOR Level`、`Coat Weight`、`Sheen Weight`、`Emission Color`、`Emission Strength`。
- **平滑着色**：`mesh.use_auto_smooth` 已移除；改用多边形 `poly.use_smooth = True` 配合 `bpy.ops.object.shade_auto_smooth(angle=...)` 及 `WEIGHTED_NORMAL` 修改器。

## 4. 动画与世界环境已知坑点
- **Sky Texture 枚举变更**：Blender 5.3 中 `ShaderNodeTexSky.sky_type` 已移除 `'NISHITA'`，替换为 `'MULTIPLE_SCATTERING'`（默认物理多散射大气）与 `'SINGLE_SCATTERING'`。
- **Layered Actions（分层动画）**：Blender 4.4+ / 5.3 不再直接遍历 `action.fcurves`，关键帧曲线位于 `action.layers -> strips -> channelbags -> fcurves`。
- **World `TexCoord.Generated.Z`**：实测范围为 `[-1, 1]` 而非 `[0, 1]`。
- **色彩管理**：`scene.view_settings.view_transform = "AgX"` 下已实测可用 `AgX - Medium High Contrast`、`AgX - Punchy`、`AgX - High Contrast`。
- **Cycles GPU**：本机 Apple M4 实测支持 `METAL` 后端（`prefs.compute_device_type = "METAL"` + `scene.cycles.device = "GPU"`）。
