extends Node2D
# Pick a battlefield and a difficulty.

signal start(map: Dictionary, difficulty: String)
signal back

var maps: Array = []
var chosen := 0
var diff := "normal"
var _hover := ""
var _rects: Array = []

func _ready() -> void:
	var layer := CanvasLayer.new()
	add_child(layer)
	var c := Control.new()
	c.size = Data.SCREEN
	c.mouse_filter = Control.MOUSE_FILTER_STOP
	c.draw.connect(_draw_ui.bind(c))
	c.gui_input.connect(_on_input.bind(c))
	layer.add_child(c)
	Audio.play_music("music_title")

func _hit(p: Vector2) -> String:
	for r in _rects:
		if (r[0] as Rect2).has_point(p):
			return r[1]
	return ""

func _on_input(event: InputEvent, c: Control) -> void:
	if event is InputEventMouseMotion:
		var h := _hit(event.position)
		if h != _hover:
			_hover = h
			c.queue_redraw()
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		var h := _hit(event.position)
		if h.begins_with("map"):
			chosen = int(h.substr(3))
			Audio.play("ui_click", -6.0)
		elif h.begins_with("diff"):
			diff = Data.DIFFICULTIES.keys()[int(h.substr(4))]
			Audio.play("ui_click", -6.0)
		elif h == "go":
			start.emit(maps[chosen], diff)
		elif h == "back":
			back.emit()
		c.queue_redraw()

func _draw_ui(c: Control) -> void:
	_rects.clear()
	c.draw_rect(Rect2(0, 0, 480, 300), Color("#0a0910"))
	UI.text_c(c, "选择战场", 240, 14, UI.GOLD)
	for i in range(maps.size()):
		var m: Dictionary = maps[i]
		var r := Rect2(18 + i * 150, 38, 144, 168)
		_rects.append([r, "map%d" % i])
		var sel := i == chosen
		UI.draw_nine(c, "panel_light" if sel else "panel", r)
		if _hover == "map%d" % i and not sel:
			UI.draw_nine(c, "btn_hover", r)
		UI.text_c(c, m.name, r.position.x + 72, r.position.y + 6, UI.GOLD if sel else UI.TEXT)
		# schematic mini-map: one 5 px block per tile
		var ox := r.position.x + 22.0
		var oy := r.position.y + 24.0
		c.draw_rect(Rect2(ox - 2, oy - 2, 104, 54), Color("#07070c"))
		for y in range(int(m.rows)):
			for x in range(int(m.cols)):
				var t := int(m.grid[y][x])
				var col := Color("#1c3d33")
				if t == 1: col = Color("#6d5643")
				elif t == 2: col = Color("#12261f")
				elif t == 3: col = Color("#265286")
				c.draw_rect(Rect2(ox + x * 5, oy + y * 5, 5, 5), col)
		for sp in m.spawns:
			c.draw_rect(Rect2(ox + int(sp[0]) * 5 + 1, oy + int(sp[1]) * 5 + 1, 3, 3), Color("#c684ff"))
		c.draw_rect(Rect2(ox + int(m.camp[0]) * 5, oy + int(m.camp[1]) * 5, 5, 5), Color("#ff8a2a"))
		c.draw_rect(Rect2(ox + int(m.camp[0]) * 5 + 1, oy + int(m.camp[1]) * 5 + 1, 3, 3), Color("#fff3a6"))
		c.draw_multiline_string(Assets.font, Vector2(r.position.x + 8, r.position.y + 92), m.blurb, HORIZONTAL_ALIGNMENT_LEFT, 128, 12, 3, UI.DIM)
		var best: Dictionary = Save.best(m.id, diff)
		var stars := int(best.stars)
		for k in range(3):
			var sr: Dictionary = Assets.ui_regions.star
			c.draw_texture_rect_region(Assets.ui_atlas, Rect2(r.position.x + 44 + k * 20, r.position.y + 130, 18, 18), Rect2(sr.x, sr.y, sr.w, sr.h), Color.WHITE if k < stars else Color(0.22, 0.22, 0.3))
		var rec := "未通关" if not bool(best.won) else "已通关"
		if int(best.wave) > 0 and not bool(best.won):
			rec = "最远第 %d 波" % int(best.wave)
		UI.text_c(c, rec, r.position.x + 72, r.position.y + 150, UI.FAINT)
	var keys := Data.DIFFICULTIES.keys()
	for i in range(keys.size()):
		var r := Rect2(110 + i * 90, 216, 80, 20)
		_rects.append([r, "diff%d" % i])
		UI.draw_button(c, "btn", r, Data.DIFFICULTIES[keys[i]].name, "", 1 if (_hover == "diff%d" % i or diff == keys[i]) else 0, UI.GOLD if diff == keys[i] else UI.TEXT)
	UI.text_c(c, Data.DIFFICULTIES[diff].blurb, 240, 242, UI.DIM)
	var go := Rect2(180, 262, 120, 24)
	_rects.append([go, "go"])
	UI.draw_button(c, "btn_gold", go, "出击", "", 1 if _hover == "go" else 0)
	var bk := Rect2(20, 262, 60, 24)
	_rects.append([bk, "back"])
	UI.draw_button(c, "btn", bk, "返回", "back", 1 if _hover == "back" else 0)
