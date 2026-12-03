extends Node2D
# A number or word that pops up and floats away.

var vel := Vector2(0, -24)
var life := 0.7
var _t := 0.0
var _big := false
var _label: Label

func setup(text: String, color: Color, big: bool = false, life_s: float = 0.7) -> void:
	_big = big
	life = life_s
	_label = UI.outlined(text, color, 12, 4)
	add_child(_label)
	_label.position = Vector2(-floor(_label.get_minimum_size().x / 2.0), -8.0)
	vel.x = randf_range(-6.0, 6.0)

func _process(dt: float) -> void:
	_t += dt
	position += vel * dt
	vel.y *= 1.0 - 2.5 * dt
	if _t > life - 0.2:
		_label.modulate.a = clampf((life - _t) / 0.2, 0.0, 1.0)
	var s := 2.0 if (_big and _t < 0.09) else 1.0
	scale = Vector2(s, s)
	if _t >= life:
		queue_free()
