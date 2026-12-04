extends Node
## 音乐和音效。音乐单路循环切换，音效 8 路轮播。

var _music: AudioStreamPlayer
var _sfx: Array[AudioStreamPlayer] = []
var _idx := 0
var _cur := ""
var muted := false


func _ready() -> void:
	_music = AudioStreamPlayer.new()
	_music.volume_db = -10.0
	add_child(_music)
	for i in 8:
		var p := AudioStreamPlayer.new()
		add_child(p)
		_sfx.append(p)


func music(key: String) -> void:
	if key == _cur or _music == null:
		return
	_cur = key
	if key == "":
		_music.stop()
		return
	_music.stream = load("res://assets/audio/music/%s.ogg" % key)
	_music.play()


func sfx(key: String, volume_db: float = -8.0) -> void:
	if muted or _sfx.is_empty():
		return
	var path := "res://assets/audio/sfx/%s.wav" % key
	if not ResourceLoader.exists(path):
		path = "res://assets/audio/ui/%s.ogg" % key
	if not ResourceLoader.exists(path):
		return
	var p := _sfx[_idx]
	_idx = (_idx + 1) % _sfx.size()
	p.stream = load(path)
	p.volume_db = volume_db
	p.play()
