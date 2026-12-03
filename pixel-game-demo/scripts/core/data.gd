# Static game data: towers, enemies, waves, relics, skills, difficulties.
# Pure data; the rules live in sim.gd.
class_name Data
extends RefCounted

const TILE := 24
const MAP_Y := 16          # the map's top edge on screen (below the 16 px top bar)
const SCREEN := Vector2(480, 300)
const DOCK_Y := 256

const DIFFICULTIES := {
	"easy":   {"name": "轻松", "hp": 0.75, "speed": 1.0,  "gold": 1.15, "flame": 25, "blurb": "敌人更脆，金币更多。"},
	"normal": {"name": "标准", "hp": 1.0,  "speed": 1.0,  "gold": 1.0,  "flame": 20, "blurb": "推荐初次游玩的难度。"},
	"hard":   {"name": "噩梦", "hp": 1.6,  "speed": 1.12, "gold": 0.85, "flame": 12, "blurb": "敌人更快更硬，篝火更微弱。"},
}

const MODE_NAMES := ["最前", "最强", "最弱", "最后"]

# dmg_type: phys / magic / none. hits_air: can target flyers. rot: has a rotating head.
# tiers: [L1, L2, {branch: L3}]. "up" on a tier is the cost to the next one.
const TOWERS := {
	"arrow": {
		"name": "箭塔", "desc": "快速单体物理，可对空。", "cost": 60, "dmg_type": "phys", "hits_air": true, "rot": true,
		"tiers": [
			{"dmg": 9.0, "cd": 0.8, "range": 72.0, "up": 70},
			{"dmg": 15.0, "cd": 0.7, "range": 78.0, "up": {"repeater": 150, "sniper": 150}},
			{
				"repeater": {"name": "连弩", "desc": "极速连射，箭矢可再穿透一个敌人。", "dmg": 20.0, "cd": 0.32, "range": 82.0, "pierce": 1},
				"sniper": {"name": "鹰眼", "desc": "超远射程的重箭，30% 几率造成 2.5 倍暴击。", "dmg": 72.0, "cd": 1.7, "range": 132.0, "crit": 0.3, "crit_mult": 2.5, "mode": 1},
			},
		],
	},
	"cannon": {
		"name": "炮塔", "desc": "范围物理伤害，仅地面。", "cost": 100, "dmg_type": "phys", "hits_air": false, "rot": true,
		"tiers": [
			{"dmg": 24.0, "cd": 1.9, "range": 67.0, "splash": 30.0, "up": 110},
			{"dmg": 40.0, "cd": 1.8, "range": 72.0, "splash": 34.0, "up": {"mortar": 200, "napalm": 200}},
			{
				"mortar": {"name": "迫击炮", "desc": "射程更远、爆炸更大，25% 几率震晕敌人。", "dmg": 75.0, "cd": 2.3, "range": 100.0, "splash": 46.0, "stun": 0.25, "stun_t": 0.6},
				"napalm": {"name": "燃烧弹", "desc": "爆炸后留下燃烧的地面，持续灼伤。", "dmg": 55.0, "cd": 1.6, "range": 76.0, "splash": 38.0, "patch": 3.0, "patch_dps": 14.0},
			},
		],
	},
	"frost": {
		"name": "霜塔", "desc": "范围脉冲并减速，可对空。", "cost": 80, "dmg_type": "magic", "hits_air": true, "rot": false,
		"tiers": [
			{"dmg": 5.0, "cd": 1.5, "range": 53.0, "slow": 0.3, "slow_t": 2.0, "up": 90},
			{"dmg": 9.0, "cd": 1.4, "range": 58.0, "slow": 0.4, "slow_t": 2.2, "up": {"blizzard": 180, "deepfreeze": 180}},
			{
				"blizzard": {"name": "暴风雪", "desc": "范围更大，减速更强。", "dmg": 16.0, "cd": 1.2, "range": 72.0, "slow": 0.5, "slow_t": 2.6},
				"deepfreeze": {"name": "深冻", "desc": "每第三次脉冲冻结敌人；冻结的敌人受到伤害 +25%。", "dmg": 12.0, "cd": 1.4, "range": 58.0, "slow": 0.4, "slow_t": 2.2, "freeze_every": 3, "freeze_t": 1.2},
			},
		],
	},
	"tesla": {
		"name": "雷塔", "desc": "闪电连锁多个敌人，可对空。", "cost": 120, "dmg_type": "magic", "hits_air": true, "rot": false,
		"tiers": [
			{"dmg": 13.0, "cd": 1.1, "range": 62.0, "chains": 3, "up": 130},
			{"dmg": 22.0, "cd": 1.0, "range": 66.0, "chains": 4, "up": {"storm": 220, "emp": 220}},
			{
				"storm": {"name": "风暴", "desc": "连锁 6 次，伤害更高。", "dmg": 38.0, "cd": 0.9, "range": 76.0, "chains": 6},
				"emp": {"name": "磁暴", "desc": "20% 几率麻痹敌人；被击中的敌人 2 秒内受伤 +15%，对护盾双倍。", "dmg": 32.0, "cd": 0.8, "range": 68.0, "chains": 4, "stun": 0.2, "stun_t": 0.5, "shock": 2.0, "shield_mult": 2.0},
			},
		],
	},
	"arcane": {
		"name": "法塔", "desc": "必中飞弹并烙增伤咒印。", "cost": 140, "dmg_type": "magic", "hits_air": true, "rot": false,
		"tiers": [
			{"dmg": 20.0, "cd": 1.3, "range": 76.0, "hex": 0.15, "hex_t": 3.0, "up": 150},
			{"dmg": 34.0, "cd": 1.2, "range": 80.0, "hex": 0.2, "hex_t": 3.0, "up": {"annihilator": 240, "hexweaver": 240}},
			{
				"annihilator": {"name": "湮灭", "desc": "持续光束，锁定同一目标时伤害不断攀升。", "beam": 80.0, "beam_max": 200.0, "beam_ramp": 2.5, "range": 86.0, "hex": 0.15, "hex_t": 3.0},
				"hexweaver": {"name": "咒印", "desc": "咒印增伤 40%，目标死亡时咒印扩散给附近敌人。", "dmg": 50.0, "cd": 1.0, "range": 80.0, "hex": 0.4, "hex_t": 3.0, "hex_spread": true},
			},
		],
	},
	"shrine": {
		"name": "圣坛", "desc": "增益范围内的塔。", "cost": 150, "dmg_type": "none", "hits_air": false, "rot": false,
		"tiers": [
			{"dmg": 0.0, "cd": 0.0, "range": 44.0, "buff_dmg": 0.2, "buff_range": 0.0, "buff_rate": 0.0, "up": 140},
			{"dmg": 0.0, "cd": 0.0, "range": 52.0, "buff_dmg": 0.3, "buff_range": 0.08, "buff_rate": 0.0, "up": {"hymn": 230, "guardian": 230}},
			{
				"hymn": {"name": "战歌", "desc": "增益塔的攻速 +25%。", "dmg": 0.0, "cd": 0.0, "range": 56.0, "buff_dmg": 0.4, "buff_range": 0.08, "buff_rate": 0.25},
				"guardian": {"name": "守护", "desc": "增益塔每击杀 10 个敌人，篝火恢复 1 点（每波至多 2 点）；范围内敌人受伤 +12%。", "dmg": 0.0, "cd": 0.0, "range": 56.0, "buff_dmg": 0.35, "buff_range": 0.08, "buff_rate": 0.0, "heal_per_kills": 10, "aura_amp": 0.12},
			},
		],
	},
}
const TOWER_ORDER := ["arrow", "cannon", "frost", "tesla", "arcane", "shrine"]

# hp / speed(px per s) / armor (1 pt = 6% less physical) / phys_res / resist (magic) / gold / douse / hover = flies over the road
const ENEMIES := {
	"slime":        {"name": "史莱姆", "fx": "e_slime", "hp": 34, "speed": 30, "armor": 0, "resist": 0.0, "gold": 5, "douse": 1, "size": 14},
	"snake":        {"name": "藤蛇", "fx": "e_snake", "hp": 22, "speed": 54, "armor": 0, "resist": 0.0, "gold": 5, "douse": 1, "size": 10},
	"slime_fire":   {"name": "熔岩史莱姆", "fx": "e_slime_fire", "hp": 50, "speed": 34, "armor": 1, "resist": 0.0, "gold": 7, "douse": 1, "size": 14, "no_burn": true},
	"slime_ice":    {"name": "霜壳史莱姆", "fx": "e_slime_ice", "hp": 70, "speed": 26, "armor": 5, "resist": 0.0, "gold": 8, "douse": 1, "size": 14, "no_slow": true},
	"frog":         {"name": "毒蛙", "fx": "e_frog", "hp": 46, "speed": 40, "armor": 0, "resist": 0.3, "gold": 7, "douse": 1, "size": 12},
	"ghost":        {"name": "幽灵", "fx": "e_ghost", "hp": 60, "speed": 32, "armor": 0, "phys_res": 0.5, "resist": 0.0, "gold": 9, "douse": 1, "size": 20, "hover": 8},
	"bat":          {"name": "夜蝠", "fx": "e_bat", "hp": 30, "speed": 50, "armor": 0, "resist": 0.0, "gold": 7, "douse": 1, "size": 12, "hover": 16},
	"butterfly":    {"name": "幻蝶", "fx": "e_butterfly", "hp": 16, "speed": 66, "armor": 0, "resist": 0.0, "gold": 4, "douse": 1, "size": 10, "hover": 18},
	"bird":         {"name": "夜鸦", "fx": "e_bird", "hp": 56, "speed": 44, "armor": 4, "resist": 0.0, "gold": 9, "douse": 1, "size": 12, "hover": 20},
	"skull":        {"name": "燃颅", "fx": "e_skull", "hp": 80, "speed": 46, "armor": 0, "resist": 0.4, "gold": 11, "douse": 2, "size": 16, "hover": 14, "no_burn": true},
	"skull_ice":    {"name": "霜颅", "fx": "e_skull_ice", "hp": 90, "speed": 40, "armor": 2, "resist": 0.2, "gold": 12, "douse": 2, "size": 16, "hover": 14, "shield": 40},
	"slime_big":    {"name": "巨型史莱姆", "fx": "e_slime_gold", "hp": 260, "speed": 20, "armor": 2, "resist": 0.0, "gold": 20, "douse": 3, "size": 22, "split": "slime", "split_n": 3},
	"eyeball":      {"name": "魔眼", "fx": "e_eyeball", "hp": 190, "speed": 22, "armor": 4, "resist": 0.2, "gold": 16, "douse": 2, "size": 16, "hover": 6},
	"jelly":        {"name": "幽水母", "fx": "e_jelly", "hp": 300, "speed": 15, "armor": 0, "resist": 0.6, "gold": 18, "douse": 2, "size": 20, "regen": 0.012},
	"wisp":         {"name": "鬼火", "fx": "e_wisp", "hp": 70, "speed": 32, "armor": 0, "resist": 0.2, "gold": 13, "douse": 1, "size": 12, "hover": 12, "heals": 0.05, "heal_r": 44.0, "heal_cd": 2.0},
	"ghost_blood":  {"name": "血灵", "fx": "e_ghost_blood", "hp": 140, "speed": 36, "armor": 0, "phys_res": 0.3, "resist": 0.3, "gold": 15, "douse": 2, "size": 20, "hover": 8},
	"slime_shadow": {"name": "蚀影史莱姆", "fx": "e_slime_shadow", "hp": 110, "speed": 30, "armor": 3, "resist": 0.3, "gold": 12, "douse": 2, "size": 14},
	"slime_gold":   {"name": "黄金史莱姆", "fx": "e_slime_gold", "hp": 90, "speed": 44, "armor": 0, "resist": 0.0, "gold": 45, "douse": 1, "size": 14},
	"boss_shadow":  {"name": "蚀火之王", "fx": "boss_shadow", "hp": 2600, "speed": 15, "armor": 5, "resist": 0.2, "gold": 250, "douse": 5, "size": 40, "boss": true},
	"boss_blood":   {"name": "血月蚀王", "fx": "boss_blood", "hp": 5000, "speed": 16, "armor": 8, "resist": 0.3, "gold": 500, "douse": 8, "size": 40, "boss": true, "summon": "slime_shadow", "summon_n": 3, "summon_cd": 8.0, "disable_cd": 9.0},
}

# Each wave is a list of groups: [type, count, gap (s), delay (s), path ("all" or index)]
const WAVES := [
	[["slime", 10, 1.1, 0, "all"]],
	[["slime", 14, 0.9, 0, "all"]],
	[["snake", 8, 0.7, 0, "all"], ["slime", 8, 1.0, 3, "all"]],
	[["bat", 8, 0.9, 0, "all"], ["slime", 10, 0.9, 2, "all"]],
	[["slime_fire", 10, 0.9, 0, "all"], ["snake", 8, 0.6, 4, "all"]],
	[["frog", 10, 0.8, 0, "all"], ["bat", 10, 0.8, 3, "all"]],
	[["ghost", 8, 1.1, 0, "all"], ["slime", 14, 0.7, 2, "all"]],
	[["slime_ice", 10, 1.0, 0, "all"], ["bird", 8, 0.9, 3, "all"]],
	[["slime_big", 3, 3.0, 0, "all"], ["snake", 14, 0.5, 2, "all"]],
	[["boss_shadow", 1, 1, 0, 0], ["slime", 12, 1.0, 6, "all"]],
	[["skull", 10, 0.9, 0, "all"], ["frog", 12, 0.7, 3, "all"]],
	[["eyeball", 5, 2.0, 0, "all"], ["bat", 14, 0.6, 2, "all"]],
	[["jelly", 5, 2.2, 0, "all"], ["ghost", 10, 1.0, 3, "all"]],
	[["wisp", 4, 2.5, 0, "all"], ["slime_ice", 12, 0.8, 1, "all"], ["snake", 12, 0.5, 6, "all"]],
	[["skull_ice", 10, 0.9, 0, "all"], ["butterfly", 20, 0.35, 3, "all"]],
	[["ghost_blood", 10, 1.0, 0, "all"], ["slime_shadow", 12, 0.8, 2, "all"], ["bird", 10, 0.8, 5, "all"]],
	[["slime_big", 5, 2.5, 0, "all"], ["eyeball", 6, 1.8, 3, "all"], ["bat", 16, 0.5, 6, "all"]],
	[["jelly", 7, 1.8, 0, "all"], ["skull", 14, 0.7, 2, "all"], ["wisp", 5, 2.0, 5, "all"]],
	[["slime_shadow", 14, 0.7, 0, "all"], ["ghost_blood", 12, 0.9, 2, "all"], ["skull_ice", 12, 0.8, 5, "all"], ["butterfly", 24, 0.3, 8, "all"], ["slime_big", 4, 2.5, 10, "all"]],
	[["boss_blood", 1, 1, 0, 0], ["wisp", 4, 2.5, 4, "all"], ["slime_shadow", 14, 1.0, 8, "all"], ["skull", 10, 1.0, 16, "all"]],
]

# rarity: 0 common, 1 rare, 2 epic. icon: name in the UI atlas.
const RELICS := {
	"arrow_dmg":   {"name": "磨箭石", "rarity": 0, "icon": "sword", "desc": "箭塔伤害 +20%", "mods": {"arrow_dmg": 0.2}},
	"cannon_dmg":  {"name": "铁箍", "rarity": 0, "icon": "bomb", "desc": "炮塔伤害 +20%", "mods": {"cannon_dmg": 0.2}},
	"frost_slow":  {"name": "寒晶", "rarity": 0, "icon": "snow", "desc": "冰霜减速 +10%", "mods": {"frost_slow": 0.1}},
	"tesla_dmg":   {"name": "铜线", "rarity": 0, "icon": "bolt", "desc": "雷塔伤害 +20%", "mods": {"tesla_dmg": 0.2}},
	"arcane_dmg":  {"name": "魔尘", "rarity": 0, "icon": "orb", "desc": "法塔伤害 +20%", "mods": {"arcane_dmg": 0.2}},
	"shrine_buff": {"name": "圣油", "rarity": 0, "icon": "star", "desc": "圣坛增益 +8%", "mods": {"shrine_buff": 0.08}},
	"gold":        {"name": "拾荒者", "rarity": 0, "icon": "coin", "desc": "击杀金币 +15%", "mods": {"gold": 0.15}},
	"haste":       {"name": "稳健", "rarity": 0, "icon": "refresh", "desc": "所有塔攻速 +8%", "mods": {"rate": 0.08}},
	"range":       {"name": "瞭望", "rarity": 0, "icon": "target", "desc": "所有塔射程 +8%", "mods": {"range": 0.08}},
	"phys":        {"name": "淬火", "rarity": 0, "icon": "shield", "desc": "物理伤害 +12%", "mods": {"phys": 0.12}},
	"magic":       {"name": "秘银", "rarity": 0, "icon": "book", "desc": "魔法伤害 +12%", "mods": {"magic": 0.12}},
	"crit":        {"name": "鹰眼", "rarity": 1, "icon": "target", "desc": "暴击率+12%，暴伤+40%", "mods": {"crit": 0.12, "crit_mult": 0.4}},
	"interest":    {"name": "复利", "rarity": 1, "icon": "coin", "desc": "每波利息 8%，上限 60", "mods": {"interest": 0.08}},
	"pierce":      {"name": "穿甲", "rarity": 1, "icon": "sword", "desc": "箭矢再穿透 1 个敌人", "mods": {"pierce": 1}},
	"tar":         {"name": "焦油", "rarity": 1, "icon": "bomb", "desc": "炮塔爆炸范围 +25%", "mods": {"splash": 0.25}},
	"overload":    {"name": "过载", "rarity": 1, "icon": "bolt", "desc": "雷塔连锁 +2", "mods": {"chains": 2}},
	"burn":        {"name": "灼烧之种", "rarity": 1, "icon": "flame", "desc": "燃烧伤害 +40%", "mods": {"burn": 0.4}},
	"hex":         {"name": "咒印", "rarity": 1, "icon": "orb", "desc": "咒印增伤 +12%", "mods": {"hex": 0.12}},
	"ward":        {"name": "余烬护盾", "rarity": 1, "icon": "shield", "desc": "每 4 波恢复 1 点篝火", "mods": {"ward": 1}},
	"execute":     {"name": "致命", "rarity": 1, "icon": "skull", "desc": "残血敌人受伤 +50%", "mods": {"execute": 0.5}},
	"frostfire":   {"name": "霜火", "rarity": 2, "icon": "snow", "desc": "被减速敌人受伤 +20%", "mods": {"frostfire": 0.2}},
	"chain":       {"name": "连锁反应", "rarity": 2, "icon": "bomb", "desc": "敌人死亡时爆炸 40 伤害", "mods": {"chain": 40.0}},
	"storm":       {"name": "风暴之怒", "rarity": 2, "icon": "bolt", "desc": "技能冷却 -30%", "mods": {"skill_cd": 0.3}},
	"obol":        {"name": "献祭", "rarity": 2, "icon": "flame", "desc": "每波一座塔攻速翻倍", "mods": {"obol": 1}},
	"core":        {"name": "熔核", "rarity": 2, "icon": "heart", "desc": "所有伤害 +18%", "mods": {"dmg": 0.18}},
	"whisper":     {"name": "暗影低语", "rarity": 2, "icon": "lock", "desc": "敌人护甲魔抗 -30%", "mods": {"whisper": 0.3}},
	"cornucopia":  {"name": "丰饶", "rarity": 2, "icon": "coin", "desc": "送 150 金币，每波 +15", "mods": {"cornucopia": 1}},
}
const RELIC_RARITY_NAMES := ["普通", "稀有", "史诗"]
const RELIC_RARITY_COLORS := ["#b8b6cc", "#5aa0f0", "#c684ff"]

const SKILLS := [
	{"id": "meteor", "name": "陨石", "key": "Q", "cd": 45.0, "target": true, "desc": "点击地面：陨石落下，造成 160 伤害并点燃。"},
	{"id": "nova", "name": "霜环", "key": "W", "cd": 60.0, "target": false, "desc": "冻结全图敌人 2.5 秒，并减速 4 秒。"},
	{"id": "storm", "name": "天罚", "key": "E", "cd": 50.0, "target": false, "desc": "闪电随机劈中 12 个敌人，各造成 70 伤害。"},
]

const START_GOLD := 240
const PREP_TIME := 14.0
const SELL_RATIO := 0.7
const WAVES_PER_MAP := 20

static func hp_scale(wave: int) -> float:
	var w := float(max(1, wave) - 1)
	return 1.0 + 0.12 * w + 0.010 * w * w

static func gold_scale(wave: int) -> float:
	return 1.0 + 0.05 * float(max(1, wave) - 1)

static func wave_bonus(wave: int) -> int:
	return 25 + 7 * wave
