extends Node2D
# Weather and small life over the map: fireflies, snow, drifting motes.

var _motes: Array = []
var _color := Color("#d6ff5a")
var _glow := Color("#9ad02a")
var _w := 480.0
var _h := 240.0
var _fall := 0.0
var _t := 0.0

func setup(theme: String, w: float, h: float) -> void:
	_w = w
	_h = h
	var n := 22
	match theme:
		"forest":
			_color = Color("#e4ffb0"); _glow = Color("#9ad02a"); _fall = 0.0
		"frost":
			_color = Color("#f0f6ff"); _glow = Color("#9cb0d0"); _fall = 14.0; n = 46
		"swamp":
			_color = Color("#e0b0ff"); _glow = Color("#8048b8"); _fall = -5.0; n = 26
	var rng := RandomNumberGenerator.new()
	rng.seed = hash(theme)
	for i in range(n):
		_motes.append({"x": rng.randf_range(0, w), "y": rng.randf_range(0, h), "ph": rng.randf() * TAU, "sp": rng.randf_range(0.4, 1.0),
			"ax": rng.randf_range(4.0, 14.0), "ay": rng.randf_range(3.0, 9.0), "per": rng.randf_range(0.25, 0.6), "near": rng.randf() < 0.3})

func _process(dt: float) -> void:
	_t += dt
	for m in _motes:
		m.y += _fall * dt * float(m.sp)
		if m.y > _h + 4.0:
			m.y = -4.0
		elif m.y < -4.0:
			m.y = _h + 4.0
	queue_redraw()

func _draw() -> void:
	for m in _motes:
		var t := _t * float(m.sp)
		var x := float(m.x) + sin(t * 0.9 + float(m.ph)) * float(m.ax)
		var y := float(m.y) + (cos(t * 0.7 + float(m.ph) * 1.7) * float(m.ay) if _fall == 0.0 else 0.0)
		var pulse := 0.5 + 0.5 * sin(t / float(m.per) + float(m.ph) * 3.0)
		if _fall != 0.0:
			pulse = 0.6 + 0.4 * sin(t * 2.0 + float(m.ph))
		var a := 0.25 + 0.75 * pulse
		var s := 2.0 if m.near else 1.0
		if _fall == 0.0:
			draw_circle(Vector2(round(x), round(y)), 2.5 + pulse * 1.5, Color(_glow.r, _glow.g, _glow.b, 0.16 * a))
		draw_rect(Rect2(round(x) - s / 2.0, round(y) - s / 2.0, s, s), Color(_color.r, _color.g, _color.b, a))
