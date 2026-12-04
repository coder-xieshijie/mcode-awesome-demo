class_name Ui
## 即时模式绘制的小工具：九宫格面板、按钮、文字。

static var _sb: Dictionary = {}


static func panel(ci: CanvasItem, rect: Rect2, tex_name: String, margin: int = 4) -> void:
	var key := "%s:%d" % [tex_name, margin]
	if not _sb.has(key):
		var sb := StyleBoxTexture.new()
		sb.texture = Assets.tex("ui/" + tex_name)
		sb.set_texture_margin_all(margin)
		_sb[key] = sb
	ci.draw_style_box(_sb[key], rect)


static func text(ci: CanvasItem, pos: Vector2, s: String, color: Color = Color.WHITE, align: int = HORIZONTAL_ALIGNMENT_LEFT, width: float = -1.0) -> void:
	ci.draw_string(Assets.font, pos + Vector2(0, 10), s, align, width, 12, color)


static func text_o(ci: CanvasItem, pos: Vector2, s: String, color: Color = Color.WHITE, align: int = HORIZONTAL_ALIGNMENT_LEFT, width: float = -1.0) -> void:
	ci.draw_string_outline(Assets.font, pos + Vector2(0, 10), s, align, width, 12, 3, Color("1a1420"))
	ci.draw_string(Assets.font, pos + Vector2(0, 10), s, align, width, 12, color)


static func wrap(ci: CanvasItem, pos: Vector2, s: String, width: float, color: Color = Color.WHITE, max_lines: int = -1) -> void:
	ci.draw_multiline_string(Assets.font, pos + Vector2(0, 10), s, HORIZONTAL_ALIGNMENT_LEFT, width, 12, max_lines, color)


static func button(ci: CanvasItem, rect: Rect2, label: String, hover: bool = false, pressed: bool = false, disabled: bool = false) -> void:
	var tex_name := "button_disabled.png" if disabled else ("button_pressed.png" if pressed else ("button_hover.png" if hover else "button_normal.png"))
	panel(ci, rect, tex_name, 3)
	var c := Color("6b5a4a") if disabled else Color("3a2416")
	ci.draw_string(Assets.font, Vector2(rect.position.x, rect.position.y + (rect.size.y - 12) / 2 + 1), label, HORIZONTAL_ALIGNMENT_CENTER, rect.size.x, 12, c)


static func icon(ci: CanvasItem, path: String, pos: Vector2, scale: float = 1.0, modulate: Color = Color.WHITE) -> void:
	var t := Assets.tex(path)
	ci.draw_texture_rect(t, Rect2(pos, t.get_size() * scale), false, modulate)
