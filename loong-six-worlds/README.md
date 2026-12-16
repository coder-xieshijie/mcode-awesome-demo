# 龙行六界 · 主题合集 (Loong: Six Worlds)

同一道题的多版本实现归档：一条东方龙沿同一条闭合航迹穿过六个带画框的世界（汉画像石拓片 → 宋代水墨 → 北方剪纸窗花 → 机关机械龙 → 赛博霓虹夜 → 8-bit 像素游戏）。每过一道画框，世界与龙同时换材质，但脊柱相位与飞行航迹保持连续；全片由单文件 HTML（Canvas 2D + Web Audio）现场生成，零外部素材、零运行时网络请求。

## 版本索引

| 子目录 | 作品 | 模型与客户端 | 日期 | prompt | 过程 | 产物 | 视频 |
|---|---|---|---|---|---|---|---|
| [`ds-1214-mm-loong-demo`](ds-1214-mm-loong-demo/README.md) | 龙行六界 · 六材一骨 | DeepSeek-Flash（MCode） | 2026-12-14 | [PROMPT.md](ds-1214-mm-loong-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-loong-demo/PROCESS.md) · 约 1.5 小时 | [index.html](ds-1214-mm-loong-demo/index.html) | [demo.mp4](ds-1214-mm-loong-demo/docs/demo.mp4) |
| [`ds-loong-demo`](ds-loong-demo/README.md) | 龙行六界 Six Worlds, One Dragon | DeepSeek-Flash（MCode） | 2026-12-14 | [PROMPT.md](ds-loong-demo/PROMPT.md) | [PROCESS.md](ds-loong-demo/PROCESS.md) · 约 3 小时 | [index.html](ds-loong-demo/index.html) | [demo.mp4](ds-loong-demo/docs/demo.mp4) |
| [`ds-1214-mm-v2-loong-demo`](ds-1214-mm-v2-loong-demo/README.md) | 龙行六界 · Loong Through Six Worlds | DeepSeek-Flash（MCode） | 2026-12-14 | [PROMPT.md](ds-1214-mm-v2-loong-demo/PROMPT.md) | [PROCESS.md](ds-1214-mm-v2-loong-demo/PROCESS.md) · 约 30 分钟 | [index.html](ds-1214-mm-v2-loong-demo/index.html) | [demo.mp4](ds-1214-mm-v2-loong-demo/docs/demo.mp4) |
| [`ds-m4-loong-demo`](ds-m4-loong-demo/README.md) | 龙行六界 · Loong Across Six Worlds | DeepSeek-Flash（MCode） | 2026-12-14 | [PROMPT.md](ds-m4-loong-demo/PROMPT.md) | [PROCESS.md](ds-m4-loong-demo/PROCESS.md) · 约 40 分钟 | [index.html](ds-m4-loong-demo/index.html) | 未记录 |
| [`m4-loong-demo`](m4-loong-demo/README.md) | 龙行六界 · M4 Loong | MiniMax M4（MCode） | 2026-12-14 | 见 [README.md](m4-loong-demo/README.md) | 见 [README.md](m4-loong-demo/README.md) | [index.html](m4-loong-demo/index.html) | 未记录 |
| `ds-1214-loong-demo` | 龙行六界（早期草稿） | 未记录 | 2026-12-14 | 未记录 | 未记录 | [index.html](ds-1214-loong-demo/index.html) | 未记录 |

## 快速演示

在仓库根目录下运行：

```bash
# 代表作（六材一骨）：演示视频 / 浏览器直接打开单文件 HTML
open loong-six-worlds/ds-1214-mm-loong-demo/docs/demo.mp4
open loong-six-worlds/ds-1214-mm-loong-demo/index.html

# 其他版本可直接用浏览器打开各自的 index.html
open loong-six-worlds/ds-loong-demo/index.html
open loong-six-worlds/ds-1214-mm-v2-loong-demo/index.html
open loong-six-worlds/m4-loong-demo/index.html
```

## 许可

各子目录的画面、纹理与每一个音符均由其目录内代码生成，无第三方素材，以仓库根 [MIT 许可](../LICENSE) 发布。
