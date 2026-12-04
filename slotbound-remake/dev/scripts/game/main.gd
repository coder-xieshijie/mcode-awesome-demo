extends Control
## 根节点：切屏、读命令行参数、演示模式。

var args := {}
var demo := false
var shots_dir := ""
var title: Control
var battle: Control
var codex: Control
var result_view: Control


func _ready() -> void:
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--"):
			var kv := a.substr(2).split("=")
			args[kv[0]] = kv[1] if kv.size() > 1 else "1"
	demo = args.has("demo")
	shots_dir = args.get("shots", "")
	title = preload("res://scripts/game/title.gd").new()
	title.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(title)
	title.start_requested.connect(start_battle)
	title.codex_requested.connect(open_codex)
	codex = preload("res://scripts/game/codex.gd").new()
	codex.set_anchors_preset(Control.PRESET_FULL_RECT)
	codex.visible = false
	add_child(codex)
	codex.closed.connect(close_codex)
	_show(title)
	Audio.music("title")
	if demo:
		_run_demo()


func _show(ctrl: Control) -> void:
	for c in [title, battle, result_view]:
		if c != null:
			c.visible = c == ctrl


func start_battle() -> void:
	if battle != null:
		battle.queue_free()
	battle = preload("res://scripts/game/battle.gd").new()
	battle.set_anchors_preset(Control.PRESET_FULL_RECT)
	battle.seed_value = int(args.get("seed", "0"))
	battle.auto = args.has("auto") or demo
	battle.speed = int(args.get("speed", "1"))
	battle.finished.connect(_on_finished)
	battle.codex_requested.connect(open_codex)
	battle.moment.connect(_shot)
	battle.wave_started.connect(_on_wave)
	add_child(battle)
	move_child(battle, 1)
	_show(battle)
	if demo:
		battle.set_demo_pace(1)


func _on_wave(w: int) -> void:
	if demo:
		battle.set_demo_pace(w)


func _on_finished(result: String, stats: Dictionary) -> void:
	if result_view != null:
		result_view.queue_free()
	result_view = preload("res://scripts/game/result.gd").new()
	result_view.set_anchors_preset(Control.PRESET_FULL_RECT)
	result_view.result = result
	result_view.stats = stats
	add_child(result_view)
	move_child(result_view, 1)
	result_view.back_requested.connect(_back)
	_show(result_view)
	_shot("result")


func _back() -> void:
	Audio.music("title")
	_show(title)


func open_codex() -> void:
	codex.visible = true
	move_child(codex, get_child_count() - 1)


func close_codex() -> void:
	codex.visible = false


func _wait(sec: float) -> void:
	await get_tree().create_timer(sec).timeout


func _shot(shot_name: String) -> void:
	if shots_dir == "":
		return
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(shots_dir.path_join(shot_name + ".png"))
	print("shot %s frame %d" % [shot_name, Engine.get_frames_drawn()])


func _run_demo() -> void:
	await _wait(2.5)
	await _shot("01-title")
	open_codex()
	for i in 4:
		codex.show_tab(i)
		await _wait(1.5)
		await _shot("02-codex-%d" % i)
	close_codex()
	start_battle()
	await battle.finished
	await _wait(4.0)
	get_tree().quit()
