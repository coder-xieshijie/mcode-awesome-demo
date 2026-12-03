extends Node2D
# Spawns one-shot and looping animations from the sprite sheets.

## o: parent, flip, rot, color, speed, start (frame), z
func play(key: String, pos: Vector2, o: Dictionary = {}) -> AnimatedSprite2D:
	var path: String = o.get("path", "fx/" + key)
	var s := AnimatedSprite2D.new()
	s.sprite_frames = Assets.frames(path)
	s.centered = false
	s.offset = -Assets.pivot(path)
	s.position = pos.round()
	s.flip_h = bool(o.get("flip", false))
	if o.has("rot"):
		s.rotation = o.rot
	if o.has("color"):
		s.modulate = o.color
	if o.has("z"):
		s.z_index = int(o.z)
	s.speed_scale = float(o.get("speed", 1.0))
	var parent: Node = o.get("parent", self)
	parent.add_child(s)
	if not bool(Assets.info(path).loop):
		s.animation_finished.connect(s.queue_free)
	if o.has("start"):
		s.frame = int(o.start)
	s.play("default")
	return s

## A looping animation that stays until freed (status overlays, auras).
func loop(key: String, pos: Vector2, o: Dictionary = {}) -> AnimatedSprite2D:
	o["path"] = o.get("path", "fx/" + key)
	var s := play(key, pos, o)
	s.frame = randi() % s.sprite_frames.get_frame_count("default")
	return s
