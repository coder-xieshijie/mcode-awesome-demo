extends Node
# Sound effects through a small player pool, one music track with crossfade.
# All audio is synthesised by tools/audio (see assets/audio/_report for measurements).

const DIR := "res://assets/audio/"
const POOL := 14

var sfx_volume := 0.8
var music_volume := 0.6
var muted := false
var _pool: Array = []
var _next := 0
var _last: Dictionary = {}
var _music: Array = []
var _music_i := 0
var _music_name := ""
var _streams: Dictionary = {}

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in range(POOL):
		var p := AudioStreamPlayer.new()
		add_child(p)
		_pool.append(p)
	for i in range(2):
		var m := AudioStreamPlayer.new()
		add_child(m)
		_music.append(m)

func _stream(name: String, loop: bool = false) -> AudioStream:
	var key := name + ("/loop" if loop else "")
	if _streams.has(key):
		return _streams[key]
	var path := DIR + name + ".wav"
	if not ResourceLoader.exists(path):
		return null
	var s: AudioStream = load(path)
	if loop and s is AudioStreamWAV:
		var w: AudioStreamWAV = s.duplicate()
		w.loop_mode = AudioStreamWAV.LOOP_FORWARD
		w.loop_begin = 0
		w.loop_end = int(w.get_length() * w.mix_rate)
		s = w
	_streams[key] = s
	return s

## Play a one-shot. throttle: minimum seconds before the same sound may play again.
func play(name: String, volume_db: float = 0.0, pitch: float = 1.0, throttle: float = 0.04) -> void:
	if muted or sfx_volume <= 0.0:
		return
	var now := Time.get_ticks_msec() / 1000.0
	if _last.has(name) and now - float(_last[name]) < throttle:
		return
	_last[name] = now
	var s := _stream(name)
	if s == null:
		return
	var p: AudioStreamPlayer = _pool[_next]
	_next = (_next + 1) % POOL
	p.stream = s
	p.volume_db = linear_to_db(sfx_volume) + volume_db
	p.pitch_scale = pitch * randf_range(0.96, 1.04)
	p.play()

func play_music(name: String, fade: float = 1.2) -> void:
	if name == _music_name:
		return
	_music_name = name
	var s := _stream(name, true)
	var old: AudioStreamPlayer = _music[_music_i]
	_music_i = 1 - _music_i
	var cur: AudioStreamPlayer = _music[_music_i]
	if old.playing:
		var tw := create_tween()
		tw.tween_property(old, "volume_db", -40.0, fade)
		tw.tween_callback(old.stop)
	if s == null:
		return
	cur.stream = s
	cur.volume_db = -40.0
	cur.play()
	var tw2 := create_tween()
	tw2.tween_property(cur, "volume_db", linear_to_db(maxf(0.0001, music_volume)) if not muted else -40.0, fade)

func stop_music(fade: float = 0.8) -> void:
	_music_name = ""
	for m in _music:
		if m.playing:
			var tw := create_tween()
			tw.tween_property(m, "volume_db", -40.0, fade)
			tw.tween_callback(m.stop)

func apply_volume() -> void:
	if _music[_music_i].playing:
		_music[_music_i].volume_db = linear_to_db(maxf(0.0001, music_volume)) if not muted else -40.0
