# 小王子 The Little Prince, scene by scene

一张模拟孔版印刷（Risograph）的交互插画纸，把《小王子》全书 24 个场景按章节顺序排在一张单文件 HTML 里。没有图片、字体、第三方库或网络请求，纯 Canvas 2D 绘制，四色油墨叠印、手绘线条 3 Hz 抖动，开页后逐个印出再自动巡游。格式和印制手法参照 Kevin Ngo 的 *a small light, room by room*。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) · 英译本放在 [`refs/`](refs/) |
| 过程 | [PROCESS.md](PROCESS.md)：MiniMax M4，约 3 小时 |
| 产物 | [index.html](index.html)：单文件约 274KB，纯 Canvas 2D，零外部依赖；线上版 [q9fu4jdzqb9oc.space.mcode.cn](https://q9fu4jdzqb9oc.space.mcode.cn/) |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：53.0 秒，1152×720 / 30 fps，无声，内容见下方“重录演示视频” |

## 运行

直接用浏览器打开 `index.html`（`open little-prince/index.html`），不需要本地服务。

- 开页后 24 个场景逐个浮现，4.8 秒后相机自动按书的顺序逐章巡游，每停在一章左下角浮出该章的章节卡片（原文摘录来自 [`refs/The Little Prince - Jeff Mcneill.txt`](refs/The%20Little%20Prince%20-%20Jeff%20Mcneill.txt)）。
- 交互：拖拽平移（带惯性）、滚轮以鼠标为中心缩放、触屏双指缩放、双击任意场景飞过去、方向键或 WASD 平移、`+`/`-` 缩放、`0` 回到整张画纸、`C` 开关章节卡片。操作会暂停巡游，静止 30 秒后恢复。
- 支持的 URL 参数（从代码里读出）：`?fit` 显示整张画纸并关闭巡游，`?room=<id>` 打开指定场景，`?nowander` 关闭巡游，`?zoom=<n>` 指定倍率，`?t=<秒>` 冻结时间，`?variant=0|1|2` 固定抖动帧，`?nocard` 隐藏卡片，`?instant` 立即烘焙并在完成后把页面标题改成 `ready`。

24 个场景 id（按章节顺序）：`hat`、`sheep`、`astronomer`、`baobabs`、`sunsets`、`thorns`、`rose`、`departure`、`king`、`vain`、`drinker`、`businessman`、`lamplighter`、`geographer`、`serpent`、`echo`、`garden`、`fox`、`switchman`、`merchant`、`march`、`well`、`wall`、`star`。

## 参考文件与入库说明

- 格式与印制参考：Kevin Ngo 的 *a small light, room by room*，本仓不收录，原作见 [a-small-light-three.vercel.app](https://a-small-light-three.vercel.app/)。
- `refs/The Little Prince - Jeff Mcneill.txt`：《小王子》英文译本原文（Jeff Mcneill，CC BY-NC-ND 4.0），章节卡片引用的出处。
- 入库的 `index.html` 与线上版的差别：移除了 MCode 发布网站时附加在 `</body>` 前的访问统计脚本和“Created by MiniMax Code”悬浮球，其余内容与线上版逐字节一致。

## 重录演示视频

需要 Node.js、Python 3、FFmpeg 和本机安装的 Google Chrome。

```bash
cd little-prince/tools
npm install                              # playwright-core 1.65.0
node record_demo.js ../out/rec           # 录 81 秒素材，本机约 1.5 分钟
python3 edit_demo.py ../out/rec ../docs/demo.mp4
```

`record_demo.js` 在无头 Chrome 里接管页面时钟和 `requestAnimationFrame`，按 1/60 秒步进、每两帧截一张图（30 fps），同时用同一时钟驱动章节卡片的淡入淡出。`edit_demo.py` 从中剪出 8 段（共 53.0 秒），缩放到 1152×720（控制体积在 20MB 内）：

1. 开页整张画纸逐个印出，巡游自动飞进第 1 章 *The Hat*，浮现章节卡片。
2. 自动飞到第 2 章 *The Sheep*，滚轮放大到网点细节，再拖拽平移。
3. 按 `0` 回到整张画纸，双击飞进第 8 章 *The Rose*。
4. 双击飞进第 10 章 *The King*。
5. 双击飞进第 14 章 *The Lamplighter*。
6. 双击飞进第 21 章 *The Fox*。
7. 双击飞进第 25 章 *The Well*。
8. 双击飞进第 26 章 *The Wall*。

## 验证与已知限制

已核对：

- 本地 `file://` 打开只发出 1 个网络请求（`index.html` 本身），全程 81 秒（2430 帧）控制台和页面内部 `window.__lp.errors` 均为 0 条报错。
- 印刷浮现、自动巡游、滚轮放大到 6 倍、拖拽平移、按 `0` 归位、双击飞往多个场景、章节卡片显隐都在录制过程中触发并写入 `frames.jsonl`。
- `docs/demo.mp4` 经 `ffmpeg -v error -i docs/demo.mp4 -f null -` 完整解码无错，13MB，53.0 秒。

没核对：

- 真实时钟下的帧率（1440×900 与 4K）和手机触屏手势。
- 24 章卡片的引文是否逐字匹配 `refs/The Little Prince - Jeff Mcneill.txt`。
- 成片抽帧时本轮工具环境不支持直接查看图片内容，画面视觉质量未由本会话肉眼复核（仅通过 `frames.jsonl` 核对了每帧缩放、聚焦场景与卡片状态，以及 FFmpeg 完整解码）。
