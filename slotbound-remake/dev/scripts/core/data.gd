class_name Data
## 数值表和规则常量。原作数值没有一手资料，这一套是自定的，逐条说明见 dev/DESIGN.md。

const SYMBOLS: Array[String] = ["sword", "bow", "wand", "shield", "horse", "hat"]
const MAX_WAVES := 20

const RARITY: Array[Dictionary] = [
	{"name": "普通", "mult": 1.0, "color": Color("e8e4d8")},
	{"name": "稀有", "mult": 1.6, "color": Color("5aa9ff")},
	{"name": "传说", "mult": 2.5, "color": Color("ffb347")},
	{"name": "棱彩", "mult": 4.0, "color": Color("ff7ad9")},
]

const BASE_WEIGHTS := {"sword": 27.0, "bow": 23.0, "wand": 19.0, "shield": 13.0, "horse": 8.0, "hat": 6.0, "joker": 4.0}

const UNITS := {
	"sword": {"name": "战士", "actor": "warrior", "hp": 60.0, "atk": 9.0, "interval": 0.9, "range": 14.0, "speed": 34.0, "fx": "cut", "sfx": "sword", "desc": "近战，攻守均衡"},
	"bow": {"name": "弓兵", "actor": "archer", "hp": 38.0, "atk": 8.0, "interval": 0.8, "range": 90.0, "speed": 30.0, "proj": "arrow", "sfx": "launch", "desc": "远程，单体伤害"},
	"wand": {"name": "法师", "actor": "mage", "hp": 34.0, "atk": 12.0, "interval": 1.3, "range": 80.0, "speed": 26.0, "proj": "fireball", "aoe": 18.0, "sfx": "fireball", "desc": "远程，范围伤害"},
	"shield": {"name": "盾卫", "actor": "guardian", "hp": 110.0, "atk": 5.0, "interval": 1.1, "range": 12.0, "speed": 24.0, "fx": "cut", "block": 0.3, "taunt": true, "sfx": "hit2", "desc": "高生命，减免伤害并吸引敌人"},
	"horse": {"name": "骑兵", "actor": "cavalry", "hp": 70.0, "atk": 11.0, "interval": 0.8, "range": 16.0, "speed": 52.0, "fx": "cut", "sfx": "slash", "desc": "快速近战"},
	"hat": {"name": "牧师", "actor": "healer", "hp": 42.0, "atk": 6.0, "interval": 1.2, "range": 70.0, "speed": 28.0, "heal": 10.0, "proj": "energyball", "sfx": "heal", "desc": "治疗受伤的友军"},
}

const ENEMIES := {
	"slime": {"name": "史莱姆", "hp": 26.0, "atk": 4.0, "interval": 1.0, "range": 12.0, "speed": 20.0, "gold": 2},
	"slime2": {"name": "蓝史莱姆", "hp": 34.0, "atk": 5.0, "interval": 1.0, "range": 12.0, "speed": 22.0, "gold": 2},
	"slime3": {"name": "绿史莱姆", "hp": 44.0, "atk": 6.0, "interval": 0.95, "range": 12.0, "speed": 22.0, "gold": 3},
	"larva": {"name": "幼虫", "hp": 22.0, "atk": 5.0, "interval": 0.8, "range": 12.0, "speed": 30.0, "gold": 2},
	"mushroom": {"name": "蘑菇", "hp": 60.0, "atk": 7.0, "interval": 1.2, "range": 12.0, "speed": 16.0, "gold": 3},
	"eye": {"name": "独眼", "hp": 40.0, "atk": 8.0, "interval": 1.1, "range": 44.0, "speed": 24.0, "gold": 3, "proj": "energyball"},
	"skull": {"name": "骷髅", "hp": 55.0, "atk": 9.0, "interval": 1.0, "range": 12.0, "speed": 26.0, "gold": 4},
	"bluebat": {"name": "蓝蝠", "hp": 36.0, "atk": 7.0, "interval": 0.8, "range": 12.0, "speed": 44.0, "gold": 3},
	"snake": {"name": "蛇", "hp": 50.0, "atk": 10.0, "interval": 0.9, "range": 12.0, "speed": 30.0, "gold": 4},
	"cyclope": {"name": "独眼巨人", "hp": 110.0, "atk": 12.0, "interval": 1.2, "range": 14.0, "speed": 20.0, "gold": 6},
	"bear": {"name": "熊", "hp": 140.0, "atk": 14.0, "interval": 1.3, "range": 14.0, "speed": 22.0, "gold": 7},
	"beast": {"name": "野兽", "hp": 120.0, "atk": 16.0, "interval": 1.0, "range": 14.0, "speed": 28.0, "gold": 7},
	"dragon": {"name": "龙", "hp": 160.0, "atk": 18.0, "interval": 1.2, "range": 30.0, "speed": 24.0, "gold": 9, "proj": "fireball"},
	"kappagreen": {"name": "河童", "hp": 130.0, "atk": 13.0, "interval": 1.1, "range": 14.0, "speed": 20.0, "gold": 7},
	"lanterngreen": {"name": "灯笼", "hp": 90.0, "atk": 15.0, "interval": 1.2, "range": 50.0, "speed": 22.0, "gold": 8, "proj": "energyball"},
}

const BOSSES := {
	"giantslime": {"name": "巨史莱姆", "hp": 620.0, "atk": 16.0, "interval": 1.3, "range": 26.0, "speed": 14.0, "gold": 40},
	"samurai": {"name": "赤甲武士", "hp": 760.0, "atk": 22.0, "interval": 1.0, "range": 20.0, "speed": 26.0, "gold": 40},
	"tengu": {"name": "赤天狗", "hp": 980.0, "atk": 26.0, "interval": 0.9, "range": 24.0, "speed": 30.0, "gold": 80},
	"squid": {"name": "赤鱿", "hp": 900.0, "atk": 22.0, "interval": 1.1, "range": 60.0, "speed": 20.0, "gold": 80, "proj": "energyball"},
	"cyclop": {"name": "独眼恶魔", "hp": 1150.0, "atk": 30.0, "interval": 1.2, "range": 22.0, "speed": 22.0, "gold": 80},
}

## 道具：前三项的名称、触发和效果来自原作截图，数值按本作金币尺度取十分之一；后三项是自定的。
const ITEMS: Array[Dictionary] = [
	{"key": "greed_orb", "name": "贪婪之球", "icon": "gem", "rarity": 0, "trigger": "常驻", "desc": "每个被微调推出的基础符号可获得 5 金币，每波最多 10。"},
	{"key": "reverse_clock", "name": "倒转时钟", "icon": "hourglass", "rarity": 1, "trigger": "未中奖时", "desc": "未中奖后，下次旋转费用减少 5。"},
	{"key": "trick_cube", "name": "捣蛋鬼的魔方", "icon": "dice", "rarity": 2, "trigger": "每波 1 次，点击使用", "desc": "将老虎机上的一个 2×2 区域顺时针旋转 90 度。"},
	{"key": "lucky_clover", "name": "幸运草", "icon": "clover", "rarity": 0, "trigger": "每波 1 次", "desc": "每波第一次未中奖的旋转返还一半费用。"},
	{"key": "moon_light", "name": "月光", "icon": "moon", "rarity": 1, "trigger": "常驻", "desc": "单位上限 +2。"},
	{"key": "alchemy", "name": "炼金阵", "icon": "alchemy", "rarity": 2, "trigger": "每波开始时", "desc": "每波开始时随机一个符号的权重翻倍。"},
]

## 核心：前四项的名称来自原作公告，效果都是自定的。
const CORES: Array[Dictionary] = [
	{"key": "golden_lever", "name": "黄金拉杆", "icon": "bargold", "desc": "每次旋转随机一格变成金色符号；包含它的中奖线，单位升一级稀有度。"},
	{"key": "hammer_of_fate", "name": "命运之锤", "icon": "sun", "desc": "每波一次：下一次旋转必定至少出一条中奖线。"},
	{"key": "rebound_axis", "name": "回弹轴", "icon": "upgrade", "desc": "微调不再消耗金币。"},
	{"key": "cycle_bell", "name": "循环钟", "icon": "hourglass", "desc": "每波前 2 次旋转免费。"},
	{"key": "joker_lens", "name": "小丑透镜", "icon": "vision", "desc": "小丑符号的权重变为 3 倍。"},
]


static func is_boss_wave(w: int) -> bool:
	return w == 10 or w == MAX_WAVES


static func spin_cost(w: int) -> int:
	return 10 + 2 * w


static func wave_reward(w: int) -> int:
	return 40 + 6 * w


static func unit_cap(w: int) -> int:
	return 7 + w / 3


static func enemy_scale(w: int) -> Vector2:
	return Vector2(1.0 + 0.07 * (w - 1), 1.0 + 0.045 * (w - 1))


## 生成一个单位：稀有度、星级和吸收加成一起乘到生命和攻击上。
static func make_unit(sym: String, rarity: int, star: int, bonus: float) -> Dictionary:
	var d: Dictionary = UNITS[sym]
	var m: float = RARITY[rarity]["mult"] * (1.0 + 0.6 * (star - 1)) * (1.0 + bonus)
	var u := {
		"sym": sym, "rarity": rarity, "star": star, "bonus": bonus, "locked": false,
		"pos": Vector2.ZERO, "dir": 1.0, "name": d["name"], "actor": d["actor"],
		"hp": d["hp"] * m, "atk": d["atk"] * m, "interval": d["interval"], "range": d["range"], "speed": d["speed"],
	}
	u["max_hp"] = u["hp"]
	for k in ["heal", "aoe", "block", "taunt", "proj", "fx", "sfx"]:
		if d.has(k):
			u[k] = d[k] * m if k == "heal" else d[k]
	return u


## 一波的出怪表：按波次段换怪种，数量随波次涨，第 10、20 波带 Boss。
static func wave_list(w: int) -> Array[String]:
	var pool: Array[String] = []
	if w <= 2:
		pool = ["slime", "slime", "slime2"]
	elif w <= 4:
		pool = ["slime", "slime2", "slime3", "larva"]
	elif w <= 6:
		pool = ["slime2", "slime3", "mushroom", "larva", "eye"]
	elif w <= 10:
		pool = ["slime3", "mushroom", "eye", "skull", "bluebat", "snake"]
	elif w <= 14:
		pool = ["skull", "bluebat", "snake", "cyclope", "bear", "beast"]
	else:
		pool = ["cyclope", "bear", "beast", "dragon", "kappagreen", "lanterngreen", "skull"]
	var out: Array[String] = []
	if w == 10:
		out.append("giantslime")
	elif w == MAX_WAVES:
		out.append("tengu")
	var count := 3 + int(w * 0.8)
	var seed_value := w * 7919
	var rng := RandomNumberGenerator.new()
	rng.seed = seed_value
	for i in count:
		out.append(pool[rng.randi_range(0, pool.size() - 1)])
	return out
