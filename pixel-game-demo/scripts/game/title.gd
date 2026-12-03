extends Node2D
# Title screen: a night clearing, the campfire, fireflies, the logo.

const Ambient = preload("res://scripts/fx/ambient.gd")
const Codex = preload("res://scripts/game/codex.gd")
const Fx = preload("res://scripts/fx/fx.gd")

signal play
signal quit

var _t := 0.0
var _stars: Array = []
var _trees: Array = []
var _fx: Fx
var _light: Sprite2D
var _buttons: Array = []
var _codex_node = null

func _ready() -> void:
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in range(90):
		_stars.append([rng.randf_range(0, 480), rng.randf_range(0, 150), rng.randf(), rng.randf() < 0.2])
	var props := ["forest_tree_a", "forest_tree_b", "forest_tree_c", "forest_tree_d"]
	for i in range(13):
		var path: String = "sprites/props/" + String(props[i % 4])
		var s := Sprite2D.new()
		s.texture = Assets.frame_tex(path)
		s.centered = false
		s.offset = -Assets.pivot(path)
		s.position = Vector2(6 + i * 39 + rng.randf_range(-6, 6), 236 + rng.randf_range(-6, 4))
		s.modulate = Color(0.5, 0.55, 0.7)
		s.z_index = 2
		add_child(s)
	_fx = Fx.new()
	add_child(_fx)
	_fx.loop("fire_camp_l", Vector2(240, 244))
	_light = Sprite2D.new()
	_light.texture = Assets.glow_tex()
	_light.material = Assets.additive()
	_light.modulate = Color(1.0, 0.6, 0.23, 0.6)
	_light.scale = Vector2(4.2, 2.6)
	_light.position = Vector2(240, 236)
	_light.z_index = 1
	add_child(_light)
	var amb := Ambient.new()
	amb.setup("forest", 480, 300)
	amb.z_index = 3
	add_child(amb)
	var layer := CanvasLayer.new()
	add_child(layer)
	var logo := UI.outlined("余烬防线", UI.GOLD, 12, 4)
	logo.scale = Vector2(3, 3)
	logo.position = Vector2(240 - UI.text_w("余烬防线") * 1.5, 42)
	layer.add_child(logo)
	var sub := UI.label("E M B E R L I N E", UI.DIM)
	sub.position = Vector2(240 - UI.text_w("E M B E R L I N E") / 2.0, 88)
	layer.add_child(sub)
	var tag := UI.label("守住夜林里最后一簇篝火", UI.TEXT)
	tag.position = Vector2(240 - UI.text_w("守住夜林里最后一簇篝火") / 2.0, 106)
	layer.add_child(tag)
	var items := [["开始游戏", "btn_gold", func(): play.emit()], ["图鉴", "btn", func(): _codex()], ["退出", "btn", func(): quit.emit()]]
	for i in range(items.size()):
		var b := UI.button(items[i][0], "", items[i][1], Vector2(120, 22))
		b.position = Vector2(180, 134 + i * 27)
		b.pressed.connect(items[i][2])
		layer.add_child(b)
		_buttons.append(b)
	var credit := UI.label("特效素材 pixelfx (MIT) · 字体 Fusion Pixel (OFL) · 音频程序合成", UI.FAINT)
	credit.position = Vector2(240 - UI.text_w(credit.text) / 2.0, 286)
	layer.add_child(credit)
	Audio.play_music("music_title")

func _codex() -> void:
	if _codex_node != null:
		return
	_codex_node = Codex.new()
	var layer := CanvasLayer.new()
	layer.layer = 5
	_codex_node.back.connect(func(): layer.queue_free(); _codex_node = null)
	layer.add_child(_codex_node)
	add_child(layer)

func _process(dt: float) -> void:
	_t += dt
	_light.modulate.a = 0.52 + 0.08 * sin(_t * 5.0) + 0.04 * sin(_t * 13.0)
	queue_redraw()

func _draw() -> void:
	# night sky: banded gradient, stars, a pale moon
	var bands := ["#07060d", "#0a0916", "#0d0c1f", "#111028", "#151432", "#1a183b", "#201d45", "#26234e"]
	for i in range(bands.size()):
		draw_rect(Rect2(0, i * 28, 480, 29), Color(bands[i]))
	for s in _stars:
		var tw := 0.55 + 0.45 * sin(_t * (0.6 + float(s[2])) + float(s[2]) * 40.0)
		draw_rect(Rect2(s[0], s[1], 1, 1), Color(0.85, 0.88, 1.0, tw * (0.9 if s[3] else 0.5)))
	draw_circle(Vector2(392, 52), 13.0, Color("#d8e4ff"))
	draw_circle(Vector2(392, 52), 11.0, Color("#f4f6ff"))
	draw_circle(Vector2(386, 48), 3.0, Color("#d0d8f0"))
	draw_circle(Vector2(397, 57), 2.0, Color("#d0d8f0"))
	# far hills
	for x in range(0, 481, 2):
		var h := 176.0 + sin(x * 0.021) * 10.0 + sin(x * 0.053 + 1.3) * 5.0
		draw_rect(Rect2(x, h, 2, 300 - h), Color("#0c1420"))
	# ground
	draw_rect(Rect2(0, 214, 480, 86), Color("#12261f"))
	for x in range(0, 480, 3):
		var h := 214.0 + sin(x * 0.09) * 1.5
		draw_rect(Rect2(x, h, 3, 3), Color("#17322a"))
