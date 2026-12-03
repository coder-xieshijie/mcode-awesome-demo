extends Control
# The 16 px top bar: flame, gold, wave, relics, speed / pause / menu.

signal speed_pressed
signal pause_pressed
signal menu_pressed
signal relic_hover(index)

var sim
var speed := 1
var paused := false
var _rects: Array = []
var _hover := ""

func _ready() -> void:
	size = Vector2(480, 16)
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_exited.connect(func():
		if _hover != "":
			_hover = ""
			relic_hover.emit(-1)
			queue_redraw())

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		var h := _hit(event.position)
		if h != _hover:
			_hover = h
			relic_hover.emit(int(h.substr(5)) if h.begins_with("relic") else -1)
			queue_redraw()
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		match _hit(event.position):
			"speed": speed_pressed.emit()
			"pause": pause_pressed.emit()
			"menu": menu_pressed.emit()
		accept_event()

func _hit(p: Vector2) -> String:
	for r in _rects:
		if (r[0] as Rect2).has_point(p):
			return r[1]
	return ""

func _icon(name: String, x: float, y: float, modulate: Color = Color.WHITE) -> void:
	var r: Dictionary = Assets.ui_regions[name]
	draw_texture_rect_region(Assets.ui_atlas, Rect2(x, y, r.w, r.h), Rect2(r.x, r.y, r.w, r.h), modulate)

func _draw() -> void:
	_rects.clear()
	UI.draw_nine(self, "panel_dark", Rect2(0, 0, 480, 16))
	var fr := float(sim.flame) / float(maxi(1, sim.flame_max))
	_icon("flame", 4, 3)
	UI.text(self, str(sim.flame), 15, 1, UI.RED if fr <= 0.3 else UI.TEXT)
	_icon("coin", 36, 3)
	UI.text(self, str(sim.gold), 47, 1, UI.GOLD)
	_icon("skull", 92, 3)
	var wtxt := "%d/%d" % [sim.wave, 20]
	if sim.endless or sim.wave > 20:
		wtxt = "无尽%d" % sim.wave
	elif sim.state == "prep":
		wtxt = "备%d/%d" % [sim.wave + 1, 20]
	UI.text(self, wtxt, 103, 1, UI.DIM)
	for i in range(sim.relics.size()):
		var x := 150 + i * 11
		if x > 404:
			break
		var id: String = sim.relics[i]
		var hovered := _hover == "relic%d" % i
		_icon(Data.RELICS[id].icon, x, 3 if not hovered else 2, Color.WHITE if hovered else Color(0.86, 0.86, 0.92))
		_rects.append([Rect2(x - 1, 1, 11, 14), "relic%d" % i])
	_rects.append([Rect2(414, 1, 30, 14), "speed"])
	_rects.append([Rect2(446, 1, 14, 14), "pause"])
	_rects.append([Rect2(462, 1, 14, 14), "menu"])
	UI.draw_button(self, "btn", Rect2(414, 1, 30, 14), "%dx" % speed, "", 1 if _hover == "speed" else 0, UI.GOLD if speed > 1 else UI.TEXT)
	UI.draw_button(self, "btn", Rect2(446, 1, 14, 14), "", "play" if paused else "pause", 1 if _hover == "pause" else 0)
	UI.draw_button(self, "btn", Rect2(462, 1, 14, 14), "", "gear", 1 if _hover == "menu" else 0)
