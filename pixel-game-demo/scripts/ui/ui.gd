class_name UI
extends RefCounted
# Shared look for the interface: colours, labels, nine-slice panels, buttons.

const PixelButton = preload("res://scripts/ui/pixel_button.gd")

const TEXT := Color("#f2f0fa")
const DIM := Color("#9a98b0")
const FAINT := Color("#5e5c74")
const GOLD := Color("#ffe066")
const RED := Color("#ff5a50")
const GREEN := Color("#a0e46c")
const BLUE := Color("#9bdcff")
const PURPLE := Color("#c684ff")
const ORANGE := Color("#ff8a2a")
const INK := Color("#0a0b12")

static func label(text: String, color: Color = TEXT, size: int = 12) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_override("font", Assets.font)
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l

static func outlined(text: String, color: Color = TEXT, size: int = 12, outline: int = 4) -> Label:
	var l := label(text, color, size)
	l.add_theme_color_override("font_outline_color", INK)
	l.add_theme_constant_override("outline_size", outline)
	return l

static func panel(style: String = "panel") -> NinePatchRect:
	var p := NinePatchRect.new()
	p.texture = Assets.ui_tex(style)
	var m := Assets.ui_margin(style)
	p.patch_margin_left = m
	p.patch_margin_right = m
	p.patch_margin_top = m
	p.patch_margin_bottom = m
	p.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return p

static func icon(name: String, scale: int = 1) -> TextureRect:
	var t := TextureRect.new()
	t.texture = Assets.ui_tex(name)
	t.stretch_mode = TextureRect.STRETCH_KEEP
	t.scale = Vector2(scale, scale)
	t.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return t

static func button(text: String = "", icon_name: String = "", style: String = "btn", min_size: Vector2 = Vector2.ZERO) -> PixelButton:
	return PixelButton.new({"text": text, "icon_name": icon_name, "style": style, "custom_minimum_size": min_size})

static func wrap_label(text: String, width: float, color: Color = TEXT, size: int = 12) -> Label:
	var l := label(text, color, size)
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	l.custom_minimum_size = Vector2(width, 0)
	return l

## Draw a nine-slice region of the UI atlas into r.
static func draw_nine(ci: CanvasItem, name: String, r: Rect2, modulate: Color = Color.WHITE) -> void:
	var reg: Dictionary = Assets.ui_regions[name]
	var m := int(reg.get("margin", 4))
	var tex := Assets.ui_atlas
	var sx := float(reg.x); var sy := float(reg.y); var sw := float(reg.w); var sh := float(reg.h)
	var mw := minf(m, r.size.x / 2.0); var mh := minf(m, r.size.y / 2.0)
	var xs := [r.position.x, r.position.x + mw, r.position.x + r.size.x - mw]
	var ys := [r.position.y, r.position.y + mh, r.position.y + r.size.y - mh]
	var ws := [mw, r.size.x - mw * 2.0, mw]
	var hs := [mh, r.size.y - mh * 2.0, mh]
	var sxs := [sx, sx + m, sx + sw - m]
	var sys := [sy, sy + m, sy + sh - m]
	var sws := [float(m), sw - m * 2.0, float(m)]
	var shs := [float(m), sh - m * 2.0, float(m)]
	for j in range(3):
		for i in range(3):
			if ws[i] <= 0.0 or hs[j] <= 0.0:
				continue
			ci.draw_texture_rect_region(tex, Rect2(xs[i], ys[j], ws[i], hs[j]), Rect2(sxs[i], sys[j], sws[i], shs[j]), modulate)

## Draw text with its top-left at (x, y).
static func text(ci: CanvasItem, s: String, x: float, y: float, color: Color = TEXT, size: int = 12) -> void:
	ci.draw_string(Assets.font, Vector2(round(x), round(y) + size - 2.0), s, HORIZONTAL_ALIGNMENT_LEFT, -1, size, color)

static func text_w(s: String, size: int = 12) -> float:
	return Assets.font.get_string_size(s, HORIZONTAL_ALIGNMENT_LEFT, -1, size).x

static func text_c(ci: CanvasItem, s: String, cx: float, y: float, color: Color = TEXT, size: int = 12) -> void:
	text(ci, s, cx - floor(text_w(s, size) / 2.0), y, color, size)

static func text_r(ci: CanvasItem, s: String, rx: float, y: float, color: Color = TEXT, size: int = 12) -> void:
	text(ci, s, rx - text_w(s, size), y, color, size)

static func text_outlined(ci: CanvasItem, s: String, x: float, y: float, color: Color = TEXT, size: int = 12) -> void:
	for d in [Vector2(-1, 0), Vector2(1, 0), Vector2(0, -1), Vector2(0, 1)]:
		text(ci, s, x + d.x, y + d.y, INK, size)
	text(ci, s, x, y, color, size)

## Draw a button (nine-slice + optional icon + text). state: 0 normal, 1 hover, 2 down, 3 disabled.
static func draw_button(ci: CanvasItem, name: String, r: Rect2, label: String, icon_name: String, state: int, text_color: Color = TEXT) -> void:
	var style := name
	if state == 3:
		style = "btn_disabled"
	elif state == 2:
		style = "btn_press"
	elif state == 1:
		style = name + "_hover" if Assets.ui_regions.has(name + "_hover") else name
	draw_nine(ci, style, r)
	var w := 0.0
	if icon_name != "":
		w += Assets.ui_size(icon_name).x
	if label != "":
		w += text_w(label) + (2.0 if icon_name != "" else 0.0)
	var x := floorf(r.position.x + (r.size.x - w) / 2.0)
	var dy := 1.0 if state == 2 else 0.0
	if icon_name != "":
		var isz := Assets.ui_size(icon_name)
		var ir: Dictionary = Assets.ui_regions[icon_name]
		ci.draw_texture_rect_region(Assets.ui_atlas, Rect2(x, floorf(r.position.y + (r.size.y - isz.y) / 2.0) + dy, isz.x, isz.y), Rect2(ir.x, ir.y, ir.w, ir.h))
		x += isz.x + 2.0
	if label != "":
		text(ci, label, x, floor(r.position.y + (r.size.y - 12.0) / 2.0) + dy, Color("#6a6880") if state == 3 else text_color)

## A centred modal layer that swallows clicks behind it.
static func dim(alpha: float = 0.62) -> ColorRect:
	var c := ColorRect.new()
	c.color = Color(0.02, 0.02, 0.04, alpha)
	c.set_anchors_preset(Control.PRESET_FULL_RECT)
	c.mouse_filter = Control.MOUSE_FILTER_STOP
	return c
