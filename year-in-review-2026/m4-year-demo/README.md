# 谢世杰 · 2026 年度体检报告

一个单文件 HTML。把 155 天里对 AI 说过的话（去重后 11,517 条消息、自己敲的 31 万字）、两年日记和三篇周记当体检样本，出一份“年度体检报告”：优点七项、缺点七项，每条附原话和数字；三个可点的机关；末尾一张可单独截屏的判词卡。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) |
| 过程 | [PROCESS.md](PROCESS.md)：MiniMax M4，约 40 分钟 |
| 产物 | [index.html](index.html)：单文件约 76 KB，CSS 和 JS 全部内联，除 Google Fonts 外没有外部资源 |
| 视频 | 未记录：本轮只要求单页 HTML |

## 运行

用浏览器直接打开 `index.html`（`open m4-year-demo/index.html`）。字体从 Google Fonts 加载：Noto Serif SC、Noto Sans SC、IBM Plex Mono、Big Shoulders Display。加载不到时回退到系统的宋体、黑体和等宽字体，版式不变。

## 页面里有什么

| 章节 | 内容 |
|---|---|
| 抬头 | 体检编号、姓名、样本、日期；“这一年”核对后是 155 天 |
| 报告口径 | 开关。“仪器实测”是默认；“本人自述”是公关稿：缺点换成套话，证据隐藏 |
| 01 一般检查 | 四个大数字、十三项结果与参考区间、24 小时消息分布 |
| 02 未见异常 | 七条优点：验收标准、数字对得上、源码级抄作业、敢放手、自省、砍得掉功能、身体 |
| 03 异常项 | 七条缺点：知道代替做到、不结案、判断外包、反复踩坑、主线轮换、时间表、100 倍 |
| 04 自述与实测 | 九行对照，左栏是原话，右栏是数据 |
| 05 口头禅 | 采样器加十二条词频，点“再采一管”或点表格任意一行切换 |
| 06 借口鉴定 | 六条原话，点“驳回”盖章后才显示依据 |
| 07 总检 | 结论、四条医嘱、判词卡 |

## 数字从哪来

- 会话原文：`shijie-hub/brain/data` 下 MCode、Claude Code、Codex 三端的消息，2026-07-13 至 12-13。
- 日记与自述：`shijie-hub/brain/觉察/时间线.md` 和运动记录。
- 周记与月记：`shijie-hub/journal/` 的 W47、W49、W50 和 2026-11。
- 统计脚本在 `tools/corpus_stats*.py`，结果在 `data/stats*.json`。

口径：同一分钟、同一文本算跨端重复，去掉 1,315 条；“自己敲的字”只算 300 字以内消息里的汉字；口头禅按去重后的消息计。页面末尾“方法与口径”一节写全。

## 工程结构

| 路径 | 内容 |
|---|---|
| `index.html` | 构建产物，单文件 |
| `src/template.html` | 页面骨架和字体链接 |
| `src/style.css` | 样式 |
| `src/body.html` | 全部正文 |
| `src/script.js` | 三个交互和判词卡盖章 |
| `tools/build.py` | 内联打包，生成条形码，自检外部引用 |
| `tools/check.py` | 桌面端与手机端实测：截图、文字重叠、横向溢出、三个交互 |
| `tools/check_widths.py` | 360 到 1920 共十二档宽度的横向溢出检查 |
| `tools/corpus_stats*.py`、`tools/corpus_lookup.py` | 语料统计与原话核对 |
| `tools/oneoff/` | 本轮用过的一次性校正脚本 |
| `data/` | 统计结果和检查结果 |
| `docs/` | 实测截图（JPEG） |

## 重新构建与复测

```bash
cd m4-year-demo
python3 tools/build.py          # 生成 index.html
python3 tools/check.py          # 截图和检查，结果写 data/check.json
python3 tools/check_widths.py   # 多档宽度溢出检查
```

`check.py` 需要 Python Playwright 和本机 Google Chrome。加 `--full` 额外输出整页长图。

## 验证与已知限制

已核对：

- 桌面 1440×900 和手机 390×844（2 倍像素）在三种状态下（默认、自述版、全部驳回）文字重叠 0 处、无横向溢出、控制台无报错。
- 360 到 1920 十二档宽度无横向溢出。
- 三个交互实跑：口径开关切换后能切回；采样器连点 13 次回到第 2 条，点表格第 3 行切到“为什么”；驳回章单张和全部各点一次，六张全盖章、依据全显示；判词卡滚到可见时盖章。
- 四个字体在测试环境都加载成功。

已知限制：

- 语料截至 12-13，12-14、12-15 两天不在样本里。
- “截至今天仓里没有 Slide 和逐字讲稿”只核对了仓库目录，没有问本人。
- 只在本机 Chrome 159 上测过，没有测 Safari、Firefox 和真机。
- 字体依赖 Google Fonts，离线时回退系统字体，字形和截图略有差别。
