# 龙行六界 Six Worlds, One Dragon

一条东方龙沿同一条闭合航迹穿过六个"框内的世界"。每过一道画框，世界和龙同时换材质：汉画像石拓片、宋代水墨、北方剪纸、机械龙、赛博霓虹、8-bit 像素。脊柱的相位和航迹是连续的，所以过框那一瞬，左边半条墨龙和右边半条纸龙在同一条脊线上接得住。

片中没有一张手绘图，也没有一秒录音：画面全部由 Canvas 2D 每帧现画，配乐由 Web Audio 现场合成。

| 项 | 位置 |
|---|---|
| prompt | [PROMPT.md](PROMPT.md)：首轮输入原文 |
| 过程 | [PROCESS.md](PROCESS.md)：MiniMax Code，DeepSeek-Flash，约 3 小时 |
| 产物 | [index.html](index.html)：单文件，无依赖、无外部资源、运行时零网络请求 |
| 视频 | [docs/demo.mp4](docs/demo.mp4)：52.5 秒，1440×810 / 30 fps，带合成配乐；[docs/preview.gif](docs/preview.gif)：5.6 秒预览，640×360 / 12 fps |

## 运行

直接用浏览器打开 `index.html`，不需要服务器，也不需要联网。

- 打开即自动播放（无音频）；点右下"声音 开"或任意处先与页面交互后，配乐从当前时刻接上。
- 空格暂停/继续，←/→ 跳上一界/下一界，底部进度条可拖动，刻度是六界的边界。
- 调试参数：`?t=12.4` 冻结在该时刻；`?solo=2&t=3` 只看第 3 界（0 起算）的第 3 秒；`?capture=1` 隐藏播放器外壳。

## 时间轴

| 时间 | 内容 |
|---|---|
| 0.0–1.0 s | 片头《龙行六界》，墨色底、金线和朱印 |
| 1.0–8.5 s | 壹 · 汉画像石拓片 |
| 8.5–16.0 s | 贰 · 宋代水墨 |
| 16.0–23.5 s | 叁 · 北方剪纸 |
| 23.5–31.0 s | 肆 · 机械 |
| 31.0–38.5 s | 伍 · 赛博霓虹 |
| 38.5–46.0 s | 陆 · 8-bit 像素 |
| 46.0–52.5 s | 片尾：2×3 六帧画廊墙 |

每 7.5 秒交界处有 0.62 秒的过框：一道竖向画框从左扫到右，框左是旧世界，框右是新世界，两边用同一时刻的同一套骨架绘制。

## 一套骨架，六种渲染器

龙的骨架在 `buildRig()` 里一次算完：一条闭合 Catmull-Rom 航迹按弧长重采样，44 节脊柱按 20px 间距挂在曲线上；再加侧向行波、颈部抬升、鹿角、龙须、颔须、整片毛领 + 五束火焰鬃、背鳍、火焰尾、四条带爪的腿。六个世界拿到的是同一组节点、同一组角度，只换画法：

| 世界 | 怎么画 |
|---|---|
| 汉画像石 | 纯黑剪影 + 纸色阴线刻（脊线/肋骨/鳞卷/齿/眼），纸纹、石缝、崩口、云气边框 |
| 宋代水墨 | 笔触印章沿脊柱叠两遍做湿笔，背脊压暗，断续鳞弧；山是预渲染的三层模糊山脊 |
| 北方剪纸 | 只有红与纸两色；红色画在离屏画布上，用 `destination-out` 打孔出关节缝、鳞卷、眼睛、口；关节与鬃尾 12fps 步进 |
| 机械 | 逐节装甲板 + 铆钉 + 液压杆 + 黄铜脊轨 + 脉动核心 + 三片推进翼；背景齿轮/蓝图/蒸汽 |
| 赛博 | 暗色剪影 + 发光脊线 + 品红鳞缝 + 全息背鳍 + 虚线龙须；预渲染城市、湿地倒影、雨 |
| 8-bit | 320×180 离屏、16 色、逐行整数画圆；自写 5×7 点阵 HUD，珍珠 + 1000 分 + 1UP |

## 工程结构

```
ds-loong-demo/
  index.html          构建产物：单文件，直接打开
  src/                分模块源码（构建时按顺序拼成 index.html）
    00-head.html      页面骨架、播放器样式
    10-core.js        纹理、航迹、骨架、几何工具
    20-worlds1.js     汉画像石
    22-worlds2.js     宋代水墨、北方剪纸
    23-worlds3.js     机械
    25-worlds4.js     赛博霓虹
    26-worlds5.js     8-bit 像素
    30-audio.js       Web Audio 配器与离线导出
    40-film.js        合成、过框、片头片尾、播放器
    99-tail.html      启动
  tools/
    build.mjs         拼接构建
    shoot.cjs         单帧截图
    sheet.cjs         多时刻截图
    bench.cjs         绘制耗时
    live.cjs          实时帧率
    record.cjs        逐帧录制 + 导出 WAV
  docs/               demo.mp4 / preview.gif
```

## 重录演示

需要 Node.js、FFmpeg 和本机 Chrome（`playwright-core` 复用仓库里其它 demo 的 node_modules）。

```bash
cd ds-loong-demo
node tools/build.mjs
NODE_PATH=../ds-m4-wizard-demo/tools/node_modules node tools/record.cjs   # 1575 帧 + out/score.wav
ffmpeg -y -framerate 30 -i out/frames/f%05d.jpg -i out/score.wav \
  -filter:a "volume=6dB" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 160k -shortest -movflags +faststart docs/demo.mp4
```

## 验证与已知限制

已核对（Chrome headless，1600×900）：

- 六个世界、五次过框、片头、片尾均无控制台报错。
- 实时帧率：每界各 1.6 秒，平均 16.63–16.65ms/帧，p95 16.7–16.8ms（垂直同步 60fps）。
- 过框接缝：石头界与水墨界在分界线上用同一骨架，龙身位置与朝向连续。
- 配乐离线渲染 53.6 秒 / 44.1kHz 立体声，峰值 −8.7dB。
- 逐帧录制 1575 帧无报错。

没核对：

- Firefox、Safari 与移动端浏览器。
- 真实设备上的音频主观听感（只测了电平与时长）。

已知限制：

- 赛博界的湿地倒影是把整条龙再画一遍，是六界里最重的一界。
- 剪纸界的 12fps 只作用于关节、鬃尾和背景团花；脊线仍按连续时间走，为的是过框接缝能对齐。
- 龙飞在环线底部时，身体朝向会自然翻转（腿始终偏向屏幕下方，但不完全竖直）。
