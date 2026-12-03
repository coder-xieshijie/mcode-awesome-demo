extends Control
# A small panel that explains whatever the mouse is over.

var title := ""
var body := ""
var anchor := Vector2.ZERO
var side := "above"

func _ready() -> void:
	size = Data.SCREEN
	mouse_filter = Control.MOUSE_FILTER_IGNORE
	visible = false

func show_tip(t: String, b: String, at: Vector2, s: String = "above") -> void:
	title = t
	body = b
	anchor = at
	side = s
	visible = true
	queue_redraw()

func hide_tip() -> void:
	visible = false

func _draw() -> void:
	var w := 188.0
	var bs := Assets.font.get_multiline_string_size(body, HORIZONTAL_ALIGNMENT_LEFT, w - 12, 12)
	var h := 22.0 + bs.y
	var x := clampf(anchor.x - w / 2.0, 2.0, 478.0 - w)
	var y := anchor.y - h if side == "above" else anchor.y
	UI.draw_nine(self, "panel_light", Rect2(x, y, w, h))
	UI.text(self, title, x + 6, y + 4, UI.GOLD)
	draw_multiline_string(Assets.font, Vector2(x + 6, y + 21), body, HORIZONTAL_ALIGNMENT_LEFT, w - 12, 12, 6, UI.TEXT)
