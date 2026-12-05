---
name: blender-cinema-craft
description: >-
  【被动触发·电影级Blender高精度建模】使用 Blender 制作角色、载具、建筑、高精度 3D 场景或电影级静帧/动画时加载。禁止基本体拼积木，串联 MPFB2 真人体、CC0/Sketchfab 高模库、云端 Image-to-3D、反平铺做旧着色器、Cycles AgX 与四级反积木质检门禁。
---

# Blender Cinema Craft — 电影级高精度 3D 建模与 Look-Dev 工作流（被动触发）

> **核心禁令（写实/电影模式）：严禁用 `primitive_cube / cylinder / cone / uv_sphere` 凭坐标拼装写实人物、生物、自然树木或复杂英雄载具。** 仅当用户**明确要求**风格化 3D 图标、几何视觉或低多边形艺术渲染时，才允许显式传 `--style stylized`；即便在风格化模式下，也严禁拿三四个裸基本体随意穿插叠放、配发灰肥皂色和均匀平光后自称“包豪斯极简”——必须具备明确的造型意图、零意外穿模、方向性光影与干净构图呼吸。
> 每次执行任何 Blender 建模/场景任务，按以下阶段推进，调用配套脚本而非手搓低模玩具。开始写脚本前先查阅实测坑点 [blender53-api-notes.md](./references/blender53-api-notes.md)。

---

## 1. 资产分流路线（Asset-First 零手搓铁律）

写第一行场景代码前，先做 **Asset Manifest 清点**，严禁“手痒先用 `bmesh` 临时搓一件衣服/头发/道具”：
- 角色装配调用 [cinema_kit.py](./scripts/cinema_kit.py) 的 `assemble_full_mpfb_character()`（搭配 Blender 官方 **MPFB2** 扩展及其 CC0 人体/皮肤/服装/BVH 姿态包，可通过环境变量 `BLENDER_ASSET_LIBRARY` 指定离线资产库目录，默认 `~/Blender_Asset_Library`）。
- **动作、眼神与配饰铁律**：姿态优先调 `ck.apply_bvh_pose(rig, ...)` 套用真实动捕帧（替代手拧关节角）；眼神必调 `ck.add_eye_look_at(rig, target_pos)` 统一双瞳视线焦点；帽子/头盔/眼镜必用 `ck.attach_by_vertex_parent()`（三顶点 `VERTEX_3` 吸附锁死头皮，禁止手算绝对高度）。

| 资产类型 | 强制首选路线 | 禁止做法 |
| :--- | :--- | :--- |
| **写实/动画人类角色** | 调用 `ck.assemble_full_mpfb_character()` 直接装配 MPFB2 官方 CC0 真人体、写实皮肤（`ENHANCED_SSS`）、高精眼球、眉睫、发型与 `.mhclo` 服装 | 禁止用圆锥/圆柱拼人，也禁止手写 `bmesh` 放样大衣/帽子替代现成资产 |
| **风格化主角 / 冷门载具 / 复杂生物** | **概念图 → 云端 Image-to-3D → Blender 清洗**：先生成纯白底平视三视图/主视图，再调 [image_to_3d.py](./scripts/image_to_3d.py)（Tripo3D v3 / Meshy v1）产出带 PBR 贴图的 `.glb` 并 `--postprocess` 自动清洗落地 | 禁止用 8 边棱柱炮塔和方盒拼坦克/怪兽 |
| **自然植物与建筑破损** | 用官方扩展 `sapling_tree_gen`（`bpy.ops.curve.tree_add`）生成弯曲分枝与树叶；用 `archimesh` 出门窗构件、`cell_fracture` 做砖石破损 | 禁止用灰色直圆锥插几根直棍当树 |
| **通用街道/室内道具与扫描材质** | 优先调 `ck.load_local_pbr()` 读取本地 2K CC0 PBR 库；缺项再用 [asset_fetch.py](./scripts/asset_fetch.py) 直接从 Poly Haven / ambientCG / Sketchfab 拉取 | 禁止拿低模方块刷纯色替代常见道具与真实材质 |

### 工具调用速查
```bash
# 1. 检索并下载 CC0 模型 / 2K-4K PBR / HDRI（Poly Haven / ambientCG / Sketchfab）
SK=./scripts  # 或安装后的 ~/.gemini/config/skills/blender-cinema-craft/scripts
python3 "$SK/asset_fetch.py" search polyhaven --type models --query "lamp,crate,wall"
python3 "$SK/asset_fetch.py" fetch polyhaven --type textures --id brick_wall_001 --res 2k --out ./assets
python3 "$SK/asset_fetch.py" search ambientcg --query "cobblestone"
python3 "$SK/asset_fetch.py" fetch sketchfab --id <uid> --out ./assets

# 2. 检查云端 Image-to-3D 密钥并生成高模 .glb + 自动 Blender 清洗入库
python3 "$SK/image_to_3d.py" --check-env
python3 "$SK/image_to_3d.py" --provider tripo --image ./concept.png --out ./assets/hero.glb --target-height 1.80 --postprocess
python3 "$SK/image_to_3d.py" --provider meshy --image ./hero_char.png --out ./assets/char.glb --pose a-pose --polycount 80000 --postprocess
```

> **提示**：当 `image_to_3d.py --check-env` 显示 `TRIPO_API_KEY` / `MESHY_API_KEY` 均为 `MISSING` 时，明确告知用户可配置任一密钥开启云端 Image-to-3D，或采用 `MPFB2 + Poly Haven / ambientCG + 程序化精建` 路线继续，不擅自回退到方块积木建模。

---

## 2. 必须自建时的“三级结构”与材质/接触标准

凡必须用代码构建建筑、城墙、桥梁或硬表面机械，导入 [cinema_kit.py](./scripts/cinema_kit.py) 并遵守四条底线：

1. **禁止 `read_factory_settings`**：清空场景一律调用 `ck.clear_scene_objects()`，防止卸载 `mpfb` 等扩展。
2. **三级结构拆解**：
   - **宏观**：先对照参考图锁定真实长宽高比（米制）；
   - **中观**：补齐建筑檐口、窗套、拱券楔石、排水管、瓦片实例，或载具的履带分节、观察窗、铆钉与焊缝；
   - **微观**：硬表面必须加 `Subdivision` 或 3 段以上 `Bevel`，并调用 `ck.apply_smooth_and_weighted_normals()` 消除未平滑棱面。
3. **三层真实材质（禁用死纯色 `Principled BSDF`）**：
   - 砖石/墙体/路面：调用 `ck.make_anti_tiling_pbr()`（Object Box 投影 + 低频 UV 微扰破除周期性网格重复 + AO 缝隙积灰 + Z 轴墙脚潮湿泥垢 + True Displacement）；
   - 载具/机械装甲：调用 `ck.make_edge_wear_metal()`（Pointiness 边缘磨漆露金属 + 缝隙油泥 + 微观铸造凹凸）；
   - 角色皮肤：调用 `ck.make_sss_skin()`（真实 Subsurface Scattering + 毛孔微凹凸 + 非均匀 Roughness）。
4. **接触过渡物理（消灭 90° 硬插桌面感）**：
   - 墙体、路灯、树干与地面交界处，搭配路缘倒角、底部泥垢渐变，并调用 `ck.add_ground_contact_scatter()` 用 Geometry Nodes 在接缝附近散射碎石、瓦砾或落叶。

---

## 3. 电影摄影与 Cycles GPU 渲染基线

- 终稿默认调用 `ck.setup_cycles_metal(samples=64, look="AgX - Medium High Contrast")` 启用 GPU Cycles（macOS Metal，Linux/Windows 可切 CUDA/OPTIX）+ OpenImageDenoise + 轻度 Fog Glow。
- 环境光照调用 `ck.setup_physical_sky(hdri_path=...)` 使用真实 HDRI 或物理大气天空，禁用默认单色灰世界光。
- 镜头使用真实焦段（特写 `50mm–85mm`、街景 `28mm–35mm`），开启适度景深（DoF `f/2.2–f/4.5`）与轻度空气透视（体积雾或 Mist Pass）。

---

## 4. 四级防返工漏斗与“反积木一票否决”门禁

杜绝“改一行就重渲 60 秒大场景再肉眼挑刺”的高错率循环，所有制作严格按四级漏斗推进：
1. **单行探针**：任何新用到的 Blender 属性、节点端口或扩展参数，写进脚本前先跑 `blender -b --python-expr` 实测（加 `--python-exit-code 1`）；
2. **0.2 秒空间断言 + 2.5 秒 Workbench 几何快拍（挡在 Cycles 前）**：脚本里一律用 `ck.get_evaluated_bounds()` 与 `ck.attach_by_vertex_parent()`，跑 [lookdev_gate.py](./scripts/lookdev_gate.py) 加 `--ground-z <Z> --fast-geo`——0.2 秒数学拦截悬空/浮帽，2.5 秒用 `BLENDER_WORKBENCH` MatCap+Cavity 拍出 `geo_front.png`、`geo_side.png`、`geo_head_closeup.png`、`geo_feet_closeup.png`，秒查弧面漏缝、肩缝扯皱与穿模；
3. **单资产材质 + 参考图左右对比**：几何零穿帮后加 `--render --samples 16 --ref <参考图>`，自动输出 `lookdev_shaded.png`、`closeup_head.png` 与左右拼图 `compare_vs_ref.png` 肉眼核对光比与材质；
4. **单核心镜头先过人类眼睛，再开全片渲染**：多镜头动画或大场景必须先出 1 个最具代表性的成品样帧给用户确认构图、光比反差与环境资产密度，确认方向无误后再批量渲染其余镜头（复杂项目拆成 `build_assets.py` 缓存 `.blend` + `compose_shot.py` 秒级装配打光）。

```bash
# 1. 先跑 0.2s 空间断言 + 2.5s Workbench 几何贴合快拍（不启动 Cycles）：
blender -b --python-exit-code 1 scene.blend --python ./scripts/lookdev_gate.py -- \
  --out /tmp/bcc_gate --hero-prefix Hero_ --category character --ground-z 0.0 --fast-geo

# 2. 几何零穿帮后，再跑 Cycles 材质特写 + 参考图左右 1:1 拼图对照（风格化几何/3D 图标可加 --style stylized）：
blender -b --python-exit-code 1 scene.blend --python ./scripts/lookdev_gate.py -- \
  --out /tmp/bcc_gate --hero-prefix Hero_ --category character --ground-z 0.0 --render --samples 16 --ref ./ref.png
```

脚本命中以下任意项会直接返回 **Exit Code 2** 拦截（`--style stylized` 下仅前两项降为提示，仍严守无缺材质、接地与非黑屏）：
- `LOW_POLY_HERO` / `FACETED_PRIMITIVE`（低面数或大比例未平滑棱面）；
- `FLAT_PLASTIC_MAT`（单色塑料材质；`MISSING_MATERIAL` 在所有模式下均硬拦截）；
- `FLOATING_HERO` / `SINKING_HERO`（整体悬空 $> 3\text{cm}$ 或深陷 $> 5\text{cm}$）；
- `HEADWEAR_FLOATING` / `HEADWEAR_DROPPED` / `HEADWEAR_DRIFT`（帽子/头盔浮头未包覆、掉胸口或偏心）；
- `BLANK_RENDER`（渲染图亮度标准差 $\sigma \le 2.0$）。

随后必须亲眼查看 `closeup_head.png`、`closeup_feet.png`、`clay_three_quarter.png` 与场景关键帧，逐项核对 **6 条反积木红线**：
1. 剪影中是否看得出裸圆柱/圆锥/方盒拼凑痕迹？
2. 墙面/路面是否存在肉眼一眼可见的贴图周期性重复网格？
3. 建筑、柱子、人物脚底与地面是否 90° 硬插且毫无碎石/阴影/泥垢过渡？
4. 载具或硬表面边缘是否存在未平滑的 8 边硬棱面？
5. 表面材质是否呈均匀塑料感（缺乏 Roughness 变化、AO 积灰与边缘磨损）？
6. 画面是否平光发灰、缺少主光方向与空气层次？

任一条命中即判 **FAIL**，原地修资产或换高模来源，不过门禁绝不进入全片渲染或向用户交付。
