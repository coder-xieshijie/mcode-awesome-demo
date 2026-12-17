# 方块能源都市 · Energy Cube City

按 B 站教程《【blender】方块能源都市——全流程（无插件）》（BV1ebYd6iEym，UP 主 萧阿雨，1 小时 51 分）用 Blender 5.2.1 全流程复刻的赛博方块城市：几何节点楼群、程序化夜景窗格与湿金属地板、三层嵌套的“方块领域”能量立方与光环基座、体积雾、冷蓝 + 暖橙打光，以及 Glare 辉光后期。全部由脚本 `build_city.py` 从空场景搭出来，不依赖任何插件。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：首轮输入原文；无后续消息、无手改 |
| 过程 | [PROCESS.md](PROCESS.md)：MCode · DeepSeek-Flash，约 1 小时 |
| 产物 | [energy_cube_city.blend](energy_cube_city.blend) 工程、[build_city.py](build_city.py) 场景构建脚本、[docs/final.png](docs/final.png) 1920×1080 成片 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：1280×720 30 fps 49 秒，标题、5 个阶段、镜头推进动画、主视觉收尾；[docs/preview.gif](docs/preview.gif)：540×304 6 秒 |

## 重建与重录

需要 Blender 5.2（`blender` 在 PATH 上）、Python 3 加 Pillow、ffmpeg。

```bash
blender -b -P build_city.py                              # 从空场景重建 energy_cube_city.blend
blender -b energy_cube_city.blend -P render_final.py -- still   # 1920×1080 主视觉 docs/final.png
blender -b energy_cube_city.blend -P render_stages.py           # 5 张阶段图 docs/stages/
blender -b energy_cube_city.blend -P render_final.py -- anim    # 72 帧动画 docs/frames/（不入库）
python3 compose_video.py                                 # 合成 docs/demo.mp4 和 docs/preview.gif
```

渲染用 Cycles：本机是 Apple M5（Metal GPU），`build_city.py` 的 `setup_render` 里写了 `cycles.device = "GPU"`，没有可用 GPU 的机器改成 `"CPU"` 即可。`build/` 与 `docs/frames/` 是可重跑的中间产物，已在 `.gitignore` 排除。

## 工程结构

```text
energy-cube-city/
├── build_city.py            场景构建：几何节点城市、材质、资产替身、雾、灯、相机、合成器
├── render_final.py          主视觉与镜头推进动画渲染
├── render_stages.py         5 张阶段图渲染（切集合显隐 / 白膜覆盖）
├── compose_video.py         演示视频与预览 GIF 合成
├── energy_cube_city.blend   生成的 Blender 工程
├── docs/
│   ├── final.png            1920×1080 主视觉（第 150 帧）
│   ├── stages/              01_city_clay … 05_final_comp 五张阶段图
│   ├── demo.mp4             1280×720 演示视频
│   └── preview.gif          640×360 预览动图
├── PROMPT.md · PROCESS.md · README.md
```

工程内集合按教程流程分层：`01_City`、`02_Floor`、`03_EnergyDomain`、`04_Assets`、`05_Fog`、`06_Lights`、`07_Camera`。

## 对应教程的九个章节

| 教程章节 | 本工程的做法 | 代码入口 |
|---|---|---|
| 学前准备 / 城市搭建 | 平面网格 → 几何节点：每个网格点实例化一个单位方块，噪波给身高和占地宽窄，半径遮罩清出中心广场并向外渐隐，前景压低楼群，局部圆形区域清空给大型资产和招牌让位；低层城区与高层楼群两套图层共用同一套节点组 | `make_city_gn`、`build_city_layers` |
| 地板材质处理 | 深蓝金属湿地砖：噪波底色、粗糙度扰动、Brick 凹凸、Voronoi 距边窄带发光网格；广场外圈再加三圈地面光环与十条放射光带 | `make_floor_material`、`build_floor`、`build_energy_domain` |
| 导入模型的材质处理 | 教程里把导入模型选择发光面、复制材质并把基础色接到自发光；这里没有 UP 的素材包，改用 bmesh 程序化建了大型机器人、重装机甲、飞船、悬浮艇、浮空岛发光树、兜帽小人和 CH0BBY 招牌，同样用“基础色接自发光”的思路做发光部件 | `build_assets` 及各 `build_*` |
| 优化场景 | 用集合分层、共用材质、实例化后合并为单一网格、限制体积雾范围；动画用关键帧线性外推，保证匀速 | `build_*_layers`、`setup_render` |
| 方块领域 | 三层嵌套方块：内层深色黑核，中层蓝色等离子，外层橙红等离子与线框笼（另套一圈斜向线框）；等离子用双层 4D 噪波叠加、四段色带自发光，W 通道关键帧让纹理流动；方块各自自转；外圈五道光环、半径 11.6 米的刻度大光环、五层发光基座与光柱、漂浮碎块 | `make_plasma_material`、`build_energy_domain` |
| 添加体积雾 | 86×86×26 米的立方体体积材质：Principled Volume 冷蓝散射，4D 噪波扰动密度并做 W 关键帧漂移 | `build_fog` |
| 场景打光 | 深蓝夜空世界；冷蓝主光 + 前侧补光 + 背光；暖橙轮廓光；左、右两盏斜射体积光；方块核心暖/冷点光、基座补光、招牌/树/飞船/前景/机器人与机甲点缀光 | `build_lights` |
| 快速后期合成 | Blender 5.2 合成器节点组：Bloom 辉光 → 斜向 Streaks → 镜头畸变与色散 → Lift/Gamma/Gain 调色；AgX 中高对比 | `build_compositor` |

## 和教程的差异

| 项 | 教程 | 本工程 | 原因 |
|---|---|---|---|
| 城市生成 | 平面细分后用 Voronoi F2 → 砖墙纹理颜色抬升顶点 | 几何节点实例化方块 + 噪波身高 + 遮罩 | 照搬砖墙抬升出来是细碎尖刺，高层也没抬起来；改实例化后才得到方块楼群 |
| 模型资产 | UP 素材包里的机器人、飞机、人物、树、招牌 | 全部程序化替身模型 | 素材包只在 UP 群/小店提供，未下载 |
| 城市窗格贴图 | 外部“城市夜景.png” | 纯节点程序化窗灯（Voronoi + Brick + 噪波团簇 + 高度混色） | 没有原始贴图；程序化可复现 |
| 方块领域纹理 | 外部“方块领域”贴图 + 三层方块 | 双层 4D 噪波等离子 + 线框笼 | 同上 |
| 打光与后期参数 | 面光 500–5000 W、点光、镜头畸变 0.02、RGB 曲线 | 按成片观感重调的面光/点光/射灯，畸变 0.012 + 色散，Bloom + Streaks | 教程参数多为口述约数，按预览图迭代定稿 |
| 动画 | 摄像机 300 帧推进 + 飞机等资产动画 | 摄像机 1–300 帧推进、方块自转、等离子与雾 W 关键帧；成片只渲染第 96–167 帧 | 控时间与渲染成本 |

## 验证

- 场景重建无报错；`energy_cube_city.blend` 保存后可直接打开渲染。工程实测：330 个对象、52 个材质、17 盏灯、7 个集合；几何节点实化后低层城区 2,977 栋、高层楼群 1,260 栋方块楼（共 4,237 栋）。
- 关键帧实测：蓝方块 Z 旋转从 0.55 → 1.644 → 2.749 rad（帧 1/150/300），红方块与核心方块同步变化；相机位置帧 96/150/168 分别为 (0.96,-29.57,14.73)/(0.70,-28.02,14.01)/(0.61,-27.48,13.76)。
- 成片文件：`docs/final.png` 1920×1080（2.8 MB）；`docs/demo.mp4` 1280×720、30 fps、49.2 秒、15.0 MB；`docs/preview.gif` 540×304、10 fps、6.0 秒、4.4 MB。

## 已知限制

- 所有“导入模型”都是程序化替身，造型与 UP 素材包里的原模型不同，只对齐了位置关系、体量和配色。
- 楼群是实例化方块而不是教程的顶点抬升高度场，轮廓更规整，不会出现教程里那种连续台阶地形。
- 成片动画只渲染 3 秒镜头推进片段（960×540，14 采样 + 降噪后放大到 720p），不是整段 300 帧全分辨率动画。
- 没有在 Windows / Linux 上跑过；本机 macOS 26.6、Apple M5 32 GB。

## 许可

本工程代码与文档按仓库根目录的 MIT 许可发布；教程视频与 UP 素材包版权归原作者所有，没有入库。工程内所有模型几何、材质、动画都由 `build_city.py` 生成，无第三方模型或贴图。
