# 白鹈鹕的二十种画法 · 主题合集 (Pelican · Twenty Styles)

同一道题的多版本实现归档：一只白鹈鹕骑着自行车，用 60 秒穿过二十幅不同时代的画（从撒哈拉岩画、汉画像石、宋代山水，到浮世绘、星月夜、呐喊，再到示波器、8-bit 游戏、蒸汽波，最后在代码编辑器里由一行行 SVG 现场画出）。全片 0 张手绘图、0 秒录音，画面由 `p5.js` + `p5.brush` 逐帧绘制，配乐由 Web Audio 合成。

## 版本索引

| 子目录 | 作品 | 模型与客户端 | 日期 | prompt | 过程 | 产物 | 视频 |
|---|---|---|---|---|---|---|---|
| [`m4-tihun-demo`](m4-tihun-demo/README.md) | 鹈鹕骑行 · 二十幅画 | MiniMax M4（MCode） | 2026-12-13 | [PROMPT.md](m4-tihun-demo/PROMPT.md) | [PROCESS.md](m4-tihun-demo/PROCESS.md) · 约 1 小时 | [index.html](m4-tihun-demo/index.html) | [demo.mp4](m4-tihun-demo/docs/demo.mp4) |
| [`ds-1214-mm-tihun-demo`](ds-1214-mm-tihun-demo/README.md) | 二十道画框 Twenty Frames（画框传送门转场） | DeepSeek-Flash（MCode） | 2026-12-14 | [PROMPT.md](ds-1214-mm-tihun-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-tihun-demo/PROCESS.md) · 约 35 分钟 | [index.html](ds-1214-mm-tihun-demo/index.html) | [demo.mp4](ds-1214-mm-tihun-demo/docs/demo.mp4) |
| [`ds-1214-mm-v2-tihun-demo`](ds-1214-mm-v2-tihun-demo/README.md) | 白鹈鹕 · 二十种画法（金框卡纸转场 + 矢量蓝图幕） | DeepSeek-Flash（MCode） | 2026-12-14 | [PROMPT.md](ds-1214-mm-v2-tihun-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-v2-tihun-demo/PROCESS.md) · 约 25 分钟 | [index.html](ds-1214-mm-v2-tihun-demo/index.html) | [demo.mp4](ds-1214-mm-v2-tihun-demo/docs/demo.mp4) |
| [`ds-1214-tihun-demo`](ds-1214-tihun-demo/README.md) | 画框之间 Between Frames（滑纸转场） | DeepSeek-Flash（DSH） | 2026-12-14 | [PROMPT.md](ds-1214-tihun-demo/PROMPT.md) | [PROCESS.md](ds-1214-tihun-demo/PROCESS.md) · 约 30 分钟 | [index.html](ds-1214-tihun-demo/index.html) | [demo.mp4](ds-1214-tihun-demo/docs/demo.mp4) |
| [`ds-m4-tihun-demo`](ds-m4-tihun-demo/README.md) | 白鹈鹕穿过二十幅画 Twenty Worlds（单文件内联版） | DeepSeek-Flash（MCode） | 2026-12-13 | [PROMPT.md](ds-m4-tihun-demo/PROMPT.md) | [PROCESS.md](ds-m4-tihun-demo/PROCESS.md) · 约 3 小时 | [index.html](ds-m4-tihun-demo/index.html) | [demo.mp4](ds-m4-tihun-demo/docs/demo.mp4) |
| [`ds-tihun-demo`](ds-tihun-demo/README.md) | 白鹈鹕的二十种画法（初版） | DeepSeek-Flash（MCode） | 2026-12-13 | [PROMPT.md](ds-tihun-demo/PROMPT.md) | [PROCESS.md](ds-tihun-demo/PROCESS.md) · 约 40 分钟 | [index.html](ds-tihun-demo/index.html) | [demo.mp4](ds-tihun-demo/docs/demo.mp4) |

## 快速演示

在仓库根目录下运行：

```bash
# MiniMax M4 版：演示视频 / 浏览器直接打开
open pelican-twenty-styles/m4-tihun-demo/docs/demo.mp4
open pelican-twenty-styles/m4-tihun-demo/index.html

# 画框传送门版：演示视频 / 浏览器直接打开
open pelican-twenty-styles/ds-1214-mm-tihun-demo/docs/demo.mp4
open pelican-twenty-styles/ds-1214-mm-tihun-demo/index.html
```

## 许可

各子目录 `vendor/`（或内联代码）包含第三方库 `p5.js` 2.4.0（LGPL-2.1）与 `p5.brush` 3.3.2（MIT），许可文件随库放在同目录；其余画面与配乐全部由各子目录代码生成，以仓库根 [MIT 许可](../LICENSE) 发布。
