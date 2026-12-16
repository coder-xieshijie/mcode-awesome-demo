# 年度鉴定书 · 删档重建侠

一张模拟纸质档案卷宗与精神鉴定单的年度评估页，单文件 HTML，打开即用。内容是对本机作者本人的一年复盘：年度称号、5 维属性、"真本事 vs 致命死穴"对撞、三组打脸对比、两个可点击机关、一张可截图发评论区的结论卡。所有数字都来自本机实查，页面上能看到出处。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) |
| 过程 | [PROCESS.md](PROCESS.md)：MCode · claude-opus-5-5，约 20 分钟 |
| 产物 | [index.html](index.html)：单文件约 15KB，零外部依赖、零网络请求 |
| 截图 | [docs/desktop.png](docs/desktop.png) · [docs/mobile.png](docs/mobile.png) · [docs/after-interaction.png](docs/after-interaction.png) · [docs/share-card.png](docs/share-card.png) |

## 运行

直接用浏览器打开 `index.html`（`open o55-year-v1-demo/index.html`），不需要本地服务。

## 两个机关

- **盖章解封**：右上角红色印章，点一下盖下去，页面上四处涂黑的数据（51 次提交、6459 字规则、80 个 Skill、502 个删除文件）逐条显形。
- **直接删，不另做备份**：第四节的黑按钮，按作者本人的删除规范执行——整页碎开消失，约 0.4 秒后自动重建，重建次数计数 +1，不留恢复副本。系统开启"减少动态效果"时只计数不动画。

结论卡（第 5 节）是一张独立的紧凑卡片，内容全部收在卡片内，适合直接截图。

## 数据出处

页面上的每个数字都是本机实测，不是估计：

| 数字 | 含义 | 取法 |
|---|---|---|
| 51 | 本仓 2026 年提交数 | `git log --since=2026-01-01 --pretty=%s \| wc -l` |
| 6459 | 全局规则文件字数 | 读 `~/.agents/AGENTS.md`，100 行 |
| 80 | 已装 Skill 数 | `ls ~/.agents/skill-library \| wc -l` |
| 502 | 本仓 2026 年删除的文件数（去重） | `git log --since=2026-01-01 --diff-filter=D --name-only --pretty=format: \| sort -u \| wc -l` |

"实勘 14 天"是真的：本仓第一次提交在 2026-12-03，所谓"这一年"在 git 里只查得到两周。页脚把这件事写出来了。

"打脸现场"第二组的三个旧年度页面（精神鉴定报告、特别法庭年度判决书、贪吃蛇是我）是同一天写的三份，次日随目录精简一并删除，可在 `git log -- year-in-review-2026` 与提交 `806f509`、`d8c7db3` 里查到。

## 验证

用无头 Chrome 经 CDP 在两个断点实测，不是目测：

- 1440×1000 与 390×844 两个视口下，`scrollWidth` 均等于视口宽度，全页无元素超出左右边界，无横向滚动。
- 印章点击后 `aria-pressed` 变 `true`，四处涂黑分别显示 `51` / `6459` / `80` / `502`。
- 黑按钮点击后 0.4 秒内正文 `opacity` 降到 0.001，1.3 秒后回到 1，计数由 0 变 1。

已验证的范围仅限上述两档宽度与两个交互；Safari、Firefox 与真实手机未测。
