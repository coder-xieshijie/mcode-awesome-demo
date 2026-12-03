# 火把地牢 TORCHLIGHT DEPTHS

一个单文件 HTML 的 three.js 等距视角地牢探索游戏：举着火把、握着剑的冒险者从页面打开起就自己探索、战斗、开宝箱、找钥匙、下楼，一层层往下走，不需要任何输入；玩家随时可以用键盘或手柄接管。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：原题出自 X 上的 Loktar |
| 过程 | [PROCESS.md](PROCESS.md)：MiniMax M4，约 3 小时 |
| 产物 | [index.html](index.html)：单文件约 885KB，内联 three.js r187，不加载外部资源；线上版 [itb5cu1qdcmzt.space.mcode.cn](https://itb5cu1qdcmzt.space.mcode.cn/) |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：59.7 秒，1280×720 / 30 fps，带游戏自己合成的声音，内容见下方“重录演示视频” |

## 运行

用支持 WebGL 2 的浏览器直接打开 `index.html`（`open torchlight-depths/index.html`），不需要本地服务。

- 开局就自动玩。点右下角的 `click for sound`，或者按任意键、点任意处，会打开声音。
- WASD 或方向键移动，空格挥剑，手柄也能用。HUD 左下角从 `AUTO` 变成 `MANUAL`；松手 4 秒后回到自动。
- 页面支持的 URL 参数（从代码里读出）：`?seed=N` 固定地牢种子，`?depth=N` 从第 N 层开始，`?q=0..3` 画质档位（帧时长持续偏高时页面也会自己降档），`?test` 是调试模式：不跑主循环，暴露 `window.__dbg`。正常模式下 `window.__td.state()` 返回层数、血量、金币、击杀数、是否手动等状态。

## 入库的 index.html 与线上版的差别

MCode 发布网站时在 `</body>` 前附加了访问统计脚本和“Created by MiniMax Code”悬浮球。这两段不属于游戏，入库的 `index.html` 已将其移除，其余内容与线上版逐字节一致。

## 重录演示视频

需要 Node.js、Python 3、FFmpeg 和本机安装的 Google Chrome（在 macOS 上用 Metal 渲染 WebGL）。

```bash
cd torchlight-depths/tools
npm install                          # playwright-core 1.65.0
node record_demo.js ../out/rec       # 画面约 4 分钟，之后音频离线渲染约 10 分钟
python3 edit_demo.py ../out/rec ../docs/demo.mp4
```

`record_demo.js` 在无头 Chrome 里接管页面的时钟、`requestAnimationFrame` 和定时器，固定按 1/60 秒一帧推进，每两帧截一张图（30 fps）。它同时固定 `Math.random` 的种子，把游戏的 `AudioContext` 换成按同一时钟计时的 `OfflineAudioContext`，所以画面不掉帧，也不会触发页面的自动降画质，声音和画面在同一条时间线上。

录制分两段：第一段从开局录到下到第 2 层后 5 秒，其中第 3 秒点开声音，第 44–50 秒用 WASD 加空格接管；然后快进，不截图；第二段从第 3 层录到 Boss 击杀后下到第 4 层。每帧的游戏状态写在 `frames.jsonl` 里，用来找剪辑点。

`edit_demo.py` 按游戏内时间剪出 8 段，剪辑点写在它的 `SEGMENTS` 里：

1. 开局，右下角的 click for sound 提示，点开声音，第一个宝箱。
2. 键盘接管，HUD 显示 MANUAL。
3. 松手 4 秒后回到 AUTO，自动喝药。
4. 尖刺陷阱旁的战斗，拿到钥匙。
5. 开锁、下楼、到第 2 层。
6. 到达第 3 层。
7. 第 3 层 Boss THE WARDEN 的战斗和击杀。
8. 下到第 4 层。

录制按确定性设计，重录应该得到同样的时间线，但没有重跑核对过。剪辑点按这次录像选定，如果重录后时间线变了，要看画面重新选。

## 验证与已知限制

已核对：

- 录制共跑了 314 秒游戏内时间，打到第 4 层，击杀 98 只怪；控制台 0 条报错。
- 7049 帧的状态里，主角卡进墙（`inWall`）和坐标失效（`nan`）始终为 false；56% 的帧处于战斗状态。
- 用真实时钟在无头 Chrome 里打开页面 12 秒，没有报错；把窗口改成 800×1000 后画布跟着变化，画面正常。

没核对：

- 普通浏览器里能不能稳定 60 fps。上面那次无头测试测到 50–52 fps，但当时另一个 Chrome 进程正在渲染音频，这个数不能当结论。
- 手柄。
- 声音只看了电平（平均 −25 dB，峰值 −1.5 dB），没有人耳试听，音画同步也没有听着核对。
