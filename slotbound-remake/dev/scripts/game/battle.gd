extends Control
## 战斗界面：老虎机、摆放、吸收、自动战斗、道具和核心选择。

signal finished(result: String, stats: Dictionary)
signal codex_requested
signal moment(name: String)
signal wave_started(w: int)

const FIELD := Rect2(136, 18, 344, 190)
const GRID_X := 12
const GRID_Y := 46
const CELL := 32
const STEP := 1.0 / 30.0
const NAMES := {"sword": "剑", "bow": "弓", "wand": "杖", "shield": "盾", "horse": "马", "hat": "帽", "joker": "丑"}

enum Phase { PREP, SPIN, BATTLE, DRAFT, OVER }

var phase: int = Phase.PREP
var slot := Slot.new()
var sim: Sim
var rng := RandomNumberGenerator.new()
var seed_value := 0
var gold := 120
var time_scale := 1.0
var lives := 10
var wave := 1
var units: Array[Dictionary] = []
var items: Array[String] = []
var cores: Array[String] = []
var stats := {"spins": 0, "wins": 0, "nudges": 0, "absorbs": 0, "kills": 0, "gold": 0}
var speed := 1
var auto := false
var auto_wait := 0.0
var spins_wave := 0
var max_spins_wave := 8
var t := 0.0
var msg := ""
var msg_t := 0.0
var _next_id := 1
var _acc := 0.0

var reel_t: Array[float] = [0.0, 0.0, 0.0]
var reel_stop: Array[float] = [0.45, 0.75, 1.05]
var reel_show: Array = [[], [], []]
var paid: Array[String] = []
var win_cells: Array[int] = []
var win_flash := 0.0

var mouse := Vector2.ZERO
var drag_id := -1
var drag_from := Vector2.ZERO
var cube_mode := false

var free_spins := 0
var clock_discount := 0
var clover_used := false
var hammer_ready := false
var cube_used := false
var nudge_gold := 0
var alchemy_sym := ""

var fx: Array[Dictionary] = []
var shots: Array[Dictionary] = []
var floats: Array[Dictionary] = []
var shake := 0.0

var draft: Array = []
var draft_kind := ""
var draft_wait := 0.0
var reroll_cost := 0
var draft_queue: Array[String] = []
var _fired := {}


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	if seed_value != 0:
		rng.seed = seed_value
		slot = Slot.new(seed_value)
	_begin_wave()
	draft_queue.append("core")
	_open_next_draft()
	Audio.music("battle")


func is_over() -> bool:
	return phase == Phase.OVER


func _process(delta: float) -> void:
	delta *= time_scale
	t += delta
	if msg_t > 0.0:
		msg_t -= delta
	if win_flash > 0.0:
		win_flash -= delta
	if shake > 0.0:
		shake -= delta
	match phase:
		Phase.SPIN:
			_tick_spin(delta)
		Phase.BATTLE:
			_tick_battle(delta)
	_auto(delta)
	_tick_fx(delta)
	queue_redraw()


# ---------- 规则 ----------

func unit_cap() -> int:
	return Data.unit_cap(wave) + (2 if items.has("moon_light") else 0)


func spin_cost() -> int:
	if free_spins > 0:
		return 0
	return maxi(1, Data.spin_cost(wave) - clock_discount)


func _begin_wave() -> void:
	slot.weights = Data.BASE_WEIGHTS.duplicate()
	if cores.has("joker_lens"):
		slot.weights["joker"] *= 3.0
	alchemy_sym = ""
	if items.has("alchemy"):
		alchemy_sym = Data.SYMBOLS[rng.randi_range(0, 5)]
		slot.weights[alchemy_sym] *= 2.0
	free_spins = 2 if cores.has("cycle_bell") else 0
	clock_discount = 0
	clover_used = false
	hammer_ready = cores.has("hammer_of_fate")
	cube_used = false
	cube_mode = false
	nudge_gold = 0
	spins_wave = 0
	paid.clear()
	win_cells.clear()
	win_flash = 0.0
	wave_started.emit(wave)


## 演示节奏：开局和 Boss 波正常速度，其余快进。
func set_demo_pace(w: int) -> void:
	max_spins_wave = 5
	if w == 1:
		time_scale = 1.0
		speed = 2
	elif Data.is_boss_wave(w):
		time_scale = 1.5
		speed = 2
	else:
		time_scale = 8.0
		speed = 3


func start_spin() -> void:
	if phase != Phase.PREP:
		return
	if units.size() >= unit_cap():
		_say("单位已满：拖一个单位到另一个上吸收，或直接开战")
		return
	var cost := spin_cost()
	if gold < cost:
		_say("金币不够")
		return
	gold -= cost
	stats["spins"] += 1
	spins_wave += 1
	if free_spins > 0:
		free_spins -= 1
	clock_discount = 0
	if hammer_ready:
		hammer_ready = false
		_rig()
	else:
		slot.spin()
	if cores.has("golden_lever"):
		slot.golden = rng.randi_range(0, 8)
	phase = Phase.SPIN
	reel_t = [0.0, 0.0, 0.0]
	for c in 3:
		reel_show[c] = _random_col()
	Audio.sfx("whoosh")


func _rig() -> void:
	for i in 200:
		slot.spin()
		if slot.evaluate()["lines"].size() > 0:
			return


func _random_col() -> Array:
	var a: Array = []
	for r in 3:
		a.append(slot.pick())
	return a


func _tick_spin(delta: float) -> void:
	var done := true
	for c in 3:
		var before := reel_t[c]
		reel_t[c] += delta
		if reel_t[c] < reel_stop[c]:
			done = false
			if int(reel_t[c] * 20.0) != int(before * 20.0):
				reel_show[c] = _random_col()
		elif before < reel_stop[c]:
			Audio.sfx("click")
	if done and reel_t[2] >= reel_stop[2] + 0.2:
		_resolve()


func _resolve() -> void:
	phase = Phase.PREP
	var res := slot.evaluate()
	var lines: Array = res["lines"]
	paid.clear()
	win_cells.clear()
	for ln in lines:
		paid.append(str(ln["cells"]))
		_pay_line(ln, res)
	if res["jackpot"]:
		_summon(Data.SYMBOLS[rng.randi_range(0, 5)], 3, 4)
		_say("大奖：9 格全同，棱彩单位登场")
	if lines.is_empty():
		if items.has("reverse_clock"):
			clock_discount = 5
		if items.has("lucky_clover") and not clover_used:
			clover_used = true
			gold += maxi(1, Data.spin_cost(wave) / 2)
	win_flash = 1.0 if not lines.is_empty() else 0.0
	Audio.sfx("bonus" if not lines.is_empty() else "cancel")
	_fire("spin")


func _pay_line(ln: Dictionary, res: Dictionary) -> void:
	var sym: String = ln["symbol"]
	var rarity := Slot.rarity_for(res["count"][sym])
	if slot.golden >= 0 and ln["cells"].has(slot.golden):
		rarity = mini(3, rarity + 1)
	_summon(sym, rarity, ln["cells"][1])


func _summon(sym: String, rarity: int, cell: int) -> void:
	if units.size() >= unit_cap():
		return
	var u := {"id": _next_id, "sym": sym, "rarity": rarity, "star": 1, "bonus": 0.0, "locked": false, "pos": Vector2.ZERO, "dir": 1.0}
	_next_id += 1
	_recalc(u)
	var base_y := 44.0 + (cell / 3) * 42.0 + rng.randf_range(-10.0, 10.0)
	for i in 20:
		var p := Vector2(rng.randf_range(30.0, 200.0), clampf(base_y, 30.0, 170.0))
		if _free(p):
			u["pos"] = p
			break
		u["pos"] = p
	units.append(u)
	fx.append({"kind": "aura", "pos": u["pos"], "t": 0.0, "dur": 0.5})
	Audio.sfx("magic", -10.0)


func _free(p: Vector2) -> bool:
	for u in units:
		if u["pos"].distance_to(p) < 14.0:
			return false
	return true


func _recalc(u: Dictionary) -> void:
	var fresh := Data.make_unit(u["sym"], u["rarity"], u["star"], u["bonus"])
	for k in fresh:
		if k != "pos" and k != "dir" and k != "locked":
			u[k] = fresh[k]


func absorb(a: Dictionary, b: Dictionary) -> void:
	if a == b or b["locked"]:
		return
	if a["sym"] == b["sym"] and b["star"] < 3:
		b["star"] += 1
	else:
		b["bonus"] += 0.25 * Data.RARITY[a["rarity"]]["mult"] * (1.0 + 0.6 * (a["star"] - 1))
	_recalc(b)
	units.erase(a)
	stats["absorbs"] += 1
	fx.append({"kind": "circle", "pos": b["pos"], "t": 0.0, "dur": 0.4})
	Audio.sfx("accept")


func nudge(col: int) -> void:
	if phase != Phase.PREP:
		return
	var cost := 0 if cores.has("rebound_axis") else 5
	if gold < cost:
		_say("金币不够")
		return
	gold -= cost
	stats["nudges"] += 1
	slot.nudge(col)
	if items.has("greed_orb") and nudge_gold < 10:
		nudge_gold += 5
		gold += 5
	Audio.sfx("click")
	_pay_new_lines()


func use_cube(row: int, col: int) -> void:
	if cube_used or not items.has("trick_cube"):
		return
	cube_used = true
	cube_mode = false
	slot.rotate_block(row, col)
	Audio.sfx("magic")
	_pay_new_lines()


func _pay_new_lines() -> void:
	var res := slot.evaluate()
	var got := false
	win_cells.clear()
	for ln in res["lines"]:
		for i in ln["cells"]:
			win_cells.append(i)
		if not paid.has(str(ln["cells"])):
			paid.append(str(ln["cells"]))
			_pay_line(ln, res)
			got = true
	if got:
		win_flash = 1.0
		Audio.sfx("bonus")


func start_battle() -> void:
	if phase != Phase.PREP:
		return
	sim = Sim.new()
	sim.set_wave(wave)
	sim.setup(units, wave, seed_value + wave)
	sim.lives = lives
	sim.boss_wave = Data.is_boss_wave(wave)
	phase = Phase.BATTLE
	_acc = 0.0
	Audio.music("boss" if sim.boss_wave else "battle")
	Audio.sfx("alert" if sim.boss_wave else "accept")
	_fire("boss" if sim.boss_wave else "battle")


func _tick_battle(delta: float) -> void:
	_acc += delta * speed
	var guard := 0
	while _acc >= STEP and guard < 40:
		_acc -= STEP
		guard += 1
		sim.step(STEP)
		for ev in sim.events:
			_on_event(ev)
		sim.events.clear()
	var r := sim.result()
	if r != "":
		_end_battle(r)


func _on_event(ev: Dictionary) -> void:
	match ev["t"]:
		"shot", "eshot", "heal":
			shots.append({"from": ev["from"], "to": ev["to"], "proj": ev["proj"], "t": 0.0, "dur": 0.2})
			if ev.has("sfx"):
				Audio.sfx(ev["sfx"], -13.0)
			if ev["t"] == "heal":
				fx.append({"kind": "aura", "pos": ev["to"], "t": 0.0, "dur": 0.5})
		"melee", "emelee":
			fx.append({"kind": ev.get("fx", "cut"), "pos": ev["pos"], "t": 0.0, "dur": 0.2})
			if ev.has("sfx"):
				Audio.sfx(ev["sfx"], -13.0)
		"boom":
			fx.append({"kind": "explosion", "pos": ev["pos"], "t": 0.0, "dur": 0.4})
			shake = 0.12
			Audio.sfx("explosion", -12.0)
		"dmg":
			var c := Color("ffd27a") if ev["side"] == "enemy" else Color("ff6b6b")
			floats.append({"pos": ev["pos"] + Vector2(-10, -20), "text": str(int(round(ev["amount"]))), "t": 0.0, "dur": 0.6, "color": c})
		"kill":
			fx.append({"kind": "spark", "pos": ev["pos"], "t": 0.0, "dur": 0.3})
			if ev["boss"]:
				shake = 0.4
		"fall":
			fx.append({"kind": "spark", "pos": ev["pos"], "t": 0.0, "dur": 0.3})
		"leak":
			shake = 0.25
			Audio.sfx("impact")


func _end_battle(r: String) -> void:
	lives = sim.lives
	for u in units:
		for s in sim.units:
			if s["id"] == u["id"]:
				u["pos"] = s["pos"]
	gold += sim.gold_earned + Data.wave_reward(wave)
	stats["kills"] += sim.kills
	stats["gold"] = gold
	sim = null
	if r == "lose" or wave >= Data.MAX_WAVES:
		phase = Phase.OVER
		Audio.music("victory" if r == "win" else "")
		finished.emit("win" if r == "win" else "lose", stats)
		return
	stats["wins"] += 1
	var cleared := wave
	wave += 1
	_begin_wave()
	Audio.music("battle")
	if cleared == 5 or cleared == 10 or cleared == 15:
		draft_queue.append("core")
	draft_queue.append("item")
	_open_next_draft()


func _open_next_draft() -> void:
	if draft_queue.is_empty():
		phase = Phase.PREP
		return
	draft_kind = draft_queue.pop_front()
	var pool: Array = []
	var owned: Array = cores if draft_kind == "core" else items
	for d in (Data.CORES if draft_kind == "core" else Data.ITEMS):
		if not owned.has(d["key"]):
			pool.append(d)
	for i in range(pool.size() - 1, 0, -1):
		var j := rng.randi_range(0, i)
		var tmp = pool[i]
		pool[i] = pool[j]
		pool[j] = tmp
	draft = pool.slice(0, 3)
	if draft.is_empty():
		_open_next_draft()
		return
	phase = Phase.DRAFT
	draft_wait = 1.2
	reroll_cost = 10 + 3 * wave
	_fire("draft")


func reroll_draft() -> void:
	if phase != Phase.DRAFT or gold < reroll_cost:
		_say("金币不够")
		return
	gold -= reroll_cost
	draft_queue.push_front(draft_kind)
	Audio.sfx("click")
	_open_next_draft()


func pick_draft(i: int) -> void:
	if i >= 0 and i < draft.size():
		if draft_kind == "core":
			cores.append(draft[i]["key"])
		else:
			items.append(draft[i]["key"])
		Audio.sfx("accept")
	_open_next_draft()


func _auto(delta: float) -> void:
	if not auto:
		return
	if phase == Phase.DRAFT:
		draft_wait -= delta
		if draft_wait <= 0.0:
			pick_draft(0)
	elif phase == Phase.PREP:
		auto_wait -= delta
		if auto_wait > 0.0:
			return
		auto_wait = 0.25
		if units.size() < unit_cap() and spins_wave < max_spins_wave and gold >= spin_cost():
			start_spin()
		elif units.size() >= unit_cap() and _auto_absorb():
			pass
		else:
			start_battle()


func _auto_absorb() -> bool:
	for a in units:
		for b in units:
			if a != b and a["sym"] == b["sym"] and not b["locked"] and b["star"] < 3 and a["rarity"] <= b["rarity"]:
				absorb(a, b)
				return true
	# 凑不出同职业对子：把最弱的喂给最强的
	var weakest := {}
	var strongest := {}
	for u in units:
		if weakest.is_empty() or u["rarity"] < weakest["rarity"] or (u["rarity"] == weakest["rarity"] and u["star"] < weakest["star"]):
			weakest = u
		if strongest.is_empty() or u["rarity"] > strongest["rarity"] or (u["rarity"] == strongest["rarity"] and u["star"] > strongest["star"]):
			strongest = u
	if weakest.is_empty() or weakest == strongest or strongest["locked"]:
		return false
	absorb(weakest, strongest)
	return true


func _fire(name: String) -> void:
	if _fired.has(name):
		return
	_fired[name] = true
	moment.emit(name)


func _say(s: String) -> void:
	msg = s
	msg_t = 2.2


func _tick_fx(delta: float) -> void:
	var dt: float = delta * (float(speed) if phase == Phase.BATTLE else 1.0)
	for arr in [fx, shots, floats]:
		for f in arr:
			f["t"] += dt
	fx = fx.filter(func(f): return f["t"] < f["dur"])
	shots = shots.filter(func(f): return f["t"] < f["dur"])
	floats = floats.filter(func(f): return f["t"] < f["dur"])


# ---------- 输入 ----------

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		mouse = event.position
	elif event is InputEventMouseButton:
		mouse = event.position
		if event.button_index == MOUSE_BUTTON_LEFT:
			if event.pressed:
				_press(event.position)
			else:
				_release(event.position)
		elif event.button_index == MOUSE_BUTTON_RIGHT and event.pressed:
			var u := _unit_at(event.position - FIELD.position)
			if not u.is_empty() and phase == Phase.PREP:
				u["locked"] = not u["locked"]
				Audio.sfx("click")


func _unhandled_input(event: InputEvent) -> void:
	if not (event is InputEventKey and event.pressed and not event.echo) or not is_visible_in_tree():
		return
	match event.keycode:
		KEY_SPACE:
			start_spin()
		KEY_1:
			nudge(0)
		KEY_2:
			nudge(1)
		KEY_3:
			nudge(2)
		KEY_ENTER, KEY_KP_ENTER:
			start_battle()
		KEY_TAB:
			speed = speed % 3 + 1
		KEY_ESCAPE:
			cube_mode = false
		KEY_C:
			codex_requested.emit()


func _press(p: Vector2) -> void:
	if phase == Phase.DRAFT:
		for i in draft.size():
			if _card_rect(i).has_point(p):
				pick_draft(i)
				return
		if Rect2(280, 228, 80, 20).has_point(p):
			pick_draft(-1)
		elif Rect2(120, 228, 100, 20).has_point(p):
			reroll_draft()
		return
	if Rect2(426, 215, 44, 20).has_point(p):
		speed = speed % 3 + 1
		return
	if Rect2(372, 241, 98, 20).has_point(p):
		codex_requested.emit()
		return
	if phase != Phase.PREP:
		return
	if cube_mode:
		var cell := _cell_at(p)
		if cell >= 0:
			use_cube(mini(cell / 3, 1), mini(cell % 3, 1))
		return
	if Rect2(GRID_X + 3 * CELL, GRID_Y + CELL - 6, 22, 30).has_point(p):
		start_spin()
		return
	for c in 3:
		if Rect2(GRID_X + c * CELL + 6, GRID_Y + 3 * CELL + 3, 20, 12).has_point(p):
			nudge(c)
			return
	if Rect2(372, 215, 50, 20).has_point(p):
		start_battle()
		return
	for i in items.size():
		if Rect2(10 + i * 26, 227, 24, 24).has_point(p):
			if items[i] == "trick_cube" and not cube_used:
				cube_mode = true
				_say("点一个格子：以它为左上角旋转 2×2")
			return
	var u := _unit_at(p - FIELD.position)
	if not u.is_empty():
		drag_id = u["id"]
		drag_from = p


func _release(p: Vector2) -> void:
	if drag_id < 0:
		return
	var a := _unit_by_id(drag_id)
	drag_id = -1
	if a.is_empty():
		return
	var b := _unit_at(p - FIELD.position, a["id"])
	if not b.is_empty():
		absorb(a, b)
	elif p.distance_to(drag_from) > 6.0 and FIELD.has_point(p):
		var np := p - FIELD.position
		a["pos"] = Vector2(clampf(np.x, 8.0, 336.0), clampf(np.y, 22.0, 182.0))


func _unit_by_id(id: int) -> Dictionary:
	for u in units:
		if u["id"] == id:
			return u
	return {}


func _unit_at(fp: Vector2, skip_id: int = -1) -> Dictionary:
	for u in units:
		if u["id"] == skip_id:
			continue
		if absf(fp.x - u["pos"].x) <= 8.0 and fp.y >= u["pos"].y - 16.0 and fp.y <= u["pos"].y + 3.0:
			return u
	return {}


func _cell_at(p: Vector2) -> int:
	var c := int((p.x - GRID_X) / CELL)
	var r := int((p.y - GRID_Y) / CELL)
	if c < 0 or c > 2 or r < 0 or r > 2:
		return -1
	return r * 3 + c


func _card_rect(i: int) -> Rect2:
	return Rect2(58 + i * 126, 52, 112, 168)


func _hover(r: Rect2) -> bool:
	return r.has_point(mouse)


func _item_def(key: String) -> Dictionary:
	for d in Data.ITEMS:
		if d["key"] == key:
			return d
	return {}


func _core_def(key: String) -> Dictionary:
	for d in Data.CORES:
		if d["key"] == key:
			return d
	return {}


# ---------- 绘制 ----------

func _draw() -> void:
	draw_rect(Rect2(0, 0, 480, 270), Color("16121c"))
	_draw_hud()
	_draw_slot()
	_draw_field()
	_draw_bottom()
	if phase == Phase.DRAFT:
		_draw_draft()
	if cube_mode:
		Ui.text_o(self, Vector2(GRID_X - 4, GRID_Y - 15), "点一个格子：以它为左上角旋转 2×2", Color("ffe08a"))
	if msg_t > 0.0:
		Ui.text_o(self, Vector2(140, 194), msg, Color("ffe08a"), HORIZONTAL_ALIGNMENT_CENTER, 336)


func _draw_hud() -> void:
	Ui.panel(self, Rect2(0, 0, 480, 15), "nine_path_bg_2.png", 4)
	Ui.icon(self, "items/coin.png", Vector2(6, 4))
	Ui.text(self, Vector2(16, 1), str(gold), Color("ffe08a"))
	Ui.icon(self, "ui/z72_ui_heart_full.png", Vector2(74, 1))
	Ui.text(self, Vector2(90, 1), str(lives), Color("ff9a9a"))
	Ui.text(self, Vector2(128, 1), "单位 %d/%d" % [units.size(), unit_cap()])
	Ui.text(self, Vector2(208, 1), "第 %d/%d 波" % [wave, Data.MAX_WAVES])
	var s := ""
	if Data.is_boss_wave(wave):
		s = "Boss 波"
	elif wave < 10:
		s = "还有 %d 波到 Boss" % (10 - wave)
	elif wave < Data.MAX_WAVES:
		s = "还有 %d 波到 Boss" % (Data.MAX_WAVES - wave)
	Ui.text(self, Vector2(292, 1), s, Color("ffb08a"))
	Ui.text(self, Vector2(444, 1), "%dx" % speed, Color("b8d8ff"))


func _cell_symbol(r: int, c: int) -> String:
	if phase == Phase.SPIN and reel_t[c] < reel_stop[c]:
		return reel_show[c][r]
	return slot.grid[r * 3 + c]


func _draw_slot() -> void:
	Ui.panel(self, Rect2(3, 18, 130, 190), "nine_path_panel.png", 6)
	Ui.text(self, Vector2(10, 22), "老虎机", Color("3a2416"))
	Ui.icon(self, "items/coin.png", Vector2(78, 27))
	Ui.text(self, Vector2(88, 22), str(spin_cost()), Color("3a2416"))
	for i in 9:
		var r := i / 3
		var c := i % 3
		var rect := Rect2(GRID_X + c * CELL, GRID_Y + r * CELL, CELL, CELL)
		draw_rect(rect, Color("2a2230"))
		draw_texture_rect(Assets.tex("symbols/%s.png" % _cell_symbol(r, c)), rect, false)
		draw_rect(rect, Color("0e0b12"), false, 1.0)
		if slot.golden == i and phase != Phase.SPIN:
			draw_rect(rect, Color("ffd24a"), false, 2.0)
		if win_flash > 0.0 and win_cells.has(i):
			draw_rect(rect, Color(1, 1, 1, 0.35 * win_flash))
	var lever := Assets.tex("ui/z72_lever_%s.png" % ("right" if phase == Phase.SPIN else "left"))
	draw_texture_rect(lever, Rect2(GRID_X + 3 * CELL + 4, GRID_Y + CELL, 16, 16), false)
	for c in 3:
		var br := Rect2(GRID_X + c * CELL + 6, GRID_Y + 3 * CELL + 3, 20, 12)
		Ui.panel(self, br, "button_hover.png" if _hover(br) else "button_normal.png", 3)
		draw_colored_polygon(PackedVector2Array([br.position + Vector2(6, 4), br.position + Vector2(14, 4), br.position + Vector2(10, 9)]), Color("3a2416"))
	var y := GRID_Y + 3 * CELL + 18
	var total := 0.0
	for k in slot.weights:
		total += slot.weights[k]
	var keys: Array = Data.SYMBOLS.duplicate()
	keys.append("joker")
	for i in keys.size():
		var k: String = keys[i]
		var col := Color("8a1f14") if k == alchemy_sym else Color("3a2416")
		Ui.text(self, Vector2(9 + (i % 3) * 40, y + (i / 3) * 12), "%s%d%%" % [NAMES[k], int(round(slot.weights[k] / total * 100.0))], col)


func _draw_field() -> void:
	var off := Vector2.ZERO
	if shake > 0.0:
		off = Vector2(rng.randf_range(-2.0, 2.0), rng.randf_range(-2.0, 2.0))
	draw_texture_rect(Assets.tex("bg/field.png"), Rect2(FIELD.position + off, FIELD.size), false)
	var gate := Vector2(FIELD.end.x - 9, FIELD.position.y + FIELD.size.y / 2)
	draw_circle(gate, 10.0, Color("2a1040"))
	draw_circle(gate, 7.0, Color("6a2aa8"))
	draw_circle(gate, 3.0, Color("d8a8ff"))
	var list: Array = []
	if phase == Phase.BATTLE and sim != null:
		for u in sim.units:
			list.append({"kind": "unit", "d": u})
		for e in sim.enemies:
			list.append({"kind": "enemy", "d": e})
	else:
		for u in units:
			list.append({"kind": "unit", "d": u})
	list.sort_custom(func(a, b): return a["d"]["pos"].y < b["d"]["pos"].y)
	for it in list:
		var p: Vector2 = it["d"]["pos"] + FIELD.position + off
		if it["kind"] == "unit":
			_draw_unit(it["d"], p, drag_id == it["d"]["id"])
		else:
			_draw_enemy(it["d"], p)
	_draw_fx(off)
	draw_rect(FIELD, Color("0e0b12"), false, 1.0)


func _draw_unit(u: Dictionary, p: Vector2, dragging: bool) -> void:
	var col := Color.WHITE
	if u.get("flash", 0.0) > 0.0:
		col = Color(2.5, 2.5, 2.5)
	if dragging:
		col.a = 0.7
	var right: bool = u.get("dir", 1.0) >= 0.0
	var tex := Assets.tex("actors/%s.png" % u["actor"])
	if u.get("atk_t", 0.0) > 0.0:
		var at := Assets.tex("actors/%s_attack.png" % u["actor"])
		draw_texture_rect_region(at, Rect2(p.x - 8, p.y - 16, 16, 16), Rect2((3 if right else 2) * 16, 0, 16, 16), col)
	elif u.get("moving", false):
		var dst := Rect2(p.x - 8, p.y - 16, 16, 16)
		if not right:
			dst = Rect2(p.x + 8, p.y - 16, -16, 16)
		draw_texture_rect_region(tex, dst, Rect2((int(t * 9.0) % 4) * 16, 96, 16, 16), col)
	else:
		draw_texture_rect_region(tex, Rect2(p.x - 8, p.y - 16, 16, 16), Rect2(0, (3 if right else 2) * 16, 16, 16), col)
	draw_rect(Rect2(p.x - 8, p.y - 20, 16, 1), Data.RARITY[u["rarity"]]["color"])
	draw_rect(Rect2(p.x - 8, p.y - 19, 16, 2), Color("2a1a1a"))
	draw_rect(Rect2(p.x - 8, p.y - 19, 16.0 * clampf(u["hp"] / u["max_hp"], 0.0, 1.0), 2), Color("6ad86a"))
	for s in int(u["star"]):
		draw_rect(Rect2(p.x - 8 + s * 4, p.y - 24, 3, 2), Color("ffd24a"))
	if u.get("locked", false):
		draw_rect(Rect2(p.x + 5, p.y - 15, 4, 4), Color("ffd24a"))


func _draw_enemy(e: Dictionary, p: Vector2) -> void:
	var col := Color(2.5, 2.5, 2.5) if e["flash"] > 0.0 else Color.WHITE
	if e["boss"]:
		var b: Dictionary = Assets.manifest["bosses"][e["key"]]
		var w := float(b["w"])
		var h := float(b["h"])
		var f := int(t * 6.0) % int(b["cols"])
		draw_texture_rect_region(Assets.tex(b["file"]), Rect2(p.x - w / 2.0, p.y - h, w, h), Rect2(f * w, 0, w, h), col)
		draw_rect(Rect2(FIELD.position.x + 60, FIELD.position.y + 4, 224, 4), Color("2a1a1a"))
		draw_rect(Rect2(FIELD.position.x + 60, FIELD.position.y + 4, 224.0 * clampf(e["hp"] / e["max_hp"], 0.0, 1.0), 4), Color("e04a4a"))
		Ui.text_o(self, Vector2(FIELD.position.x + 60, FIELD.position.y + 9), e["name"], Color("ffb0a0"))
	else:
		var m: Dictionary = Assets.manifest["monsters"][e["key"]]
		draw_texture_rect_region(Assets.tex(m["file"]), Rect2(p.x - 8, p.y - 16, 16, 16), Rect2((int(t * 7.0) % 4) * 16, (1 if e["moving"] else 0) * 16, 16, 16), col)
		draw_rect(Rect2(p.x - 7, p.y - 19, 14, 2), Color("2a1a1a"))
		draw_rect(Rect2(p.x - 7, p.y - 19, 14.0 * clampf(e["hp"] / e["max_hp"], 0.0, 1.0), 2), Color("e04a4a"))


func _draw_fx(off: Vector2) -> void:
	for s in shots:
		var k: float = clampf(s["t"] / s["dur"], 0.0, 1.0)
		var p: Vector2 = s["from"].lerp(s["to"], k) + FIELD.position + off
		if s["proj"] == "arrow":
			draw_texture_rect(Assets.tex("fx/arrow.png"), Rect2(p.x - 6, p.y - 10, 13, 5), false)
		else:
			var m: Dictionary = Assets.manifest["fx"][s["proj"]]
			var w := float(m["w"])
			var h := float(m["h"])
			draw_texture_rect_region(Assets.tex(m["file"]), Rect2(p.x - w / 2.0, p.y - 10 - h / 2.0, w, h), Rect2((int(k * int(m["cols"])) % int(m["cols"])) * w, 0, w, h))
	for f in fx:
		var m: Dictionary = Assets.manifest["fx"][f["kind"]]
		var n := int(m["cols"])
		var w := float(m["w"])
		var h := float(m["h"])
		var p: Vector2 = f["pos"] + FIELD.position + off
		draw_texture_rect_region(Assets.tex(m["file"]), Rect2(p.x - w / 2.0, p.y - 10 - h / 2.0, w, h), Rect2(mini(n - 1, int(f["t"] / f["dur"] * n)) * w, 0, w, h))
	for fl in floats:
		var c: Color = fl["color"]
		c.a = 1.0 - fl["t"] / fl["dur"]
		Ui.text_o(self, fl["pos"] + FIELD.position + Vector2(0, -12.0 * fl["t"] / fl["dur"]), fl["text"], c, HORIZONTAL_ALIGNMENT_CENTER, 20)


func _draw_icon_centered(path: String, r: Rect2, rarity: int) -> void:
	var tx := Assets.tex(path)
	var sz := tx.get_size()
	var s := 2.0 if maxf(sz.x, sz.y) <= 12.0 else 1.0
	var d := sz * s
	draw_texture_rect(tx, Rect2(r.position + (r.size - d) / 2.0, d), false)
	draw_rect(Rect2(r.position.x + 2, r.end.y - 3, r.size.x - 4, 2), Data.RARITY[rarity]["color"])


func _draw_bottom() -> void:
	Ui.panel(self, Rect2(3, 210, 474, 58), "nine_path_bg_2.png", 4)
	Ui.text(self, Vector2(10, 213), "道具", Color("e8d8b8"))
	for i in items.size():
		var it := _item_def(items[i])
		var r := Rect2(10 + i * 26, 227, 24, 24)
		draw_texture_rect(Assets.tex("ui/inventory_cell.png"), r, false)
		_draw_icon_centered("items/%s.png" % it["icon"], r, it["rarity"])
		if it["key"] == "trick_cube" and not cube_used and phase == Phase.PREP:
			draw_rect(r, Color("ffd24a"), false, 1.0)
	Ui.text(self, Vector2(180, 213), "核心", Color("e8d8b8"))
	for i in cores.size():
		var c := _core_def(cores[i])
		var r := Rect2(180 + i * 26, 227, 24, 24)
		draw_texture_rect(Assets.tex("ui/inventory_cell.png"), r, false)
		_draw_icon_centered("items/%s.png" % c["icon"], r, 1)
	var b1 := Rect2(372, 215, 50, 20)
	var b2 := Rect2(426, 215, 44, 20)
	var b3 := Rect2(372, 241, 98, 20)
	Ui.button(self, b1, "开战", _hover(b1), false, phase != Phase.PREP)
	Ui.button(self, b2, "%dx" % speed, _hover(b2))
	Ui.button(self, b3, "图鉴", _hover(b3))
	var hint := ""
	match phase:
		Phase.PREP:
			hint = "空格 旋转 · 1/2/3 微调 · 拖动吸收 · 右键锁定 · 回车 开战"
		Phase.SPIN:
			hint = "转动中"
		Phase.BATTLE:
			hint = "自动战斗中，Tab 切换速度"
		Phase.DRAFT:
			hint = "选一张卡"
	Ui.text(self, Vector2(10, 253), hint, Color("b8a890"))


func _draw_draft() -> void:
	draw_rect(Rect2(0, 0, 480, 270), Color(0, 0, 0, 0.62))
	Ui.text_o(self, Vector2(0, 28), "选择核心" if draft_kind == "core" else "选择道具", Color.WHITE, HORIZONTAL_ALIGNMENT_CENTER, 480)
	for i in draft.size():
		var d: Dictionary = draft[i]
		var r := _card_rect(i)
		var rar: int = d.get("rarity", 1)
		Ui.panel(self, r, "nine_path_panel_3.png", 6)
		if _hover(r):
			draw_rect(r, Color("ffd24a"), false, 1.0)
		Ui.text(self, Vector2(r.position.x + 6, r.position.y + 7), d["name"], Color("3a2416"), HORIZONTAL_ALIGNMENT_CENTER, r.size.x - 12)
		_draw_icon_centered("items/%s.png" % d["icon"], Rect2(r.position.x + 36, r.position.y + 24, 40, 40), rar)
		Ui.text(self, Vector2(r.position.x + 6, r.position.y + 68), Data.RARITY[rar]["name"], Data.RARITY[rar]["color"].darkened(0.4), HORIZONTAL_ALIGNMENT_CENTER, r.size.x - 12)
		Ui.wrap(self, Vector2(r.position.x + 8, r.position.y + 84), d["desc"], r.size.x - 16, Color("3a2416"), 5)
		if d.has("trigger"):
			Ui.text(self, Vector2(r.position.x + 4, r.end.y - 20), "触发：" + d["trigger"], Color("7a5a3a"), HORIZONTAL_ALIGNMENT_CENTER, r.size.x - 8)
	var sk := Rect2(280, 228, 80, 20)
	var rr := Rect2(120, 228, 100, 20)
	Ui.button(self, rr, "重掷 %d" % reroll_cost, _hover(rr), false, gold < reroll_cost)
	Ui.button(self, sk, "跳过", _hover(sk))
