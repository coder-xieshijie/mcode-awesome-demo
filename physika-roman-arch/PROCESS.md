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
  3. **力学标定与首版渲染**：构建三跨双层加尔桥比例砌石渡槽（3,254 个凸包石块刚体 + 9,231 个可断裂 `Fixed` 砂浆约束 + 200 碎块深红预切割拱顶石），双进程调用 Apple M5 Metal GPU 渲染 384 张 Cycles 降噪图像并合成首版视频。
- 成本：约 1.5 小时；轮数 2 轮，token 未记录。

## 2026-12-18

- 人工介入：
  - 用户审片发现首版视频左侧原生 Blender 未击中红拱顶石并询问击中效果：
    > 这个视频,  左边看着好像没有击中红色的啊, 如果击中了会怎么样?
  - 核对坐标并在 `/tmp` 实测两组对照后，用户确认重渲两边均击中红拱顶石的版本：
    > 加大铁球重渲两边都击中版
  - 无手改代码。
- 关键阶段：
  1. **定位首版左路未命中原因**：首版攻城铁球半径 `0.28 m`、飞行高度 `Z = 7.86 m`（下沿 `7.58 m`）；原生 Bullet 在第 1–27 帧因自重提前软塌 `0.86 m`，红拱顶石掉至 `6.71–7.28 m`，导致球从其上方 `30 cm` 掠过。
  2. **调整攻城铁球包络并重跑双路同源烘焙审计**：将铁球调整为半径 `0.55 m`、14 吨、高度 `Z = 7.40 m`（垂直覆盖 `6.85–7.95 m`，在 Physika 中从 `8.16 m` 挑檐下方干净穿过，同时正中两侧红拱顶石）。在 `bake_and_audit.py` 新增 `keystone_blasted_of_200` 审计项，实测两侧均为 **`200 / 200` 块红拱顶石碎片正面击飞**：Physika 撞击前 `0` 移位、撞击后 `2,980` 块石材三跨全塌（断裂 `9,230` 处）；原生 Bullet 撞击前 `2,241` 块下沉（`866` 块掉超 `0.5 m`），红拱顶石被 100% 轰飞后中跨塌落 `1,476` 块，两侧仍有 `1,778` 块断壁悬停在半空。
  3. **全量重渲 384 帧与成片核验**：双进程并行重渲全景与微距共 384 张 Cycles 降噪序列帧，更新 `compose_video.py` 抬头与记分板，输出新版 `docs/demo.mp4`（9.7 MB，17.0s）、`docs/preview.gif`（4.2 MB）与 `docs/comparison.png`（1.5 MB），通过 `ffprobe` 与全片解码零报错校验。
- 成本：约 50 分钟（含双路重烘焙与 384 帧 Cycles GPU 重渲）；本阶段轮数 3 轮，token 未记录。
