# 转运军团 Slotbound 复刻

3×3 老虎机召唤 + 自动战斗的 Roguelite 防守。转动老虎机，连成中奖线召唤单位，吸收弱单位养出主力，撑过 20 波和两个 Boss。

- 引擎：Godot 4.7.2（GDScript，gl_compatibility 渲染器）
- 画面：480×270 内部分辨率，16px 网格，整数倍放大（默认窗口 1440×810）
- 素材：Ninja Adventure、0x72 DungeonTileset II、Kenney、crawl/tiles（CC0），Fusion Pixel 字体（OFL）；许可文件在 dev/assets/licenses/
- 哪些规则是核对过的、哪些是自定的，见 [dev/DESIGN.md](dev/DESIGN.md)

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) |
| 过程 | [PROCESS.md](PROCESS.md) |
| 产物 | [dev/](dev/) 工程，运行方式见下 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：标题页、图鉴四个页签、开局选核心、第 1 波正常速度、第 2–9 波快进、第 10 波 Boss 战、第 11–19 波快进、第 20 波 Boss、胜利结算，69.9 秒，1920×1080 |

## 运行

需要 Godot 4.7（`godot` 在 PATH 上，或用环境变量 `GODOT` 指定）。

```bash
./run.sh                                                        # 首次会先无头导入资源，再启动
(cd dev && godot --headless --fixed-fps 60 --path . -s tests/test_core.gd)   # 无头逻辑测试和自动对局
```

本机装的是 .NET 版 Godot 4.7.2，没有做网页导出。

## 操作

| 操作 | 按键 |
|---|---|
| 旋转老虎机 | 空格，或点老虎机右侧的拉杆 |
| 微调第 1 / 2 / 3 列 | 1 / 2 / 3，或点列下方的 ▼ |
| 开战 | 回车，或点「开战」 |
| 摆放单位 | 拖到空地 |
| 吸收 | 把一个单位拖到另一个单位上 |
| 锁定 / 解锁 | 右键点单位 |
| 用「捣蛋鬼的魔方」 | 点道具栏里的它，再点一个格子 |
| 选卡 | 点卡片；「重掷」花金币换一批；「跳过」不选 |
| 切换速度 | Tab，或点速度按钮 |
| 图鉴 | C，或点「图鉴」 |

## 玩法要点

- 六个符号对应六个职业：剑战士、弓弓兵、杖法师、盾盾卫、马骑兵、帽牧师。
- 一次旋转里同符号连成的线越多，召唤出的单位越稀有；9 格全同出棱彩。
- 吸收同职业单位升星，吸收其他职业加属性。
- 每波过后三选一道具；开局和第 5、10、15 波过后三选一核心。
- 第 10、20 波是 Boss 波：单位全倒直接失败。

## 目录

```
dev/project.godot, scenes/, scripts/   Godot 工程
dev/scripts/core/     data.gd 数值表、slot.gd 老虎机、sim.gd 战斗模拟
dev/scripts/game/     main / title / battle / codex / result / ui
dev/tests/            无头测试
dev/tools/            prep_assets.py 素材准备
dev/assets/           用到的素材和许可文件
research/             机制调研、美术素材调研、原始缓存（不入库）
docs/                 演示视频和预览动图
```

## 验证

- 无头测试：老虎机连线、小丑、大奖、微调、2×2 旋转、战斗模拟、同种子结果一致、Boss 波失败判定、输入路径（微调扣费、吸收、魔方），全部通过。
- 自动对局：自动玩家每波最多转 8 次时 8 局通关 7 局；演示节奏下每波最多 5 次，16 局通关 8 局。
- 演示视频是实机录制（Godot `--write-movie`），用种子 8 打到通关。

## 已知限制

- 数值是自定的一套，不是原作数值。
- 没有命运石、商店、无尽模式、局外成长、存档和手柄支持。
- 战场是俯视 3/4 视角，不是原作的侧视。
- Pixel Frog Pixel Adventure 1/2 没下载到，没有用到。

## 重录演示视频

```bash
mkdir -p /tmp/slotbound
(cd dev && godot --path . --write-movie /tmp/slotbound/full.avi --fixed-fps 30 -- --demo --seed=8 --shots=/tmp/slotbound)
ffmpeg -i /tmp/slotbound/full.avi -vf "scale=1920:1080:flags=neighbor" -c:v libx264 -pix_fmt yuv420p -crf 20 -c:a aac -b:a 128k -movflags +faststart docs/demo.mp4
ffmpeg -ss 36.4 -t 5.5 -i /tmp/slotbound/full.avi -vf "scale=640:360:flags=neighbor,fps=15" -loop 0 docs/preview.gif
```

换种子或改数值后结局会变，重录前先用演示节奏跑一遍无头测试挑一个通关的种子：`godot --headless --fixed-fps 30 --path . -s tests/test_core.gd -- demo 1 2 3 4 5 6 7 8`。
