extends Control
## 结算页。

signal back_requested

var result := "win"
var stats := {}
var mouse := Vector2.ZERO


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP


func _process(_delta: float) -> void:
	queue_redraw()


func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		mouse = event.position
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		if Rect2(190, 190, 100, 22).has_point(event.position):
			back_requested.emit()


func _draw() -> void:
	draw_rect(Rect2(0, 0, 480, 270), Color("16121c"))
	draw_set_transform(Vector2(240, 60), 0.0, Vector2(3, 3))
	Ui.text_o(self, Vector2(-80, 0), "胜利" if result == "win" else "失败", Color("ffd24a") if result == "win" else Color("ff7a7a"), HORIZONTAL_ALIGNMENT_CENTER, 160)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var lines := [
		"撑过 %d 波" % int(stats.get("wins", 0)),
		"旋转 %d 次　微调 %d 次　吸收 %d 次" % [int(stats.get("spins", 0)), int(stats.get("nudges", 0)), int(stats.get("absorbs", 0))],
		"击杀 %d　金币 %d" % [int(stats.get("kills", 0)), int(stats.get("gold", 0))],
	]
	for i in lines.size():
		Ui.text_o(self, Vector2(0, 118 + i * 16), lines[i], Color("e8d8b8"), HORIZONTAL_ALIGNMENT_CENTER, 480)
	var b := Rect2(190, 190, 100, 22)
	Ui.button(self, b, "返回标题", b.has_point(mouse))
