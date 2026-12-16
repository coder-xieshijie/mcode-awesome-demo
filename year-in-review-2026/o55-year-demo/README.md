# MCode 特别法庭 · 年度判决书

读完本机 MiniMax Code 里的全部记录，给用户谢世杰写的年度锐评单页：把他和 MCode 相识的 152 天写成一份刑事判决书。优点算作「从轻情节」，缺点写成「罪状」，每一条判断都附上他自己的原话和日期当证物，左边贴他立的规矩，右边贴他实际做的事。

视觉母题是印刷判决书：暖色纸张噪点、宋体粗标题、双线分栏、红色审判专用章（SVG 代码绘制）、手写红笔批注、证物标签。没有用蓝紫渐变，也没有后台卡片网格。

![判词卡截屏模式](docs/share-card.jpg)

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：首轮输入原文 |
| 过程 | [PROCESS.md](PROCESS.md)：Claude Opus 5.5 High（Antigravity），约 40 分钟 |
| 产物 | [index.html](index.html)：单文件网页（约 69 KB，内联 CSS/JS，字体走 Google Fonts）；取证脚本在 [scripts/](scripts/)，截图、体检与录屏工具在 [tools/](tools/) |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：79 秒，1440×900 / 30 fps，H.264，8.8 MiB；[docs/preview.gif](docs/preview.gif)：5.6 秒，720 宽，1.8 MiB |

## 运行

直接双击 `index.html`（`file://` 即可）。联网时加载 Noto Serif SC、Ma Shan Zheng、Bodoni Moda 和 JetBrains Mono；离线时回退到系统宋体、楷体和等宽字体，排版不会塌。

## 页面结构

| 卷 | 内容 |
|---|---|
| 刊头 | 案号「（2026）码审字第 1159 号」（1159 是根会话数）、标题「默认往少里做」、被告信息、审判专用章 |
| 卷一 · 案情 | 十项卷宗数据（152 天、1,159 个会话、335 亿 token、700 次 session-dispatch 等）、24 小时消息分布、各模型会话占比 |
| 卷二 · 从轻情节 | 五条真优点，每条三份证物加一句「本庭认为」 |
| 卷三 · 罪状 | 八项指控：被告立的规矩 vs 经查的事实，附红笔锐评；外加八条附带轻罪 |
| 卷四 · 当庭对质 | **交互 1**：「表面人设 / 真实底色」开关，八张卡片整体翻面，也可单张点开 |
| 卷五 · 口头禅复读机 | **交互 2**：红色大按钮（或空格键）随机触发一句口头禅，计数滚动、打字机显示、红笔点评；下方芯片可直选 |
| 卷六 · 辩护意见 | **交互 3**：六张借口卡，点击盖下「驳回」章并展开裁定 |
| 卷七 · 判决 | 本庭认为、判决主文、落款；**判词卡**：九句判词各附出处，「重新宣判」换句，「截屏模式」整屏只留卡片（Esc 退出） |

## 数据怎么来的

全部只读访问本机数据，原始抽取结果放在 `data/`（已 gitignore，不入库）：

1. `scripts/extract.py`：从 `~/.minimax/v2/sqlite/runtime-state.sqlite` 读会话元数据，从各会话 `messages.jsonl` 取 role=user 的消息，只保留根会话，剥掉运行时注入的提醒块。
2. `scripts/clean_stats.py`：再滤掉定时任务、跨会话消息、goal 续跑、runaway guard 等自动内容，得到 1,599 条消息和按小时、星期、工作目录的统计。
3. `scripts/counts.py`：口头禅句式计数、模型家族会话数、token 与技能用量。
4. 把消息按时间切成 8 段，交给 8 个只读子 Agent 并行通读，各自产出带原话和时间戳的取证清单；页面上的每句引文再用 `scripts/verify_quotes.py` 回原始数据逐字核对（`scripts/quotes.txt` 里的 60 条全部命中）。

重跑：

```bash
cd o55-year-demo
python3 scripts/extract.py && python3 scripts/clean_stats.py && python3 scripts/counts.py
python3 scripts/verify_quotes.py            # 核对 quotes.txt 里的引文
```

口径说明：以被告名义发出的消息里有大量 Agent Lord / Bunny 代写的派单，所以句式计数偏高，页面上已注明；原话引用只取本人亲手输入或派单中标明「用户原话」的部分。按公开仓要求，页面不含内部域名、MR 编号、同事姓名和任何凭据。

## 验证

```bash
cd o55-year-demo
npm i                      # 只装 playwright-core，用本机 Chrome
node tools/shoot.mjs       # 1440 / 820 / 390 / 360 四个宽度整页截图 + 布局体检 → out/
node tools/screens.mjs 375 812 m   # 手机逐屏截图 → out/screens/
```

`shoot.mjs` 检查三件事：页面横向溢出、文本元素被裁切、叶子文本块逐行包围盒相交。四个宽度的结果都是横向溢出 0、裁切 0、重叠 0，控制台无报错。

## 重录视频

```bash
cd o55-year-demo
node tools/record.mjs      # 约 80 秒脚本化浏览 → out/video/*.webm
ffmpeg -ss 1.2 -i out/video/*.webm -vf "fps=30,scale=1440:-2" -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -movflags +faststart -an docs/demo.mp4
ffmpeg -ss 32.8 -t 5.6 -i docs/demo.mp4 -vf "fps=12,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" docs/preview.gif
```

## 已知限制

- 数据只覆盖本机 MCode（2026-07-16 起），其他客户端里的对话不在案卷内；「一年」实际是 152 天。
- 时间分布按会话开始时间统计，同一会话里的后续消息都记在开场的那个小时。
- 判词卡没有内置导出 PNG，靠「截屏模式」配合系统截图。
