# Pure battle simulation: no nodes, no rendering. The view (battle.gd) reads state every frame and
# drains `events` for effects and sounds. tests/sim_test.gd runs this headless with an auto-player.
extends RefCounted


const EPS := 0.0001
const JUMP_RANGE := 48.0
const CHAIN_FALLOFF := 0.85
const METEOR_DELAY := 0.9

class Enemy:
	var id := 0
	var type := ""
	var def: Dictionary = {}
	var hp := 0.0
	var max_hp := 0.0
	var shield := 0.0
	var max_shield := 0.0
	var shield_gap := 0.0
	var path := 0
	var dist := 0.0
	var pos := Vector2.ZERO
	var dir := Vector2.RIGHT
	var flying := false
	var base_speed := 0.0
	var alive := true
	var slow := 0.0
	var slow_t := 0.0
	var stun_t := 0.0
	var freeze_t := 0.0
	var burn_dps := 0.0
	var burn_t := 0.0
	var burn_tick := 0.0
	var hex := 0.0
	var hex_t := 0.0
	var shock_t := 0.0
	var haste_t := 0.0
	var rage := false
	var cd := 0.0
	var cd2 := 0.0
	var flash := 0.0
	var age := 0.0
	var wave := 1
	func is_boss() -> bool:
		return def.get("boss", false)

class Tower:
	var id := 0
	var type := ""
	var tier := 0
	var branch := ""
	var cell := Vector2i.ZERO
	var pos := Vector2.ZERO
	var cd := 0.0
	var angle := 0.0
	var target_id := 0
	var invested := 0
	var mode := 0
	var st: Dictionary = {}
	var buff_dmg := 0.0
	var buff_rate := 0.0
	var buff_range := 0.0
	var buffed := false
	var stun_t := 0.0
	var pulses := 0
	var beam_id := 0
	var beam_t := 0.0
	var frenzy := false
	var kills := 0
	var fire_anim := 0.0

class Proj:
	var kind := ""
	var pos := Vector2.ZERO
	var from := Vector2.ZERO
	var to := Vector2.ZERO
	var target_id := 0
	var speed := 0.0
	var dmg := 0.0
	var dtype := ""
	var tower_id := 0
	var t := 0.0
	var dur := 0.0
	var arc := 0.0
	var pierce := 0
	var hit: Array = []
	var alive := true
	var angle := 0.0
	var extra: Dictionary = {}

var rng := RandomNumberGenerator.new()
var map: Dictionary = {}
var diff: Dictionary = {}
var paths: Array = []            # [{pts: PackedVector2Array, cum: PackedFloat32Array, len: float}]
var fly_paths: Array = []
var buildable: Dictionary = {}   # Vector2i -> true
var camp := Vector2.ZERO

var gold := 0
var flame := 0
var flame_max := 0
var wave := 0
var state := "prep"              # prep / wave / draft / won / lost
var prep_t := 0.0
var wave_t := 0.0
var time := 0.0
var endless := false
var started := false

var enemies: Array[Enemy] = []
var towers: Array[Tower] = []
var projectiles: Array[Proj] = []
var patches: Array = []          # [{pos, r, dps, t, tick}]
var pending: Array = []          # delayed effects: [{t, kind, pos, ...}]
var spawn_queue: Array = []
var events: Array = []

var relics: Array = []
var relic_counts: Dictionary = {}
var mods: Dictionary = {}
var offers: Array = []
var rerolls := 0
var skill_cd: Array = [0.0, 0.0, 0.0]
var guardian_kills := 0
var guardian_heals := 0
var stats: Dictionary = {}

var _next_id := 1
var _tower_at: Dictionary = {}

func setup(map_data: Dictionary, difficulty: String, seed_value: int = 0) -> void:
	map = map_data
	diff = Data.DIFFICULTIES[difficulty]
	rng.seed = seed_value if seed_value != 0 else randi()
	for p in map.paths:
		var pts := PackedVector2Array()
		for v in p:
			pts.append(Vector2(v[0], v[1]))
		var cum := PackedFloat32Array([0.0])
		for i in range(1, pts.size()):
			cum.append(cum[i - 1] + pts[i - 1].distance_to(pts[i]))
		paths.append({"pts": pts, "cum": cum, "len": cum[cum.size() - 1]})
		fly_paths.append({"pts": PackedVector2Array([pts[0], pts[pts.size() - 1]]), "cum": PackedFloat32Array([0.0, pts[0].distance_to(pts[pts.size() - 1])]), "len": pts[0].distance_to(pts[pts.size() - 1])})
	camp = paths[0].pts[paths[0].pts.size() - 1]
	for c in map.buildable:
		buildable[Vector2i(c[0], c[1])] = true
	gold = Data.START_GOLD
	flame_max = int(diff.flame)
	flame = flame_max
	state = "prep"
	prep_t = 1e9                 # the first wave waits for the player
	stats = {"kills": 0, "leaks": 0, "gold": 0, "built": 0, "damage": 0.0, "time": 0.0, "waves": 0}

# ── helpers ──────────────────────────────────────────────────────────────────
func emit(e: Dictionary) -> void:
	events.append(e)

func _path_of(e: Enemy) -> Dictionary:
	return paths[e.path]

func _pos_at(e: Enemy) -> Vector2:
	var p := _path_of(e)
	var cum: PackedFloat32Array = p.cum
	var pts: PackedVector2Array = p.pts
	var d: float = clampf(e.dist, 0.0, p.len)
	for i in range(1, cum.size()):
		if d <= cum[i] or i == cum.size() - 1:
			var seg: float = cum[i] - cum[i - 1]
			var u: float = 0.0 if seg <= EPS else (d - cum[i - 1]) / seg
			return pts[i - 1].lerp(pts[i], clampf(u, 0.0, 1.0))
	return pts[pts.size() - 1]

func path_len(path: int) -> float:
	return paths[path].len

func mod(key: String) -> float:
	return float(mods.get(key, 0.0))

func alive_count() -> int:
	var n := 0
	for e in enemies:
		if e.alive:
			n += 1
	return n

func tower_at(cell: Vector2i) -> Tower:
	return _tower_at.get(cell, null)

func tower_def(t: Tower) -> Dictionary:
	var tiers: Array = Data.TOWERS[t.type].tiers
	if t.tier < 2:
		return tiers[t.tier]
	return tiers[2][t.branch]

func tower_name(t: Tower) -> String:
	var d := tower_def(t)
	return d.get("name", Data.TOWERS[t.type].name)

func _recompute_mods() -> void:
	mods = {}
	for r in relics:
		var m: Dictionary = Data.RELICS[r].mods
		for k in m:
			mods[k] = float(mods.get(k, 0.0)) + float(m[k])

# ── building ─────────────────────────────────────────────────────────────────
func can_build(cell: Vector2i) -> bool:
	return buildable.has(cell) and not _tower_at.has(cell)

func build(type: String, cell: Vector2i) -> Tower:
	if not can_build(cell) or state == "lost" or state == "won":
		return null
	var cost: int = Data.TOWERS[type].cost
	if gold < cost:
		return null
	gold -= cost
	var t := Tower.new()
	t.id = _next_id
	_next_id += 1
	t.type = type
	t.cell = cell
	t.pos = Vector2(cell.x * Data.TILE + Data.TILE / 2.0, cell.y * Data.TILE + Data.TILE - 2.0)
	t.invested = cost
	t.mode = int(tower_def(t).get("mode", 0))
	towers.append(t)
	_tower_at[cell] = t
	stats.built += 1
	_recompute_all()
	emit({"e": "build", "id": t.id})
	return t

func upgrade_cost(t: Tower) -> Dictionary:
	# {"cost": n, "branch": ""} or {"cost": {branch: n}}
	var tiers: Array = Data.TOWERS[t.type].tiers
	if t.tier == 0:
		return {"cost": tiers[0].up, "branch": ""}
	if t.tier == 1:
		return {"cost": tiers[1].up, "branch": "?"}
	return {}

func upgrade(t: Tower, branch: String = "") -> bool:
	if t.tier >= 2 or state == "lost" or state == "won":
		return false
	var tiers: Array = Data.TOWERS[t.type].tiers
	var cost := 0
	if t.tier == 0:
		cost = int(tiers[0].up)
	elif branch == "" or not tiers[1].up.has(branch):
		return false
	else:
		cost = int(tiers[1].up[branch])
	if gold < cost:
		return false
	gold -= cost
	t.invested += cost
	t.tier += 1
	if t.tier == 2:
		t.branch = branch
		t.mode = int(tower_def(t).get("mode", t.mode))
	_recompute_all()
	emit({"e": "upgrade", "id": t.id})
	return true

func sell(t: Tower) -> void:
	if state == "lost" or state == "won":
		return
	var refund := int(round(t.invested * Data.SELL_RATIO))
	gold += refund
	towers.erase(t)
	_tower_at.erase(t.cell)
	_recompute_all()
	emit({"e": "sell", "id": t.id, "refund": refund, "pos": t.pos})

func set_mode(t: Tower, mode: int) -> void:
	t.mode = posmod(mode, Data.MODE_NAMES.size())

## Recompute shrine buffs, then every tower's stats.
func _recompute_all() -> void:
	for t in towers:
		t.buff_dmg = 0.0
		t.buff_rate = 0.0
		t.buff_range = 0.0
		t.buffed = false
	var sb := 1.0 + mod("shrine_buff")
	for s in towers:
		if s.type != "shrine":
			continue
		var sd := tower_def(s)
		var r: float = sd.range * (1.0 + mod("range"))
		for t in towers:
			if t == s or t.type == "shrine":
				continue
			if t.pos.distance_to(s.pos) <= r:
				t.buff_dmg = max(t.buff_dmg, sd.buff_dmg * sb)
				t.buff_rate = max(t.buff_rate, sd.buff_rate * sb)
				t.buff_range = max(t.buff_range, sd.buff_range * sb)
				t.buffed = true
	for t in towers:
		t.st = _stats_for(t)

func _stats_for(t: Tower) -> Dictionary:
	var base: Dictionary = Data.TOWERS[t.type]
	var d := tower_def(t)
	var st := {}
	for k in d:
		if k != "name" and k != "desc" and k != "up":
			st[k] = d[k]
	var rate := t.buff_rate + mod("rate") + (1.0 if t.frenzy else 0.0)
	st.cd = float(d.cd) / (1.0 + rate)
	var dmg := float(d.dmg)
	dmg *= 1.0 + t.buff_dmg + mod("dmg") + mod(t.type + "_dmg")
	if base.dmg_type == "phys":
		dmg *= 1.0 + mod("phys")
	elif base.dmg_type == "magic":
		dmg *= 1.0 + mod("magic")
	st.dmg = dmg
	st.range = float(d.range) * (1.0 + t.buff_range + mod("range"))
	if st.has("splash"):
		st.splash = float(st.splash) * (1.0 + mod("splash"))
	if st.has("chains"):
		st.chains = int(st.chains) + int(mod("chains"))
	if st.has("pierce"):
		st.pierce = int(st.pierce) + int(mod("pierce"))
	elif t.type == "arrow":
		st.pierce = int(mod("pierce"))
	if st.has("slow"):
		st.slow = min(0.75, float(st.slow) + mod("frost_slow"))
	if st.has("hex"):
		st.hex = float(st.hex) + mod("hex")
	if st.has("crit"):
		st.crit = float(st.crit) + mod("crit")
	if st.has("crit_mult"):
		st.crit_mult = float(st.crit_mult) + mod("crit_mult")
	if st.has("patch_dps"):
		st.patch_dps = float(st.patch_dps) * (1.0 + mod("burn"))
	if st.has("beam"):
		st.beam = float(st.beam) * (1.0 + t.buff_dmg + mod("dmg") + mod("arcane_dmg") + mod("magic"))
		st.beam_max = float(st.beam_max) * (1.0 + t.buff_dmg + mod("dmg") + mod("arcane_dmg") + mod("magic"))
	st.dmg_type = base.dmg_type
	st.hits_air = base.hits_air
	return st

## DPS estimate for the UI.
func tower_dps(t: Tower) -> float:
	var st := t.st
	if st.has("beam"):
		return (float(st.beam) + float(st.beam_max)) * 0.5
	if float(st.dmg) <= 0.0 or float(st.cd) <= 0.0:
		return 0.0
	var dps := float(st.dmg) / float(st.cd)
	if st.has("chains"):
		dps *= 1.0 + 0.6 * float(int(st.chains) - 1)
	if st.has("crit"):
		dps *= 1.0 + float(st.crit) * (float(st.crit_mult) - 1.0)
	return dps

# ── waves ────────────────────────────────────────────────────────────────────
func start_wave() -> void:
	if state != "prep":
		return
	if prep_t < 1e8 and prep_t > 0.0:
		var early := int(prep_t * 2.0)
		gold += early
		stats.gold += early
		emit({"e": "early", "gold": early})
	wave += 1
	state = "wave"
	wave_t = 0.0
	spawn_queue.clear()
	var groups: Array = Data.WAVES[wave - 1] if wave <= Data.WAVES.size() else _endless_wave(wave)
	for g in groups:
		var type: String = g[0]
		var count: int = int(g[1])
		var gap: float = g[2]
		var delay: float = g[3]
		var which = g[4]
		for i in range(count):
			var pi := rng.randi_range(0, paths.size() - 1) if str(which) == "all" else int(which)
			spawn_queue.append({"t": delay + i * gap, "type": type, "path": mini(pi, paths.size() - 1)})
	spawn_queue.sort_custom(func(a, b): return a.t < b.t)
	if mod("obol") > 0.0 and not towers.is_empty():
		for t in towers:
			t.frenzy = false
		var pick: Tower = towers[rng.randi_range(0, towers.size() - 1)]
		pick.frenzy = true
		_recompute_all()
		emit({"e": "obol", "id": pick.id})
	guardian_kills = 0
	guardian_heals = 0
	emit({"e": "wave_start", "wave": wave})

func _endless_wave(n: int) -> Array:
	var k := n - Data.WAVES.size()                  # 1, 2, 3, ...
	var pool := ["slime_shadow", "ghost_blood", "skull_ice", "eyeball", "jelly", "wisp", "slime_big", "bird", "frog", "slime_fire"]
	var out: Array = []
	var kinds := 2 + mini(3, k / 4)
	for i in range(kinds):
		var type: String = pool[(k * 3 + i * 7) % pool.size()]
		out.append([type, 8 + k + i * 2, max(0.35, 0.9 - k * 0.02), i * 3.0, "all"])
	if k % 5 == 0:
		out.append(["boss_blood" if k % 10 == 0 else "boss_shadow", 1, 1, 4.0, 0])
	out.append(["butterfly", 12 + k, 0.3, 6.0, "all"])
	return out

func _spawn_due() -> void:
	while not spawn_queue.is_empty() and spawn_queue[0].t <= wave_t:
		var s: Dictionary = spawn_queue.pop_front()
		spawn_enemy(s.type, s.path, 0.0)

func spawn_enemy(type: String, path: int, at_dist: float) -> Enemy:
	var def: Dictionary = Data.ENEMIES[type]
	var e := Enemy.new()
	e.id = _next_id
	_next_id += 1
	e.type = type
	e.def = def
	e.path = path
	var hp := float(def.hp) * Data.hp_scale(max(1, wave)) * float(diff.hp)
	if wave > Data.WAVES.size():
		hp *= 1.0 + 0.25 * float(wave - Data.WAVES.size())
	e.max_hp = hp
	e.hp = hp
	e.max_shield = float(def.get("shield", 0.0)) * Data.hp_scale(max(1, wave)) * float(diff.hp)
	e.shield = e.max_shield
	e.base_speed = float(def.speed) * float(diff.speed)
	e.dist = at_dist
	e.pos = _pos_at(e)
	e.cd = float(def.get("heal_cd", 2.0)) * 0.5
	e.cd2 = float(def.get("summon_cd", 7.0))
	e.wave = wave
	enemies.append(e)
	emit({"e": "spawn", "id": e.id, "type": type, "pos": e.pos, "boss": def.get("boss", false)})
	return e

func _wave_cleared() -> void:
	stats.waves = wave
	var bonus := int(round(Data.wave_bonus(wave) * float(diff.gold)))
	var interest := mini(60, int(gold * mod("interest")))
	var extra := 0
	if mod("cornucopia") > 0.0:
		extra = 15 * int(mod("cornucopia"))
	gold += bonus + interest + extra
	stats.gold += bonus + interest + extra
	var healed := 0
	if mod("ward") > 0.0 and wave % 4 == 0:
		healed += _heal_flame(1)
	emit({"e": "wave_clear", "wave": wave, "bonus": bonus, "interest": interest, "heal": healed})
	for t in towers:
		t.frenzy = false
	if wave >= Data.WAVES_PER_MAP and not endless:
		state = "won"
		emit({"e": "won"})
		return
	_roll_offers()
	state = "draft"

func continue_endless() -> void:
	if state != "won":
		return
	endless = true
	state = "draft"
	if offers.is_empty():
		_roll_offers()

func _heal_flame(n: int) -> int:
	var before := flame
	flame = mini(flame_max, flame + n)
	if flame > before:
		emit({"e": "flame_heal", "n": flame - before})
	return flame - before

# ── relics ───────────────────────────────────────────────────────────────────
func _roll_offers() -> void:
	var w := wave
	var weights := [75.0, 25.0, 0.0]
	if w >= 5:
		weights = [60.0, 33.0, 7.0]
	if w >= 10:
		weights = [48.0, 38.0, 14.0]
	if w >= 15:
		weights = [38.0, 40.0, 22.0]
	var by_rarity := [[], [], []]
	for k in Data.RELICS:
		by_rarity[int(Data.RELICS[k].rarity)].append(k)
	offers.clear()
	var guard := 0
	while offers.size() < 3 and guard < 200:
		guard += 1
		var roll: float = rng.randf() * (float(weights[0]) + float(weights[1]) + float(weights[2]))
		var r := 0
		if roll > weights[0]:
			r = 1 if roll <= weights[0] + weights[1] else 2
		var list: Array = by_rarity[r]
		if list.is_empty():
			continue
		var pick: String = list[rng.randi_range(0, list.size() - 1)]
		if not offers.has(pick):
			offers.append(pick)

func reroll_cost() -> int:
	return 10 + 5 * rerolls

func reroll() -> bool:
	if state != "draft":
		return false
	var c := reroll_cost()
	if gold < c:
		return false
	gold -= c
	rerolls += 1
	_roll_offers()
	emit({"e": "reroll"})
	return true

func pick_relic(index: int) -> bool:
	if state != "draft" or index < 0 or index >= offers.size():
		return false
	var r: String = offers[index]
	relics.append(r)
	relic_counts[r] = int(relic_counts.get(r, 0)) + 1
	_recompute_mods()
	if r == "cornucopia":
		gold += 150
		stats.gold += 150
	_recompute_all()
	offers.clear()
	state = "prep"
	prep_t = Data.PREP_TIME
	emit({"e": "relic", "id": r})
	return true

# ── skills ───────────────────────────────────────────────────────────────────
func skill_ready(i: int) -> bool:
	return skill_cd[i] <= 0.0

func use_skill(i: int, at: Vector2 = Vector2.ZERO) -> bool:
	if state != "wave" and state != "prep":
		return false
	if skill_cd[i] > 0.0:
		return false
	var s: Dictionary = Data.SKILLS[i]
	skill_cd[i] = float(s.cd) * (1.0 - mod("skill_cd"))
	match s.id:
		"meteor":
			pending.append({"t": METEOR_DELAY, "kind": "meteor", "pos": at})
			emit({"e": "skill", "id": "meteor", "pos": at})
		"nova":
			for e in enemies:
				if e.alive:
					apply_freeze(e, 2.5 if not e.is_boss() else 1.2)
					apply_slow(e, 0.5, 4.0)
			emit({"e": "skill", "id": "nova", "pos": camp})
		"storm":
			var list: Array = []
			for e in enemies:
				if e.alive:
					list.append(e)
			list.sort_custom(func(a, b): return a.hp > b.hp)
			var n := mini(12, list.size())
			for k in range(n):
				pending.append({"t": 0.08 * k, "kind": "strike", "id": list[k].id})
			emit({"e": "skill", "id": "storm", "pos": camp})
	return true

# ── damage ───────────────────────────────────────────────────────────────────
func _armor_mult(e: Enemy) -> float:
	var armor: float = float(e.def.get("armor", 0.0)) * (1.0 - mod("whisper"))
	return (1.0 / (1.0 + 0.06 * armor)) * (1.0 - float(e.def.get("phys_res", 0.0)))

func _resist_mult(e: Enemy) -> float:
	return 1.0 - float(e.def.get("resist", 0.0)) * (1.0 - mod("whisper"))

## Returns the damage actually dealt. tower_id 0 means no tower (DoT, skills, chain reaction).
func deal_damage(e: Enemy, amount: float, dtype: String, tower_id: int, crit: bool = false, shield_mult: float = 1.0) -> float:
	if not e.alive or amount <= 0.0:
		return 0.0
	if e.shield > 0.0:
		var sd := amount * shield_mult
		if sd <= e.shield:
			e.shield -= sd
			e.shield_gap = 0.0
			e.flash = 0.08
			emit({"e": "shield_hit", "id": e.id, "pos": e.pos})
			return 0.0
		amount = (sd - e.shield) / shield_mult
		e.shield = 0.0
		emit({"e": "shield_break", "id": e.id, "pos": e.pos})
	e.shield_gap = 0.0
	var mult := 1.0
	if dtype == "phys":
		mult *= _armor_mult(e)
	elif dtype == "magic":
		mult *= _resist_mult(e)
	mult *= 1.0 + e.hex
	if e.shock_t > 0.0:
		mult *= 1.15
	if e.freeze_t > 0.0:
		mult *= 1.25
	if e.slow_t > 0.0 or e.freeze_t > 0.0:
		mult *= 1.0 + mod("frostfire")
	if mod("execute") > 0.0 and e.hp < e.max_hp * 0.25:
		mult *= 1.0 + mod("execute")
	if crit:
		mult *= 2.0 + mod("crit_mult")
	var dealt := amount * mult
	e.hp -= dealt
	e.flash = 0.1
	stats.damage += dealt
	emit({"e": "hit", "id": e.id, "pos": e.pos, "dmg": dealt, "crit": crit, "dtype": dtype, "tower": tower_id, "type": e.type})
	if e.hp <= 0.0:
		_kill(e, tower_id)
	return dealt

func apply_slow(e: Enemy, factor: float, dur: float) -> void:
	if e.def.get("no_slow", false):
		return
	var f := factor * (0.5 if e.is_boss() else 1.0)
	if f >= e.slow or e.slow_t <= 0.0:
		e.slow = f
	e.slow_t = max(e.slow_t, dur)

func apply_stun(e: Enemy, dur: float) -> void:
	if e.def.get("boss", false):
		dur *= 0.3
	e.stun_t = max(e.stun_t, dur)

func apply_freeze(e: Enemy, dur: float) -> void:
	if e.def.get("no_slow", false):
		return
	if e.def.get("boss", false):
		dur *= 0.4
	e.freeze_t = max(e.freeze_t, dur)

func apply_burn(e: Enemy, dps: float, dur: float) -> void:
	if e.def.get("no_burn", false):
		return
	e.burn_dps = max(e.burn_dps, dps * (1.0 + mod("burn")))
	e.burn_t = max(e.burn_t, dur)

func apply_hex(e: Enemy, amp: float, dur: float) -> void:
	if amp >= e.hex or e.hex_t <= 0.0:
		e.hex = amp
	e.hex_t = max(e.hex_t, dur)

func _kill(e: Enemy, tower_id: int) -> void:
	if not e.alive:
		return
	e.alive = false
	var reward := int(round(float(e.def.gold) * Data.gold_scale(max(1, wave)) * float(diff.gold) * (1.0 + mod("gold"))))
	gold += reward
	stats.gold += reward
	stats.kills += 1
	var t: Tower = _tower_by_id(tower_id)
	if t != null:
		t.kills += 1
		if t.buffed:
			_guardian_check(t)
	var frozen := e.freeze_t > 0.0
	var burning := e.burn_t > 0.0
	emit({"e": "die", "id": e.id, "type": e.type, "pos": e.pos, "gold": reward, "frozen": frozen, "burning": burning, "boss": e.is_boss(), "flying": e.def.has("hover")})
	if e.def.has("split"):
		var n := int(e.def.get("split_n", 2))
		for i in range(n):
			var c := spawn_enemy(e.def.split, e.path, max(0.0, e.dist - 6.0 + 6.0 * i))
			c.base_speed *= 1.25
	if e.hex_t > 0.0 and t != null and tower_def(t).get("hex_spread", false):
		for o in enemies:
			if o.alive and o != e and o.pos.distance_to(e.pos) <= 40.0:
				apply_hex(o, e.hex, e.hex_t)
		emit({"e": "hex_spread", "pos": e.pos})
	if mod("chain") > 0.0:
		pending.append({"t": 0.05, "kind": "chain_blast", "pos": e.pos, "dmg": mod("chain")})

func _guardian_check(t: Tower) -> void:
	for s in towers:
		if s.type != "shrine":
			continue
		var sd := tower_def(s)
		if not sd.has("heal_per_kills"):
			continue
		if t.pos.distance_to(s.pos) > float(s.st.range):
			continue
		guardian_kills += 1
		if guardian_kills >= int(sd.heal_per_kills) and guardian_heals < 2:
			guardian_kills = 0
			guardian_heals += 1
			_heal_flame(1)
		return

func _tower_by_id(id: int) -> Tower:
	if id == 0:
		return null
	for t in towers:
		if t.id == id:
			return t
	return null

func _enemy_by_id(id: int) -> Enemy:
	if id == 0:
		return null
	for e in enemies:
		if e.id == id and e.alive:
			return e
	return null

func _leak(e: Enemy) -> void:
	e.alive = false
	var d := int(e.def.get("douse", 1))
	flame = maxi(0, flame - d)
	stats.leaks += 1
	emit({"e": "leak", "id": e.id, "type": e.type, "pos": e.pos, "douse": d, "flame": flame})
	if flame <= 0 and state != "lost":
		state = "lost"
		emit({"e": "lost"})

# ── targeting ────────────────────────────────────────────────────────────────
func find_target(t: Tower, st: Dictionary = {}) -> Enemy:
	if st.is_empty():
		st = t.st
	var r: float = st.range
	var best: Enemy = null
	var best_key := -INF
	for e in enemies:
		if not e.alive:
			continue
		if e.flying and not st.hits_air:
			continue
		var d: float = t.pos.distance_to(e.pos)
		if d > r:
			continue
		var key := 0.0
		match t.mode:
			0: key = e.dist / max(1.0, path_len(e.path))       # first
			1: key = e.hp                                                 # strongest
			2: key = -e.hp                                                # weakest
			3: key = -e.dist / max(1.0, path_len(e.path))      # last
		if best == null or key > best_key:
			best = e
			best_key = key
	return best

# ── main loop ────────────────────────────────────────────────────────────────
func step(dt: float) -> void:
	var n := maxi(1, int(ceil(dt / (1.0 / 60.0))))
	var h := dt / float(n)
	for i in range(n):
		_tick(h)

func _tick(dt: float) -> void:
	if state == "lost" or state == "won" or state == "draft":
		return
	time += dt
	stats.time = time
	for i in range(skill_cd.size()):
		skill_cd[i] = max(0.0, skill_cd[i] - dt)
	if state == "prep":
		prep_t -= dt
		if prep_t <= 0.0:
			start_wave()
	elif state == "wave":
		wave_t += dt
		_spawn_due()
	_update_pending(dt)
	_update_enemies(dt)
	_update_towers(dt)
	_update_projectiles(dt)
	_update_patches(dt)
	var alive: Array[Enemy] = []
	for e in enemies:
		if e.alive:
			alive.append(e)
	enemies = alive
	if state == "wave" and spawn_queue.is_empty() and enemies.is_empty():
		_wave_cleared()

func _update_pending(dt: float) -> void:
	var keep: Array = []
	for p in pending:
		p.t -= dt
		if p.t > 0.0:
			keep.append(p)
			continue
		match p.kind:
			"meteor":
				emit({"e": "meteor_impact", "pos": p.pos})
				for e in enemies.duplicate():
					if e.alive and e.pos.distance_to(p.pos) <= 44.0:
						deal_damage(e, 160.0, "true", 0)
						apply_burn(e, 14.0, 4.0)
			"strike":
				var e := _enemy_by_id(p.id)
				if e != null:
					emit({"e": "strike", "pos": e.pos})
					deal_damage(e, 70.0, "magic", 0)
			"chain_blast":
				emit({"e": "chain_blast", "pos": p.pos})
				for e in enemies.duplicate():
					if e.alive and e.pos.distance_to(p.pos) <= 28.0:
						deal_damage(e, p.dmg, "true", 0)
	pending = keep

func _update_enemies(dt: float) -> void:
	for e in enemies:
		if not e.alive:
			continue
		e.age += dt
		if e.flash > 0.0:
			e.flash -= dt
		if e.slow_t > 0.0:
			e.slow_t -= dt
			if e.slow_t <= 0.0:
				e.slow = 0.0
		if e.stun_t > 0.0:
			e.stun_t -= dt
		if e.freeze_t > 0.0:
			e.freeze_t -= dt
		if e.hex_t > 0.0:
			e.hex_t -= dt
			if e.hex_t <= 0.0:
				e.hex = 0.0
		if e.shock_t > 0.0:
			e.shock_t -= dt
		if e.haste_t > 0.0:
			e.haste_t -= dt
		if e.burn_t > 0.0:
			e.burn_t -= dt
			e.burn_tick -= dt
			if e.burn_tick <= 0.0:
				e.burn_tick += 0.5
				deal_damage(e, e.burn_dps * 0.5, "burn", 0)
				if not e.alive:
					continue
			if e.burn_t <= 0.0:
				e.burn_dps = 0.0
		if e.def.has("regen"):
			e.hp = min(e.max_hp, e.hp + e.max_hp * float(e.def.regen) * dt)
		if e.max_shield > 0.0 and e.shield < e.max_shield:
			e.shield_gap += dt
			if e.shield_gap > 3.0:
				e.shield = min(e.max_shield, e.shield + e.max_shield * 0.3 * dt)
		if e.def.has("heals"):
			e.cd -= dt
			if e.cd <= 0.0:
				e.cd = float(e.def.heal_cd)
				_heal_around(e)
		if e.def.get("boss", false):
			_boss_logic(e, dt)
			if not e.alive:
				continue
		var sp: float = e.base_speed
		if e.slow_t > 0.0:
			sp *= 1.0 - e.slow
		if e.haste_t > 0.0:
			sp *= 1.3
		if e.rage:
			sp *= 1.3
		if e.stun_t > 0.0 or e.freeze_t > 0.0:
			sp = 0.0
		if sp > 0.0:
			e.dist += sp * dt
			var np := _pos_at(e)
			var mv: Vector2 = np - e.pos
			if mv.length_squared() > 0.0001:
				e.dir = mv.normalized()
			e.pos = np
			if e.dist >= path_len(e.path):
				_leak(e)

func _heal_around(src: Enemy) -> void:
	var r: float = src.def.heal_r
	var any := false
	for e in enemies:
		if e.alive and e != src and e.hp < e.max_hp and e.pos.distance_to(src.pos) <= r:
			e.hp = min(e.max_hp, e.hp + e.max_hp * float(src.def.heals))
			any = true
	if any:
		emit({"e": "heal", "pos": src.pos, "r": r})

func _boss_logic(e: Enemy, dt: float) -> void:
	if not e.rage and e.hp < e.max_hp * 0.5:
		e.rage = true
		emit({"e": "enrage", "id": e.id, "pos": e.pos})
	if e.def.has("summon"):
		e.cd2 -= dt
		if e.cd2 <= 0.0:
			e.cd2 = float(e.def.summon_cd)
			for i in range(int(e.def.summon_n)):
				spawn_enemy(e.def.summon, e.path, max(0.0, e.dist - 10.0 + 10.0 * i))
			emit({"e": "summon", "pos": e.pos})
	if e.def.has("disable_cd"):
		e.cd -= dt
		if e.cd <= 0.0:
			e.cd = float(e.def.disable_cd)
			var best: Tower = null
			var bd := 130.0
			for t in towers:
				var d: float = t.pos.distance_to(e.pos)
				if d < bd and t.stun_t <= 0.0:
					best = t
					bd = d
			if best != null:
				best.stun_t = 2.5
				emit({"e": "tower_stun", "id": best.id, "pos": best.pos})

func _update_towers(dt: float) -> void:
	for t in towers:
		if t.fire_anim > 0.0:
			t.fire_anim -= dt
		if t.stun_t > 0.0:
			t.stun_t -= dt
			continue
		var st: Dictionary = t.st
		if st.dmg_type == "none":
			continue
		t.cd -= dt
		var target := find_target(t, st)
		t.target_id = target.id if target != null else 0
		if Data.TOWERS[t.type].rot and target != null:
			t.angle = (target.pos - t.pos).angle()
		if st.has("beam"):
			_update_beam(t, st, target, dt)
			continue
		if t.cd > 0.0:
			continue
		if target == null:
			t.cd = 0.0
			continue
		match t.type:
			"frost":
				t.pulses += 1
				var freeze := st.has("freeze_every") and t.pulses % int(st.freeze_every) == 0
				for e in enemies.duplicate():
					if not e.alive or (e.flying and not st.hits_air):
						continue
					if t.pos.distance_to(e.pos) <= float(st.range):
						deal_damage(e, st.dmg, "magic", t.id, _crit(t, st))
						apply_slow(e, st.slow, st.slow_t)
						if freeze:
							apply_freeze(e, st.freeze_t)
				emit({"e": "pulse", "id": t.id, "pos": t.pos, "r": st.range, "freeze": freeze, "tier": t.tier, "branch": t.branch})
				t.cd = st.cd
			"tesla":
				var pts: Array = [t.pos + Vector2(0, -22)]
				var hit_list: Array = []
				var cur := target
				var dmg: float = st.dmg
				for i in range(int(st.chains)):
					if cur == null:
						break
					hit_list.append(cur)
					pts.append(cur.pos + Vector2(0, -float(cur.def.get("size", 14)) * 0.5))
					var crit := _crit(t, st)
					deal_damage(cur, dmg, "magic", t.id, crit, float(st.get("shield_mult", 1.0)))
					if st.has("stun") and rng.randf() < float(st.stun):
						apply_stun(cur, st.stun_t)
					if st.has("shock"):
						cur.shock_t = max(cur.shock_t, float(st.shock))
					dmg *= CHAIN_FALLOFF
					var nxt: Enemy = null
					var bd: float = JUMP_RANGE
					for e in enemies:
						if not e.alive or hit_list.has(e):
							continue
						var d := cur.pos.distance_to(e.pos)
						if d < bd:
							bd = d
							nxt = e
					cur = nxt
				emit({"e": "chain", "id": t.id, "pts": pts})
				t.cd = st.cd
			_:
				_fire_projectile(t, st, target)
				t.cd = st.cd
				t.fire_anim = 0.12

func _crit(t: Tower, st: Dictionary) -> bool:
	var c := float(st.get("crit", 0.0)) + mod("crit")
	return c > 0.0 and rng.randf() < c

func _fire_projectile(t: Tower, st: Dictionary, target: Enemy) -> void:
	var p := Proj.new()
	p.tower_id = t.id
	p.dmg = st.dmg
	p.dtype = st.dmg_type
	p.from = t.pos + Vector2(0, -20)
	p.pos = p.from
	p.target_id = target.id
	p.to = target.pos
	p.extra = {"crit": _crit(t, st), "stun": float(st.get("stun", 0.0)), "stun_t": float(st.get("stun_t", 0.0)),
		"splash": float(st.get("splash", 0.0)), "patch": float(st.get("patch", 0.0)), "patch_dps": float(st.get("patch_dps", 0.0)),
		"hex": float(st.get("hex", 0.0)), "hex_t": float(st.get("hex_t", 0.0)), "hex_spread": st.get("hex_spread", false),
		"pierce": int(st.get("pierce", 0)), "crit_mult": float(st.get("crit_mult", 2.0))}
	match t.type:
		"arrow":
			p.kind = "arrow"
			p.speed = 300.0
		"cannon":
			p.kind = "ball"
			p.speed = 170.0
			p.dur = max(0.25, p.from.distance_to(target.pos) / p.speed)
			p.arc = 14.0 + p.dur * 16.0
		"arcane":
			p.kind = "orb"
			p.speed = 190.0
	p.pierce = int(st.get("pierce", 0))
	projectiles.append(p)
	emit({"e": "fire", "id": t.id, "kind": p.kind, "pos": p.from, "to": target.pos, "tier": t.tier, "branch": t.branch})

func _update_beam(t: Tower, st: Dictionary, target: Enemy, dt: float) -> void:
	if target == null:
		t.beam_id = 0
		t.beam_t = 0.0
		return
	if t.beam_id != target.id:
		t.beam_id = target.id
		t.beam_t = 0.0
	t.beam_t += dt
	var k := clampf(t.beam_t / float(st.beam_ramp), 0.0, 1.0)
	var dps := lerpf(float(st.beam), float(st.beam_max), k)
	apply_hex(target, st.hex, st.hex_t)
	deal_damage(target, dps * dt, "magic", t.id, false)
	t.angle = (target.pos - t.pos).angle()
	emit({"e": "beam", "id": t.id, "from": t.pos + Vector2(0, -24), "to": target.pos + Vector2(0, -float(target.def.get("size", 14)) * 0.5), "k": k})

func _update_projectiles(dt: float) -> void:
	var keep: Array[Proj] = []
	for p in projectiles:
		if not p.alive:
			continue
		var target := _enemy_by_id(p.target_id)
		if p.kind == "ball":
			p.t += dt
			var u := clampf(p.t / p.dur, 0.0, 1.0)
			p.pos = p.from.lerp(p.to, u)
			p.angle = 0.0
			if u >= 1.0:
				_explode(p)
				continue
			keep.append(p)
			continue
		if target != null:
			p.to = target.pos + Vector2(0, -float(target.def.get("size", 14)) * 0.5)
		var to := p.to - p.pos
		var d := to.length()
		var step := p.speed * dt
		if d <= step + 2.0:
			p.pos = p.to
			if target != null:
				_hit_target(p, target)
			if p.alive and p.pierce > 0:
				p.pierce -= 1
				var nxt := _next_pierce(p)
				if nxt != null:
					p.target_id = nxt.id
					p.to = nxt.pos
					p.pos += to.normalized() * 6.0
					keep.append(p)
				continue
			if p.alive and target == null and p.kind == "orb":
				var nxt := _nearest_enemy(p.pos, 46.0, [])
				if nxt != null:
					p.target_id = nxt.id
					keep.append(p)
				continue
			continue
		p.angle = to.angle()
		p.pos += to / d * step
		keep.append(p)
	projectiles = keep

func _next_pierce(p: Proj) -> Enemy:
	var best: Enemy = null
	var bd := 30.0
	for e in enemies:
		if not e.alive or p.hit.has(e.id):
			continue
		var d := p.pos.distance_to(e.pos)
		if d < bd:
			bd = d
			best = e
	return best

func _nearest_enemy(at: Vector2, r: float, exclude: Array) -> Enemy:
	var best: Enemy = null
	var bd: float = r
	for e in enemies:
		if not e.alive or exclude.has(e.id):
			continue
		var d: float = at.distance_to(e.pos)
		if d < bd:
			bd = d
			best = e
	return best

func _hit_target(p: Proj, e: Enemy) -> void:
	p.hit.append(e.id)
	var crit: bool = p.extra.crit
	if p.kind == "arrow":
		deal_damage(e, p.dmg, "phys", p.tower_id, crit, 1.0)
		emit({"e": "impact", "kind": "arrow", "pos": p.pos, "crit": crit})
	elif p.kind == "orb":
		deal_damage(e, p.dmg, "magic", p.tower_id, crit, 1.0)
		if p.extra.hex > 0.0 and e.alive:
			apply_hex(e, p.extra.hex, p.extra.hex_t)
		emit({"e": "impact", "kind": "orb", "pos": p.pos, "crit": crit})

func _explode(p: Proj) -> void:
	var r: float = p.extra.splash
	emit({"e": "impact", "kind": "ball", "pos": p.to, "r": r, "branch": p.extra.get("branch", "")})
	for e in enemies.duplicate():
		if not e.alive or e.flying:
			continue
		if e.pos.distance_to(p.to) <= r:
			deal_damage(e, p.dmg, "phys", p.tower_id, p.extra.crit, 1.0)
			if p.extra.stun > 0.0 and rng.randf() < p.extra.stun:
				apply_stun(e, p.extra.stun_t)
	if p.extra.patch > 0.0:
		patches.append({"pos": p.to, "r": r * 0.8, "dps": p.extra.patch_dps, "t": p.extra.patch, "tick": 0.0})
		emit({"e": "patch", "pos": p.to, "r": r * 0.8, "t": p.extra.patch})

func _update_patches(dt: float) -> void:
	var keep: Array = []
	for pa in patches:
		pa.t -= dt
		pa.tick -= dt
		if pa.tick <= 0.0:
			pa.tick += 0.25
			for e in enemies.duplicate():
				if e.alive and not e.flying and e.pos.distance_to(pa.pos) <= float(pa.r):
					apply_burn(e, pa.dps, 1.0)
					deal_damage(e, pa.dps * 0.25, "burn", 0)
		if pa.t > 0.0:
			keep.append(pa)
	patches = keep
