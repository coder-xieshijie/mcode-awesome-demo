extends Control
# The codex: every tower, enemy and relic with a short note.

signal back

var tab := 0
var _hover := ""
var _rects: Array = []

func _ready() -> void:
	size = Data.SCREEN
	mouse_filter = Control.MOUSE_FILTER_STOP

func _hit(p: Vector2) -> String:
	for r in _rects:
		if (r[0] as Rect2).has_point(p):
			return r[1]
	return ""

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		var h := _hit(event.position)
		if h != _hover:
			_hover = h
			queue_redraw()
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		var h := _hit(event.position)
		if h.begins_with("tab"):
			tab = int(h.substr(3))
			Audio.play("ui_click", -6.0)
		elif h == "back":
			back.emit()
		queue_redraw()

func _region(tex: Texture2D, src: Rect2, dest: Rect2) -> void:
	draw_texture_rect_region(tex, dest, src, Color.WHITE, false, true)

## Draw a window of a sheet centred on a creature's body. cy: pixels above the sheet's pivot to the body centre.
func _sprite(path: String, frame: int, at: Vector2, clip: Vector2) -> void:
	var info := Assets.info(path)
	var centre := Assets.frame_center(path, frame)
	var cw := clip.x; var ch := clip.y
	var ox := (frame % int(info.cols)) * int(info.w)
	var oy := (frame / int(info.cols)) * int(info.h)
	_region(Assets.texture(path), Rect2(ox + centre.x - cw / 2.0, oy + centre.y - ch / 2.0, cw, ch), Rect2(at.x - cw / 2.0, at.y - ch / 2.0, cw, ch))

func _draw() -> void:
	_rects.clear()
	draw_rect(Rect2(0, 0, 480, 300), Color("#0a0910"))
	UI.text(self, "图鉴", 12, 6, UI.GOLD)
	var names := ["塔", "敌人", "圣物"]
	for i in range(3):
		var r := Rect2(60 + i * 54, 4, 50, 16)
		_rects.append([r, "tab%d" % i])
		UI.draw_button(self, "btn", r, names[i], "", 1 if (_hover == "tab%d" % i or tab == i) else 0, UI.GOLD if tab == i else UI.TEXT)
	var bk := Rect2(410, 4, 60, 16)
	_rects.append([bk, "back"])
	UI.draw_button(self, "btn", bk, "返回", "back", 1 if _hover == "back" else 0)
	draw_rect(Rect2(8, 24, 464, 1), Color("#3d4870"))
	match tab:
		0: _draw_towers()
		1: _draw_enemies()
		2: _draw_relics()

func _draw_towers() -> void:
	var all: Dictionary = Assets.info("sprites/towers/towers").towers
	var i := 0
	for type in Data.TOWER_ORDER:
		var d: Dictionary = Data.TOWERS[type]
		var col := i % 3
		var row := i / 3
		var r := Rect2(10 + col * 156, 32 + row * 132, 150, 128)
		UI.draw_nine(self, "panel", r)
		var meta: Dictionary = all[type + "_1"]
		var path := "sprites/towers/" + String(meta.base if meta.has("base") else meta.sheet)
		var info := Assets.info(path)
		_region(Assets.texture(path), Rect2(0, 0, info.w, info.h), Rect2(r.position.x + 2, r.position.y + 2, info.w, info.h))
		UI.text(self, d.name, r.position.x + 46, r.position.y + 6, UI.GOLD)
		var t0: Dictionary = d.tiers[0]
		var kind := "物理" if d.dmg_type == "phys" else ("魔法" if d.dmg_type == "magic" else "辅助")
		UI.text(self, "%s · %s" % [kind, "可对空" if d.hits_air else "仅地面"], r.position.x + 46, r.position.y + 20, UI.DIM)
		UI.text(self, "造价 %d" % int(d.cost), r.position.x + 46, r.position.y + 34, UI.TEXT)
		draw_multiline_string(Assets.font, Vector2(r.position.x + 46, r.position.y + 62), d.desc, HORIZONTAL_ALIGNMENT_LEFT, 98, 12, 3, UI.TEXT)
		var y := r.position.y + 84
		var branches: Dictionary = d.tiers[1].up
		var line := "3 级："
		for br in branches:
			line += String(d.tiers[2][br].name) + " / "
		UI.text(self, line.trim_suffix(" / "), r.position.x + 6, y, UI.BLUE)
		var b2: Dictionary = d.tiers[2][branches.keys()[0]]
		draw_multiline_string(Assets.font, Vector2(r.position.x + 6, y + 22), String(b2.desc), HORIZONTAL_ALIGNMENT_LEFT, 138, 12, 2, UI.DIM)
		i += 1

func _draw_enemies() -> void:
	var keys := Data.ENEMIES.keys()
	for i in range(keys.size()):
		var def: Dictionary = Data.ENEMIES[keys[i]]
		var col := i % 5
		var row := i / 5
		var r := Rect2(10 + col * 93, 32 + row * 66, 89, 62)
		UI.draw_nine(self, "panel", r)
		var path := ("sprites/enemies/" if String(def.fx).begins_with("boss") else "fx/") + String(def.fx)
		_sprite(path, 0, Vector2(r.position.x + 20, r.position.y + 36), Vector2(36, 36))
		UI.text(self, def.name, r.position.x + 4, r.position.y + 4, UI.RED if def.get("boss", false) else UI.TEXT)
		UI.text(self, "生命 %d" % int(def.hp), r.position.x + 40, r.position.y + 18, UI.DIM)
		var tags := ""
		if int(def.get("armor", 0)) > 0:
			tags += "甲%d " % int(def.armor)
		if float(def.get("resist", 0.0)) > 0.0:
			tags += "魔抗%d%% " % int(float(def.resist) * 100.0)
		if def.has("hover"):
			tags += "飞行 "
		if def.has("split"):
			tags += "分裂 "
		if def.has("heals"):
			tags += "治疗 "
		if def.has("regen"):
			tags += "再生 "
		if def.has("shield"):
			tags += "护盾 "
		if def.get("no_burn", false):
			tags += "免燃 "
		if def.get("no_slow", false):
			tags += "免冰 "
		if def.get("boss", false):
			tags += "首领"
		draw_multiline_string(Assets.font, Vector2(r.position.x + 4, r.position.y + 57), tags.strip_edges(), HORIZONTAL_ALIGNMENT_LEFT, 82, 12, 1, UI.BLUE)

func _draw_relics() -> void:
	var keys := Data.RELICS.keys()
	for i in range(keys.size()):
		var r: Dictionary = Data.RELICS[keys[i]]
		var col := i / 9
		var row := i % 9
		var x := 12.0 + col * 156.0
		var y := 30.0 + row * 29.0
		var rc := Color(Data.RELIC_RARITY_COLORS[int(r.rarity)])
		var ir: Dictionary = Assets.ui_regions[r.icon]
		draw_texture_rect_region(Assets.ui_atlas, Rect2(x, y, 18, 18), Rect2(ir.x, ir.y, ir.w, ir.h))
		UI.text(self, r.name, x + 22, y, rc)
		draw_multiline_string(Assets.font, Vector2(x + 22, y + 27), r.desc, HORIZONTAL_ALIGNMENT_LEFT, 126, 12, 1, UI.DIM)
