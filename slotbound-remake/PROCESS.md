# 过程

## 2026-12-04 第一轮：建目录，调研第一轮

- 运行环境：MiniMax Code，模型 MiniMax-M4。
- 人工介入：无。
- 做了：
  1. 确认目标游戏是转运军团 / Slotbound（Steam AppID 4459590）。
  2. 建目录 `slotbound-remake/`，调研和开发分开。
  3. 抓取 Steam 商店数据和 35 条公告（33 条官方社区公告、2 条外部媒体稿），下载 4 张官方截图；原始文件在 `research/raw/`，不入库。
  4. 写调研笔记，已核对的事实和未核对的分开。
  5. 复核：把混进「已核对」的推断移到「未核对」，包括把道具效果写成通用规则、给截图里的图标和数字安含义。
- 没做：开发、录屏。
- 成本：待补。

## 2026-12-04 第二轮：美术素材调研

- 人工介入：无。
- 做了：
  1. 核对许可：Kenney 13 个包（页面和包内 License.txt）、DCSS 图块（OGA 页和包内 LICENSE.txt）、Ninja Adventure、0x72、Pixel Frog（itch 页）、crawl/tiles（GitHub README）。
  2. 下载并看总览图：Kenney 13 个包、DCSS 2010 版图块包；原始文件和总览图在 `research/raw/art/`，不入库。
  3. 排除：Mystic Woods（非商用、不可再分发）、Cainos（不可再分发）、Tiny 16: Basic（CC-BY）。
  4. 写 `research/art-assets.md`。
- 没做：Ninja Adventure、0x72、Pixel Frog 没下载（itch 的文件直链接口对脚本返回 invalid key）；没有开始开发。
- 成本：待补。

## 2026-12-04 第三轮：用浏览器下载 itch 素材包

- 人工介入：用户要求用 browser use 和 computer use 下载。
- 做了：
  1. browser use（内置浏览器）：走完 0x72 的免费下载流程并触发下载，文件没有落盘；查过 `~/Downloads`、Spotlight、`~/.minimax` 里的 zip、应用窗口的下载控件和日志。
  2. computer use（系统默认浏览器 Chrome，新开窗口）：下载 0x72 v1.7（416 KB）和 Ninja Adventure（94.6 MB），都只走「No thanks, just take me to the downloads」免费路径，没有付款；文件从 `~/Downloads` 移进 `research/raw/art/itch/`。
  3. `unzip -t` 通过；解压后核对了许可文件、目录和总览图。
  4. 更新 `research/art-assets.md`：两包移进「已下载核对」，补上 itch 的下载方式。
  5. 关掉本轮开的 Chrome 窗口和内置浏览器标签。
- 没做：Pixel Frog 没下载；没有开始开发。
- 成本：待补。

## 2026-12-04 第四轮：补齐下载，定技术栈

- 用户消息原文：「能下载的都下载, 能复用的都复用, 然后实现, 技术栈以最优效果为前提」。
- 做了：
  1. 下载 Kenney Input Prompts Pixel、Kenney UI Pack RPG Expansion、crawl/tiles Nov-2015（GitHub 整包）。
  2. Pixel Frog Pixel Adventure 1/2 没拿到：内置浏览器的下载页弹窗是空白；系统浏览器的新窗口落到别的桌面空间，移不回来；OpenGameArt 上的同名包标 CC-BY 4.0，和 itch 页面的 CC0 冲突。
  3. 技术栈定为 Godot 4.7.2 + GDScript，480×270 内部分辨率。
- 没做：实现。

## 2026-12-04 第五轮：实现

- 做了：
  1. `dev/tools/prep_assets.py`：只拷用到的素材，生成符号图标、战场背景和 manifest，带上许可文件。
  2. 核心逻辑：数值表、老虎机（8 条连线、小丑、大奖、微调、2×2 旋转）、战斗模拟。
  3. 界面：标题、战斗（老虎机、摆放、吸收、锁定、自动战斗、选卡、重掷）、图鉴、结算；音乐和音效。
  4. 无头测试和自动对局；数值调了三轮。
  5. 修掉的问题：怪物「独眼巨人」的数据键和素材文件名不一致；敌人出生点在战场外；九宫格边距取小；演示截图没等画面画完。
- 没做：命运石、商店、无尽模式、局外成长、存档、手柄。

## 2026-12-04 第六轮：录屏和文档

- 做了：演示模式按波次切换节奏（第 1 波和 Boss 波正常速度，其余快进），用种子 8 录到通关；剪出 69.9 秒的 `docs/demo.mp4` 和 5.5 秒的 `docs/preview.gif`；写设计说明、README、根索引和许可。
- 成本：第四到六轮合计约 1.5 小时。
