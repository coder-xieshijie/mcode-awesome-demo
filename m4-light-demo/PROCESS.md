# 过程

| 项 | 记录 |
|---|---|
| 运行环境 | MiniMax Code，模型 MiniMax M4；用到的 Skill：`browser-use:control-in-app-browser`（内置浏览器试玩验证）。其余检查用 playwright-core 1.65.0 驱动本机 Google Chrome（无头，Metal） |
| 耗时 | 约 1 小时 10 分钟 |
| 人工介入 | 无：首轮 prompt 直出，之后没有追加消息，也没有手改 |
| 关键阶段 | 见下 |
| 成本 | 工具调用约 50 轮；token 未记录 |

首轮 prompt 见 [PROMPT.md](PROMPT.md)。

## 关键阶段

1. 读根 README 的约定和 `torchlight-depths` 的四件套做法；确认 three.js 0.187.0 在 jsDelivr 可达。
2. 分四段写 `last-light.html`：页面与公共着色器；场景与几何；卷浪、雨、雾、光柱；后期合成、游戏逻辑、评测面板。
3. 无头 Chrome 加载和试玩，查出并修掉三个错误：
   - JS 里把 uniform 包装对象当成了向量（`U.uBeam.w.value`）。
   - 屋顶几何把顶点数组当成了扁平数组，生成 NaN。
   - 卷浪整体沉在海面以下，只露出一条边。
4. 看截图调画面：评测面板的数值被挤出面板，改成右下角的横条；光柱末端有硬边，改成完全淡出；卷浪的泡沫铺满整道浪，改成蓝色浪身加白色浪唇；陆地线条太碎，改用平滑法线。
5. 写 `test_logic.js`，用页面里的 `advance()` 快进，覆盖两种结束条件、重开、得分、风暴升级、评测面板、窗口尺寸和 CDN 降级，24 项全过。
6. 写 `record_demo.js` 和 `edit_demo.py`，按固定种子和脚本玩家录制、剪辑。第一次成片 41.9 MB，超过 20 MB 上限，调整编码参数后为 18.7 MB。
7. 在 MCode 内置浏览器里实际试玩一遍，把 `MODEL_REPORT` 里「只在无头 Chrome 测过」改成「macOS 上的 Chrome 和内置浏览器」。
8. 用最终页面重录视频，写四件套文档，同步根索引。
