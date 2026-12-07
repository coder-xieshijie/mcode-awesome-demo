# 葡萄 · three.js

把 [grape-blender](../grape-blender/README.md) 的葡萄模型导入 three.js r187，在浏览器里实时渲染，观感对着 Blender Cycles 成片校准。可以拖动旋转、滚轮缩放、重放下落过程、点葡萄摘下。

- 工具：three.js r187（vendor 在仓内，没有构建步骤）、Blender 5.2.1（烘焙贴图、导出 glb、烘色调映射 LUT）、Playwright + Chrome（录屏）、ffmpeg
- 产物：[index.html](index.html) 和 [src/main.js](src/main.js)

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) |
| 过程 | [PROCESS.md](PROCESS.md) |
| 产物 | [index.html](index.html)、[src/main.js](src/main.js)、[tools/](tools/) |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：重放下落、拖动旋转、摘葡萄、杯托透视、时间轴、复原、自动旋转；60 秒，1280×720，5.2 MB |

## 运行

ES 模块和贴图要走 HTTP，不能直接双击打开。在本目录下：

```bash
python3 -m http.server 8765 --bind 127.0.0.1
open http://127.0.0.1:8765/
```

| 操作 | 效果 |
|---|---|
| 拖动、滚轮 | 旋转、缩放 |
| 点击葡萄 | 摘下，落在托盘上 |
| 重放下落 | 回放 Blender 里的刚体模拟（第 1–88 帧，放慢到 0.6 倍） |
| 时间轴 | 拖到下落过程的任意一帧，杯托随之显示 |
| 杯托透视 | 显示接葡萄的杯托 |
| 自动旋转、复原 | 相机慢转；葡萄回到原位 |

网址参数可以覆盖画质参数（`?ao=0.8&rough=0.2` 等，见 `src/main.js` 顶部的 `Q`）。`?capture` 进入逐帧录屏模式，页面不自己跑动画，由脚本通过 `window.__demo` 逐帧驱动。

## 目录

| 路径 | 内容 |
|---|---|
| `index.html` | 页面和界面 |
| `src/main.js` | 加载、光照模型、灯光、后期、交互、录屏接口 |
| `assets/grape.blend` | 上一个 demo 的工程，拷了一份（demo 之间不互相引用） |
| `assets/grape.glb` | 54 颗葡萄、枝干、杯托，带第 1–88 帧的下落动画，贴图内嵌（WebP），5.35 MB |
| `assets/grape_color_soft.png` | 模糊过的葡萄基础色，给次表面散射项用 |
| `assets/sunset.hdr` | 环境光，Blender 自带的 sunset.exr 转成 Radiance HDR |
| `assets/filmic_lut.json` | Blender 的 Filmic 加中高对比度视图变换，烘成 49³ 的 3D LUT |
| `assets/textures/` | 烘焙出的 PNG 原图，31 MB，可重跑生成，不入库 |
| `tools/export_glb.py` | 展 UV、烘焙基础色、粗糙度、法线，导出 glb |
| `tools/bake_view_lut.py` | 烘视图变换 LUT |
| `tools/record_demo.py`、`tools/compose_video.py` | 录屏和合成 |
| `vendor/three/` | three.js r187 用到的模块和 LICENSE |

## 资产管线

```bash
blender -b assets/grape.blend -P tools/export_glb.py     # grape.glb、grape_color_soft.png、sunset.hdr、textures/
blender -b -P tools/bake_view_lut.py                     # filmic_lut.json
```

- 葡萄按经纬度展 UV（8×7 图集，每颗一块 512），合并成一个物体后烘焙，程序化纹理算出来的结果和原场景一致。
- 基础色另存一张 1/4 分辨率的模糊版：归一化高斯模糊，只让图块内的像素参与，图块边缘不会混进黑色。
- glb 的贴图用 WebP，体积从 33 MB 降到 5.35 MB。

## 光照怎么对上成片

程序化材质带不过去是一回事，Blender 的材质在 three.js 里没有对应项是另一回事。葡萄是 0.3 份原理化 BSDF（其中 0.63 是次表面散射、0.3 是透射）加 0.7 份半透节点。校准分五步。

1. **色彩管理**。Blender 用 Filmic 加中高对比度，three.js 没有这条曲线。用 Blender 自带的 OCIO 配置把视图变换烘成 3D LUT（49³，最大插值误差 0.32/255），在最后一道后处理里查表。
2. **灯光**。位置照搬，强度按物理量换算：主光是 2000 W、直径 0.8 的圆盘，在 7.3 处的照度 9.36，对应聚光灯 498.6 坎德拉；背光是 400 W、直径 4 的圆盘，在 5.17 处的照度 3.25，对应平行光 3.25；环境 HDR 强度 0.25；背景墙只进环境反射，镜头里是纯色背景。
3. **单颗葡萄实测**。在 Cycles 里渲一颗葡萄、只开主光，分别用完整材质、只留原理化 BSDF、只留半透节点，量亮面和背光面的亮度。结论和最初的设想不一样：
   - 半透节点不是「法线取反的漫反射」。光在葡萄内部漫射，整颗葡萄像积分球，从哪个方向看亮度都一样。
   - 次表面散射在亮面比朗伯弱（红 0.2 倍、绿 0.3 倍、蓝 0.67 倍），在背光面把光透到对面，强度和朗伯相当。
   - 透射那 9% 会把光源折射成一个亮斑。
4. **着色器**。在 three.js 的灯光循环里按实测补上五项：漫反射、亮面的次表面反射、背光面的次表面透射、半透的腔体发光、玻璃折射。每项乘上「光要穿过几颗葡萄」的衰减：把 54 颗葡萄当球，在着色器里解析求交，每穿过一颗乘 0.49·T²，红光剩 28%，绿光和蓝光剩 3%。阴影贴图只留给高光。
5. **逐光源校准**。在 Blender 里分别只开主光、背光、环境、背景墙，各渲一张场景线性图；three.js 里把各项单独渲出来，最小二乘对上去，得到每个光源各自的权重。

同一机位下，葡萄区域的 8 位色统计：

| | R 均值 | G 均值 | B 均值 | 饱和度 | 暗部占比 |
|---|---|---|---|---|---|
| Blender Cycles | 172.5 | 78.9 | 90.3 | 0.558 | 20.6% |
| three.js | 173.9 | 78.7 | 92.1 | 0.559 | 21.3% |

还差的地方：成片左侧两颗被背光照得发白的葡萄，在 three.js 里偏粉；缝隙的暗部略深。

## 重录视频

```bash
python3 -m http.server 8765 --bind 127.0.0.1        # 另开一个终端
python3 tools/record_demo.py                        # frames/，1800 帧
python3 tools/compose_video.py                      # docs/demo.mp4、docs/preview.gif
```

需要 Playwright、本机的 Google Chrome 和 ffmpeg。

## 验证

- 页面在无头 Chrome 里加载和渲染正常，控制台没有报错和警告。
- 交互用真实鼠标事件验证：悬停高亮、点击摘下（球心落在地面加半径的高度）、拖动旋转、滚轮缩放、重放下落（2.5 秒时在第 36 帧，结束后回到 88）、时间轴、杯托透视、复原。
- 演示视频 1280×720、30 fps、60 秒、5.2 MB；预览动图 640×360、6 秒、0.35 MB。

## 已知限制

- 光照是近似：没有路径追踪的多次散射，环境光的遮挡用拟合的常数补。
- 摘下的葡萄不和其他葡萄碰撞，只受重力落到托盘上。
- 葡萄的物体原点不在球心（教程里应用了全部变换），摘下后的物理按包围盒球心计算。
- 录屏用无头 Chrome 逐帧截图，画面里的鼠标是脚本画的。
- 校准用的参考渲染和拟合脚本没有入库，只留了方法和结果。
- 只在这台 Mac 上跑过。

## 许可

`vendor/three/` 是 three.js r187（MIT），许可见 `vendor/three/LICENSE`。`assets/grape.blend` 和 `assets/sunset.hdr` 带 Blender 自带的 `sunset.exr` 环境光（CC0，来自 Poly Haven）。葡萄模型和贴图由本仓脚本生成。教程视频没有入库。
