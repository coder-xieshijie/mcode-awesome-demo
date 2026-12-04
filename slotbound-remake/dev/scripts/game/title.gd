extends Control
## 标题页。

signal start_requested
signal codex_requested

var mouse := Vector2.ZERO
var t := 0.0


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP


func _process(delta: float) -> void:
	t += delta
	queue_redraw()


func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		mouse = event.position
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		if Rect2(190, 168, 100, 22).has_point(event.position):
			start_requested.emit()
		elif Rect2(190, 196, 100, 22).has_point(event.position):
			codex_requested.emit()


func _draw() -> void:
	draw_rect(Rect2(0, 0, 480, 270), Color("16121c"))
	draw_texture_rect(Assets.tex("bg/field.png"), Rect2(68, 30, 344, 190), false)
	draw_rect(Rect2(0, 0, 480, 270), Color(0.05, 0.04, 0.08, 0.5))
	var keys: Array = Data.SYMBOLS
	for i in keys.size():
		var a: Dictionary = Assets.manifest["actors"][Data.UNITS[keys[i]]["actor"]]
		var f := int(t * 6.0) % 4
		draw_texture_rect_region(Assets.tex(a["file"]), Rect2(96 + i * 34, 138, 16, 16), Rect2(f * 16, 96, 16, 16))
	for i in 5:
		var m: Dictionary = Assets.manifest["monsters"].values()[i]
		draw_texture_rect_region(Assets.tex(m["file"]), Rect2(300 + i * 20, 142, 16, 16), Rect2((int(t * 6.0) % 4) * 16, 0, 16, 16))
	draw_set_transform(Vector2(240, 58), 0.0, Vector2(3, 3))
	Ui.text_o(self, Vector2(-80, 0), "转运军团", Color("ffd24a"), HORIZONTAL_ALIGNMENT_CENTER, 160)
	draw_set_transform(Vector2(240, 100), 0.0, Vector2(1, 1))
	Ui.text_o(self, Vector2(-120, 0), "Slotbound 复刻", Color("e8d8b8"), HORIZONTAL_ALIGNMENT_CENTER, 240)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	Ui.text_o(self, Vector2(0, 118), "拉下拉杆，把运气转成一支会吞噬进化的军团", Color("d8c8a8"), HORIZONTAL_ALIGNMENT_CENTER, 480)
	var b1 := Rect2(190, 168, 100, 22)
	var b2 := Rect2(190, 196, 100, 22)
	Ui.button(self, b1, "开始游戏", b1.has_point(mouse))
	Ui.button(self, b2, "图鉴", b2.has_point(mouse))
	Ui.text(self, Vector2(0, 248), "素材：Ninja Adventure、0x72、Kenney、DCSS（CC0）", Color("8a7a6a"), HORIZONTAL_ALIGNMENT_CENTER, 480)
