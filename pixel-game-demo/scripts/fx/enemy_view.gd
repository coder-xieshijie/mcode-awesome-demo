extends Node2D
# One enemy: body, hit flash, status overlays, health bar.

var e
var def: Dictionary
var body: AnimatedSprite2D
var flash: AnimatedSprite2D
var shadow: Sprite2D
var overlays: Dictionary = {}
var _pivot := Vector2.ZERO
var _w := 0
var _flip := false
var _fly := false
var _hover := 0.0
var _t := 0.0

func setup(enemy) -> void:
	e = enemy
	def = enemy.def
	var path: String = ("sprites/enemies/" if String(def.fx).begins_with("boss") else "fx/") + String(def.fx)
	var info := Assets.info(path)
	_pivot = Vector2(info.pivot[0], info.pivot[1])
	_w = int(info.w)
	_fly = def.has("hover")
	_hover = float(def.get("hover", 0))
	if _fly:
		shadow = Sprite2D.new()
		shadow.texture = Assets.frame_tex("sprites/misc/shadow")
		shadow.position = Vector2(0, -1)
		shadow.modulate = Color(1, 1, 1, 0.7)
		add_child(shadow)
	body = AnimatedSprite2D.new()
	body.sprite_frames = Assets.frames(path)
	body.centered = false
	body.offset = -_pivot
	body.frame = randi() % int(info.frames)
	add_child(body)
	body.play("default")
	flash = AnimatedSprite2D.new()
	flash.sprite_frames = body.sprite_frames
	flash.centered = false
	flash.offset = -_pivot
	flash.material = Assets.flat_material(Color(1, 1, 1, 0.9))
	flash.visible = false
	add_child(flash)
	flash.play("default")
	flash.frame = body.frame

func sync(dt: float) -> void:
	_t += dt
	var y := 0.0
	if _fly:
		y = -_hover + sin(_t * 3.0 + float(e.id)) * 1.5
	position = (e.pos + Vector2(0, y)).round()
	if absf(e.dir.x) > 0.25:
		_flip = e.dir.x < 0.0
	body.flip_h = _flip
	flash.flip_h = _flip
	body.offset = Vector2(-(_w - _pivot.x) if _flip else -_pivot.x, -_pivot.y)
	flash.offset = body.offset
	flash.visible = e.flash > 0.0
	if flash.visible:
		flash.frame = body.frame
	var c := Color.WHITE
	if e.freeze_t > 0.0:
		c = Color(0.62, 0.82, 1.0)
	elif e.slow_t > 0.0:
		c = Color(0.84, 0.93, 1.0)
	if e.age < 0.25:
		c.a = e.age / 0.25
	body.modulate = c
	_overlay("burning", e.burn_t > 0.0)
	_overlay("frozen", e.freeze_t > 0.0)
	_overlay("slowed", e.slow_t > 0.0 and e.freeze_t <= 0.0)
	_overlay("stunned", e.stun_t > 0.0 and e.freeze_t <= 0.0)
	_overlay("cursed", e.hex_t > 0.0)
	_overlay("shocked", e.shock_t > 0.0)
	_overlay("haste", e.haste_t > 0.0)
	_overlay("rage", e.rage)
	queue_redraw()

func _overlay(kind: String, on: bool) -> void:
	if on and not overlays.has(kind):
		var s := AnimatedSprite2D.new()
		s.sprite_frames = Assets.frames("fx/st_" + kind)
		s.centered = false
		s.offset = -Assets.pivot("fx/st_" + kind)
		s.frame = randi() % s.sprite_frames.get_frame_count("default")
		add_child(s)
		s.play("default")
		overlays[kind] = s
	elif not on and overlays.has(kind):
		overlays[kind].queue_free()
		overlays.erase(kind)

func _draw() -> void:
	if def.get("boss", false) or e.hp >= e.max_hp:
		return
	var w := 16.0 if not def.get("boss", false) else 40.0
	var top := -float(def.get("size", 14)) - (10.0 if _fly else 6.0)
	var f := clampf(e.hp / e.max_hp, 0.0, 1.0)
	draw_rect(Rect2(-w / 2.0 - 1.0, top - 1.0, w + 2.0, 4.0), Color("#0a0b12"))
	var col := Color("#5cc654") if f > 0.5 else (Color("#ffc23d") if f > 0.25 else Color("#ff5a50"))
	draw_rect(Rect2(-w / 2.0, top, ceil(w * f), 2.0), col)
	if e.max_shield > 0.0 and e.shield > 0.0:
		draw_rect(Rect2(-w / 2.0, top - 2.0, ceil(w * e.shield / e.max_shield), 1.0), Color("#9bdcff"))
