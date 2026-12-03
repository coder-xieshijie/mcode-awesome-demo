# 余烬防线 Emberline

像素塔防。夜林里只剩最后一簇篝火，黑暗里的生物正沿着小路涌来——用六种元素塔、每波三选一的圣物和三个主动技能守住它。

- 引擎：Godot 4.7（GDScript，gl_compatibility 渲染器）
- 画面：480×300 内部分辨率，24px 网格，整数倍放大（默认窗口 1440×900）
- 特效素材：[pixelfx](https://github.com/patch-gg/pixelfx)（MIT）导出的精灵表；塔、地形、道具、界面、Boss 为本仓自绘
- 音频：全部由 `tools/audio` 程序合成

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md) |
| 过程 | [PROCESS.md](PROCESS.md)：MiniMax M4，约 4 小时 |
| 产物 | 本工程，运行方式见下 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：片头 4 秒是第 20 波 Boss 血月蚀王战，接着是标题页、图鉴三个 tab、选图页，再由自动玩家在森林图普通难度 3 倍速打完一局。剪出开局与第 1 波圣物三选一、第 10 波 Boss 蚀火之王与之后的三选一、第 19 波三选一与第 20 波 Boss 血月蚀王、结算界面，87.5 秒，960×600 |

## 运行

需要 Godot 4.7（`godot` 在 PATH 上，或用环境变量 `GODOT` 指定）。

```bash
./run.sh            # 首次会先无头导入资源，再启动
# 或
godot --headless --path . --import   # 只需一次
godot --path .
```

## 网页版（HTML）

工程带 Web 导出预设（`export_presets.cfg`，单线程、无需 COOP/COEP 响应头）。导出需要**非 .NET 版** Godot 4.7.2 和它的 Web 导出模板（.NET 版引擎会拒绝 Web 导出）：

```bash
godot --headless --path . --export-release "Web" build/web/index.html   # 用标准版引擎
node tools/patch_web.mjs build/web                                      # 纯 HTTP 托管补丁，见下
tools/serve_web.sh                                                      # 起本地服务，浏览器打开提示的地址
```

网页版必须通过 HTTP 访问，直接双击 index.html 不行。声音在第一次点击后才会响，存档写在浏览器本地存储里。当前导出的体积约 77.6MB（wasm 39.5MB + 资源包 38.1MB）。

### 纯 HTTP 托管

Godot 的网页加载器要求安全上下文（HTTPS 或 localhost），因为它要用 AudioWorklet。放在用 IP 地址的纯 HTTP 站点上时，原始导出会停在 `Secure Context - Check web server configuration (use HTTPS)`。`tools/patch_web.mjs` 改导出壳 `index.js` 的三处：放行安全上下文检查、只在 AudioWorklet 存在时加载音频位置 worklet、没有它时采样照常开播。这样引擎会退到 ScriptProcessor 音频驱动，声音还在，输出延迟比 AudioWorklet 高。补丁只动加载器，wasm 和资源包不变。

## 操作

| 操作 | 按键 |
|---|---|
| 选塔 / 放置 | `1`–`6` 或点底部卡片，再点空地（按住 Shift 连续放置） |
| 取消 / 取消选中 | 右键 或 `Esc` |
| 选中塔 | 左键点塔；`U` 升级、`X` 出售、`T` 切换目标优先级 |
| 主动技能 | `Q` 陨石（再点地面）、`W` 霜环、`E` 天罚 |
| 下一波 | `N` 或点“下一波”（提前召唤有金币奖励） |
| 变速 / 暂停 | `F` 在 1x/2x/3x 间切换、`空格` 暂停 |
| 静音 | `M` |

## 玩法要点

- **六座塔**，各 3 级，3 级分两个分支：箭塔（连弩 / 鹰眼）、炮塔（迫击炮 / 燃烧弹）、霜塔（暴风雪 / 深冻）、雷塔（风暴 / 磁暴）、法塔（湮灭 / 咒印）、圣坛（战歌 / 守护）。
- **伤害与抗性**：物理受护甲减免，魔法受魔抗减免；飞行敌人炮塔打不到。
- **状态**：燃烧（持续伤害）、减速 / 冻结、麻痹、咒印（增伤）、感电（增伤）。
- **圣物**：每波结束三选一（可花金币重掷），共 26 种，分普通 / 稀有 / 史诗。
- **敌人**：20 种，含分裂、治疗、护盾、再生、飞行和两个 Boss（第 10、20 波）。
- **三张地图 × 三档难度**，通关后记录星级，可继续无尽模式。

## 目录

```
assets/fx/         pixelfx 导出的特效精灵表（png + json）
assets/sprites/    自绘：towers / maps / props / enemies / ui / misc
assets/audio/      程序合成的音效与音乐（wav）
assets/fonts/      Fusion Pixel 12px（OFL）
scripts/core/      data.gd 数据表、sim.gd 纯逻辑模拟、autoplayer.gd 自动玩家
scripts/game/      main / title / map_select / battle / hud / dock / draft / result / codex
scripts/fx/        敌人、塔、弹道、闪电、飘字、环境粒子
scripts/ui/        像素界面工具
tools/             资产管线（见下）
tests/sim_test.gd  无头平衡测试
docs/              截图与演示视频
PROMPT.md          首轮 prompt 原文
```

## 资产管线

所有资产都能从代码重新生成。特效需要一份 pixelfx 克隆（`PIXELFX_DIR` 指向它，或放在仓库旁的 `../pixelfx`、`../../patch-gg/pixelfx`）。

```bash
node tools/export_fx.mjs --preview   # 按 tools/fx_manifest.mjs 导出特效表，build/ 里出预览图
node tools/art/towers.mjs            # 塔（24 个形态）
node tools/art/maps.mjs              # 地形、场景道具、data/maps.gen.json
node tools/art/boss.mjs              # Boss
node tools/art/ui.mjs                # 界面图集
node tools/art/misc.mjs              # 弹道、光标、影子
node tools/art/icon.mjs              # 应用图标
node tools/audio/synth.mjs           # 全部音频
node tools/audio/verify.mjs          # 音频测量与频谱图
```

地图源数据在 `data/maps.json`（路径拐点 + 障碍掩码），`tools/art/maps.mjs` 据此生成地形贴图和游戏读取的 `data/maps.gen.json`。

## 测试与调试

```bash
# 自动玩家用真实模拟层跑完三张图 × 三档难度，输出每局结果
godot --headless --path . --script res://tests/sim_test.gd -- --quiet

# 调试：自动对局并截图（窗口模式）
godot --path . -- --auto --map=forest --diff=normal --speed=8 --shots=30,result --shotdir=/tmp/shots
godot --path . -- --screens=/tmp/shots     # 标题 / 图鉴 / 选图
godot --path . -- --auto --uitest --shotdir=/tmp/shots   # 走一遍界面操作路径
```

### 重录演示视频

`--demo` 是录视频用的模式，要和 `--auto` 一起用：先在标题页停 4 秒，依次翻过图鉴的「塔 / 敌人 / 圣物」三个 tab，再到选图页，然后由自动玩家开打。每波结束后，圣物三选一界面会先停约 2.6 秒，期间第一张卡片高亮，然后通过界面选中这张卡；结算界面保持 8 秒后退出。用 Godot 的 `--write-movie` 按固定帧率录下画面和声音，再用 FFmpeg 剪辑，按最近邻放大 2 倍；最后从剪好的片子里截 4 秒第 20 波 Boss 战放到片头，让视频一开始就是战斗画面。

```bash
mkdir -p /tmp/emberline
godot --path . --write-movie /tmp/emberline/full.avi --fixed-fps 30 -- --demo --auto --map=forest --diff=normal --speed=3 --shots=result --shotdir=/tmp/emberline
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 /tmp/emberline/full.avi)
FO=$(echo "$D - 310 - 1.2" | bc)
ffmpeg -i /tmp/emberline/full.avi -filter_complex "
[0:v]trim=0:27,setpts=PTS-STARTPTS[v1];[0:a]atrim=0:27,asetpts=PTS-STARTPTS,afade=t=out:st=26.6:d=0.4[a1];
[0:v]trim=154:181,setpts=PTS-STARTPTS[v2];[0:a]atrim=154:181,asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=26.6:d=0.4[a2];
[0:v]trim=310:$D,setpts=PTS-STARTPTS[v3];[0:a]atrim=310:$D,asetpts=PTS-STARTPTS,afade=t=in:d=0.3,afade=t=out:st=$FO:d=1.2[a3];
[v1][a1][v2][a2][v3][a3]concat=n=3:v=1:a=1[v][a];[v]scale=960:600:flags=neighbor,format=yuv420p[vo]" \
  -map "[vo]" -map "[a]" -c:v libx264 -preset slow -tune animation -crf 26 -c:a aac -b:a 128k -movflags +faststart /tmp/emberline/body.mp4
# 片头：截 64.5–68.5 秒的第 20 波 Boss 战放到最前，接缝处音频淡入淡出 0.2 秒
ffmpeg -i /tmp/emberline/body.mp4 -filter_complex "
[0:v]trim=64.5:68.5,setpts=PTS-STARTPTS[hv];[0:a]atrim=64.5:68.5,asetpts=PTS-STARTPTS,afade=t=out:st=3.8:d=0.2[ha];
[0:v]setpts=PTS-STARTPTS[mv];[0:a]asetpts=PTS-STARTPTS,afade=t=in:d=0.2[ma];
[hv][ha][mv][ma]concat=n=2:v=1:a=1[v][a]" \
  -map "[v]" -map "[a]" -c:v libx264 -preset slow -tune animation -crf 26 -pix_fmt yuv420p -r 30 -c:a aac -b:a 128k -movflags +faststart docs/demo.mp4
```

- 录制时会弹出 Godot 窗口，大约 1 分 40 秒后自动关闭；中途关掉窗口，录像就会断在那里。
- 开头 27 秒（首页、图鉴、选图、开局、第 1 波三选一）每次都一样。后两段的剪辑点是按某一次录像抽帧选的。自动对局每次的过程不完全一样，几次实测分别在游戏内 751、791、802 秒结算，所以重录后要看画面重新选剪辑点，片头 Boss 战的截取点也一样。
- `--shots` 只等结算这一个时刻。如果在结算前加了游戏内时间点，而对局已经提前结束，录制就不会停。

## 素材与授权

- 特效精灵表来自 [patch-gg/pixelfx](https://github.com/patch-gg/pixelfx)，MIT；许可证与声明见 `assets/fx/PIXELFX_LICENSE.md`、`assets/fx/PIXELFX_NOTICE.md`。
- 字体 Fusion Pixel Font，SIL OFL 1.1，见 `assets/fonts/OFL.txt`。
- 其余美术、音频、代码为本仓原创。
