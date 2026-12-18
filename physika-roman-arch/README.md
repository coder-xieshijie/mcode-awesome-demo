# 古罗马石拱敲碎拱顶石 · Native Blender vs Physika

同一份由代码参数化生成的三跨双层古罗马砌石渡槽（3,254 个凸包石块刚体 + 9,231 个可断裂 `Fixed` 砂浆约束），分别交给 **Blender 5.2.1 内置刚体求解器（Bullet）** 与 **Physika 0.2.1（Jolt Physics + 6 自由度超静定内力平衡求解器）** 无头烘焙并做逐帧量化审计与 Cycles 分屏对比渲染。

![古罗马石拱双解算器撞击前后对比](docs/comparison.png)

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) |
| 过程 | [PROCESS.md](PROCESS.md)：MCode · gemini-4-carbon，累计约 2.3 小时 |
| 产物 | 场景生成 [build_scene.py](build_scene.py)、双路烘焙与量化审计 [bake_and_audit.py](bake_and_audit.py)、Cycles 渲染 [render_camera.py](render_camera.py)、音视频分屏合成 [compose_video.py](compose_video.py) |
| 视频 | [docs/demo.mp4](docs/demo.mp4)（1920×1080，24 fps，17.0 秒，含高潮冷开场、第 1 帧起全景对比、拱顶石微距 0.5× 慢放与量化记分板，9.7 MB）；首屏动图 [docs/preview.gif](docs/preview.gif)（640×360，4.2 MB） |
| 审计数据 | [docs/audit_physika.json](docs/audit_physika.json) · [docs/audit_blender.json](docs/audit_blender.json) |

## 实测对比数据（同一份 `base_scene.blend`）

第 28 帧时，14 吨铸铁攻城球（半径 `0.55 m`，飞行中心 `Z = 7.40 m`）水平正面击穿两侧中跨正中央的深红色拱顶石（Crimson Keystone，预切割为 200 块带 4 级几何节点石材切面浮雕的粘结碎片）。第 24 帧为撞击发生前的纯重力静置审计帧：

| 审计指标 | Native Blender 5.2.1（Bullet） | Blender 5.2.1 + Physika 0.2.1 |
|---|---:|---:|
| 动态刚体总数 / 可断裂砂浆约束数 | 3,254 / 9,231 | 3,254 / 9,231 |
| **撞击前下沉 > 10 cm（第 24 帧）** | **2,241 块（68.9%）** | **0 块（0.0%）** |
| **撞击前垮塌 > 50 cm（第 24 帧）** | **866 块（最大下坠 1.002 m）** | **0 块（最大位移 0.0000 m）** |
| **深红拱顶石正面击飞碎片数（第 28 帧起）** | **200 / 200 块（100%）** | **200 / 200 块（100% + VDB 扬尘）** |
| **撞击后三跨连锁坍塌 > 50 cm（第 132 帧）** | 1,476 块（**1,778 块外侧断壁悬停半空**） | **2,980 块（断裂 9,230 处，双墩折断三跨全塌）** |
| 穿透峡谷三角网地面（`phased_through_floor`） | 0 块 | 0 块 |
| 次级碎屑飞溅（PC2）与扬尘体积云（OpenVDB） | 无（内置刚体不支持） | 132 帧 CPU 扬尘体积云 + 石材碎屑 |
| Apple M5 烘焙耗时（`substeps=8, iterations=15`） | 63.6 s（纯刚体） | 引擎求解 **38.0 s**（含导出与 VDB 缓存落盘共 89.3 s） |

### 为什么两边都 100% 打碎红拱顶石，力学过程却截然不同

1. **撞击前（第 1–27 帧）**：Bullet 每子步只做 15 次局部二体约束迭代，无法在近万个灰缝构成的闭合拱环上收敛出全局静力平衡，桥顶水道和拱圈在铁球到达前就已大面积软塌（2,241 块下沉超 10 cm、866 块跌落超 0.5 m）。Physika 将未断裂的相连砌石在 Jolt 中合并为复合刚体（几何上严格零蠕变），同时在每子步通过最小度优先静态凝聚做稀疏块 $LDL^T$ 分解，联立解出真实拱轴压力抵消拉应力，因此撞击前 3,254 块石材严格 `0.0000 m` 位移。
2. **撞击后（第 28–132 帧）**：第 28 帧两侧的 200 块深红拱顶石碎片均被 100% 正面轰飞。Physika 中红拱顶石碎裂瞬间，中跨水平推力骤然归零，左右边跨拱圈对修长中墩（宽 `1.1 m`、高 `5.0 m`）产生巨大偏心弯矩（$6M/h$），将两座中墩向内推折，触发三跨共 2,980 块石材连环崩塌并腾起贴地石粉烟云；而 Bullet 因撞击前灰缝早已松弛耗散、局部迭代无法把偏心弯矩传递到边跨墩底，中跨砸穿后两侧仍剩 1,778 块残垣断壁僵死悬停在半空。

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
| `build_scene.py` | 参数化构建闭合水密峡谷地形（Passive Mesh）、三跨双层加尔桥比例砌石渡槽（3,254 块刚体 + 9,231 灰缝）、预切割 200 碎块深红拱顶石与 14 吨攻城铁球动画 |
| `bake_and_audit.py` | 复制同一份 `base_scene.blend` 分别执行 `v.bake()` 与 `bpy.ops.ptcache.bake_all(bake=True)`，统计撞击前下沉、红拱顶石击飞数（`200/200`）、三跨连环坍塌与穿地数量 |
| `render_camera.py` | Cycles Metal GPU 渲染器，配置程序化罗马石灰华/深红斑岩三维噪波凹凸材质、黄金时刻太阳光与内置 `sunrise.exr` 环境光，支持 `wide` 与 `macro` 双机位 |
| `compose_video.py` | 读取两侧 `result.json` 与渲染帧，绘制 136px 顶部双行量化抬头带与底部遥测栏，合成程序化碰撞崩塌音轨，编码 `demo.mp4`、`preview.gif` 与 `comparison.png` |

## 已知限制

- Physika `0.2.1` 新建碎屑材质时通过英文名 `"Principled BSDF"` 查找节点，若 Blender 用户配置开启了“新建数据名称翻译”（中文界面下变成“原理化 BSDF”），直接调用 `v.bake()` 会报 `NoneType`；本目录全部脚本均在入口显式设置 `view.language = "en_US"` 与 `use_translate_new_dataname = False` 规避该上游缺陷。
- 烘焙缓存（`.blend`、`.vdb`、`.pc2`）与 384 张 PNG 序列帧体积较大且可由上述命令确定性重跑生成，已通过 `.gitignore` 排除，仅将脚本、审计 JSON 与最终视频动图入库。
