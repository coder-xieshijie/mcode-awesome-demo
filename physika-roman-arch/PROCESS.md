# 过程

## 2026-12-17

- 运行环境：MiniMax Code（MCode），模型 `gemini-4-carbon`；本机 macOS 26.6（Apple M5 arm64），Blender 5.2.1 LTS（无头 `blender -b` + Cycles Apple Metal GPU）、`physika 0.2.1`（`uvx physika`）、`ffmpeg`、Python 3 + Pillow。用到的 Skill：`agent-reach`（首轮读取 X 原帖）。
- 人工介入：
  - 首轮调研并拆解 `voyager-so/physika` 引擎架构与 5 个推荐对比场景后，第二轮用户回复原文：
    > 先做古罗马石拱桥抽拱顶石
  - 无手改代码。
- 关键阶段：
  1. **引擎调研与环境安装**：读取 X 原帖与 `voyager-so/physika` C++/Python 源码，核对出其底层为打了 4 处碰撞/CCD 补丁的 Jolt Physics 5.7.0 + `equilibrium.h` 最小度静态凝聚 6 自由度超静定脆性断裂求解层 + Manifold 3.5.5 布尔切割。通过 `uvx physika install-blender` 将扩展装入本机 Blender 5.2.1 并通过 `doctor` 自检。
  2. **修复上游中文节点名兼容缺陷与对象创建性能**：首次小样烘焙触发 `debris.py` 第 131 行 `'NoneType' object has no attribute 'inputs'`，定位根因是本机 Blender 配置启用了中文界面翻译，新建材质节点名为“原理化 BSDF”而非 `"Principled BSDF"`；在脚本入口统一锁定 `en_US` 与关闭新建数据名翻译后解决。同时将上千刚体的创建从逐个 `bpy.ops.rigidbody.object_add`（$O(N^2)$ 场景同步）改为原型对象 `.copy()`（$O(1)$），建场时间从数分钟降至约 3 秒。
  3. **力学标定（同源公平对比）**：构建三跨双层加尔桥比例砌石渡槽（3,254 个凸包石块刚体 + 9,231 个可断裂 `Fixed` 砂浆约束 + 200 碎块深红预切割拱顶石），两侧求解器读取完全同一份 `base_scene.blend`。校准水密基岩边界与砂浆抗拉阈值（立柱 `616`、拱圈 `572`、桥面水道 `506`），使第 24 帧撞击前原生 Bullet 出现 **2,234 块石材自重下沉超 10cm、843 块垮塌超 0.5m**，而 Physika 保持 **严格 0 块移位（`0.0000 m`）**，并在第 28 帧攻城铁球击穿红拱顶石后触发两侧修长桥墩折断、三跨共 **2,957 块石材连环崩塌**且零穿地。
  4. **小样审片与 Metal GPU 双机位渲染**：先抽样渲染全景与微距共 12 张静帧，用脚本量化检查亮度分布与红拱顶石像素占比，随后将主镜头推进至 `35mm` / `-21.2m` 并调高深红斑岩饱和度，双进程并行调用 Apple M5 Metal GPU 渲染完全部 384 张 Cycles 降噪图像（全景 132 帧 × 2，微距 60 帧 × 2）。
  5. **音视频合成与核验**：编写 `compose_video.py` 绘制顶部 136px 双行量化抬头带与底部实时帧遥测栏，按模拟冲击时刻程序化合成铁球重击、脆性碎裂与石块雪崩立体声音轨，输出 17.0 秒 `docs/demo.mp4`（9.1 MB）、`docs/preview.gif`（4.2 MB）与 `docs/comparison.png`（1.5 MB），并通过 `ffprobe` 与完整解码零报错校验。
- 成本：耗时约 1.5 小时（含两轮对话、力学探测标定与 384 帧 Cycles GPU 渲染）；轮数 2 轮，token 未记录。
