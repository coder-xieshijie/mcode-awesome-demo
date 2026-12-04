# 美术素材调研

前提：

- 仓库是公开的 MIT 仓，只用许可明确的素材，优先 CC0。
- 原作的美术不能用：Slotbound 的图是开发者用 AI 做的，没有许可。
- 「已下载核对」是本轮下载并看过总览图；「未下载」是只在素材页核对了许可和作者写的清单。
- 体积和尺寸是 2026-12-04 下载时的情况。

## 结论

- 能直接用的：Kenney 系列（CC0）覆盖界面面板按钮、卡片边框、音效、单位部件、武器和盾符号；DCSS 图块（CC0）覆盖怪物和物品图标；仓里已有的 pixelfx 特效（MIT）和 Fusion Pixel 字体（OFL）。
- 最合适但要手动下载的：Ninja Adventure（CC0）。页面写明有 50+ 带动画角色、30+ 怪物、9 个 Boss、60+ 道具、地块、UI、特效、100+ 音效和 37 首音乐。itch 的下载流程脚本拿不到，需要浏览器手动下载。
- 现成包里没有的：老虎机柜体、转轴、拉杆；侧视战场背景（原作是森林、洞穴、沙漠的侧视风景，Kenney 和 DCSS 都是俯视地块）；循环背景音乐（Kenney 只有短 jingle）。

## 已下载核对

### 适合复刻的

| 包 | 许可 | zip 体积 | 网格 | 看到了什么 | 用在哪 |
|---|---|---|---|---|---|
| Kenney Roguelike Characters | CC0 | 63 KB | 16×16 部件，精灵表 918×203 | 纸娃娃部件：头（肤色、胡子、绿皮）、躯干（多色）、头饰和发型、五官、盾（圆、鸢形、纹章）、武器（剑、斧、锤、弓、杖） | 拼出各职业单位；老虎机的武器和盾符号 |
| Kenney Tiny Dungeon | CC0 | 99 KB | 16×16，132 张单图 | 10 个角色、约 8 个怪物、剑斧锤弓盾、药水、钥匙、宝箱、地牢砖 | 少量现成单位和怪物；符号 |
| Kenney Roguelike/RPG Pack | CC0 | 715 KB | 16×16，精灵表 968×526 | 大量地形、建筑、家具、树木、物件，少量角色和动物 | 俯视场景，不是侧视战场 |
| Kenney Tiny Town | CC0 | 182 KB | 16×16，132 张 | 草地、树、房屋、栅栏、水井、工具 | 俯视场景 |
| Kenney Pixel UI Pack | CC0 | 142 KB | 9-slice 48×48 | 面板、按钮（多色）、勾选、滑块、箭头、光标 | 界面 |
| Kenney Fantasy UI Borders | CC0 | 359 KB | 48×48 面板和分隔线 | 线稿边框（白、深、灰），可着色 | 道具卡片边框 |
| Kenney RPG Audio | CC0 | 965 KB | 50 个 ogg | 布料、书、门、砍、脚步等 | 音效 |
| Kenney Interface Sounds | CC0 | 835 KB | 100 个 ogg | 点击、返回、关闭等 | 界面音效 |
| Kenney Impact Sounds | CC0 | 801 KB | 130 个 ogg | 脚步、撞击 | 战斗音效 |
| Kenney Music Jingles | CC0 | 1.2 MB | 85 个 ogg | 5 种风格的短 jingle | 开奖、结算；不是循环背景音乐 |
| DCSS crawl-tiles（2010 版） | CC0 | 2.7 MB | 32×32，3149 个文件 | 怪物 547、物品 645、玩家 759、地牢 559、法术 156、特效 91、杂项 72、界面 7 | 敌人、道具图标、老虎机符号 |

DCSS 的玩家目录是裸体基底加装备层，不能直接当单位用。包里已经剔除非 CC0 的图块，清单在 utility/Deleted List.txt。

### 下载了但题材不符

| 包 | 许可 | 看到了什么 |
|---|---|---|
| Kenney Tiny Battle | CC0 | 现代战争载具（坦克、飞机、舰船、工厂、旗帜），只有少量士兵 |
| Kenney Pixel Platformer | CC0 | 平台跳跃的卡通角色和地形 |
| Kenney Game Icons | CC0 | 50×50 矢量扁平图标（箭头、音频、手柄键位），不是像素风 |

## 只核对了许可，没有下载

| 包 | 许可 | 页面写明的内容 | 拿不到的原因 |
|---|---|---|---|
| Ninja Adventure（Pixel-Boy & AAA） | CC0 | 50+ 带动画角色和头像、30+ 带动画怪物、9 个 Boss、60+ 道具、地块、100+ 音效、37 首音乐、UI、30+ 特效、2 款字体 | itch 的文件直链接口对脚本返回 invalid key，要浏览器手动下载 |
| 0x72 DungeonTileset II v1.7 | 素材 CC0，代码 MIT | 页面标题是 16x16 DungeonTileset II，简介写「免费图块、带动画角色、武器等」，正文说重调了配色；第三方扩展包另有许可 | 同上 |
| Pixel Frog Pixel Adventure 1 | CC0 | 平台跳跃的角色、物件、地块、道具，PNG | 同上 |
| crawl/tiles（GitHub，Nov-2015） | CC0，要排除 TILES_UNDER_UNKNOWN_LICENSE.md 里列的图块 | 比 2010 版新的 32×32 图块，按目录分 | 可以用 GitHub raw 按需取，本轮没取 |

Ninja Adventure 的作者把 Godot 4 演示工程放在 GitHub（pixel-boy/NinjaAdventure），里面只有 5 个角色精灵文件，不是完整包。

## 排除

| 包 | 原因 |
|---|---|
| Slotbound 原作美术和音频 | 没有许可，公开仓里不能用 |
| Mystic Woods（Game Endeavor） | 免费版只限非商用，且不可再分发 |
| Cainos Pixel Art Top Down - Basic | 可商用可改，但不可再分发，不能随仓入库 |
| Tiny 16: Basic（OpenGameArt） | CC-BY 4.0 和 3.0，可用但必须署名，优先级低于 CC0 |

## 仓里已有、可复用

| 素材 | 许可 | 位置 | 怎么复用 |
|---|---|---|---|
| pixelfx 特效精灵表 | MIT | pixel-game-demo/assets/fx/ | 把用到的精灵表和许可文件拷进本目录 |
| Fusion Pixel 12px 字体 | OFL | pixel-game-demo/assets/fonts/ | 连同 OFL.txt 拷进本目录 |

## 需求对照

| 需求 | 现成覆盖 | 缺口 |
|---|---|---|
| 己方单位（六个职业、分支、觉醒） | Roguelike Characters 部件可以拼；Ninja Adventure 有带动画角色（未下载） | 16px 部件没有动画帧 |
| 敌人 | Tiny Dungeon 约 8 个；DCSS 547 个；Ninja Adventure 30+ 怪物和 9 个 Boss（未下载） | — |
| 老虎机符号（剑、弓、法杖、盾、帽子） | DCSS 物品里有剑 16、弓 6、杖 26、盾 7、巫师帽 2、头盔 4；Roguelike Characters 和 Tiny Dungeon 也有武器和盾 | 马没有现成的 |
| 道具、核心、印记图标 | DCSS 物品 645 个 | 数量够，具体对应要挑 |
| 界面 | Pixel UI Pack、Fantasy UI Borders | 老虎机柜体、转轴、拉杆没有现成的 |
| 战场背景 | 只有俯视地块 | 侧视的森林、洞穴、沙漠背景要自己画或用代码生成 |
| 特效 | pixelfx；DCSS 特效 91 个 | — |
| 字体 | Fusion Pixel | — |
| 音频 | Kenney 四个包 | 没有循环背景音乐 |

## 风格和网格

Kenney 是 16px（包内说明），0x72 和 Ninja Adventure 的页面标签写 16x16，DCSS 是 32px，混用会花。先定一个基准网格再挑素材。原作战场上的单位比 16px 部件大，32px 的 DCSS 更接近原作比例，但 DCSS 缺现成的单位。

## 复用时的规矩

- 只用 CC0、MIT、OFL 这类许可；CC-BY 要署名，CC-BY-SA 和非商用不用。
- 素材入库时把包里的许可文件一起放进去，并在根 README 的「许可」一节登记。
- 仓库约定 demo 之间不共享代码，所以是拷贝文件，不跨目录引用。

## 本地缓存

`research/raw/art/` 不入库，约 40 MB：`kenney/*.zip`、`crawl-tiles_oct-5-2010.zip`、`extracted/`、`sheets/`（总览图）、`pages/`（素材页原文）。

重跑下载：

```bash
# Kenney：先取签名直链再下载（页面和接口对默认 UA 返回 403，要带浏览器 UA）
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'
slug=tiny-dungeon
id=$(printf 'assets/%s' "$slug" | xxd -p | tr -d '\n')
url=$(curl -sS -A "$UA" -H "Referer: https://kenney.nl/assets/$slug" "https://kenney.nl/download-link/$id" | jq -r .url)
curl -sS -L -A "$UA" -H "Referer: https://kenney.nl/assets/$slug" -o "kenney_$slug.zip" "$url"

# DCSS 2010 版
curl -sS -L -o crawl-tiles_oct-5-2010.zip 'https://opengameart.org/sites/default/files/crawl-tiles%20Oct-5-2010.zip'
```
