extends Node

const Data = preload("res://scripts/core/data.gd")
# Screen flow: title -> map select -> battle -> title. Also drives the debug capture mode
# (godot --path . -- --auto --map=forest --diff=normal --shots=2,10,30 --shotdir=/tmp/shots).
# --demo with --auto records the demo video: title -> codex tabs -> map select first, each relic draft
# held on screen before the pick, and the result screen held before quitting.

const Battle = preload("res://scripts/game/battle.gd")
const Title = preload("res://scripts/game/title.gd")
const MapSelect = preload("res://scripts/game/map_select.gd")
const AutoPlayer = preload("res://scripts/core/autoplayer.gd")

var maps: Array = []
var screen: Node = null
var _auto: AutoPlayer = null
var _shots: Array = []
var _shotdir := ""
var _shot_i := 0
var _hold_draft := false
var _quitting := false
var _screen_dir := ""
var _flame := 0
var _force := ""
var _speed := 3
var _uitest := false
var _docktest := false
var _demo := false
var _draft_t := 0.0
var _docktest_frames := 0
var _endless := false
var _force_t := 0.0
var _last_fps_t := -1
var _dbg_t := 0.0

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	var j = JSON.parse_string(FileAccess.get_file_as_string("res://data/maps.gen.json"))
	maps = j.maps
	Input.set_custom_mouse_cursor(Assets.frame_tex("sprites/misc/cursor"), Input.CURSOR_ARROW, Vector2.ZERO)
	var args := OS.get_cmdline_user_args()
	var map_id := "forest"
	var diff := "normal"
	var auto := false
	for a in args:
		if a == "--auto":
			auto = true
		elif a.begins_with("--map="):
			map_id = a.substr(6)
		elif a.begins_with("--diff="):
			diff = a.substr(7)
		elif a.begins_with("--shots="):
			for s in a.substr(8).split(","):
				_shots.append(float(s) if s.is_valid_float() else s)
		elif a.begins_with("--shotdir="):
			_shotdir = a.substr(10)
		elif a == "--endless":
			_endless = true
		elif a == "--uitest":
			_uitest = true
		elif a == "--docktest":
			_docktest = true
		elif a == "--demo":
			_demo = true
		elif a.begins_with("--speed="):
			_speed = int(a.substr(8))
		elif a.begins_with("--force-result="):
			_force = a.substr(14)
		elif a.begins_with("--flame="):
			_flame = int(a.substr(8))
		elif a == "--hold-draft":
			_hold_draft = true
		elif a.begins_with("--screens="):
			_screen_dir = a.substr(10)
	if _screen_dir != "":
		_show_title()
		_capture_screens()
	elif auto:
		if _demo:
			await _tour_screens()
		_start_auto(map_id, diff)
	else:
		_show_title()

func _start_auto(map_id: String, diff: String) -> void:
	for m in maps:
		if m.id == map_id:
			_start_battle(m, diff)
	if _flame > 0:
		screen.sim.flame = _flame
	_auto = AutoPlayer.new(screen.sim)
	_auto.pick_relics = not _hold_draft
	screen.speed = _speed
	screen.auto = true

## Demo recording: hold on the title, page through the codex tabs, then show map select.
func _tour_screens() -> void:
	_show_title()
	await get_tree().create_timer(4.0).timeout
	screen._codex()
	for tab in range(3):
		screen._codex_node.tab = tab
		screen._codex_node.queue_redraw()
		Audio.play("ui_click", -6.0)
		await get_tree().create_timer(3.5).timeout
	screen._codex_node.back.emit()
	await get_tree().create_timer(1.0).timeout
	_show_select()
	await get_tree().create_timer(3.0).timeout

func _swap(node: Node) -> void:
	if screen != null:
		screen.queue_free()
	screen = node
	add_child(node)

func _show_title() -> void:
	var t: Node = Title.new()
	t.play.connect(_show_select)
	t.quit.connect(func(): get_tree().quit())
	_swap(t)

func _show_select() -> void:
	var s := MapSelect.new()
	s.maps = maps
	s.back.connect(_show_title)
	s.start.connect(_start_battle)
	_swap(s)

func _start_battle(m: Dictionary, d: String) -> void:
	var b := Battle.new()
	b.setup(m, d)
	b.exit_to_menu.connect(_show_title)
	b.restart.connect(_start_battle)
	_swap(b)

func _process(dt: float) -> void:
	if _force != "" and screen is Battle:
		_force_t += dt
		if _force_t > 3.0:
			screen.sim.stats = {"kills": 412, "leaks": 3, "gold": 5120, "built": 17, "damage": 0.0, "time": 763.0, "waves": 20}
			screen.sim.wave = 20 if _force == "won" else 13
			screen.sim.flame = 17 if _force == "won" else 0
			screen.sim.state = _force
			_force = ""
	if _uitest and screen is Battle:
		_uitest = false
		_run_uitest()
	if _docktest and screen is Battle:
		_docktest_frames += 1
		if _docktest_frames == 4:
			_docktest = false
			_run_dock_test()
	if _auto == null or _quitting or screen == null or not (screen is Battle):
		return
	var sim = screen.sim
	if sim.state == "draft" and _demo:
		_demo_draft(dt)
	elif sim.state == "prep" or sim.state == "wave" or sim.state == "draft":
		_auto.act()
	if _endless and sim.state == "won" and screen._result_shown:
		screen.result.visible = false
		sim.continue_endless()
	if _shot_i < _shots.size():
		if int(sim.time) % 100 == 0 and int(sim.time) != _last_fps_t:
			_last_fps_t = int(sim.time)
			print("fps=%d t=%d wave=%d enemies=%d towers=%d fx_nodes=%d" % [Engine.get_frames_per_second(), int(sim.time), sim.wave, sim.enemies.size(), sim.towers.size(), screen.get_tree().get_node_count()])
		var want = _shots[_shot_i]
		var ready := false
		if want is float:
			ready = sim.time >= float(want)
		elif want == "draft":
			ready = sim.state == "draft"
		elif want == "result":
			ready = sim.state == "won" or sim.state == "lost"
		elif want == "lost":
			ready = sim.state == "lost"
		if ready:
			_shot_i += 1
			_capture("%s/shot_%02d_%s.png" % [_shotdir, _shot_i, str(want).replace(".", "_")])
	elif _shots.size() > 0 and not _quitting:
		_quitting = true
		_capture("%s/shot_final.png" % _shotdir)
		if _demo:
			await get_tree().create_timer(8.0).timeout
		get_tree().quit()

## Demo recording: leave the relic draft on screen, lift the first card, then pick it through the draft UI.
func _demo_draft(dt: float) -> void:
	_draft_t += dt
	var d = screen.draft
	if _draft_t > 1.8 and d._hover == "":
		d._hover = "card0"
		Audio.play("ui_hover", -10.0)
	if _draft_t > 2.6:
		_draft_t = 0.0
		d._hover = ""
		d.pick(0)

func _capture(path: String) -> void:
	await RenderingServer.frame_post_draw
	var img := get_viewport().get_texture().get_image()
	img.save_png(path)
	var extra := ""
	if screen is Battle:
		extra = " state=%s wave=%d t=%s" % [screen.sim.state, screen.sim.wave, snappedf(screen.sim.time, 0.1)]
	print("captured ", path, " ", img.get_size(), extra)

func _capture_screens() -> void:
	await get_tree().create_timer(0.8).timeout
	await _capture("%s/title.png" % _screen_dir)
	for tab in range(3):
		screen._codex()
		screen._codex_node.tab = tab
		await get_tree().create_timer(0.2).timeout
		await _capture("%s/codex_%d.png" % [_screen_dir, tab])
		screen._codex_node.get_parent().queue_free()
		screen._codex_node = null
		await get_tree().process_frame
	_show_select()
	await get_tree().create_timer(0.4).timeout
	await _capture("%s/select.png" % _screen_dir)
	get_tree().quit()

## Debug: walk the interface paths a player would (build, select, upgrade, mode, sell, skills, pause).
func _run_uitest() -> void:
	var b = screen
	var sim = b.sim
	var cell := Vector2i(-1, -1)
	for c in sim.buildable:
		var v := Vector2i(c[0], c[1])
		if sim.tower_at(v) == null:
			cell = v
			break
	print("uitest: build on ", cell, " -> ", b._on_pick("arrow"), " ", b._click(cell), " towers=", sim.towers.size(), " gold=", sim.gold)
	var t = sim.towers[0]
	b._click(cell)
	print("uitest: selected=", b.selected != null)
	await _capture("%s/uitest_selected.png" % _shotdir)
	b._on_upgrade("")
	print("uitest: upgrade tier=", t.tier, " gold=", sim.gold)
	b._on_mode()
	print("uitest: mode=", t.mode)
	b.sim.gold += 1000
	b._on_upgrade("repeater")
	print("uitest: branch upgrade tier=", t.tier, " branch=", t.branch)
	await _capture("%s/uitest_upgraded.png" % _shotdir)
	b._on_skill(0)
	print("uitest: targeting=", b.targeting)
	b._click(Vector2i(5, 5))
	print("uitest: meteor pending=", sim.pending.size(), " cd=", snappedf(sim.skill_cd[0], 0.1))
	b._on_skill(1)
	b._on_skill(2)
	b._cancel()
	b._click(cell)
	b._on_sell()
	print("uitest: after sell towers=", sim.towers.size(), " gold=", sim.gold)
	b._cycle_speed()
	print("uitest: speed=", b.speed)
	b._open_pause()
	print("uitest: paused=", b.paused, " result visible=", b.result.visible)
	b._toggle_pause()
	b._key(KEY_2)
	print("uitest: placing=", b.placing)
	b._cancel()
	b._on_start()
	print("uitest: state=", sim.state)

## Debug: click every dock card and skill button through the dock's own hit-testing.
func _run_dock_test() -> void:
	var b = screen
	var sim = b.sim
	var fails := 0
	var rects: Array = b.dock._rects
	var centre := func(n: String) -> Vector2:
		for r in rects:
			if r[1] == n:
				return (r[0] as Rect2).get_center()
		return Vector2(-1, -1)
	for i in range(Data.TOWER_ORDER.size()):
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = true
		ev.position = centre.call("card%d" % i)
		b.dock._gui_input(ev)
		var ok: bool = b.placing == Data.TOWER_ORDER[i]
		if not ok:
			fails += 1
		print("docktest: card %d at %s -> placing=%s %s" % [i, ev.position, b.placing, "OK" if ok else "FAIL"])
		# and place it through the map click, checking what the sim actually built
		var cell := Vector2i(-1, -1)
		for c in sim.buildable:
			var v := Vector2i(c[0], c[1])
			if sim.tower_at(v) == null:
				cell = v
				break
		sim.gold = 9999
		b._click(cell)
		var built = sim.tower_at(cell)
		var ok2: bool = built != null and built.type == Data.TOWER_ORDER[i]
		if not ok2:
			fails += 1
		print("docktest: placed on %s -> %s %s" % [cell, built.type if built != null else "none", "OK" if ok2 else "FAIL"])
		b._cancel()
	for j in range(3):
		var ev := InputEventMouseButton.new()
		ev.button_index = MOUSE_BUTTON_LEFT
		ev.pressed = true
		ev.position = centre.call("skill%d" % j)
		b.dock._gui_input(ev)
		var ok: bool = (b.targeting == j) if Data.SKILLS[j].target else (b.sim.skill_cd[j] > 0.0)
		if not ok:
			fails += 1
		print("docktest: skill %d at %s -> targeting=%s cd=%.1f %s" % [j, ev.position, b.targeting, b.sim.skill_cd[j], "OK" if ok else "FAIL"])
		b._cancel()
	print("docktest: %d failures" % fails)
	get_tree().quit(1 if fails > 0 else 0)
