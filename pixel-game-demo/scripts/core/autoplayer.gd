extends RefCounted
# A simple greedy player used by the headless balance test and the debug capture mode.
# It is deliberately mediocre: builds by a fixed plan on the best-covered free tiles, upgrades once it has a base.


var sim
var plan := ["arrow", "cannon", "arrow", "frost", "tesla", "arrow", "cannon", "arcane", "frost", "shrine", "tesla", "arrow", "cannon", "arcane", "shrine", "frost"]
var step := 0
var pick_relics := true

func _init(s) -> void:
	sim = s

func coverage(cell: Vector2i, r: float) -> float:
	var c := Vector2(cell.x * 24 + 12, cell.y * 24 + 22)
	var n := 0.0
	for p in sim.paths:
		for v in p.pts:
			if c.distance_to(v) <= r:
				n += 1.0
	return n

func act() -> void:
	if sim.state == "draft":
		if pick_relics:
			sim.pick_relic(0)
		return
	if sim.state != "prep" and sim.state != "wave":
		return
	if sim.state == "wave" and sim.alive_count() >= 6:
		for i in range(3):
			if sim.skill_ready(i):
				var at := Vector2.ZERO
				if i == 0:
					var best := 0
					for e in sim.enemies:
						var c := 0
						for o in sim.enemies:
							if o.pos.distance_to(e.pos) < 40.0:
								c += 1
						if c > best:
							best = c
							at = e.pos
				sim.use_skill(i, at)
	if sim.state != "prep":
		return
	for i in range(60):
		var want_build: bool = sim.towers.size() < 4 or (sim.towers.size() < 14 and i % 3 != 0)
		if want_build and build_one():
			continue
		if upgrade_one():
			continue
		if build_one():
			continue
		break
	if sim.prep_t > 1e8:
		sim.start_wave()

func build_one() -> bool:
	var type: String = plan[step % plan.size()]
	var cost: int = Data.TOWERS[type].cost
	if sim.gold < cost:
		return false
	var r: float = 72.0 if type != "shrine" else 44.0
	var best := Vector2i(-1, -1)
	var bs := -1.0
	for c in sim.buildable:
		var cell := Vector2i(c[0], c[1])
		if sim.tower_at(cell) != null:
			continue
		var s := coverage(cell, r)
		if type == "shrine":
			var near := 0.0
			for t in sim.towers:
				if t.type != "shrine" and t.pos.distance_to(Vector2(cell.x * 24 + 12, cell.y * 24 + 22)) <= 44.0:
					near += 1.0
			s = near * 6.0 + s * 0.2
		if s > bs:
			bs = s
			best = cell
	if best.x < 0 or bs <= 0.0:
		step += 1
		return false
	if sim.build(type, best) == null:
		return false
	step += 1
	return true

func upgrade_one() -> bool:
	if sim.towers.size() < 3:
		return false
	var best = null
	var bc := 1 << 30
	for t in sim.towers:
		if t.tier >= 2:
			continue
		var u: Dictionary = sim.upgrade_cost(t)
		var cost := int(u.cost) if u.branch == "" else int((u.cost as Dictionary).values()[0])
		if cost < bc and sim.gold >= cost:
			bc = cost
			best = t
	if best == null:
		return false
	var branch := ""
	if best.tier == 1:
		var opts: Dictionary = Data.TOWERS[best.type].tiers[1].up
		branch = "repeater" if best.type == "arrow" else ("blizzard" if best.type == "frost" else ("storm" if best.type == "tesla" else ("napalm" if best.type == "cannon" else ("hexweaver" if best.type == "arcane" else "hymn"))))
		if not opts.has(branch):
			branch = opts.keys()[0]
	return sim.upgrade(best, branch)
