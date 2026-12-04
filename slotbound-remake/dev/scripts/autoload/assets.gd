extends Node
## 素材加载：纹理缓存、manifest、像素字体。

var manifest: Dictionary = {}
var font: FontFile
var _tex: Dictionary = {}


func _ready() -> void:
	manifest = JSON.parse_string(FileAccess.get_file_as_string("res://assets/manifest.json"))
	font = load("res://assets/fonts/fusion-pixel-12px.ttf")
	font.antialiasing = TextServer.FONT_ANTIALIASING_NONE
	font.hinting = TextServer.HINTING_NONE
	font.subpixel_positioning = TextServer.SUBPIXEL_POSITIONING_DISABLED


func tex(path: String) -> Texture2D:
	if not _tex.has(path):
		_tex[path] = load("res://assets/" + path)
	return _tex[path]


func _exit() -> void:
	Ui._sb.clear()
	_tex.clear()


## 按行列取精灵表里的一帧。
func cell(tex_name: String, w: int, h: int, col: int, row: int) -> Rect2:
	return Rect2(col * w, row * h, w, h)
