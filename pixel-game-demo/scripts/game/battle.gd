extends Node2D
# A battle: owns the simulation, draws it, and runs the interface around it.

const Sim = preload("res://scripts/core/sim.gd")
const Fx = preload("res://scripts/fx/fx.gd")
const EnemyView = preload("res://scripts/fx/enemy_view.gd")
const TowerView = preload("res://scripts/fx/tower_view.gd")
const ProjView = preload("res://scripts/fx/proj_view.gd")
const Lightning = preload("res://scripts/fx/lightning.gd")
const FloatText = preload("res://scripts/fx/float_text.gd")
const Ambient = preload("res://scripts/fx/ambient.gd")
const Hud = preload("res://scripts/game/hud.gd")
const Dock = preload("res://scripts/game/dock.gd")
const Draft = preload("res://scripts/game/draft.gd")
const Result = preload("res://scripts/game/result.gd")
const Tooltip = preload("res://scripts/game/tooltip.gd")

signal exit_to_menu
signal restart(map: Dictionary, difficulty: String)

var sim: Sim
var map: Dictionary
var difficulty := "normal"
var speed := 1
var paused := false
var placing := ""
var targeting := -1
var selected = null
var hover_cell := Vector2i(-1, -1)
var auto := false                       # debug: the auto-player drives

var world: Node2D
var decals: Node2D
var entities: Node2D
var air: Node2D
var floats: Node2D
var fx: Fx
var lightning: Lightning
var overlay: MapOverlay
var hud: Hud
var dock: Dock
var draft: Draft
var result: Result
var tip: Tooltip
var flash_rect: ColorRect
var boss_bar: Control

var _views: Dictionary = {}
var _tviews: Dictionary = {}
var _pviews: Dictionary = {}
var _camp: AnimatedSprite2D
var _camp_light: Sprite2D
var _lights: Array = []
var _shake := 0.0
var _flash := 0.0
var _flash_color := Color.WHITE
var _time := 0.0
var _banner: Array = []                 # [{text, sub, t, color}]
var _boss = null
var _last_spawn_fx := -1.0
var _last_num: Dictionary = {}
var _last_coin := -1.0
var _num_budget := 0.0
var _fx_busy := false
var _last_nova := -1.0
var _result_shown := false

func setup(m: Dictionary, d: String) -> void:
	map = m
	difficulty = d

func _ready() -> void:
	sim = Sim.new()
	sim.setup(map, difficulty)
	_build_world()
	_build_ui()
	Assets.preload_all(["fx/" + String(Data.ENEMIES.slime.fx), "fx/fire_camp_l", "fx/hit_spark", "fx/d_poof", "fx/arc_portal"])
	Audio.play_music("music_battle")
	_banner.append({"text": map.name, "sub": Data.DIFFICULTIES[difficulty].name + " · 守住篝火", "t": 0.0, "color": UI.GOLD})

func _build_world() -> void:
	world = Node2D.new()
	world.position = Vector2(0, Data.MAP_Y)
	add_child(world)
	var ground := Sprite2D.new()
	ground.texture = Assets.texture("sprites/maps/" + map.id)
	ground.centered = false
	world.add_child(ground)
	decals = Node2D.new()
	world.add_child(decals)
	entities = Node2D.new()
	entities.y_sort_enabled = true
	world.add_child(entities)
	air = Node2D.new()
	world.add_child(air)
	floats = Node2D.new()
	world.add_child(floats)
	fx = Fx.new()
	air.add_child(fx)
	lightning = Lightning.new()
	air.add_child(lightning)
	overlay = MapOverlay.new()
	overlay.battle = self
	decals.add_child(overlay)
	var theme: String = map.theme
	for p in map.props:
		if p.t == "torch":
			var n := fx.loop("fire_torch", Vector2(p.x, p.y), {"parent": entities})
			n.position = Vector2(p.x, p.y)
			_add_light(Vector2(p.x, p.y - 26), 46.0, Color("#ff9a3a"), 0.5)
			continue
		var s := Sprite2D.new()
		var path := "sprites/props/%s_%s" % [theme, p.t]
		s.texture = Assets.frame_tex(path)
		s.centered = false
		s.offset = -Assets.pivot(path)
		s.position = Vector2(p.x, p.y)
		entities.add_child(s)
	for sp in map.spawns:
		var pos := Vector2(sp[0] * Data.TILE + Data.TILE / 2.0, sp[1] * Data.TILE + Data.TILE / 2.0 + 4.0)
		var portal := fx.loop("arc_portal", pos, {"parent": entities})
		portal.position = pos
		_add_light(pos + Vector2(0, -14), 40.0, Color("#8a44d0"), 0.45)
	_camp = fx.loop("fire_camp_l", sim.camp + Vector2(0, 4), {"parent": entities})
	_camp.position = (sim.camp + Vector2(0, 4)).round()
	_camp_light = _add_light(sim.camp + Vector2(0, -6), 92.0, Color("#ff9a3a"), 0.55)
	var amb := Ambient.new()
	amb.setup(theme, Data.SCREEN.x, Data.MAP_Y + 240.0)
	amb.position = Vector2(0, -Data.MAP_Y)
	world.add_child(amb)

func _add_light(pos: Vector2, radius: float, color: Color, alpha: float) -> Sprite2D:
	var s := Sprite2D.new()
	s.texture = Assets.glow_tex()
	s.material = Assets.additive()
	s.modulate = Color(color.r, color.g, color.b, alpha)
	s.scale = Vector2(radius / 32.0, radius / 32.0 * 0.72)
	s.position = pos
	decals.add_child(s)
	_lights.append({"node": s, "a": alpha, "ph": randf() * TAU})
	return s

func _build_ui() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	flash_rect = ColorRect.new()
	flash_rect.color = Color(1, 1, 1, 0)
	flash_rect.size = Data.SCREEN
	flash_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(flash_rect)
	boss_bar = BossBar.new()
	boss_bar.battle = self
	boss_bar.position = Vector2(90, 19)
	boss_bar.size = Vector2(300, 12)
	boss_bar.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.add_child(boss_bar)
	hud = Hud.new()
	hud.sim = sim
	layer.add_child(hud)
	dock = Dock.new()
	dock.sim = sim
	dock.position = Vector2(0, Data.DOCK_Y)
	layer.add_child(dock)
	draft = Draft.new()
	draft.sim = sim
	draft.visible = false
	layer.add_child(draft)
	result = Result.new()
	result.sim = sim
	result.visible = false
	layer.add_child(result)
	tip = Tooltip.new()
	layer.add_child(tip)
	hud.speed_pressed.connect(_cycle_speed)
	hud.pause_pressed.connect(_toggle_pause)
	hud.menu_pressed.connect(_open_pause)
	hud.relic_hover.connect(_on_relic_hover)
	dock.pick.connect(_on_pick)
	dock.start_pressed.connect(_on_start)
	dock.skill_pressed.connect(_on_skill)
	dock.upgrade_pressed.connect(_on_upgrade)
	dock.sell_pressed.connect(_on_sell)
	dock.mode_pressed.connect(_on_mode)
	dock.hover_changed.connect(_on_dock_hover)
	draft.picked.connect(_on_relic_pick)
	draft.reroll.connect(func(): sim.reroll())
	result.endless.connect(func(): result.visible = false; _result_shown = false; sim.continue_endless())
	result.retry.connect(func(): restart.emit(map, difficulty))
	result.menu.connect(func(): exit_to_menu.emit())
	result.resume.connect(func(): _toggle_pause())

# ── loop ─────────────────────────────────────────────────────────────────────
func _process(delta: float) -> void:
	var dt := minf(delta, 0.05)
	_time += dt
	if not paused and (sim.state == "prep" or sim.state == "wave"):
		sim.step(dt * float(speed))
	_consume_events()
	_sync(dt)
	_update_fx(dt)
	if sim.state == "draft" and not draft.visible and not _result_shown:
		draft.open()
	if draft.visible and sim.state != "draft":
		draft.visible = false
	if (sim.state == "won" or sim.state == "lost") and not _result_shown:
		_show_result()
	hud.queue_redraw()
	dock.queue_redraw()
	draft.queue_redraw()
	boss_bar.queue_redraw()
	if tip.visible:
		tip.queue_redraw()

func _sync(dt: float) -> void:
	for e in sim.enemies:
		if not _views.has(e.id):
			var v := EnemyView.new()
			v.setup(e)
			entities.add_child(v)
			_views[e.id] = v
		_views[e.id].sync(dt)
	for id in _views.keys():
		if sim._enemy_by_id(id) == null:
			_views[id].queue_free()
			_views.erase(id)
	for t in sim.towers:
		if not _tviews.has(t.id):
			var v := TowerView.new()
			v.setup(t)
			v.position = t.pos
			entities.add_child(v)
			_tviews[t.id] = v
		_tviews[t.id].sync(dt)
	for id in _tviews.keys():
		var found := false
		for t in sim.towers:
			if t.id == id:
				found = true
		if not found:
			_tviews[id].queue_free()
			_tviews.erase(id)
	for p in sim.projectiles:
		if not _pviews.has(p):
			var v := ProjView.new()
			v.setup(p)
			air.add_child(v)
			_pviews[p] = v
		_pviews[p].sync(dt)
	for p in _pviews.keys():
		if not sim.projectiles.has(p):
			_pviews[p].queue_free()
			_pviews.erase(p)
	if selected != null and not sim.towers.has(selected):
		selected = null
	dock.placing = placing
	dock.selected = selected
	dock.targeting = targeting
	dock.paused = paused
	hud.speed = speed
	hud.paused = paused
	overlay.queue_redraw()
	# campfire size follows the flame
	var ratio := float(sim.flame) / float(maxi(1, sim.flame_max))
	var want := "fire_camp_l" if ratio > 0.6 else ("fire_camp_m" if ratio > 0.3 else "fire_camp_s")
	if _camp.name != want:
		_camp.sprite_frames = Assets.frames("fx/" + want)
		_camp.offset = -Assets.pivot("fx/" + want)
		_camp.name = want
		_camp.play("default")

func _update_fx(dt: float) -> void:
	_num_budget = minf(_num_budget + dt * 9.0, 2.0)
	if _shake > 0.0:
		_shake = maxf(0.0, _shake - dt * 14.0)
		var a := Save.setting("shake", true) as bool
		world.position = Vector2(0, Data.MAP_Y) + (Vector2(randf_range(-_shake, _shake), randf_range(-_shake, _shake)).round() if a else Vector2.ZERO)
	else:
		world.position = Vector2(0, Data.MAP_Y)
	if _flash > 0.0:
		_flash = maxf(0.0, _flash - dt * 3.2)
		flash_rect.color = Color(_flash_color.r, _flash_color.g, _flash_color.b, _flash * 0.34)
	else:
		flash_rect.color = Color(1, 1, 1, 0)
	for l in _lights:
		l.node.modulate.a = float(l.a) * (0.86 + 0.14 * sin(_time * 5.0 + float(l.ph)) + 0.05 * sin(_time * 13.0 + float(l.ph) * 2.0))
	for b in _banner:
		b.t += dt
	_banner = _banner.filter(func(b): return b.t < 2.4)

func shake(amount: float) -> void:
	_shake = maxf(_shake, amount)

func flash(color: Color, amount: float = 1.0) -> void:
	_flash_color = color
	_flash = amount

# ── events → effects ─────────────────────────────────────────────────────────
func _consume_events() -> void:
	_fx_busy = air.get_child_count() > 260 or floats.get_child_count() > 60
	for ev in sim.events:
		_event(ev)
	sim.events.clear()

func _event(ev: Dictionary) -> void:
	match ev.e:
		"spawn":
			if ev.boss:
				fx.play("d_summon", ev.pos + Vector2(0, 6), {"parent": entities})
				fx.play("arc_circle", ev.pos + Vector2(0, 4))
				shake(5.0)
				flash(Color("#8a44d0"), 0.8)
				Audio.play("boss_roar")
				Audio.play_music("music_boss")
				_boss = sim._enemy_by_id(ev.id)
				_banner.append({"text": String(Data.ENEMIES[ev.type].name) + " 降临", "sub": "", "t": 0.0, "color": UI.PURPLE})
			elif _time - _last_spawn_fx > 0.25 and not _fx_busy:
				_last_spawn_fx = _time
				fx.play("d_spawn_portal", ev.pos + Vector2(0, 4), {"speed": 1.6})
				Audio.play("enemy_spawn", -8.0, 1.0, 0.25)
		"die":
			_on_die(ev)
		"leak":
			fx.play("ui_heartlost", sim.camp + Vector2(0, -22))
			_float("-%d" % ev.douse, sim.camp + Vector2(0, -34), UI.RED, true)
			shake(3.5)
			flash(Color("#ff5a50"), 0.7)
			Audio.play("flame_lost")
		"hit":
			_on_hit(ev)
		"shield_hit":
			if not _fx_busy and _time - float(_last_num.get("sh", -1.0)) > 0.12:
				_last_num["sh"] = _time
				fx.play("hit_shield", ev.pos + Vector2(0, -8))
				Audio.play("hit", -8.0, 1.5, 0.07)
		"shield_break":
			fx.play("ice_shatter", ev.pos + Vector2(0, -8), {"speed": 1.4})
			Audio.play("shatter", -4.0)
		"fire":
			match ev.kind:
				"arrow": Audio.play("shoot_arrow", -4.0, 1.0, 0.05)
				"ball": Audio.play("shoot_cannon", -3.0, 1.0, 0.08)
				"orb": Audio.play("arcane_shot", -5.0, 1.0, 0.08)
		"impact":
			if not _fx_busy or ev.kind == "ball":
				_on_impact(ev)
		"pulse":
			var key := "ice_nova_s" if ev.tier == 0 else ("ice_nova_m" if ev.tier == 1 or ev.branch == "deepfreeze" else "ice_nova_l")
			if _time - _last_nova > 0.07:
				_last_nova = _time
				fx.play(key, ev.pos + Vector2(0, -4), {"speed": 1.25})
			if ev.freeze:
				fx.play("ice_spikes", ev.pos + Vector2(0, -2), {"speed": 1.3})
				Audio.play("freeze", -4.0, 1.0, 0.2)
			Audio.play("frost_pulse", -6.0, 1.0, 0.2)
		"chain":
			lightning.bolt(ev.pts, 0.22)
			var n := 0
			for i in range(1, ev.pts.size()):
				if n < 3 and not _fx_busy:
					fx.play("hit_zap", ev.pts[i], {"speed": 1.5})
				n += 1
			shake(0.8)
			Audio.play("zap", -4.0, 1.0, 0.08)
		"beam":
			lightning.beam(ev.id, ev.from, ev.to, ev.k)
		"build":
			Audio.play("place_tower")
			var tv: TowerView = _tviews.get(ev.id)
			var pos: Vector2 = tv.position if tv != null else Vector2.ZERO
			fx.play("d_poof", pos + Vector2(0, -2), {"parent": decals, "speed": 1.3})
		"upgrade":
			Audio.play("upgrade")
			if _tviews.has(ev.id):
				_tviews[ev.id].upgraded()
				fx.play("ui_levelup", _tviews[ev.id].position + Vector2(0, -20), {"speed": 1.3})
		"sell":
			Audio.play("sell")
			fx.play("d_coin", ev.pos + Vector2(0, -10), {"speed": 1.4})
			_float("+%d" % ev.refund, ev.pos + Vector2(0, -30), UI.GOLD)
			if selected != null and selected.id == ev.id:
				selected = null
		"wave_start":
			_banner.append({"text": "第 %d 波" % ev.wave, "sub": "", "t": 0.0, "color": UI.TEXT})
			Audio.play("wave_start")
		"wave_clear":
			var sub := "+%d 金币" % ev.bonus
			if ev.interest > 0:
				sub += "  利息 +%d" % ev.interest
			_banner.append({"text": "第 %d 波 清除" % ev.wave, "sub": sub, "t": 0.0, "color": UI.GREEN})
			Audio.play("wave_clear")
		"relic":
			Audio.play("relic_pick")
		"early":
			_float("+%d" % ev.gold, Vector2(60, 22), UI.GOLD)
		"skill":
			_on_skill_fx(ev)
		"meteor_impact":
			fx.play("fire_pillar", ev.pos + Vector2(0, 4), {"speed": 1.3})
			fx.play("ex_small_s", ev.pos + Vector2(0, 2), {"speed": 1.6})
			shake(5.0)
			flash(Color("#ffae35"), 0.9)
			Audio.play("explosion_big")
		"strike":
			fx.play("ln_strike", ev.pos + Vector2(0, 6), {"speed": 1.5})
			shake(1.5)
		"chain_blast":
			fx.play("ex_small_s", ev.pos + Vector2(0, 2), {"speed": 1.8})
			Audio.play("explosion_small", -6.0, 1.2, 0.1)
		"hex_spread":
			fx.play("sh_hex", ev.pos + Vector2(0, -4), {"speed": 1.5})
		"patch":
			fx.play("fire_ring", ev.pos + Vector2(0, 2), {"speed": 1.0})
		"heal":
			fx.play("holy_heal", ev.pos + Vector2(0, -6))
			Audio.play("heal", -10.0, 1.0, 0.6)
		"flame_heal":
			fx.play("nat_bloom", sim.camp + Vector2(0, 4), {"speed": 1.3})
			_float("+%d" % ev.n, sim.camp + Vector2(0, -34), UI.GREEN, true)
			Audio.play("heal")
		"enrage":
			_banner.append({"text": "暴怒！", "sub": "", "t": 0.0, "color": UI.RED})
			shake(3.0)
			Audio.play("boss_roar", -2.0, 1.2)
		"summon":
			fx.play("d_spawn_portal", ev.pos + Vector2(0, 4), {"speed": 1.5})
			Audio.play("enemy_spawn", -2.0, 0.8)
		"tower_stun":
			fx.play("sh_hands", ev.pos + Vector2(0, -6), {"speed": 1.3})
			shake(2.0)
			Audio.play("boss_roar", -6.0, 1.4, 0.5)
		"obol":
			if _tviews.has(ev.id):
				fx.play("ui_exclaim", _tviews[ev.id].position + Vector2(0, -30))
				_float("狂热", _tviews[ev.id].position + Vector2(0, -44), UI.ORANGE)
		"won", "lost":
			pass

func _on_die(ev: Dictionary) -> void:
	var pos: Vector2 = ev.pos
	if ev.boss:
		fx.play("ex_dark", pos + Vector2(0, -8))
		fx.play("d_soul", pos)
		shake(6.0)
		flash(Color("#c684ff"), 1.0)
		Audio.play("explosion_big")
		Audio.play_music("music_battle")
		_boss = null
	elif ev.frozen:
		fx.play("ice_shatter", pos + Vector2(0, -6), {"speed": 1.5})
		Audio.play("shatter", -8.0, 1.0, 0.08)
	elif ev.burning:
		fx.play("d_dissolve", pos + Vector2(0, -6), {"speed": 1.6})
	elif String(ev.type).begins_with("ghost") or String(ev.type) == "wisp":
		fx.play("d_disintegrate", pos + Vector2(0, -8), {"speed": 1.7})
	else:
		if not _fx_busy:
			fx.play("d_poof", pos + Vector2(0, -4), {"speed": 1.4})
	Audio.play("enemy_die", -6.0, 1.0, 0.05)
	if not _fx_busy and (ev.gold >= 10 or _time - _last_coin > 0.3):
		_last_coin = _time
		fx.play("d_coin", pos + Vector2(0, -6), {"speed": 1.6})
		_float("+%d" % ev.gold, pos + Vector2(0, -20), UI.GOLD)
		Audio.play("coin", -8.0, 1.0, 0.12)

func _on_hit(ev: Dictionary) -> void:
	var last := float(_last_num.get(ev.id, -1.0))
	var crit: bool = ev.crit
	_num_budget += 0.06
	if crit or (not _fx_busy and _time - last > 0.3 and _num_budget >= 1.0 and float(ev.dmg) >= 4.0):
		_last_num[ev.id] = _time
		_num_budget = 0.0
		var col := UI.TEXT
		match ev.dtype:
			"burn": col = UI.ORANGE
			"magic": col = UI.PURPLE
			"true": col = UI.GOLD
		if crit:
			col = UI.GOLD
			fx.play("hit_crit", ev.pos + Vector2(0, -10), {"speed": 1.6})
			Audio.play("crit", -3.0, 1.0, 0.1)
			shake(1.2)
		_float(str(int(round(ev.dmg))), ev.pos + Vector2(randf_range(-7.0, 7.0), -float(Data.ENEMIES[ev.type].get("size", 14)) - 6.0 - randf_range(0.0, 6.0)), col, crit)
	if ev.dtype != "burn":
		Audio.play("hit", -12.0, 1.0, 0.06)

func _on_impact(ev: Dictionary) -> void:
	match ev.kind:
		"arrow":
			fx.play("hit_spark", ev.pos)
		"ball":
			var big: bool = ev.r > 40.0
			fx.play("ex_small" if big else "ex_small_s", ev.pos + Vector2(0, 2), {"speed": 1.5})
			shake(2.2 if big else 1.4)
			Audio.play("explosion_big" if big else "explosion_small", -4.0, 1.0, 0.08)
		"orb":
			fx.play("hit_spark_arcane", ev.pos)
			Audio.play("arcane_hit", -6.0, 1.0, 0.08)

func _on_skill_fx(ev: Dictionary) -> void:
	match ev.id:
		"meteor":
			fx.play("fire_meteor", ev.pos + Vector2(0, 2), {"speed": 1.0})
			Audio.play("skill_meteor")
		"nova":
			fx.play("ice_nova_l", sim.camp + Vector2(0, -4), {"speed": 1.2})
			flash(Color("#9bdcff"), 0.9)
			shake(3.0)
			Audio.play("skill_frost")
		"storm":
			flash(Color("#7cc8ff"), 0.6)
			Audio.play("skill_storm")

func _float(text: String, pos: Vector2, color: Color, big: bool = false) -> void:
	var f := FloatText.new()
	f.setup(text, color, big)
	f.position = pos.round()
	floats.add_child(f)

# ── input ────────────────────────────────────────────────────────────────────
func _unhandled_input(event: InputEvent) -> void:
	if result.visible:
		return
	if event is InputEventMouseMotion:
		hover_cell = _cell_at(get_global_mouse_position() - Vector2(0, Data.MAP_Y))
	elif event is InputEventMouseButton:
		if event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
			_click(_cell_at(get_global_mouse_position() - Vector2(0, Data.MAP_Y)))
		elif event.button_index == MOUSE_BUTTON_RIGHT and event.pressed:
			_cancel()
	elif event is InputEventKey and event.pressed and not event.echo:
		_key(event.keycode)

func _cell_at(p: Vector2) -> Vector2i:
	return Vector2i(floori(p.x / Data.TILE), floori(p.y / Data.TILE))

func _click(cell: Vector2i) -> void:
	if sim.state == "draft" or sim.state == "won" or sim.state == "lost":
		return
	if targeting >= 0:
		var at := Vector2(cell.x * Data.TILE + Data.TILE / 2.0, cell.y * Data.TILE + Data.TILE / 2.0)
		sim.use_skill(targeting, at)
		targeting = -1
		return
	if placing != "":
		if sim.can_build(cell):
			var t = sim.build(placing, cell)
			if t == null:
				Audio.play("ui_error")
				_float("金币不足", Vector2(cell.x * Data.TILE + 12, cell.y * Data.TILE), UI.RED)
			elif sim.gold < Data.TOWERS[placing].cost or not Input.is_key_pressed(KEY_SHIFT):
				placing = ""
		else:
			Audio.play("ui_error")
		return
	var t = sim.tower_at(cell)
	selected = t
	if t != null:
		Audio.play("ui_click", -8.0)

func _cancel() -> void:
	placing = ""
	targeting = -1
	selected = null

func _key(k: int) -> void:
	if draft.visible:
		if k >= KEY_1 and k <= KEY_3:
			draft.pick(k - KEY_1)
		elif k == KEY_R:
			sim.reroll()
		return
	match k:
		KEY_ESCAPE:
			if placing != "" or targeting >= 0 or selected != null:
				_cancel()
			else:
				_open_pause()
		KEY_SPACE:
			_toggle_pause()
		KEY_F:
			_cycle_speed()
		KEY_N:
			_on_start()
		KEY_Q: _on_skill(0)
		KEY_W: _on_skill(1)
		KEY_E: _on_skill(2)
		KEY_U: _on_upgrade("")
		KEY_X: _on_sell()
		KEY_T: _on_mode()
		KEY_M:
			Audio.muted = not Audio.muted
			Audio.apply_volume()
		_:
			if k >= KEY_1 and k <= KEY_6:
				_on_pick(Data.TOWER_ORDER[k - KEY_1])

func _cycle_speed() -> void:
	speed = speed % 3 + 1
	Audio.play("ui_click", -6.0)

func _toggle_pause() -> void:
	if sim.state == "won" or sim.state == "lost":
		return
	paused = not paused
	if paused:
		result.open("pause")
	else:
		result.visible = false

func _open_pause() -> void:
	if paused:
		return
	paused = true
	result.open("pause")

func _on_pick(type: String) -> void:
	if sim.state == "draft" or sim.state == "won" or sim.state == "lost":
		return
	if placing == type:
		placing = ""
	else:
		placing = type
		targeting = -1
		selected = null

func _on_start() -> void:
	if sim.state == "prep":
		sim.start_wave()

func _on_skill(i: int) -> void:
	if sim.state != "prep" and sim.state != "wave":
		return
	if not sim.skill_ready(i):
		Audio.play("ui_error")
		return
	if Data.SKILLS[i].target:
		targeting = i
		placing = ""
		selected = null
	else:
		sim.use_skill(i)

func _on_upgrade(branch: String) -> void:
	if selected == null:
		return
	if selected.tier == 1 and branch == "":
		return
	if not sim.upgrade(selected, branch):
		Audio.play("ui_error")

func _on_sell() -> void:
	if selected != null:
		sim.sell(selected)

func _on_mode() -> void:
	if selected != null:
		sim.set_mode(selected, selected.mode + 1)
		Audio.play("ui_click", -8.0)

func _on_relic_pick(i: int) -> void:
	if sim.pick_relic(i):
		draft.visible = false

func _on_relic_hover(index: int) -> void:
	if index < 0 or index >= sim.relics.size():
		tip.hide_tip()
		return
	var r: Dictionary = Data.RELICS[sim.relics[index]]
	var n := int(sim.relic_counts.get(sim.relics[index], 1))
	tip.show_tip("%s%s" % [r.name, ("  x%d" % n) if n > 1 else ""], r.desc, Vector2(150 + index * 11 + 4, 17), "below")

func _on_dock_hover(kind: String, payload) -> void:
	if kind == "":
		tip.hide_tip()
	elif kind == "tower":
		var d: Dictionary = Data.TOWERS[Data.TOWER_ORDER[payload as int]]
		var t0: Dictionary = d.tiers[0]
		tip.show_tip(d.name, "%s\n伤害 %d · 攻速 %.1f/s · 射程 %.1f 格 · %s%s" % [d.desc, int(t0.dmg), 1.0 / float(t0.cd), float(t0.range) / Data.TILE, "物理" if d.dmg_type == "phys" else "魔法", " · 可对空" if d.hits_air else ""], Vector2(payload as int * 41 + 24, Data.DOCK_Y - 2), "above")
	elif kind == "skill":
		var s: Dictionary = Data.SKILLS[payload]
		tip.show_tip("%s [%s]" % [s.name, s.key], s.desc, Vector2(396 + (payload as int) * 28 + 13, Data.DOCK_Y - 2), "above")
	elif kind == "branch":
		var parts: PackedStringArray = String(payload).split("|")
		var td: Dictionary = Data.TOWERS[parts[0]].tiers[2][parts[1]]
		tip.show_tip(td.name, td.desc, Vector2(430, Data.DOCK_Y - 2), "above")

func _show_result() -> void:
	_result_shown = true
	var won := sim.state == "won"
	var stars := 0
	if won:
		var ratio := float(sim.flame) / float(sim.flame_max)
		stars = 3 if ratio >= 0.85 else (2 if ratio >= 0.5 else 1)
	Save.record(map.id, difficulty, won, sim.wave, stars)
	result.open("won" if won else "lost", stars)
	if won:
		Audio.play("victory")
		Audio.play_music("music_title")
		fx.play("ui_confetti", Vector2(240, 150))
		fx.play("pk_chest", sim.camp + Vector2(0, -6))
	else:
		Audio.play("defeat")
		Audio.stop_music()

# ── overlays drawn in world space ────────────────────────────────────────────
class MapOverlay extends Node2D:
	var battle
	func _draw() -> void:
		var b = battle
		if b.sim.state == "won" or b.sim.state == "lost" or b.sim.state == "draft":
			return
		var cell: Vector2i = b.hover_cell
		var center := Vector2(cell.x * 24 + 12, cell.y * 24 + 12)
		var in_map := cell.x >= 0 and cell.y >= 0 and cell.x < 20 and cell.y < 10
		if b.targeting >= 0:
			if in_map:
				draw_circle(center, 44.0, Color(1.0, 0.55, 0.2, 0.14))
				draw_arc(center, 44.0, 0.0, TAU, 48, Color(1.0, 0.68, 0.35, 0.9), 1.0)
			return
		if b.placing != "":
			if in_map:
				var ok: bool = b.sim.can_build(cell) and b.sim.gold >= Data.TOWERS[b.placing].cost
				var tex := Assets.frame_tex("sprites/misc/" + ("build_ok" if ok else "build_bad"))
				draw_texture(tex, Vector2(cell.x * 24, cell.y * 24))
				var r: float = Data.TOWERS[b.placing].tiers[0].range * (1.0 + b.sim.mod("range"))
				draw_circle(center, r, Color(0.6, 0.9, 1.0, 0.08))
				draw_arc(center, r, 0.0, TAU, 64, Color(0.75, 0.95, 1.0, 0.75), 1.0)
			return
		if b.selected != null:
			var t = b.selected
			draw_circle(t.pos + Vector2(0, -12), float(t.st.range), Color(1.0, 0.9, 0.5, 0.07))
			draw_arc(t.pos + Vector2(0, -12), float(t.st.range), 0.0, TAU, 64, Color(1.0, 0.92, 0.6, 0.8), 1.0)
		if in_map and b.sim.tower_at(cell) != null and b.selected == null:
			var h = b.sim.tower_at(cell)
			draw_arc(h.pos + Vector2(0, -12), float(h.st.range), 0.0, TAU, 64, Color(1.0, 1.0, 1.0, 0.35), 1.0)

class BossBar extends Control:
	var battle
	func _draw() -> void:
		var b = battle
		if b._boss == null or not b._boss.alive:
			return
		var e = b._boss
		var w := size.x
		UI.draw_nine(self, "panel_dark", Rect2(0, 0, w, 12))
		var f := clampf(e.hp / e.max_hp, 0.0, 1.0)
		draw_rect(Rect2(3, 3, (w - 6) * f, 6), Color("#a01824") if not e.rage else Color("#ff5a50"))
		draw_rect(Rect2(3, 3, (w - 6) * f, 2), Color("#ff7a70"))
		UI.text_c(self, String(e.def.name), w / 2.0, -2.0, UI.TEXT)
