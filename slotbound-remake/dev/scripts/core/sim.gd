class_name Sim
## 自动战斗：纯逻辑、固定步长。画面层只读状态和事件。

const STEP := 1.0 / 30.0

var units: Array[Dictionary] = []
var enemies: Array[Dictionary] = []
var queue: Array[Dictionary] = []
var events: Array[Dictionary] = []
var time := 0.0
var lives := 10
var leaks := 0
var gold_earned := 0
var kills := 0
var boss_wave := false
var rng := RandomNumberGenerator.new()


func setup(unit_list: Array, wave: int, seed_value: int = 0) -> void:
	if seed_value != 0:
		rng.seed = seed_value
	else:
		rng.randomize()
	units.clear()
	enemies.clear()
	queue.clear()
	events.clear()
	time = 0.0
	leaks = 0
	gold_earned = 0
	kills = 0
	_wave_hint = wave
	for u in unit_list:
		var d: Dictionary = u.duplicate(true)
		d["max_hp"] = d["hp"]
		d["cd"] = rng.randf() * 0.5
		d["atk_t"] = 0.0
		d["flash"] = 0.0
		d["moving"] = false
		units.append(d)
	var t := 0.6
	for key in Data.wave_list(wave):
		queue.append({"t": t, "key": key})
		t += 2.0 if Data.BOSSES.has(key) else 0.9


func result() -> String:
	if lives <= 0:
		return "lose"
	if boss_wave and units.is_empty():
		return "lose"
	if queue.is_empty() and enemies.is_empty():
		return "win"
	return ""


func step(dt: float) -> void:
	time += dt
	while not queue.is_empty() and queue[0]["t"] <= time:
		_spawn(queue.pop_front()["key"])
	for u in units:
		_step_unit(u, dt)
	for e in enemies:
		_step_enemy(e, dt)
	units = units.filter(func(x): return x["hp"] > 0.0)
	enemies = enemies.filter(func(x): return x["hp"] > 0.0)


func _spawn(key: String) -> void:
	var boss := Data.BOSSES.has(key)
	var d: Dictionary = (Data.BOSSES if boss else Data.ENEMIES)[key]
	var s := Vector2.ONE if boss else Data.enemy_scale(_wave_hint)
	var e := {
		"key": key, "name": d["name"], "boss": boss,
		"hp": d["hp"] * s.x, "max_hp": d["hp"] * s.x, "atk": d["atk"] * s.y,
		"interval": d["interval"], "range": d["range"], "speed": d["speed"], "gold": d["gold"],
		"pos": Vector2(318.0 if boss else 330.0, rng.randf_range(30.0, 164.0)), "dir": -1.0,
		"cd": rng.randf() * 0.6, "atk_t": 0.0, "flash": 0.0, "moving": true,
	}
	if d.has("proj"):
		e["proj"] = d["proj"]
	enemies.append(e)
	events.append({"t": "spawn", "pos": e["pos"], "boss": boss})


var _wave_hint := 1


func set_wave(w: int) -> void:
	_wave_hint = w


func _step_unit(u: Dictionary, dt: float) -> void:
	u["cd"] -= dt
	u["atk_t"] = maxf(0.0, u["atk_t"] - dt)
	u["flash"] = maxf(0.0, u["flash"] - dt)
	var tgt := _nearest_enemy(u["pos"])
	if tgt.is_empty():
		u["moving"] = false
		return
	var to: Vector2 = tgt["pos"] - u["pos"]
	var dist := to.length()
	if dist > u["range"] + 6.0:
		u["pos"] += to.normalized() * minf(u["speed"] * dt, dist - u["range"])
		u["moving"] = true
	else:
		u["moving"] = false
		if u["cd"] <= 0.0:
			u["cd"] = u["interval"]
			u["atk_t"] = 0.3
			_attack(u, tgt)
	u["dir"] = 1.0 if to.x >= 0.0 else -1.0


func _step_enemy(e: Dictionary, dt: float) -> void:
	e["cd"] -= dt
	e["atk_t"] = maxf(0.0, e["atk_t"] - dt)
	e["flash"] = maxf(0.0, e["flash"] - dt)
	var tgt := _nearest_unit(e["pos"])
	if tgt.is_empty():
		var p: Vector2 = e["pos"]
		p.x -= e["speed"] * 2.0 * dt
		e["pos"] = p
		e["moving"] = true
		e["dir"] = -1.0
		if p.x < -6.0:
			e["hp"] = 0.0
			leaks += 1
			lives -= 1
			events.append({"t": "leak", "pos": e["pos"]})
		return
	var to: Vector2 = tgt["pos"] - e["pos"]
	var dist := to.length()
	if dist > e["range"] + 6.0:
		e["pos"] += to.normalized() * minf(e["speed"] * dt, dist - e["range"])
		e["moving"] = true
	else:
		e["moving"] = false
		if e["cd"] <= 0.0:
			e["cd"] = e["interval"]
			e["atk_t"] = 0.3
			_hurt_unit(tgt, e["atk"])
			if e.has("proj"):
				events.append({"t": "eshot", "from": e["pos"], "to": tgt["pos"], "proj": e["proj"]})
			else:
				events.append({"t": "emelee", "pos": tgt["pos"]})
	e["dir"] = 1.0 if to.x >= 0.0 else -1.0


func _attack(u: Dictionary, tgt: Dictionary) -> void:
	if u.has("heal"):
		var ally := _wounded_ally(u)
		if not ally.is_empty():
			ally["hp"] = minf(ally["max_hp"], ally["hp"] + u["heal"])
			events.append({"t": "heal", "from": u["pos"], "to": ally["pos"], "proj": u.get("proj", ""), "sfx": u.get("sfx", "")})
			return
	if u.has("proj"):
		events.append({"t": "shot", "from": u["pos"], "to": tgt["pos"], "proj": u["proj"], "sfx": u.get("sfx", "")})
		if u.has("aoe"):
			for e in enemies:
				if e["hp"] > 0.0 and e["pos"].distance_to(tgt["pos"]) <= u["aoe"] + 8.0:
					_hurt_enemy(e, u["atk"])
			events.append({"t": "boom", "pos": tgt["pos"]})
		else:
			_hurt_enemy(tgt, u["atk"])
	else:
		_hurt_enemy(tgt, u["atk"])
		events.append({"t": "melee", "pos": tgt["pos"], "fx": u.get("fx", "cut"), "sfx": u.get("sfx", "")})


func _hurt_enemy(e: Dictionary, amount: float) -> void:
	e["hp"] -= amount
	e["flash"] = 0.12
	events.append({"t": "dmg", "pos": e["pos"], "amount": amount, "side": "enemy"})
	if e["hp"] <= 0.0:
		kills += 1
		gold_earned += int(e["gold"])
		events.append({"t": "kill", "pos": e["pos"], "gold": e["gold"], "boss": e["boss"]})


func _hurt_unit(u: Dictionary, amount: float) -> void:
	var dmg: float = amount * (1.0 - float(u.get("block", 0.0)))
	u["hp"] -= dmg
	u["flash"] = 0.12
	events.append({"t": "dmg", "pos": u["pos"], "amount": dmg, "side": "unit"})
	if u["hp"] <= 0.0:
		events.append({"t": "fall", "pos": u["pos"]})


func _nearest_enemy(p: Vector2) -> Dictionary:
	var best := {}
	var bd := 1e9
	for e in enemies:
		if e["hp"] <= 0.0:
			continue
		var d: float = p.distance_to(e["pos"])
		if d < bd:
			bd = d
			best = e
	return best


func _nearest_unit(p: Vector2) -> Dictionary:
	var best := {}
	var bd := 1e9
	for u in units:
		if u["hp"] <= 0.0:
			continue
		var d: float = p.distance_to(u["pos"])
		if u.get("taunt", false) and d < 90.0:
			d *= 0.5
		if d < bd:
			bd = d
			best = u
	return best


func _wounded_ally(u: Dictionary) -> Dictionary:
	var best := {}
	var ratio := 0.95
	for a in units:
		if a["hp"] <= 0.0 or a == u:
			continue
		if u["pos"].distance_to(a["pos"]) > u["range"] + 20.0:
			continue
		var r: float = a["hp"] / a["max_hp"]
		if r < ratio:
			ratio = r
			best = a
	return best
