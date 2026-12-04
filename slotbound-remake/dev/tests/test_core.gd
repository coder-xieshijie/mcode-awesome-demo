extends SceneTree
## 无头逻辑测试：godot --headless --fixed-fps 60 --path . -s tests/test_core.gd

var fails := 0


func _check(cond: bool, what: String) -> void:
	if cond:
		print("  ok   ", what)
	else:
		fails += 1
		print("  FAIL ", what)


func _initialize() -> void:
	print("== 老虎机")
	var s := Slot.new(1)
	s.grid = ["sword", "sword", "sword", "bow", "hat", "joker", "shield", "horse", "wand"]
	var r := s.evaluate()
	_check(r["lines"].size() == 1 and r["lines"][0]["symbol"] == "sword", "一条横线")
	s.grid = ["joker", "bow", "joker", "hat", "hat", "hat", "wand", "wand", "wand"]
	r = s.evaluate()
	_check(r["lines"].size() == 3, "小丑补线加两条横线")
	_check(not r["jackpot"], "不是大奖")
	s.grid = ["hat", "hat", "hat", "hat", "joker", "hat", "hat", "hat", "hat"]
	r = s.evaluate()
	_check(r["jackpot"] and r["count"]["hat"] == 8, "9 格全同算大奖")
	_check(Slot.rarity_for(1) == 0 and Slot.rarity_for(2) == 1 and Slot.rarity_for(5) == 2, "连线数对应稀有度")
	s.grid = ["sword", "bow", "wand", "shield", "horse", "hat", "sword", "bow", "wand"]
	s.nudge(0)
	_check(s.grid[0] == "sword" and s.grid[3] == "sword" and s.grid[6] == "shield", "微调把整列下移")
	s.grid = ["sword", "bow", "wand", "shield", "horse", "hat", "sword", "bow", "wand"]
	s.rotate_block(0, 0)
	_check(s.grid[0] == "shield" and s.grid[1] == "sword" and s.grid[4] == "bow" and s.grid[3] == "horse", "2×2 顺时针旋转")

	print("== 战斗模拟")
	var army := [Data.make_unit("sword", 0, 1, 0.0), Data.make_unit("sword", 0, 1, 0.0), Data.make_unit("shield", 0, 1, 0.0)]
	for u in army:
		u["pos"] = Vector2(60, 80)
	var sim := Sim.new()
	sim.set_wave(1)
	sim.setup(army, 1, 5)
	var guard := 0
	while sim.result() == "" and guard < 6000:
		sim.step(Sim.STEP)
		guard += 1
	_check(sim.result() == "win", "三名近战过第 1 波")
	var sim2 := Sim.new()
	sim2.set_wave(1)
	sim2.setup(army, 1, 5)
	guard = 0
	while sim2.result() == "" and guard < 6000:
		sim2.step(Sim.STEP)
		guard += 1
	_check(sim2.time == sim.time and sim2.kills == sim.kills, "同一个种子结果一致")
	var lone := Sim.new()
	lone.set_wave(10)
	lone.setup([], 10, 3)
	lone.boss_wave = true
	guard = 0
	while lone.result() == "" and guard < 6000:
		lone.step(Sim.STEP)
		guard += 1
	_check(lone.result() == "lose", "Boss 波没有单位算失败")

	print("== 输入路径")
	var b: Control = load("res://scripts/game/battle.gd").new()
	root.add_child(b)
	b.pick_draft(0)
	b.cores.clear()
	_check(b.phase == 0, "选完开局核心进入准备阶段")
	var g0: int = b.gold
	var grid0 := str(b.slot.grid)
	b.nudge(0)
	_check(b.gold == g0 - 5 and str(b.slot.grid) != grid0, "微调扣 5 金币并改变盘面")
	b.units.clear()
	var u1 := Data.make_unit("sword", 0, 1, 0.0)
	var u2 := Data.make_unit("sword", 0, 1, 0.0)
	u1["id"] = 9001
	u2["id"] = 9002
	b.units.append(u1)
	b.units.append(u2)
	b.absorb(u1, u2)
	_check(b.units.size() == 1 and b.units[0]["star"] == 2, "同职业吸收后升星")
	b.units.clear()
	var u3 := Data.make_unit("bow", 0, 1, 0.0)
	var u4 := Data.make_unit("hat", 0, 1, 0.0)
	u3["id"] = 9003
	u4["id"] = 9004
	b.units.append(u3)
	b.units.append(u4)
	b.absorb(u3, u4)
	_check(b.units.size() == 1 and b.units[0]["bonus"] > 0.0, "不同职业吸收后加属性")
	b.items.append("trick_cube")
	var grid1 := str(b.slot.grid)
	b.use_cube(0, 0)
	var grid2 := str(b.slot.grid)
	b.use_cube(0, 0)
	_check(grid2 != grid1 and str(b.slot.grid) == grid2 and b.cube_used, "魔方旋转 2×2，每波只能用一次")
	b.queue_free()

	print("== 自动对局")
	var wins := 0
	var seeds := [1, 2, 3, 4, 5, 6, 7, 8]
	var given := OS.get_cmdline_user_args()
	var demo_pace := given.size() > 0 and given[0] == "demo"
	if demo_pace:
		given = given.slice(1)
	if given.size() > 0:
		seeds = []
		for a in given:
			seeds.append(int(a))
	for seed_value in seeds:
		var res := await _auto_game(seed_value, demo_pace)
		print("  种子 %d：%s，过 %d 波，用时 %.0f 秒，旋转 %d，吸收 %d，金币 %d" % [seed_value, "通关" if res["result"] == "win" else "失败", res["wins"], res["time"], res["spins"], res["absorbs"], res["gold"]])
		_check(res["cap_ok"], "单位不超过上限")
		_check(res["time"] < 900.0, "一局在 900 秒内结束")
		if res["result"] == "win":
			wins += 1
	print("  自动玩家通关 %d/%d" % [wins, seeds.size()])
	print("失败 %d 项" % fails)
	quit(1 if fails > 0 else 0)


func _auto_game(seed_value: int, demo_pace: bool = false) -> Dictionary:
	var b: Control = load("res://scripts/game/battle.gd").new()
	b.seed_value = seed_value
	b.auto = true
	b.speed = 3
	b.time_scale = 8.0
	if demo_pace:
		b.set_demo_pace(1)
		b.wave_started.connect(func(w: int): b.set_demo_pace(w))
	root.add_child(b)
	var cap_ok := true
	var frames := 0
	var done := {}
	b.finished.connect(func(result: String, stats: Dictionary): done["result"] = result; done["stats"] = stats)
	while not b.is_over() and frames < 400000:
		await process_frame
		frames += 1
		if b.units.size() > b.unit_cap():
			cap_ok = false
	var out := {"result": done.get("result", "timeout"), "wins": int(done.get("stats", {}).get("wins", 0)), "spins": int(done.get("stats", {}).get("spins", 0)), "absorbs": int(done.get("stats", {}).get("absorbs", 0)), "gold": int(done.get("stats", {}).get("gold", 0)), "time": b.t, "cap_ok": cap_ok}
	b.queue_free()
	return out
