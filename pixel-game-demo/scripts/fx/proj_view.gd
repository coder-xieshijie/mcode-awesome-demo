extends Node2D
# A projectile in flight: arrow (rotates), lobbed cannonball (with shadow), arcane orb (with a trail).

var p
var kind := ""
var spr: Node2D
var shadow: Sprite2D
var _trail: Array = []

func setup(proj) -> void:
	p = proj
	kind = p.kind
	match kind:
		"arrow":
			var s := Sprite2D.new()
			s.texture = Assets.frame_tex("fx/p_arrow", 0)
			add_child(s)
			spr = s
		"ball":
			shadow = Sprite2D.new()
			shadow.texture = Assets.frame_tex("sprites/misc/shadow")
			shadow.modulate = Color(1, 1, 1, 0.6)
			add_child(shadow)
			var s := Sprite2D.new()
			s.texture = Assets.frame_tex("sprites/misc/cannonball")
			add_child(s)
			spr = s
		"orb":
			var a := AnimatedSprite2D.new()
			a.sprite_frames = Assets.frames("sprites/misc/orb")
			add_child(a)
			a.play("default")
			spr = a

func sync(_dt: float) -> void:
	if kind == "ball":
		var u := clampf(p.t / p.dur, 0.0, 1.0)
		var h: float = sin(u * PI) * float(p.arc)
		position = p.pos.round()
		spr.position = Vector2(0, -h)
		shadow.position = Vector2(0, -1)
	elif kind == "arrow":
		position = p.pos.round()
		spr.rotation = p.angle
	else:
		_trail.push_front(position)
		if _trail.size() > 7:
			_trail.pop_back()
		position = p.pos.round()
		queue_redraw()

func _draw() -> void:
	if kind != "orb":
		return
	for i in range(1, _trail.size()):
		var d: Vector2 = _trail[i] - position
		var a := 0.7 * (1.0 - float(i) / float(_trail.size()))
		var s := 2.0 if i < 3 else 1.0
		draw_rect(Rect2(d.x - s / 2.0, d.y - s / 2.0, s, s), Color(0.78, 0.52, 1.0, a))
