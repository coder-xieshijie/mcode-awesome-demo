extends Node2D
# Jagged lightning bolts and the annihilator's beam, drawn as hard pixels.

var _bolts: Array = []
var _beams: Dictionary = {}
var _tick := 0

func bolt(pts: Array, life: float = 0.2, color: Color = Color("#7cc8ff")) -> void:
	var v := PackedVector2Array()
	for p in pts:
		v.append(p)
	_bolts.append({"pts": v, "life": life, "max": life, "color": color, "seed": randi() % 1000})

func beam(id: int, from: Vector2, to: Vector2, k: float) -> void:
	_beams[id] = {"from": from, "to": to, "k": k, "life": 0.08}

func _process(dt: float) -> void:
	_tick += 1
	var keep: Array = []
	for b in _bolts:
		b.life -= dt
		if b.life > 0.0:
			keep.append(b)
	_bolts = keep
	for id in _beams.keys():
		_beams[id].life -= dt
		if _beams[id].life <= 0.0:
			_beams.erase(id)
	if not _bolts.is_empty() or not _beams.is_empty():
		queue_redraw()

func _draw() -> void:
	for b in _bolts:
		var fade := clampf(b.life / b.max, 0.0, 1.0)
		var rng := RandomNumberGenerator.new()
		rng.seed = int(b.seed) + (_tick / 2)
		var pts: PackedVector2Array = b.pts
		for i in range(pts.size() - 1):
			_jagged(pts[i], pts[i + 1], rng, b.color, fade)
	for id in _beams:
		var bm: Dictionary = _beams[id]
		var a: Vector2 = bm.from
		var c: Vector2 = bm.to
		var w := 1.0 + float(bm.k) * 2.0
		var pulse := 0.75 + 0.25 * sin(float(_tick) * 1.7)
		draw_line(a, c, Color(0.42, 0.17, 0.75, 0.35 * pulse), w + 4.0)
		draw_line(a, c, Color(0.78, 0.52, 1.0, 0.8 * pulse), w + 1.0)
		draw_line(a, c, Color(1, 1, 1, 0.95), maxf(1.0, w - 1.0))
		var r := 2.0 + float(bm.k) * 2.0
		draw_rect(Rect2(c.x - r, c.y - r, r * 2.0, r * 2.0), Color(0.92, 0.78, 1.0, 0.9))
		draw_rect(Rect2(c.x - 1.0, c.y - 1.0, 2.0, 2.0), Color.WHITE)

func _jagged(a: Vector2, b: Vector2, rng: RandomNumberGenerator, color: Color, fade: float) -> void:
	var d := b - a
	var n := maxi(2, int(d.length() / 9.0))
	var nrm := d.normalized().orthogonal()
	var prev := a
	for i in range(1, n + 1):
		var u := float(i) / float(n)
		var off := 0.0 if i == n else rng.randf_range(-3.5, 3.5)
		var p := (a + d * u + nrm * off).round()
		draw_line(prev, p, Color(color.r, color.g, color.b, 0.28 * fade), 4.0)
		draw_line(prev, p, Color(color.r, color.g, color.b, 0.85 * fade), 2.0)
		draw_line(prev, p, Color(1, 1, 1, fade), 1.0)
		prev = p
