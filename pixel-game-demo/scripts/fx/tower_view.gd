extends Node2D
# One tower: base (static or animated), rotating head for arrow and cannon, tier pips, buff and stun marks.

var t
var base: Node2D
var head: Sprite2D
var _meta: Dictionary = {}
var _head_y := 0.0
var _pop := 0.0
var _stun: AnimatedSprite2D
var _flash := 0.0

func setup(tower, pop: bool = true) -> void:
	t = tower
	if pop:
		_pop = 0.3
	_rebuild()

func _rebuild() -> void:
	for c in get_children():
		c.queue_free()
	head = null
	_stun = null
	var key := "%s_%s" % [t.type, "1" if t.tier == 0 else ("2" if t.tier == 1 else t.branch)]
	var all: Dictionary = Assets.info("sprites/towers/towers")
	_meta = all.towers[key]
	if _meta.has("base"):
		var s := Sprite2D.new()
		s.texture = Assets.frame_tex("sprites/towers/" + _meta.base)
		s.centered = false
		s.offset = -Assets.pivot("sprites/towers/" + _meta.base)
		add_child(s)
		base = s
		head = Sprite2D.new()
		var hi := Assets.info("sprites/towers/" + _meta.head)
		head.texture = Assets.texture("sprites/towers/" + _meta.head)
		head.hframes = int(hi.cols)
		head.vframes = int(hi.rows)
		head.position = Vector2(0, float(_meta.headY))
		add_child(head)
	else:
		var a := AnimatedSprite2D.new()
		var path := "sprites/towers/" + String(_meta.sheet)
		a.sprite_frames = Assets.frames(path)
		a.centered = false
		a.offset = -Assets.pivot(path)
		a.frame = randi() % a.sprite_frames.get_frame_count("default")
		add_child(a)
		a.play("default")
		base = a
	if t.type == "arcane":
		var r := AnimatedSprite2D.new()
		r.sprite_frames = Assets.frames("fx/arc_rune")
		r.centered = false
		r.offset = -Assets.pivot("fx/arc_rune")
		r.position = Vector2(0, -3)
		r.z_index = -1
		r.modulate = Color(1, 1, 1, 0.75)
		add_child(r)
		r.play("default")
	if t.type == "shrine":
		var h := AnimatedSprite2D.new()
		h.sprite_frames = Assets.frames("fx/holy_halo")
		h.centered = false
		h.offset = -Assets.pivot("fx/holy_halo")
		h.position = Vector2(0, -34)
		add_child(h)
		h.play("default")

func upgraded() -> void:
	_rebuild()
	_pop = 0.3
	_flash = 0.25

func sync(dt: float) -> void:
	if _pop > 0.0:
		_pop -= dt
		var k := clampf(1.0 - _pop / 0.3, 0.0, 1.0)
		var s := 0.6 + 0.4 * k + sin(k * PI) * 0.25
		scale = Vector2(s, s)
	elif scale != Vector2.ONE:
		scale = Vector2.ONE
	if _flash > 0.0:
		_flash -= dt
		modulate = Color(2.2, 2.2, 2.2) if _flash > 0.0 else Color.WHITE
	if head != null:
		var d := posmod(int(round(t.angle / (TAU / 16.0))), 16)
		head.frame = d + (16 if t.fire_anim > 0.0 else 0)
	if t.stun_t > 0.0:
		modulate = Color(0.6, 0.6, 0.75)
		if _stun == null:
			_stun = AnimatedSprite2D.new()
			_stun.sprite_frames = Assets.frames("fx/st_stunned")
			_stun.centered = false
			_stun.offset = -Assets.pivot("fx/st_stunned")
			_stun.position = Vector2(0, -24)
			add_child(_stun)
			_stun.play("default")
	elif _stun != null:
		_stun.queue_free()
		_stun = null
		modulate = Color.WHITE
	queue_redraw()

func _draw() -> void:
	# tier pips on the front of the dais
	for i in range(t.tier + 1):
		var x := -float(t.tier) * 2.0 + i * 4.0
		draw_rect(Rect2(x - 0.5, -3.5, 3.0, 3.0), Color("#0a0b12"))
		draw_rect(Rect2(x, -3.0, 2.0, 2.0), Color("#ffe066") if t.tier == 2 else Color("#d0d0e0"))
	if t.buffed:
		var y := -float(Assets.info("sprites/towers/towers").size[1]) + 34.0
		draw_rect(Rect2(-1.0, y + 3.0, 3.0, 1.0), Color("#ffe066"))
		draw_rect(Rect2(-0.0, y + 2.0, 1.0, 1.0), Color("#ffe066"))
		draw_rect(Rect2(-1.0, y + 1.0, 3.0, 1.0), Color("#fff6c4"))
	if t.frenzy:
		draw_rect(Rect2(-2.0, -44.0, 5.0, 1.0), Color("#ff8a2a"))
		draw_rect(Rect2(-1.0, -45.0, 3.0, 1.0), Color("#ffc23d"))
