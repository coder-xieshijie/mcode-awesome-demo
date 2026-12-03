extends Node
# Loads sprite sheets (assets/fx from pixelfx, assets/sprites from tools/art) and the UI atlas.
# A sheet is <base>.png + <base>.json {w, h, fps, frames, loop, pivot, cols, rows}.

const FONT_PATH := "res://assets/fonts/fusion-pixel-12px-proportional-zh_hans.ttf"
const ROOT := "res://assets/"

var font: FontFile
var ui_atlas: Texture2D
var ui_regions: Dictionary = {}
var _frames: Dictionary = {}
var _info: Dictionary = {}
var _tex: Dictionary = {}
var _glow: GradientTexture2D
var _white_shader: Shader

func _ready() -> void:
	font = load(FONT_PATH)
	ui_atlas = load(ROOT + "sprites/ui/ui.png")
	var j = JSON.parse_string(FileAccess.get_file_as_string(ROOT + "sprites/ui/ui.json"))
	ui_regions = j.regions
	_white_shader = Shader.new()
	_white_shader.code = "shader_type canvas_item;\nuniform vec4 tint : source_color = vec4(1.0);\nvoid fragment() { vec4 c = texture(TEXTURE, UV); COLOR = vec4(tint.rgb, c.a * tint.a); }"

func info(path: String) -> Dictionary:
	if not _info.has(path):
		_info[path] = JSON.parse_string(FileAccess.get_file_as_string(ROOT + path + ".json"))
	return _info[path]

func texture(path: String) -> Texture2D:
	if not _tex.has(path):
		_tex[path] = load(ROOT + path + ".png")
	return _tex[path]

## SpriteFrames for a sheet, built once and shared.
func frames(path: String) -> SpriteFrames:
	if _frames.has(path):
		return _frames[path]
	var i := info(path)
	var sf := SpriteFrames.new()
	if sf.has_animation("default"):
		sf.remove_animation("default")
	sf.add_animation("default")
	sf.set_animation_speed("default", float(i.fps))
	sf.set_animation_loop("default", bool(i.loop))
	var tex := texture(path)
	for f in range(int(i.frames)):
		var at := AtlasTexture.new()
		at.atlas = tex
		at.region = Rect2((f % int(i.cols)) * int(i.w), (f / int(i.cols)) * int(i.h), int(i.w), int(i.h))
		sf.add_frame("default", at)
	_frames[path] = sf
	return sf

## One frame of a sheet as a texture (for static sprites).
func frame_tex(path: String, index: int = 0) -> AtlasTexture:
	var i := info(path)
	var at := AtlasTexture.new()
	at.atlas = texture(path)
	at.region = Rect2((index % int(i.cols)) * int(i.w), (index / int(i.cols)) * int(i.h), int(i.w), int(i.h))
	return at

func pivot(path: String) -> Vector2:
	var p = info(path).pivot
	return Vector2(p[0], p[1])

## Centre of the drawn pixels in one frame of a sheet (cached). Used for icons.
func frame_center(path: String, frame: int = 0) -> Vector2:
	var key := path + "#" + str(frame)
	if _tex.has(key):
		return _tex[key]
	var i := info(path)
	var tex := texture(path)
	var img := tex.get_image()
	var reg := Rect2i((frame % int(i.cols)) * int(i.w), (frame / int(i.cols)) * int(i.h), int(i.w), int(i.h))
	var used := img.get_region(reg).get_used_rect()
	var c := Vector2(used.position.x + used.size.x / 2.0, used.position.y + used.size.y / 2.0)
	_tex[key] = c
	return c

func ui_tex(name: String) -> AtlasTexture:
	var r: Dictionary = ui_regions[name]
	var at := AtlasTexture.new()
	at.atlas = ui_atlas
	at.region = Rect2(r.x, r.y, r.w, r.h)
	return at

func ui_margin(name: String) -> int:
	return int(ui_regions[name].get("margin", 4))

func ui_size(name: String) -> Vector2:
	var r: Dictionary = ui_regions[name]
	return Vector2(r.w, r.h)

## A soft round glow for light pools (use with an additive CanvasItemMaterial).
func glow_tex() -> GradientTexture2D:
	if _glow == null:
		var g := Gradient.new()
		g.offsets = PackedFloat32Array([0.0, 0.35, 1.0])
		g.colors = PackedColorArray([Color(1, 1, 1, 1), Color(1, 1, 1, 0.45), Color(1, 1, 1, 0)])
		_glow = GradientTexture2D.new()
		_glow.gradient = g
		_glow.fill = GradientTexture2D.FILL_RADIAL
		_glow.fill_from = Vector2(0.5, 0.5)
		_glow.fill_to = Vector2(1.0, 0.5)
		_glow.width = 64
		_glow.height = 64
	return _glow

func additive() -> CanvasItemMaterial:
	var m := CanvasItemMaterial.new()
	m.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	return m

## Shared material that paints a sprite in one flat colour (hit flashes, silhouettes).
func flat_material(color: Color = Color.WHITE) -> ShaderMaterial:
	var m := ShaderMaterial.new()
	m.shader = _white_shader
	m.set_shader_parameter("tint", color)
	return m

func preload_all(paths: Array) -> void:
	for p in paths:
		frames(p)
