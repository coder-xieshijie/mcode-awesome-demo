# Headless balance / robustness run: an auto-player plays every map and difficulty with the real sim.
#   godot --headless --path . --script res://tests/sim_test.gd -- [--waves N] [--seed N] [--map id] [--diff name] [--quiet]
extends SceneTree

const Sim = preload("res://scripts/core/sim.gd")
const AutoPlayer = preload("res://scripts/core/autoplayer.gd")

var verbose := true

func _init() -> void:
	var args := OS.get_cmdline_user_args()
	var max_waves := 20
	var seed_value := 12345
	var only_map := ""
	var only_diff := ""
	for a in args:
		if a.begins_with("--waves="):
			max_waves = int(a.substr(8))
		elif a.begins_with("--seed="):
			seed_value = int(a.substr(7))
		elif a.begins_with("--map="):
			only_map = a.substr(6)
		elif a.begins_with("--diff="):
			only_diff = a.substr(7)
		elif a == "--quiet":
			verbose = false
	var maps = JSON.parse_string(FileAccess.get_file_as_string("res://data/maps.gen.json"))
	var t0 := Time.get_ticks_msec()
	var results: Array = []
	for m in maps.maps:
		if only_map != "" and m.id != only_map:
			continue
		for d in ["easy", "normal", "hard"]:
			if only_diff != "" and d != only_diff:
				continue
			results.append(play(m, d, seed_value, max_waves))
	print("\n=== summary (seed %d) ===" % seed_value)
	for r in results:
		print("%-8s %-7s %-8s waves %2d  flame %2d/%2d  kills %4d  leaks %3d  gold %5d  towers %2d  (%.1fs sim, %.2fs real)" % [
			r.map, r.diff, r.result, r.wave, r.flame, r.flame_max, r.kills, r.leaks, r.gold, r.towers, r.time, r.real])
	print("total %.2fs" % ((Time.get_ticks_msec() - t0) / 1000.0))
	quit()

func play(m: Dictionary, d: String, seed_value: int, max_waves: int) -> Dictionary:
	var sim := Sim.new()
	sim.setup(m, d, seed_value)
	var ai := AutoPlayer.new(sim)
	var log: Array = []
	var seen_wave := 0
	var guard := 0
	var real0 := Time.get_ticks_usec() / 1000000.0
	while sim.state != "lost" and sim.state != "won" and (sim.wave < max_waves or sim.state == "wave") and guard < 400000:
		guard += 1
		ai.act()
		if sim.wave != seen_wave:
			seen_wave = sim.wave
			log.append(sim.flame)
		sim.step(1.0 / 30.0)
		sim.events.clear()
	var res := "won" if sim.state == "won" else ("lost" if sim.state == "lost" else "timeout")
	if verbose:
		print("%s/%s: %s at wave %d, flame %d/%d, kills %d, leaks %d, gold %d, towers %d" % [m.id, d, res, sim.wave, sim.flame, sim.flame_max, sim.stats.kills, sim.stats.leaks, sim.gold, sim.towers.size()])
		print("   per wave flame: ", log)
	return {"map": m.id, "diff": d, "result": res, "wave": sim.wave, "flame": sim.flame, "flame_max": sim.flame_max,
		"kills": sim.stats.kills, "leaks": sim.stats.leaks, "gold": sim.gold, "towers": sim.towers.size(), "time": sim.time,
		"real": Time.get_ticks_usec() / 1000000.0 - real0, "log": log}
