extends Node
# Records and settings in user://emberline.json.

const PATH := "user://emberline.json"

var data: Dictionary = {}

func _ready() -> void:
	data = {"version": 1, "records": {}, "settings": {"sfx": 0.8, "music": 0.6, "shake": true, "fullscreen": false}, "runs": 0, "wins": 0}
	if FileAccess.file_exists(PATH):
		var j = JSON.parse_string(FileAccess.get_file_as_string(PATH))
		if j is Dictionary:
			for k in j:
				data[k] = j[k]
	Audio.sfx_volume = float(data.settings.sfx)
	Audio.music_volume = float(data.settings.music)

func save() -> void:
	var f := FileAccess.open(PATH, FileAccess.WRITE)
	if f != null:
		f.store_string(JSON.stringify(data, "\t"))

func setting(key: String, value = null):
	if value != null:
		data.settings[key] = value
		save()
	return data.settings.get(key)

func _key(map_id: String, diff: String) -> String:
	return map_id + "/" + diff

## stars: 0..3. Keeps the best result for a map and difficulty.
func record(map_id: String, diff: String, won: bool, wave: int, stars: int) -> void:
	data.runs = int(data.runs) + 1
	if won:
		data.wins = int(data.wins) + 1
	var k := _key(map_id, diff)
	var r: Dictionary = data.records.get(k, {"won": false, "wave": 0, "stars": 0})
	if won or not bool(r.won):
		r.wave = maxi(int(r.wave), wave) if not won else maxi(int(r.wave), wave)
	if won:
		r.won = true
		r.stars = maxi(int(r.stars), stars)
	data.records[k] = r
	save()

func best(map_id: String, diff: String) -> Dictionary:
	return data.records.get(_key(map_id, diff), {"won": false, "wave": 0, "stars": 0})
