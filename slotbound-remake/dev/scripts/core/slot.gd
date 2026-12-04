class_name Slot
## 3×3 老虎机：符号权重、旋转、8 条连线、微调、2×2 旋转。

const LINES := [
	[0, 1, 2], [3, 4, 5], [6, 7, 8],
	[0, 3, 6], [1, 4, 7], [2, 5, 8],
	[0, 4, 8], [2, 4, 6],
]

var rng := RandomNumberGenerator.new()
var weights: Dictionary = {}
var grid: Array[String] = []
var golden := -1


func _init(seed_value: int = 0) -> void:
	if seed_value != 0:
		rng.seed = seed_value
	else:
		rng.randomize()
	weights = Data.BASE_WEIGHTS.duplicate()
	for i in 9:
		grid.append(Data.SYMBOLS[i % 6])


func spin() -> void:
	for i in 9:
		grid[i] = pick()
	golden = -1


func pick() -> String:
	var total := 0.0
	for k in weights:
		total += weights[k]
	var r := rng.randf() * total
	for k in weights:
		r -= weights[k]
		if r <= 0.0:
			return k
	return "sword"


## 整列下移一格，最后一格回到顶。
func nudge(col: int) -> void:
	var top := grid[col]
	var mid := grid[col + 3]
	var bot := grid[col + 6]
	grid[col + 3] = top
	grid[col + 6] = mid
	grid[col] = bot


## 以 (row, col) 为左上角的 2×2 区域顺时针转 90 度。
func rotate_block(row: int, col: int) -> void:
	var i := row * 3 + col
	var a := grid[i]
	var b := grid[i + 1]
	var c := grid[i + 3]
	var d := grid[i + 4]
	grid[i] = c
	grid[i + 1] = a
	grid[i + 4] = b
	grid[i + 3] = d


## 一条线上的符号；小丑算任意符号；全小丑返回 "joker"。
static func line_symbol(g: Array, cells: Array) -> String:
	var s := ""
	var jokers := 0
	for idx in cells:
		var v: String = g[idx]
		if v == "joker":
			jokers += 1
			continue
		if s == "":
			s = v
		elif s != v:
			return ""
	return s if s != "" else ("joker" if jokers == 3 else "")


## 判定当前盘面：lines 是中奖线，count 是各符号的中奖线数，jackpot 是 9 格全同。
func evaluate() -> Dictionary:
	var lines: Array[Dictionary] = []
	var count := {}
	for cells in LINES:
		var s := line_symbol(grid, cells)
		if s == "":
			continue
		if s == "joker":
			s = Data.SYMBOLS[rng.randi_range(0, 5)]
		lines.append({"cells": cells, "symbol": s})
		count[s] = count.get(s, 0) + 1
	var base := ""
	var same := true
	var jokers := 0
	for v in grid:
		if v == "joker":
			jokers += 1
			continue
		if base == "":
			base = v
		elif base != v:
			same = false
	return {"lines": lines, "count": count, "jackpot": same and base != "" or jokers == 9}


## 同一符号的中奖线数对应稀有度：1 条普通，2 条稀有，3 条及以上传说。
static func rarity_for(n: int) -> int:
	return clampi(n - 1, 0, 2)
