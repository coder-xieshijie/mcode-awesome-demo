# 已核对事实

来源标记：[商店] Steam 商店 API（2026-12-04 抓取）；[公告] Steam 官方社区公告，括号里是版本号；[截图] 商店页截图（`research/raw/steam_ss_N.jpg`，本地缓存）。

## 概况

| 项 | 内容 | 来源 |
|---|---|---|
| 名称 | 转运军团 - Slotbound | [商店] |
| AppID | 4459590；试玩版 4906570 | [商店] |
| 开发 / 发行 | Optima Arch | [商店] |
| 发售 | 商店标注 2026 年 11 月 12 日；官方 1.0 公告发于 11 月 13 日，原定 11 月 10 日，因 Steam 审核推迟 | [商店][公告] |
| 价格 | 国区 ¥42.00，无折扣 | [商店] |
| 平台 | Windows、macOS | [商店] |
| 类型 | 单人；Roguelite 自动战斗防守；3×3 老虎机召唤 | [商店][公告] |
| 其他 | 64 个成就、13 种语言、手柄支持、Steam 云、家庭共享 | [商店] |
| 开发者 | 独立开发者，2025-10-17 开始做这款游戏，自述没有游戏开发经验 | [公告] |
| 销量 | 官方公告：11-16 突破 10 万份，11-19 突破 20 万份 | [公告] |

第三方页面有「发行：育碧」的说法，与 [商店] 的 Optima Arch 矛盾，以 [商店] 为准。

## 界面布局（[截图] 1–4，1920×1080）

本节只写截图上看得到的内容，各处图标和数字的含义推断在 [unverified.md](unverified.md)。

- 左侧是老虎机：三列、每列三格，右侧有拉杆；机顶显示一个数字（截图 1 是 200，截图 3 是 250）。
- 老虎机左上角有一个紫色图标带计数（4、4、3），右上角有书本图标，每列下方有一个 ▼ 按钮。
- 顶栏从左到右：金币图标加数字、心形图标加数字、人形图标加 n/N（6/7、7/7、20/20）、蓝色水晶图标加数字、骷髅图标加 n/N（9/20、8/20、20/20）、带图标的「还有 N 波」或「当前波次」。
- 战场在右侧：带血条的单位在左，另一侧是绿色怪物；单位头顶有绿、蓝两条横条；战场左上角是黑色裂隙；顶部中间是一排数字（截图 1 是 7、8、9、11），其中一个放大高亮，数字之间夹着恶魔图标。
- 截图 3 顶部有一条红色长条，上方写着「血尾」。
- 战场左上角外侧有一张带数字的卡片（1、4、7）。
- 底部左侧是一排带颜色边框和数量角标的图标；底部中间是另一排图标，左侧标 n/8。
- 右侧竖排按钮：▶、柱状图、旗帜，以及右下角三个圆形按钮。
- 截图 2：顶行三个法杖连成一线并高亮，战场出现召唤光柱；悬浮提示显示「白骨法师（传说）概率：0.1%」。
- 截图 4：三张卡片，名称是「贪婪之球」「倒转时钟」「捣蛋鬼的魔方」，稀有度分别是 COMMON、UNCOMMON、RARE。
  - 贪婪之球：每个被微调推出的基础符号可获得 50 金币，每波最多 100；触发：常驻。
  - 倒转时钟：未中奖后，下次旋转费用减少 25；触发：未中奖时。
  - 捣蛋鬼的魔方：将老虎机上的一个 2×2 区域顺时针旋转 90 度；触发：每波 1 次；标着「点击使用」。
  - 底部按钮是「返回」和「重掷 💎0」。

## 核心循环

1. 准备阶段不限时（v0.2.0 取消了准备倒计时），拉杆转动 3×3 老虎机。
2. 连成中奖线即召唤单位（[商店][截图] 2）。
3. 弱单位被强单位吸收以强化；可手动锁定单位，不让它被当作吸收材料（v0.3.0）；按住吸收会先吸收稀有度最低的单位（v1.0.3）。
4. 单位转职：六个「职业」（原称 family），转职时选「分支」（v1.0.1 措辞调整）；另有觉醒系统（v0.4.0）。
5. 布置好后开战，战斗自动进行，支持 2 倍、3 倍速。
6. 撑过普通波、审判波和 Boss 波；通关后可进无尽模式。

## 老虎机

- 大奖：9 格全是同一符号（Joker 算）时必出棱彩（Prism）单位（v1.0.3 概率书原文）。
- 稀有度：公告里出现 Normal、Rare、Legendary、Prism、Special 五种；Jester 是 Special。
- 黄金拉杆（Golden Lever）：金色符号落在多条中奖线上时，这些线的单位都升一级稀有度（v1.0.1）；公告还提到 X2 召唤出多个单位时全部升稀有度（v1.0.0(8)），X2 的含义未核对。
- 微调（Nudge）：快捷键 1/2/3；有「微调后再付一次连线」的成就（v1.0.3）。费用和次数限制未核对。
- Blast：和微调并列的操作（v1.0.0(9) 提到 no-Blast 任务），效果未核对。
- 概率书：v1.0.3 提到「老虎机的概率书」，内容未核对；道具和核心能改变概率（[商店]）。

## 单位

- 印记（Imprint）：单位召唤时随机获得（[商店]）。公告里出现的印记：Overlord、Chain、Enlarge、Shadow Clone、Chill、Fear、Execute、Earthquake、Meteor、Soul Split、Skyward Strike、Volley、Buildup、Blind、Bash、Knockback、Undying Soul、Poison。
- 特性（Trait）：召唤时随机，v0.2.5 大改、v0.4.0 再调。公告里出现的：Anchored Stance、Bounty、Concentration。
- 阵营协同（Faction Synergy）：v0.4.0 加入，当时标为 beta。阵营有 Empire、Outlaw、Forest、Tribe、Arcane、Abyss，协同分档；Abyss 的协同是 Grudge（攻击过 Abyss 单位的敌人，5 秒内受到更多 Abyss 伤害）；Tribe 的协同是 Momentum of War。
- 公告里出现的单位：Deadeye、Grimwolf Orc、Chrono Walker、Crescent Queen、Moon Priestess、Wasteland Camel（可骑乘）、Illusionist、Valkyrie、Black Guard、Spear Adept、Executioner、Lance Master、Dominion、Angel of Ruin、Titan（原 Duelist Revenant）、Jester、Healer、High Priest；基础职业有战士、弓兵、法师等（试玩版公告）。
- 属性：攻击（ATK）、攻速、生命、护盾；结算里有承伤页签和护盾来源明细（v1.0.3）。
- 单位可拖放；右键固定单位信息面板（v1.0.3）；单位可放进 Wooden Watchtower。

## 道具与核心

- 道具：v0.4.0 整体重做。公告里明确是道具的：Cursed Mushroom、Tunnel、Rockfall、Burning Heart。
- 核心（Core）：改变老虎机规则，v0.3.0 几乎全部重做；最多持有 8 个（v0.2.7）；Joker 图标「算作任意单位符号」（v1.0.4(2)）；有「核心 Rate-Up」永久升级（v1.0.0(9)）。明确是核心的：Hammer of Fate；和 Echo Shell 的额外使用相关的：Rebound Axis、Cycle Bell。
- 归类未核对的：Golden Lever、Lucky Nail、Witch's Torch、Spore Shroom、Echo Shell，以及 [截图] 4 的三张卡片。

## 波次、关卡、模式

- 按关卡（Stage）推进：公告提到 Stage 1、Stage 2（Deep Cave）、Stage 6；难度至少含 Easy、Normal。
- 每关有 Boss 波（v1.0.0(6) 降低了每关第一个 Boss 的难度）；有审判波（Judgment Waves）。
- 无尽模式：150 波之后毒印记的伤害不再成长（v1.0.2）；超过 1000 波也计入排行；有 Host Selection（公告提到可选择金币）；会出现新的 host、精英和 Boss。
- 排行榜：通关用时榜和无尽榜；国区曾不显示（v1.0.3 修复）。
- 存档：支持局内中途保存；有存档的战场再开新局会先确认。

## 局外成长

- 源石（Originite）：放弃时结算已获得的源石（v1.0.3）。战败也按已赢得的波次给一些升级货币（v1.0.0(9)）；升级货币和源石是不是同一种，未核对。
- 升级界面：Units 分区有 11 个节点，另有 5 个阵营节点（v1.0.0(3)）；稀有单位在普通难度通关第 2 关后解锁；核心 Rate-Up 在普通难度通关第 1 关后解锁。
- 图鉴：可按阵营查看单位（v1.0.3）。
- 命运石（Fate Stone）任务：每局有任务目标；重掷是永久升级（开局一次，之后每击败一个 Boss 再得一次）；任务名有 Gambler's Instinct、Law of Odds、Fate's Choice、Last One Standing、Boot Camp、Relay Race、Six Fates、Blessing of Six、Four Lines at Once；Milestone 和 Blessing Stone 两种命运石不再给 Normal 单位。
- 商店：按钮上显示距下次刷新还有几波；可重掷。

## 操作

| 操作 | 按键 |
|---|---|
| 转动老虎机 | 空格 |
| 切换吸收模式 | A |
| 命运石 | Q |
| 商店重掷 | R |
| 微调第 1 / 2 / 3 列 | 1 / 2 / 3 |
| 图鉴 | C |
| 返回 | Esc |
| 固定单位信息 | 右键 |
| 吸收 | 按住（吸收窗口里 A、空格也有效） |

## 敌人

公告里出现的敌人：Wolf、Eye Bat、Stinger Bat、Hell Warden。
