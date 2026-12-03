extends Control
# Between waves: pick one of three relics.

signal picked(i)
signal reroll

var sim
var _t := 0.0
var _hover := ""
var _rects: Array = []

func _ready() -> void:
	size = Data.SCREEN
	mouse_filter = Control.MOUSE_FILTER_STOP
	visible = false

func open() -> void:
	visible = true
	_t = 0.0
	Audio.play("ui_confirm")

func pick(i: int) -> void:
	if visible and i >= 0 and i < sim.offers.size():
		picked.emit(i)

func _process(dt: float) -> void:
	if visible:
		_t += dt
		queue_redraw()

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
			Audio.play("ui_hover", -10.0)
	elif event is InputEventMouseButton and event.button_index == MOUSE_BUTTON_LEFT and event.pressed:
		var h := _hit(event.position)
		if h.begins_with("card"):
			pick(int(h.substr(4)))
		elif h == "reroll":
			reroll.emit()
		accept_event()

func _draw() -> void:
	_rects.clear()
	draw_rect(Rect2(0, 0, 480, 300), Color(0.02, 0.02, 0.04, 0.68))
	UI.text_c(self, "选择一件圣物", 240, 26, UI.GOLD)
	UI.text_c(self, "第 %d 波已清除 · 篝火 %d/%d" % [sim.wave, sim.flame, sim.flame_max], 240, 42, UI.DIM)
	var styles := ["card_common", "card_rare", "card_epic"]
	for i in range(sim.offers.size()):
		var id: String = sim.offers[i]
		var r: Dictionary = Data.RELICS[id]
		var rarity := int(r.rarity)
		var lift := 3.0 if _hover == "card%d" % i else 0.0
		var card := Rect2(58 + i * 126, 58 - lift, 116, 156)
		_rects.append([card, "card%d" % i])
		UI.draw_nine(self, styles[rarity], card)
		var col := Color(Data.RELIC_RARITY_COLORS[rarity])
		UI.text_c(self, Data.RELIC_RARITY_NAMES[rarity], card.position.x + 58, card.position.y + 7, col)
		draw_rect(Rect2(card.position.x + 44, card.position.y + 26, 28, 28), Color(0.03, 0.04, 0.08, 0.92))
		draw_rect(Rect2(card.position.x + 42, card.position.y + 24, 32, 32), Color(col.r, col.g, col.b, 0.14))
		var ir: Dictionary = Assets.ui_regions[r.icon]
		draw_texture_rect_region(Assets.ui_atlas, Rect2(card.position.x + 49, card.position.y + 31, 18, 18), Rect2(ir.x, ir.y, ir.w, ir.h))
		UI.text_c(self, r.name, card.position.x + 58, card.position.y + 70, col)
		draw_multiline_string(Assets.font, Vector2(card.position.x + 10, card.position.y + 96), r.desc, HORIZONTAL_ALIGNMENT_CENTER, 96, 12, 5, UI.TEXT)
		UI.text_c(self, "[%d]" % (i + 1), card.position.x + 58, card.position.y + 138, UI.FAINT)
	var rr := Rect2(190, 222, 100, 18)
	_rects.append([rr, "reroll"])
	var c: int = sim.reroll_cost()
	UI.draw_button(self, "btn", rr, "重掷 %d" % c, "refresh", 3 if sim.gold < c else (1 if _hover == "reroll" else 0))
	UI.text_c(self, "[R] 重掷 · 数字键 1-3 选择", 240, 244, UI.FAINT)
