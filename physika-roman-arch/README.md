# 古罗马石拱敲碎拱顶石 · Native Blender vs Physika

同一份由代码参数化生成的三跨双层古罗马砌石渡槽（3,254 个凸包石块刚体 + 9,231 个可断裂 `Fixed` 砂浆约束），分别交给 **Blender 5.2.1 内置刚体求解器（Bullet）** 与 **Physika 0.2.1（Jolt Physics + 6 自由度超静定内力平衡求解器）** 无头烘焙并做逐帧量化审计与 Cycles 分屏对比渲染。

![古罗马石拱双解算器撞击前后对比](docs/comparison.png)

| 项 | 位置 |\n|---|---|\n| prompt | [PROMPT.md](PROMPT.md) |\n| 过程 | [PROCESS.md](PROCESS.md)：MCode · gemini-4-carbon，约 1.5 小时 |\n| 产物 | 场景生成 [build_scene.py](build_scene.py)、双路烘焙与量化审计 [bake_and_audit.py](bake_and_audit.py)、Cycles 渲染 [render_camera.py](render_camera.py)、音视频分屏合成 [compose_video.py](compose_video.py) |\n| 视频 | [docs/demo.mp4](docs/demo.mp4)（1920×1080，24 fps，17.0 秒，含高潮冷开场、第 1 帧起全景对比、拱顶石微距 0.5× 慢放与量化记分板，9.1 MB）；首屏动图 [docs/preview.gif](docs/preview.gif)（640×360，4.2 MB） |\n| 审计数据 | [docs/audit_physika.json](docs/audit_physika.json) · [docs/audit_blender.json](docs/audit_blender.json) |\n

## 实测对比数据（同一份 `base_scene.blend`）

第 28 帧时，8.5 吨铸铁攻城球水平击穿中跨正中央的深红色拱顶石（Crimson Keystone，预切割为 200 块带 4 级几何节点石材切面浮雕的粘结碎片）。第 24 帧为撞击发生前的纯重力静置审计帧：

| 审计指标 | Native Blender 5.2.1（Bullet） | Blender 5.2.1 + Physika 0.2.1 |
|---|---:|---:|
| 动态刚体总数 / 可断裂砂浆约束数 | 3,254 / 9,231 | 3,254 / 9,231 |
| **撞击前下沉 > 10 cm（第 24 帧）** | **2,234 块（68.7%）** | **0 块（0.0%）** |
| **撞击前垮塌 > 50 cm（第 24 帧）** | **843 块（最大下坠 0.997 m）** | **0 块（最大位移 0.0000 m）** |
| **拱顶石击穿后三跨连锁坍塌 > 50 cm（第 132 帧）** | 832 块（两侧边跨在软塌卡死后悬停） | **2,957 块（断裂 9,226 处，双墩倾覆三跨全塌）** |
| 穿透峡谷三角网地面（`phased_through_floor`） | 0 块 | 0 块 |
| 次级碎屑飞溅（PC2）与扬尘体积云（OpenVDB） | 无（内置刚体不支持） | 132 帧 CPU 扬尘体积云 + 石材碎屑 |
| Apple M5 烘焙耗时（`substeps=8, iterations=15`） | 38.1 s（纯刚体） | 引擎求解 **30.2 s**（含导出与 VDB 缓存落盘共 59.9 s） |

### 为什么两边会出现完全相反的力学行为

1. **撞击前（第 1–27 帧）**：Bullet 每子步只做 15 次局部二体约束迭代，无法在近万个灰缝构成的闭合拱环上收敛出全局静力平衡，桥顶水道和拱圈在铁球到达前就已大面积软塌断裂（843 块跌落超 0.5 米）。Physika 将未断裂的相连砌石在 Jolt 中合并为复合刚体（几何上严格零蠕变），同时在每子步通过最小度优先静态凝聚做稀疏块 $LDL^T$ 分解，联立解出真实拱轴压力抵消拉应力，因此撞击前 3,254 块石材严格 `0.0000 m` 位移。
2. **撞击后（第 28–132 帧）**：Physika 中红拱顶石被击碎瞬间，中跨水平推力骤然归零，左右边跨拱圈对修长中墩（宽 1.1 m、高 5.0 m）产生巨大偏心弯矩（$6M/h$），将两座中墩向内推折，触发三跨双层渡槽连环崩塌并腾起贴地石粉烟云；而 Bullet 因撞击前灰缝早已松弛耗散，铁球穿过已垮塌的中跨缺口后，两侧边跨反而僵死在半空。

## 重建与重录命令

需要本机安装 Blender 5.2+（`blender` 在 `PATH` 上）、`uvx`、Python 3（含 Pillow）与 `ffmpeg`（含 `libx264`）。在仓库根目录运行：

```bash
# 1. 安装并自检 Physika Blender 扩展（只需装一次）
uvx physika install-blender
uvx physika doctor --json

# 2. 生成双解算器共用的三跨双层古罗马石拱渡槽 base_scene.blend
blender -b --disable-autoexec --python-exit-code 1 -P physika-roman-arch/build_scene.py -- physika-roman-arch/build/base_scene.blend

# 3. 分别用 Physika 与原生 Blender 同源无头烘焙并输出量化审计 JSON
blender -b --disable-autoexec --python-exit-code 1 -P physika-roman-arch/bake_and_audit.py -- physika-roman-arch/build/base_scene.blend physika physika-roman-arch/renders/physika
blender -b --disable-autoexec --python-exit-code 1 -P physika-roman-arch/bake_and_audit.py -- physika-roman-arch/build/base_scene.blend blender physika-roman-arch/renders/blender

# 4. 用 Cycles（Apple Metal GPU）渲染全景（1-132 帧）与拱顶石微距（16-75 帧）
blender -b --disable-autoexec physika-roman-arch/renders/physika/scene.blend --python-exit-code 1 -P physika-roman-arch/render_camera.py -- wide 1-132 physika-roman-arch/renders/physika/wide
blender -b --disable-autoexec physika-roman-arch/renders/blender/scene.blend --python-exit-code 1 -P physika-roman-arch/render_camera.py -- wide 1-132 physika-roman-arch/renders/blender/wide
blender -b --disable-autoexec physika-roman-arch/renders/physika/scene.blend --python-exit-code 1 -P physika-roman-arch/render_camera.py -- macro 16-75 physika-roman-arch/renders/physika/macro
blender -b --disable-autoexec physika-roman-arch/renders/blender/scene.blend --python-exit-code 1 -P physika-roman-arch/render_camera.py -- macro 16-75 physika-roman-arch/renders/blender/macro

# 5. 合成 1920x1080 分屏对比视频 docs/demo.mp4、首屏动图 docs/preview.gif 与对比海报 docs/comparison.png
python3 physika-roman-arch/compose_video.py
```

## 工程结构

| 文件 | 作用 |
|---|---|
| `build_scene.py` | 参数化构建闭合水密峡谷地形（Passive Mesh）、三跨双层加尔桥比例砌石渡槽（3,254 块刚体 + 9,231 灰缝）、预切割 200 碎块深红拱顶石与攻城铁球动画 |
| `bake_and_audit.py` | 复制同一份 `base_scene.blend` 分别执行 `v.bake()` 与 `bpy.ops.ptcache.bake_all(bake=True)`，统计第 24 / 45 / 85 / 132 帧下沉、垮塌与穿地数量 |
| `render_camera.py` | Cycles Metal GPU 渲染器，配置程序化罗马石灰华/深红斑岩三维噪波凹凸材质、黄金时刻太阳光与内置 `sunrise.exr` 环境光，支持 `wide` 与 `macro` 双机位 |
| `compose_video.py` | 读取两侧 `result.json` 与渲染帧，绘制 136px 顶部双行量化抬头带与底部遥测栏，合成程序化碰撞崩塌音轨，编码 `demo.mp4`、`preview.gif` 与 `comparison.png` |

## 已知限制

- Physika `0.2.1` 新建碎屑材质时通过英文名 `"Principled BSDF"` 查找节点，若 Blender 用户配置开启了“新建数据名称翻译”（中文界面下变成“原理化 BSDF”），直接调用 `v.bake()` 会报 `NoneType`；本目录全部脚本均在入口显式设置 `view.language = "en_US"` 与 `use_translate_new_dataname = False` 规避该上游缺陷。
- 烘焙缓存（`.blend`、`.vdb`、`.pc2`）与 384 张 PNG 序列帧体积较大且可由上述命令确定性重跑生成，已通过 `.gitignore` 排除，仅将脚本、审计 JSON 与最终视频动图入库。
