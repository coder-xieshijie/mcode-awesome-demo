# 美术素材调研

前提：

- 仓库是公开的 MIT 仓，只用许可明确的素材，优先 CC0。
- 原作的美术不能用：Slotbound 的图是开发者用 AI 做的，没有许可。
- 「已下载核对」是下载并看过总览图；「未下载」是只在素材页核对了许可和作者写的清单。
- 体积和尺寸是 2026-12-04 下载时的情况。

## 结论

- 能直接用的：Ninja Adventure（CC0）一套覆盖带动画的角色、怪物、Boss、道具、地块、界面、特效、音效和背景音乐；Kenney 系列（CC0）补界面面板按钮、卡片边框和音效；DCSS 图块（CC0）补怪物和物品图标；0x72（CC0）补带动画的备用单位和武器；仓里已有的 pixelfx 特效（MIT）和 Fusion Pixel 字体（OFL）。
- 现成包里没有的：老虎机柜体、转轴、拉杆；侧视战场背景（原作是森林、洞穴、沙漠的侧视风景，这些包都是俯视地块）；马符号。
- itch 的包要用浏览器下载，脚本直接请求文件接口会返回 invalid key。

## 已下载核对

### 适合复刻的

| 包 | 许可 | zip 体积 | 网格 | 看到了什么 | 用在哪 |
|---|---|---|---|---|---|
| Ninja Adventure（Pixel-Boy & AAA） | CC0（包内 LICENSE.txt 是 CC0 1.0 全文） | 94.6 MB | 16×16；角色精灵表 64×112（4 个方向 × 7 行），怪物精灵 64×64，头像 38×38 | 92 个角色目录、66 个怪物、20 个 Boss；道具 420 个文件（装备、武器、食物、宝箱、药水、材料）；界面 361 个文件（技能图标、输入提示、木质主题面板、表情、对话框、字体）；特效 105 个文件；音效 132、音乐 41、短乐句 15；地块 26 套（沙漠、地牢、野外、房屋、遗迹、火山等） | 己方单位、敌人、道具图标、界面、特效、背景音乐 |
| 0x72 DungeonTileset II v1.7 | CC0（itch 页面；包内只有 README，没有许可文件） | 416 KB | 16×16 为主，另有 16×28、16×23、32×36 | 370 张帧图：骑士、精灵、矮人、法师、蜥蜴人、兽人、哥布林、骷髅、恶魔等着色版本，多数有待机 4 帧和奔跑 4 帧；武器 27 张（剑、弓、矛、斧等）；墙、地板、门、宝箱、药水、心形界面图标 | 备用单位和敌人；老虎机的武器符号 |
| Kenney Roguelike Characters | CC0 | 63 KB | 16×16 部件，精灵表 918×203 | 纸娃娃部件：头（肤色、胡子、绿皮）、躯干（多色）、头饰和发型、五官、盾（圆、鸢形、纹章）、武器（剑、斧、锤、弓、杖） | 拼出各职业单位；老虎机的武器和盾符号 |
| Kenney Tiny Dungeon | CC0 | 99 KB | 16×16，132 张单图 | 10 个角色、约 8 个怪物、剑斧锤弓盾、药水、钥匙、宝箱、地牢砖 | 少量现成单位和怪物；符号 |
| Kenney Roguelike/RPG Pack | CC0 | 715 KB | 16×16，精灵表 968×526 | 大量地形、建筑、家具、树木、物件，少量角色和动物 | 俯视场景，不是侧视战场 |
| Kenney Tiny Town | CC0 | 182 KB | 16×16，132 张 | 草地、树、房屋、栅栏、水井、工具 | 俯视场景 |
| Kenney Pixel UI Pack | CC0 | 142 KB | 9-slice 48×48 | 面板、按钮（多色）、勾选、滑块、箭头、光标 | 界面 |
| Kenney Fantasy UI Borders | CC0 | 359 KB | 48×48 面板和分隔线 | 线稿边框（白、深、灰），可着色 | 道具卡片边框 |
| Kenney RPG Audio | CC0 | 965 KB | 50 个 ogg | 布料、书、门、砍、脚步等 | 音效 |
| Kenney Interface Sounds | CC0 | 835 KB | 100 个 ogg | 点击、返回、关闭等 | 界面音效 |
| Kenney Impact Sounds | CC0 | 801 KB | 130 个 ogg | 脚步、撞击 | 战斗音效 |
| Kenney Music Jingles | CC0 | 1.2 MB | 85 个 ogg | 5 种风格的短 jingle | 开奖、结算 |
| DCSS crawl-tiles（2010 版） | CC0 | 2.7 MB | 32×32，3149 个文件 | 怪物 547、物品 645、玩家 759、地牢 559、法术 156、特效 91、杂项 72、界面 7 | 敌人、道具图标、老虎机符号 |

Ninja Adventure 的 README 写明 CC0、署名不是必须。DCSS 的玩家目录是裸体基底加装备层，不能直接当单位用；包里已经剔除非 CC0 的图块，清单在 utility/Deleted List.txt。

### 下载了但题材不符

| 包 | 许可 | 看到了什么 |
|---|---|---|
| Kenney Tiny Battle | CC0 | 现代战争载具（坦克、飞机、舰船、工厂、旗帜），只有少量士兵 |
| Kenney Pixel Platformer | CC0 | 平台跳跃的卡通角色和地形 |
| Kenney Game Icons | CC0 | 50×50 矢量扁平图标（箭头、音频、手柄键位），不是像素风 |

## 只核对了许可，没有下载

| 包 | 许可 | 页面写明的内容 | 拿不到的原因 |
|---|---|---|---|
| Pixel Frog Pixel Adventure 1/2 | CC0（itch 页面） | 平台跳跃的角色、物件、地块、道具，PNG | itch 包，没拿到：内置浏览器的下载页弹窗是空白；系统浏览器的新窗口落到别的桌面空间；OpenGameArt 上的同名包标 CC-BY 4.0，和 itch 页面冲突 |

Ninja Adventure 的作者把 Godot 4 演示工程放在 GitHub（pixel-boy/NinjaAdventure），里面只有 5 个角色精灵文件，不是完整包。

## 第三轮补充下载

| 包 | 许可 | 体积 | 用途 |
|---|---|---|---|
| crawl/tiles（GitHub，Nov-2015） | CC0，要排除 TILES_UNDER_UNKNOWN_LICENSE.md 里列的图块 | 整包 4.8 MB，解包 17 MB | 符号图标用了 long_sword1、longbow1、staff00、shield1、hat1 |
| Kenney Input Prompts Pixel | CC0 | 327 KB | 键位提示图块；本作没用到 |
| Kenney UI Pack RPG Expansion | CC0 | 214 KB | 纸面风格界面；本作没用到 |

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
| 己方单位（六个职业、分支、觉醒） | Ninja Adventure 92 个角色目录，精灵表带 4 个方向和 7 行动画，另有头像和分帧；Roguelike Characters 部件可以拼 | — |
| 敌人 | Ninja Adventure 66 个怪物、20 个 Boss；0x72 的兽人、哥布林、骷髅、恶魔等；DCSS 547 个 | — |
| 老虎机符号（剑、弓、法杖、盾、帽子） | DCSS 物品里有剑 16、弓 6、杖 26、盾 7、巫师帽 2、头盔 4；0x72 武器 27 张；Roguelike Characters 和 Tiny Dungeon 也有武器和盾 | 马没有现成的 |
| 道具、核心、印记图标 | DCSS 物品 645 个；Ninja Adventure 道具 420 个文件 | 数量够，具体对应要挑 |
| 界面 | Ninja Adventure 木质主题面板、对话框、输入提示、技能图标；Kenney Pixel UI Pack、Fantasy UI Borders | 老虎机柜体、转轴、拉杆没有现成的 |
| 战场背景 | Ninja Adventure 地块 26 套，都是俯视 | 侧视的森林、洞穴、沙漠背景要自己画或用代码生成 |
| 特效 | pixelfx；Ninja Adventure 特效 105 个文件；DCSS 特效 91 个 | — |
| 字体 | Fusion Pixel；Ninja Adventure 带 1 个 ttf 和 2 张像素字体图 | — |
| 音频 | Ninja Adventure 音效 132、音乐 41、短乐句 15；Kenney 四个包 | — |

## 风格和网格

Kenney 是 16px（包内说明），Ninja Adventure 的精灵表是 16px 网格（64×112），0x72 的 README 写明每块 16×16，DCSS 是 32px，混用会花。先定一个基准网格再挑素材。原作战场上的单位比 16px 精灵大，32px 的 DCSS 更接近原作比例，但 DCSS 缺现成的单位。

## 复用时的规矩

- 只用 CC0、MIT、OFL 这类许可；CC-BY 要署名，CC-BY-SA 和非商用不用。
- 素材入库时把包里的许可文件一起放进去，并在根 README 的「许可」一节登记。
- 仓库约定 demo 之间不共享代码，所以是拷贝文件，不跨目录引用。

## itch 包的下载方式

- 游戏页点 Download Now，弹窗里点「No thanks, just take me to the downloads」，下载页点对应文件的 Download；只走免费路径，不付款。
- 脚本直接请求文件接口会返回 invalid key。
- 内置浏览器（browser use）能走到触发下载，但 2026-12-04 这次文件没有落盘：查过 `~/Downloads`、Spotlight、`~/.minimax` 里的 zip、应用窗口的下载控件和日志。
- 系统浏览器（Chrome）把文件存到 `~/Downloads`，再移进下面的缓存目录。

## 本地缓存

`research/raw/art/` 不入库，约 243 MB：`kenney/*.zip`、`crawl-tiles_oct-5-2010.zip`、`itch/*.zip`、`extracted/`、`sheets/`（总览图）、`pages/`（素材页原文）。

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
