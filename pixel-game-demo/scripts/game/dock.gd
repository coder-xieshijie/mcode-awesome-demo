extends Control
# The 44 px bottom dock: tower cards on the left, context panel on the right.

signal pick(type)
signal start_pressed
signal skill_pressed(i)
signal upgrade_pressed(branch)
signal sell_pressed
signal mode_pressed
signal hover_changed(kind, payload)

const SKILL_ICONS := ["flame", "snow", "bolt"]

var sim
var placing := ""
var selected = null
var targeting := -1
var paused := false
var _rects: Array = []
var _hover := ""

func _ready() -> void:
	size = Vector2(480, 44)
	clip_contents = true
	mouse_filter = Control.MOUSE_FILTER_STOP
	mouse_exited.connect(func():
		if _hover != "":
			_hover = ""
			hover_changed.emit("", null)
			queue_redraw())

func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		var h := _hit(event.position)
		if h != _hover:
			_hover = h
			if h.begins_with("card"):
				hover_changed.emit("tower", int(h.substr(4)))
			elif h.begins_with("skill"):
				hover_changed.emit("skill", int(h.substr(5)))
			elif h.begins_with("up:"):
				hover_changed.emit("branch", h.substr(3))
			else:
				hover_changed.emit("", null)
			queue_redraw()
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		var h := _hit(event.position)
		if h.begins_with("card"):
			pick.emit(Data.TOWER_ORDER[int(h.substr(4))])
		elif h == "start":
			start_pressed.emit()
		elif h.begins_with("skill"):
			skill_pressed.emit(int(h.substr(5)))
		elif h.begins_with("up:"):
			var parts: PackedStringArray = h.substr(3).split("|")
			upgrade_pressed.emit(parts[1])
		elif h == "sell":
			sell_pressed.emit()
		elif h == "mode":
			mode_pressed.emit()
		if h != "":
			accept_event()

func _hit(p: Vector2) -> String:
	for r in _rects:
		if (r[0] as Rect2).has_point(p):
			return r[1]
	return ""

func _region(tex: Texture2D, src: Rect2, dest: Rect2, modulate: Color = Color.WHITE) -> void:
	draw_texture_rect_region(tex, dest, src, modulate, false, true)

func _draw() -> void:
	_rects.clear()
	UI.draw_nine(self, "panel", Rect2(0, 0, 480, 44))
	var all: Dictionary = Assets.info("sprites/towers/towers").towers
	for i in range(Data.TOWER_ORDER.size()):
		var type: String = Data.TOWER_ORDER[i]
		var r := Rect2(4 + i * 41, 2, 40, 40)
		var afford: bool = sim.gold >= int(Data.TOWERS[type].cost)
		var sel := placing == type
		UI.draw_nine(self, "btn_hover" if sel else ("slot" if not afford else "btn"), r)
		if _hover == "card%d" % i and not sel:
			UI.draw_nine(self, "btn_hover", r)
		var meta: Dictionary = all[type + "_1"]
		var path := "sprites/towers/" + String(meta.base if meta.has("base") else meta.sheet)
		var info := Assets.info(path)
		_region(Assets.texture(path), Rect2(0, 0, info.w, info.h), Rect2(r.position.x, r.position.y + 29 - 46, info.w, info.h), Color.WHITE if afford else Color(0.45, 0.45, 0.55))
		draw_rect(Rect2(r.position.x + 2, r.position.y + 28, 36, 12), Color(0.03, 0.03, 0.06, 0.82))
		var cr: Dictionary = Assets.ui_regions.coin
		_region(Assets.ui_atlas, Rect2(cr.x, cr.y, cr.w, cr.h), Rect2(r.position.x + 3, r.position.y + 30, 9, 9))
		UI.text_r(self, str(Data.TOWERS[type].cost), r.position.x + 38, r.position.y + 29, UI.GOLD if afford else UI.FAINT)
		UI.text(self, str(i + 1), r.position.x + 3, r.position.y - 1, UI.FAINT)
		_rects.append([r, "card%d" % i])
	if selected != null or placing != "":
		_draw_tower_panel(all)
	else:
		_draw_default()

func _draw_tower_panel(all: Dictionary) -> void:
	var x0 := 252.0
	var type: String = selected.type if selected != null else placing
	var d: Dictionary = Data.TOWERS[type]
	var st: Dictionary
	var name := String(d.name)
	var lvl := 1
	if selected != null:
		st = selected.st
		name = sim.tower_name(selected)
		lvl = selected.tier + 1
	else:
		st = {}
		var t0: Dictionary = d.tiers[0]
		for k in t0:
			if k != "name" and k != "desc" and k != "up":
				st[k] = t0[k]
		st.range = float(st.range) * (1.0 + sim.mod("range"))
	UI.text(self, name, x0, 3, UI.GOLD)
	UI.text(self, "Lv.%d" % lvl, x0 + UI.text_w(name) + 5, 3, UI.DIM)
	if st.has("beam"):
		UI.text(self, "光束 %d→%d" % [int(st.beam), int(st.beam_max)], x0, 17, UI.TEXT)
	elif float(st.get("dmg", 0.0)) > 0.0:
		UI.text(self, "伤害 %d  攻速 %.1f" % [int(st.dmg), 1.0 / float(st.cd)], x0, 17, UI.TEXT)
	else:
		UI.text(self, "增益 +%d%%" % int(float(st.buff_dmg) * 100.0), x0, 17, UI.TEXT)
	var kind := "物理" if d.dmg_type == "phys" else ("魔法" if d.dmg_type == "magic" else "辅助")
	UI.text(self, "射程%.1f %s%s" % [float(st.range) / Data.TILE, kind, "对空" if d.hits_air else ""], x0, 30, UI.DIM)
	if selected == null:
		UI.text(self, "点击空地放置 · 右键取消", x0 + 108, 30, UI.FAINT)
		return
	if selected.tier == 0:
		var c := int(Data.TOWERS[type].tiers[0].up)
		var r := Rect2(360, 4, 116, 17)
		_rects.append([r, "up:%s|" % type])
		UI.draw_button(self, "btn_gold", r, "升级 %d" % c, "upgrade", 3 if sim.gold < c else (1 if _hover == "up:%s|" % type else 0))
	elif selected.tier == 1:
		var opts: Dictionary = Data.TOWERS[type].tiers[1].up
		var k := 0
		for br in opts:
			var c := int(opts[br])
			var r := Rect2(360 + k * 59, 4, 57, 17)
			var id := "up:%s|%s" % [type, br]
			_rects.append([r, id])
			UI.draw_button(self, "btn_gold", r, "%s %d" % [Data.TOWERS[type].tiers[2][br].name, c], "", 3 if sim.gold < c else (1 if _hover == id else 0))
			k += 1
	var mr := Rect2(360, 24, 57, 16)
	_rects.append([mr, "mode"])
	UI.draw_button(self, "btn", mr, Data.MODE_NAMES[selected.mode], "target", 1 if _hover == "mode" else 0)
	var sr := Rect2(419, 24, 57, 16)
	_rects.append([sr, "sell"])
	UI.draw_button(self, "btn_red", sr, "售 %d" % int(round(selected.invested * Data.SELL_RATIO)), "coin", 1 if _hover == "sell" else 0)

func _draw_default() -> void:
	var prep: bool = sim.state == "prep"
	var sr := Rect2(252, 4, 80, 36)
	_rects.append([sr, "start"])
	UI.draw_button(self, "btn_gold", sr, "", "", 3 if not prep else (1 if _hover == "start" else 0))
	if prep:
		UI.text_c(self, "下一波", 292, 8, UI.TEXT)
		if sim.prep_t < 1e8:
			UI.text_c(self, "提前 +%d" % int(sim.prep_t * 2.0), 292, 23, UI.GOLD)
		else:
			UI.text_c(self, "[N]", 292, 23, UI.DIM)
	else:
		UI.text_c(self, "战斗中", 292, 15, UI.DIM)
	UI.text(self, "下一波", 338, 3, UI.DIM)
	var n: int = sim.wave + 1 if prep else sim.wave
	if n > Data.WAVES.size():
		UI.text(self, "无尽波次", 338, 16, UI.PURPLE)
	elif n >= 1:
		var groups: Array = Data.WAVES[n - 1]
		for k in range(mini(3, groups.size())):
			var def: Dictionary = Data.ENEMIES[groups[k][0]]
			var path := ("sprites/enemies/" if String(def.fx).begins_with("boss") else "fx/") + String(def.fx)
			var info := Assets.info(path)
			var px := float(info.pivot[0]); var py := float(info.pivot[1])
			var bx := 346.0 + k * 19.0
			_region(Assets.texture(path), Rect2(px - 9, py - 17, 18, 18), Rect2(bx - 9, 14, 18, 18))
			UI.text(self, "%d" % int(groups[k][1]), bx - 4, 29, UI.TEXT)
	for i in range(3):
		var r := Rect2(396 + i * 28, 4, 26, 36)
		_rects.append([r, "skill%d" % i])
		var ready: bool = sim.skill_ready(i)
		var active := targeting == i
		UI.draw_button(self, "btn_hover" if active else "btn", r, "", "", 1 if (_hover == "skill%d" % i or active) else 0)
		var ir: Dictionary = Assets.ui_regions[SKILL_ICONS[i]]
		_region(Assets.ui_atlas, Rect2(ir.x, ir.y, ir.w, ir.h), Rect2(r.position.x + 4, r.position.y + 4, 18, 18), Color.WHITE if ready else Color(0.4, 0.4, 0.5))
		UI.text_c(self, Data.SKILLS[i].key, r.position.x + 13, r.position.y + 23, UI.DIM if ready else UI.FAINT)
		if not ready:
			draw_rect(r, Color(0.02, 0.02, 0.05, 0.6))
			UI.text_c(self, "%d" % int(ceil(sim.skill_cd[i])), r.position.x + 13, r.position.y + 10, UI.TEXT)
