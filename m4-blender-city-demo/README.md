# 方块能源都市 · Energy Cube City（M4 复刻）

按 B 站教程《【blender】方块能源都市——全流程（无插件）》（BV1ebYd6iEym，UP 主 萧阿雨，1 小时 51 分）用 Blender 5.2 全流程复刻的赛博方块城市：几何节点楼群、夜景灯光自发光、金属地板、三层嵌套的「方块领域」与发光圆环、程序化资产（机甲、战斗机、飞艇、小机器人、兜帽小人、招牌、弧形前景）、体积雾、打光与后期合成。全部由脚本 `build_city.py` 从空场景搭出来，不依赖插件，也不用教程里的素材包。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：首轮输入原文；无后续消息、无手改 |
| 过程 | [PROCESS.md](PROCESS.md)：MCode · MiniMax M4，约 2.5 小时 |
| 产物 | [m4_city.blend](m4_city.blend) 工程（贴图已打包）、[build_city.py](build_city.py) 场景构建脚本、[docs/final.png](docs/final.png) 1920×1080 成片 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：1280×720 30 fps 78 秒，标题、6 个阶段、5 个细节机位、镜头推进动画、主视觉收尾；[docs/preview.gif](docs/preview.gif)：540×304 5 秒 |

## 重建与重录

需要 Blender 5.2（`blender` 在 PATH 上）、Python 3 加 Pillow、ffmpeg。

```bash
python3 tools/make_textures.py                              # 现画两张贴图：assets/city_night.png、assets/logo.png
blender -b --factory-startup -P build_city.py               # 从空场景重建 m4_city.blend
blender -b m4_city.blend -P render_all.py                   # 主视觉、阶段图、细节机位、动画帧（已存在的文件会跳过）
python3 compose_video.py                                    # 合成 docs/demo.mp4 和 docs/preview.gif
```

单帧预览：`blender -b m4_city.blend -P render.py -- --frame 300 --res 960x540 --samples 48 --out /tmp/preview.png`。

渲染用 Cycles：`build_city.py` 里把设备设成 Metal GPU，没有可用 GPU 的机器会退回 CPU。`docs/frames/` 是可重跑的中间产物，已在 `.gitignore` 排除；`reference/`（教程原片、抽帧、转写）只用于分析，不入库。

## 工程结构

```text
m4-blender-city-demo/
├── build_city.py            入口：布局常量 + 依次调用各模块
├── src/
│   ├── util.py              套接字查找、集合、网格拼装器 Builder
│   ├── materials.py         楼体材质、通用 Principled / 自发光
│   ├── city.py              几何节点城市
│   ├── floor.py             跳板地板与金属地板材质
│   ├── domain.py            方块领域、发光圆环、接收器基座
│   ├── assets.py            机甲、战斗机、飞艇、小机器人、兜帽小人、招牌、塔、弧形前景
│   ├── atmosphere.py        世界、体积雾、暖雾、远景氛围片
│   ├── lights.py            灯光
│   ├── camera.py            相机推进与抖动
│   └── compositor.py        后期合成
├── assets/                  程序化贴图
├── tools/                   贴图生成、教程抽帧与转写脚本
├── render.py · render_all.py · compose_video.py
├── m4_city.blend
├── docs/
│   ├── final.png            1920×1080 主视觉（第 300 帧）
│   ├── stages/              6 张阶段图
│   ├── details/             5 个细节机位
│   ├── frames/              150 帧镜头推进（不入库）
│   ├── demo.mp4 · preview.gif
└── PROMPT.md · PROCESS.md · README.md
```

工程内集合按教程流程分层：`01_City`、`02_Floor`、`03_EnergyDomain`、`04_Assets`、`05_Atmosphere`、`06_Lights`、`07_Camera`。

## 对应教程的九个章节

| 教程章节 | 本工程的做法 | 代码入口 |
|---|---|---|
| 学前准备 / 城市搭建 | 2×2 平面缩放约 50 → 几何节点：表面细分 5、再细分 1 → 设置位置（偏移 = (0,0,1) × 砖墙纹理颜色，砖墙纹理的矢量取 Voronoi F2 切比雪夫距离）→ 设置材质。四层：低层主城、高楼层（Z 向 1.5 倍）、左右两片低层 | `src/city.py` |
| 地板材质处理 | 金属度 1、粗糙度 0.5；噪波（缩放 50、细节 9.7）与旋转砖墙纹理（0°/19°/38.4°）做凹凸；Voronoi F1 距离 → 砖墙纹理 → 渐变 → 映射范围 → 渐变 → 混合着色器接自发光 | `src/floor.py` |
| 导入模型的材质处理 | 教程的做法是选中发光面、复制材质并把基础色接到自发光。素材包不在手边，模型全部程序化搭出，发光面同样用「材质副本 + 基础色接自发光」（机甲座舱罩） | `src/assets.py` 的 `glow_copy` |
| 优化场景 | 相机第 1 帧到第 300 帧线性推进；跳板、人物、方块领域、机甲、飞机、招牌按成片构图摆位；战斗机带尾焰飞过 | `build_city.py`、`src/camera.py` |
| 方块领域 | 三层嵌套方块（内黑核、中青、外橙）共用父级空物体，父级 Z 轴旋转由驱动器 `frame/100` 带动；五个发光圆环从基座向上张开；接收器基座 | `src/domain.py` |
| 添加体积雾 | 4D 噪波（缩放 8）→ 渐变 → 体积密度，W 由 `frame/2000` 驱动；左下角一块被橙光照暖的局部雾；远景垫一片低透明度蓝色发光面 | `src/atmosphere.py` |
| 场景打光 | 蓝色主面光（不参与体积散射）、橙色聚光、飞机头灯与尾焰点光、机器人点光（不参与高光）、人物补光、跳板顶光、机甲补光 | `src/lights.py` |
| 快速后期合成 | 辉光 + 雾晕两级 Glare、镜头畸变与色散、RGB 曲线（对比度 S 形、红抬蓝压） | `src/compositor.py` |

## 与教程的出入

- 教程用的模型、贴图和等离子视频都来自 UP 主的素材包，这里没有下载：机甲、战斗机、飞艇、小机器人、兜帽小人、招牌、弧形前景、接收器都是基本体拼的；「城市夜景.png」和招牌贴图用 Pillow 现画；「魔法光球 low speed.mov」换成程序化的 Plasma 节点组（噪波扭曲的 Voronoi 距离到边），同样接「色相饱和度 → 混合颜色 → 自发光」。
- 教程里没有读到相机焦距和机位数值，相机按成片构图反推：35 mm，末帧机位 (−12.15, −54.7, 49)，俯角约 10.7°。
- 地板发光：教程的最后一级渐变会让整块砖面发光，而成片里地板是暗的，这里把渐变改成窄带，只让砖缝过渡带发光；地板远端那条橙色发光线是加的一条发光边。
- 体积雾的渐变区间和密度、方块领域的发光强度、各灯瓦数都按成片观感调过，没有照搬教程里的中间值。
- 镜头抖动用 F 曲线噪波修改器实现，没有装 Camera Shakeify 扩展。
- 动画是每 2 帧渲染 1 帧（150 帧，960×540，32 采样），不是 300 帧全渲染。

## 已知限制

- 程序化替身模型只有大形和配色，细节（机甲装甲、飞机铆线、人物衣褶）比素材包里的模型简单。
- 城市是高度场网格，楼体灯光靠贴图在每个面上取样，放大看是成片的竖条，不是真实的窗格。
