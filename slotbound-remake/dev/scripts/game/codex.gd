extends Control
## 图鉴：单位、敌人、道具、核心。

signal closed

const TABS := ["单位", "敌人", "道具", "核心"]

var tab := 0
var sel := 0
var mouse := Vector2.ZERO
var entries: Array = []


func _ready() -> void:
	mouse_filter = Control.MOUSE_FILTER_STOP
	show_tab(0)


func show_tab(i: int) -> void:
	tab = i
	sel = 0
	entries = []
	match tab:
		0:
			for k in Data.SYMBOLS:
				var du: Dictionary = Data.UNITS[k]
				entries.append({"icon": "actors/%s_face.png" % du["actor"], "name": du["name"], "lines": [du["desc"], "生命 %d　攻击 %d" % [du["hp"], du["atk"]], "间隔 %.1f 秒　射程 %d　速度 %d" % [du["interval"], du["range"], du["speed"]]]})
		1:
			for k in Data.ENEMIES:
				var de: Dictionary = Data.ENEMIES[k]
				entries.append({"icon": "monsters/%s_face.png" % k, "name": de["name"], "lines": ["生命 %d　攻击 %d" % [de["hp"], de["atk"]], "间隔 %.1f 秒　射程 %d　速度 %d　金币 %d" % [de["interval"], de["range"], de["speed"], de["gold"]]]})
			for k in Data.BOSSES:
				var db: Dictionary = Data.BOSSES[k]
				entries.append({"icon": "bosses/%s_face.png" % k, "name": db["name"] + "（Boss）", "lines": ["生命 %d　攻击 %d" % [db["hp"], db["atk"]], "间隔 %.1f 秒　射程 %d　速度 %d" % [db["interval"], db["range"], db["speed"]]]})
		2:
			for d in Data.ITEMS:
				entries.append({"icon": "items/%s.png" % d["icon"], "name": d["name"], "lines": [Data.RARITY[d["rarity"]]["name"], d["desc"], "触发：" + d["trigger"]]})
		3:
			for d in Data.CORES:
				entries.append({"icon": "items/%s.png" % d["icon"], "name": d["name"], "lines": ["核心", d["desc"]]})
	queue_redraw()


func _process(_delta: float) -> void:
	queue_redraw()


func _gui_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion:
		mouse = event.position
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		for i in TABS.size():
			if Rect2(20 + i * 62, 22, 58, 18).has_point(event.position):
				show_tab(i)
				Audio.sfx("click")
				return
		for i in entries.size():
			if _cell_rect(i).has_point(event.position):
				sel = i
				Audio.sfx("click")
				return
		if Rect2(390, 22, 70, 18).has_point(event.position):
			closed.emit()


func _cell_rect(i: int) -> Rect2:
	return Rect2(20 + (i % 10) * 44, 50 + (i / 10) * 44, 42, 42)


func _draw() -> void:
	draw_rect(Rect2(0, 0, 480, 270), Color(0.06, 0.05, 0.09, 0.96))
	Ui.panel(self, Rect2(8, 8, 464, 254), "nine_path_panel.png", 6)
	Ui.text(self, Vector2(20, 12), "图鉴", Color("3a2416"))
	for i in TABS.size():
		var r := Rect2(20 + i * 62, 22, 58, 18)
		Ui.panel(self, r, "tab_selected.png" if i == tab else "tab_unselected.png", 4)
		Ui.text(self, Vector2(r.position.x, r.position.y + 3), TABS[i], Color("3a2416"), HORIZONTAL_ALIGNMENT_CENTER, r.size.x)
	var back := Rect2(390, 22, 70, 18)
	Ui.button(self, back, "返回", back.has_point(mouse))
	for i in entries.size():
		var r := _cell_rect(i)
		draw_rect(r, Color("2a2230"))
		var tx := Assets.tex(entries[i]["icon"])
		var sz := tx.get_size()
		var s := 1.0 if maxf(sz.x, sz.y) > 24.0 else 2.0 if maxf(sz.x, sz.y) <= 12.0 else 1.0
		var d := sz * s
		draw_texture_rect(tx, Rect2(r.position + (r.size - d) / 2.0, d), false)
		if i == sel:
			draw_rect(r, Color("ffd24a"), false, 1.0)
	var box := Rect2(20, 150, 440, 100)
	Ui.panel(self, box, "nine_path_panel_3.png", 6)
	if entries.size() > 0:
		var e: Dictionary = entries[sel]
		Ui.text(self, Vector2(30, 156), e["name"], Color("3a2416"))
		var y := 174
		for ln in e["lines"]:
			Ui.wrap(self, Vector2(30, y), ln, 420, Color("3a2416"), 2)
			y += 14 if ln.length() < 34 else 26
