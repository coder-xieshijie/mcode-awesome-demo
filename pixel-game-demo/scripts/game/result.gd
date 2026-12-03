extends Control
# End of a run, or the pause menu.

signal endless
signal retry
signal menu
signal resume

var sim
var mode := ""
var stars := 0
var _hover := ""
var _rects: Array = []

func _ready() -> void:
	size = Data.SCREEN
	mouse_filter = Control.MOUSE_FILTER_STOP
	visible = false

func open(m: String, s: int = 0) -> void:
	mode = m
	stars = s
	_hover = ""
	visible = true
	queue_redraw()

func _hit(p: Vector2) -> String:
	for r in _rects:
		if (r[0] as Rect2).has_point(p):
			return r[1]
	return ""

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		var h := _hit(event.position)
		if h != _hover:
			_hover = h
			Audio.play("ui_hover", -10.0)
			queue_redraw()
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		match _hit(event.position):
			"endless": endless.emit()
			"retry": retry.emit()
			"menu": menu.emit()
			"resume": resume.emit()
			"music":
				Audio.music_volume = 0.0 if Audio.music_volume > 0.0 else 0.6
				Save.setting("music", Audio.music_volume)
				Audio.apply_volume()
			"sfx":
				Audio.sfx_volume = 0.0 if Audio.sfx_volume > 0.0 else 0.8
				Save.setting("sfx", Audio.sfx_volume)
			"shake":
				Save.setting("shake", not bool(Save.setting("shake")))
		accept_event()

func _btn(id: String, r: Rect2, label: String, style: String = "btn") -> void:
	_rects.append([r, id])
	UI.draw_button(self, style, r, label, "", 1 if _hover == id else 0)

func _draw() -> void:
	_rects.clear()
	draw_rect(Rect2(0, 0, 480, 300), Color(0.02, 0.02, 0.04, 0.72))
	var p := Rect2(130, 56, 220, 172) if mode == "won" else Rect2(130, 66, 220, 150)
	UI.draw_nine(self, "panel", p)
	var cx := p.position.x + p.size.x / 2.0
	var secs := int(sim.stats.time)
	var stat1 := "击杀 %d    漏怪 %d" % [sim.stats.kills, sim.stats.leaks]
	var stat2 := "用时 %d:%02d    金币收入 %d" % [secs / 60, secs % 60, sim.stats.gold]
	match mode:
		"won":
			UI.text_c(self, "篝火守住了！", cx, p.position.y + 12, UI.GOLD)
			for i in range(3):
				var sr: Dictionary = Assets.ui_regions.star
				draw_texture_rect_region(Assets.ui_atlas, Rect2(cx - 33 + i * 24, p.position.y + 32, 18, 18), Rect2(sr.x, sr.y, sr.w, sr.h), Color.WHITE if i < stars else Color(0.25, 0.25, 0.32))
			UI.text_c(self, stat1, cx, p.position.y + 58, UI.TEXT)
			UI.text_c(self, stat2, cx, p.position.y + 73, UI.TEXT)
			UI.text_c(self, "剩余篝火 %d/%d" % [sim.flame, sim.flame_max], cx, p.position.y + 88, UI.GREEN)
			_btn("endless", Rect2(cx - 60, p.position.y + 110, 120, 20), "继续无尽模式", "btn_gold")
			_btn("retry", Rect2(cx - 60, p.position.y + 134, 58, 20), "再来一局")
			_btn("menu", Rect2(cx + 2, p.position.y + 134, 58, 20), "返回")
		"lost":
			UI.text_c(self, "篝火熄灭了…", cx, p.position.y + 16, UI.RED)
			UI.text_c(self, "坚持到第 %d 波" % sim.wave, cx, p.position.y + 36, UI.DIM)
			UI.text_c(self, stat1, cx, p.position.y + 60, UI.TEXT)
			UI.text_c(self, stat2, cx, p.position.y + 75, UI.TEXT)
			_btn("retry", Rect2(cx - 60, p.position.y + 110, 120, 22), "再试一次", "btn_gold")
			_btn("menu", Rect2(cx - 60, p.position.y + 138, 120, 20), "返回")
		"pause":
			UI.text_c(self, "暂停", cx, p.position.y + 12, UI.TEXT)
			_btn("resume", Rect2(cx - 60, p.position.y + 36, 120, 22), "继续", "btn_gold")
			_btn("retry", Rect2(cx - 60, p.position.y + 64, 120, 20), "重新开始")
			_btn("menu", Rect2(cx - 60, p.position.y + 88, 120, 20), "返回标题")
			_btn("music", Rect2(cx - 60, p.position.y + 120, 58, 20), "音乐 " + ("开" if Audio.music_volume > 0.0 else "关"))
			_btn("sfx", Rect2(cx + 2, p.position.y + 120, 58, 20), "音效 " + ("开" if Audio.sfx_volume > 0.0 else "关"))
			_btn("shake", Rect2(cx - 60, p.position.y + 144, 120, 20), "屏幕震动 " + ("开" if bool(Save.setting("shake")) else "关"))
			UI.text_c(self, "空格 暂停 · F 变速 · 1-6 选塔 · QWE 技能 · N 下一波", cx, p.position.y + 172, UI.FAINT)
