extends Control
# A pixel-styled button: nine-slice frame, optional icon, text. States: normal, hover, pressed, disabled.

signal pressed

var text := "":
	set(v):
		text = v
		_refresh()
var icon_name := "":
	set(v):
		icon_name = v
		_refresh()
var style := "btn":
	set(v):
		style = v
		_refresh()
var disabled := false:
	set(v):
		disabled = v
		_refresh()
var font_size := 12
var text_color := Color("#f2f0fa")
var tip := ""

var _bg: NinePatchRect
var _icon: TextureRect
var _label: Label
var _hover := false
var _down := false

func _init(p: Dictionary = {}) -> void:
	for k in p:
		set(k, p[k])

func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	_bg = NinePatchRect.new()
	_bg.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(_bg)
	_icon = TextureRect.new()
	_icon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_icon.stretch_mode = TextureRect.STRETCH_KEEP
	add_child(_icon)
	_label = UI.label("", text_color, font_size)
	add_child(_label)
	mouse_entered.connect(func(): _hover = true; _refresh())
	mouse_exited.connect(func(): _hover = false; _down = false; _refresh())
	_refresh()

func _gui_input(event: InputEvent) -> void:
	if disabled:
		return
	if event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT:
		if event.pressed:
			_down = true
			_refresh()
		elif _down:
			_down = false
			_refresh()
			Audio.play("ui_click", -6.0)
			pressed.emit()
		accept_event()

func _refresh() -> void:
	if _bg == null:
		return
	var s := style
	if disabled:
		s = "btn_disabled"
	elif _down:
		s = "btn_press"
	elif _hover:
		s = style + "_hover" if Assets.ui_regions.has(style + "_hover") else style
	_bg.texture = Assets.ui_tex(s)
	var m := Assets.ui_margin(s)
	_bg.patch_margin_left = m
	_bg.patch_margin_right = m
	_bg.patch_margin_top = m
	_bg.patch_margin_bottom = m
	var pad := 3
	var w := 0.0
	if icon_name != "":
		_icon.texture = Assets.ui_tex(icon_name)
		_icon.visible = true
		var isz := Assets.ui_size(icon_name)
		w += isz.x
	else:
		_icon.visible = false
	_label.text = text
	_label.add_theme_color_override("font_color", Color("#6a6880") if disabled else text_color)
	if text != "":
		w += _label.size.x + (2.0 if icon_name != "" else 0.0)
	var x := floorf((size.x - w) / 2.0)
	var y := floorf((size.y - 9.0) / 2.0) + (1 if _down else 0)
	if icon_name != "":
		_icon.position = Vector2(x, floorf((size.y - Assets.ui_size(icon_name).y) / 2.0) + (1 if _down else 0))
		x += Assets.ui_size(icon_name).x + 2.0
	_label.position = Vector2(x + pad - 3, floorf((size.y - 14.0) / 2.0) + (1 if _down else 0))
