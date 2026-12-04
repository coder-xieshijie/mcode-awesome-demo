#!/usr/bin/env python3
"""把调研缓存里用到的素材拷进 dev/assets，并生成符号图标、战场背景和 manifest.json。

缓存目录 research/raw/art/ 不入库，重跑前先按 research/art-assets.md 把包下齐。
用法：python3 slotbound-remake/dev/tools/prep_assets.py
"""
import glob
import json
import os
import shutil
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
DEV = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(DEV))
RAW = os.path.join(REPO, "slotbound-remake", "research", "raw", "art", "extracted")
NINJA = os.path.join(RAW, "ninja-adventure", "Ninja Adventure - Asset Pack")
DCSS = os.path.join(RAW, "crawl-2015")
OUT = os.path.join(DEV, "assets")


def need(path):
    if not os.path.exists(path):
        sys.exit("缺少素材：" + path + "（先按 research/art-assets.md 下载）")
    return path


def copy(src, rel):
    dst = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(need(src), dst)
    return dst


def size(path):
    with Image.open(path) as im:
        return im.size


def find_one(root, name):
    hits = sorted(glob.glob(os.path.join(root, "**", name), recursive=True))
    if not hits:
        sys.exit("找不到 " + name + " 于 " + root)
    return hits[0]


manifest = {"actors": {}, "monsters": {}, "bosses": {}, "fx": {}, "symbols": [], "items": [], "audio": {}}

# 己方单位：精灵表 64x112，4 个方向 x 7 行
ACTORS = {
    "warrior": "Knight",
    "archer": "Hunter",
    "mage": "NinjaMageBlack",
    "guardian": "KnightGold",
    "cavalry": "Samurai",
    "healer": "Monk",
}
for key, name in ACTORS.items():
    base = os.path.join(NINJA, "Actor", "Character", name)
    p = copy(os.path.join(base, "SpriteSheet.png"), "actors/%s.png" % key)
    copy(os.path.join(base, "Faceset.png"), "actors/%s_face.png" % key)
    copy(os.path.join(base, "SeparateAnim", "Attack.png"), "actors/%s_attack.png" % key)
    w, h = size(p)
    manifest["actors"][key] = {"file": "actors/%s.png" % key, "face": "actors/%s_face.png" % key, "w": w // 4, "h": h // 7, "cols": 4, "rows": 7, "src": name}

# 怪物：4x4 帧
MONSTERS = ["Slime", "Slime2", "Slime3", "Skull", "Cyclope", "BlueBat", "Mushroom", "Eye", "Larva", "Snake", "Dragon", "Bear", "Beast", "KappaGreen", "LanternGreen"]
for name in MONSTERS:
    base = os.path.join(NINJA, "Actor", "Monster", name)
    sheet = [f for f in glob.glob(os.path.join(base, "*.png")) if not f.endswith("Faceset.png")][0]
    key = name.lower()
    p = copy(sheet, "monsters/%s.png" % key)
    copy(os.path.join(base, "Faceset.png"), "monsters/%s_face.png" % key)
    w, h = size(p)
    manifest["monsters"][key] = {"file": "monsters/%s.png" % key, "face": "monsters/%s_face.png" % key, "w": w // 4, "h": h // 4, "cols": 4, "rows": 4, "src": name}

# Boss：待机帧横条
BOSSES = {
    "giantslime": ("GiantSlime", 5),
    "samurai": ("GiantRedSamurai", 12),
    "tengu": ("TenguRed", 6),
    "squid": ("SquidRed", 4),
    "cyclop": ("DemonCyclop", 5),
}
for key, (name, frames) in BOSSES.items():
    base = os.path.join(NINJA, "Actor", "Boss", name)
    p = copy(os.path.join(base, "Idle.png"), "bosses/%s.png" % key)
    copy(os.path.join(base, "Faceset.png"), "bosses/%s_face.png" % key)
    w, h = size(p)
    manifest["bosses"][key] = {"file": "bosses/%s.png" % key, "face": "bosses/%s_face.png" % key, "w": w // frames, "h": h, "cols": frames, "rows": 1, "src": name}

# 特效
FX = {
    "explosion": ("FX/Elemental/Explosion/SpriteSheet.png", 9),
    "aura": ("FX/Magic/Aura/SpriteSheet.png", 5),
    "circle": ("FX/Magic/Circle/SpriteSheetOrange.png", 4),
    "spark": ("FX/Magic/Spark/SpriteSheet.png", 9),
    "cut": ("FX/Attack/Cut/SpriteSheet.png", 4),
    "fireball": ("FX/Projectile/Fireball.png", 4),
    "energyball": ("FX/Projectile/EnergyBall.png", 4),
}
for key, (rel, frames) in FX.items():
    p = copy(os.path.join(NINJA, rel), "fx/%s.png" % key)
    w, h = size(p)
    manifest["fx"][key] = {"file": "fx/%s.png" % key, "w": w // frames, "h": h, "cols": frames, "rows": 1}
p = copy(os.path.join(NINJA, "FX/Projectile/Arrow.png"), "fx/arrow.png")
manifest["fx"]["arrow"] = {"file": "fx/arrow.png", "w": size(p)[0], "h": size(p)[1], "cols": 1, "rows": 1}

# 界面：Ninja 木质主题 + 0x72 的拉杆、按钮、心
UI = ["nine_path_panel.png", "nine_path_panel_3.png", "nine_path_bg_2.png", "button_normal.png", "button_hover.png", "button_pressed.png", "button_disabled.png", "inventory_cell.png", "tab_selected.png", "tab_unselected.png"]
for f in UI:
    copy(os.path.join(NINJA, "Ui", "Theme", "Theme Wood", f), "ui/" + f)
Z72 = os.path.join(RAW, "0x72", "0x72_DungeonTilesetII_v1.7", "frames")
for f in ["lever_left.png", "lever_right.png", "ui_heart_full.png"]:
    copy(os.path.join(Z72, f), "ui/z72_" + f)

# 道具、核心图标
ITEMS = {
    "hourglass": "Items/Object/Hourglass.png",
    "dice": "Items/Object/Dice 20.png",
    "gem": "Items/Resource/GemRed.png",
    "clover": "Items/Other/Clover.png",
    "moon": "Items/Other/Moon.png",
    "upgrade": "Items/Symbol/Upgrade.png",
    "alchemy": "Items/Magic/AlchemyCircle.png",
    "bargold": "Items/Resource/BarGold.png",
    "sun": "Items/Symbol/Sun.png",
    "vision": "Items/Symbol/Vision.png",
    "coin": "Items/Treasure/GoldCoin.png",
}
for key, rel in ITEMS.items():
    copy(os.path.join(NINJA, rel), "items/%s.png" % key)
    manifest["items"].append(key)

# 符号图标：32x32 一格
os.makedirs(os.path.join(OUT, "symbols"), exist_ok=True)
SYM = {
    "sword": find_one(os.path.join(DCSS, "item"), "long_sword1.png"),
    "bow": find_one(os.path.join(DCSS, "item"), "longbow1.png"),
    "wand": find_one(os.path.join(DCSS, "item"), "staff00.png"),
    "shield": find_one(os.path.join(DCSS, "item"), "shield1.png"),
    "hat": find_one(os.path.join(DCSS, "item"), "hat1.png"),
}
for key, src in SYM.items():
    im = Image.open(src).convert("RGBA")
    canvas = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    canvas.alpha_composite(im, ((32 - im.width) // 2, (32 - im.height) // 2))
    canvas.save(os.path.join(OUT, "symbols", key + ".png"))

# 马：取 Ninja 马侧视图的头部，放大 2 倍
horse = Image.open(need(os.path.join(NINJA, "Actor", "Animal", "Horse", "SpriteSheetBrownSide.png"))).convert("RGBA")
head = horse.crop((11, 0, 23, 16)).resize((24, 32), Image.NEAREST)
canvas = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
canvas.alpha_composite(head, (4, 0))
canvas.save(os.path.join(OUT, "symbols", "horse.png"))

# 小丑：自绘的四角星
canvas = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
d = ImageDraw.Draw(canvas)
pts = []
for i in range(8):
    ang = -3.14159265 / 2 + i * 3.14159265 / 4
    r = 14 if i % 2 == 0 else 6
    pts.append((16 + r * __import__("math").cos(ang), 16 + r * __import__("math").sin(ang)))
d.polygon(pts, fill=(250, 205, 60, 255), outline=(40, 28, 20, 255))
d.ellipse((12, 12, 20, 20), fill=(230, 70, 70, 255), outline=(40, 28, 20, 255))
canvas.save(os.path.join(OUT, "symbols", "joker.png"))
manifest["symbols"] = ["sword", "bow", "wand", "shield", "horse", "hat", "joker"]

# 战场背景：草地 + 中间土路 + 上下边缘的树石花草
W, H = 344, 190
field = Image.open(need(os.path.join(NINJA, "Backgrounds", "Tilesets", "TilesetField.png"))).convert("RGBA")
nature = Image.open(need(os.path.join(NINJA, "Backgrounds", "Tilesets", "TilesetNature.png"))).convert("RGBA")
grass = field.crop((16, 112, 32, 128))
sand = field.crop((16, 16, 32, 32))
bg = Image.new("RGBA", (W, H), (0, 0, 0, 255))
for y in range(0, H, 16):
    for x in range(0, W, 16):
        t = sand if 72 <= y < 120 else grass
        bg.alpha_composite(t, (x, y))
# 土路边缘用深一号的沙子压一条阴影
dark = Image.new("RGBA", (W, 2), (90, 60, 30, 110))
bg.alpha_composite(dark, (0, 70))
bg.alpha_composite(dark, (0, 120))
DECO = [
    (0, 0, 48, 32, 0, -6), (16, 0, 32, 32, 56, -4), (48, 0, 48, 32, 100, -8), (0, 0, 48, 32, 160, -6),
    (272, 0, 16, 32, 214, -4), (16, 0, 32, 32, 240, -6), (0, 0, 48, 32, 284, -8),
    (0, 160, 16, 16, 20, 150), (16, 160, 16, 16, 60, 160), (0, 176, 16, 16, 44, 170), (32, 160, 16, 16, 96, 152),
    (256, 176, 48, 32, 150, 150), (288, 208, 16, 16, 206, 166), (256, 224, 48, 32, 270, 150),
    (0, 160, 16, 16, 120, 168), (16, 160, 16, 16, 320, 160), (0, 176, 16, 16, 230, 172), (32, 160, 16, 16, 16, 126),
]
for (sx, sy, sw, sh, dx, dy) in DECO:
    bg.alpha_composite(nature.crop((sx, sy, sx + sw, sy + sh)), (dx, dy))
bg.convert("RGB").save(os.path.join(OUT, "bg", "field.png")) if os.path.isdir(os.path.join(OUT, "bg")) else (os.makedirs(os.path.join(OUT, "bg")), bg.convert("RGB").save(os.path.join(OUT, "bg", "field.png")))

# 音频
MUSIC = {"title": "5 - Peaceful.ogg", "battle": "17 - Fight.ogg", "boss": "28 - Tension.ogg", "victory": "20 - Good Time.ogg"}
for key, f in MUSIC.items():
    copy(os.path.join(NINJA, "Audio", "Musics", f), "audio/music/%s.ogg" % key)
SFX = {
    "accept": "Menu/Accept.wav", "cancel": "Menu/Cancel.wav", "bonus": "Bonus/Bonus.wav",
    "explosion": "Elemental/Explosion.wav", "fireball": "Elemental/Fireball.wav",
    "hit2": "Hit & Impact/Hit3.wav", "impact": "Hit & Impact/Impact.wav",
    "magic": "Magic & Skill/Magic1.wav", "heal": "Magic & Skill/Heal.wav",
    "slash": "Whoosh & Slash/Slash.wav", "whoosh": "Whoosh & Slash/Whoosh.wav",
    "launch": "Whoosh & Slash/Launch.wav", "sword": "Whoosh & Slash/Sword2.wav", "alert": "Alert/Alert.wav",
}
for key, rel in SFX.items():
    copy(os.path.join(NINJA, "Audio", "Sounds", rel), "audio/sfx/%s.wav" % key)
KEN = os.path.join(RAW, "kenney_interface-sounds", "Audio")
for f in ["click_001.ogg"]:
    src = os.path.join(KEN, f)
    if os.path.exists(src):
        copy(src, "audio/ui/" + f.replace("_001", ""))
manifest["audio"] = {"music": sorted(MUSIC), "sfx": sorted(SFX)}

# 字体：仓里余烬防线用的 Fusion Pixel 12px（OFL）
copy(os.path.join(REPO, "pixel-game-demo", "assets", "fonts", "fusion-pixel-12px-proportional-zh_hans.ttf"), "fonts/fusion-pixel-12px.ttf")
copy(os.path.join(REPO, "pixel-game-demo", "assets", "fonts", "OFL.txt"), "fonts/OFL.txt")

# 许可文件
copy(os.path.join(NINJA, "LICENSE.txt"), "licenses/ninja-adventure/LICENSE.txt")
copy(os.path.join(NINJA, "README.md"), "licenses/ninja-adventure/README.md")
copy(os.path.join(RAW, "kenney_interface-sounds", "License.txt"), "licenses/kenney/License.txt")
copy(os.path.join(DCSS, "README.md"), "licenses/dcss/README.md")
copy(os.path.join(DCSS, "ARTISTS.md"), "licenses/dcss/ARTISTS.md")
copy(os.path.join(DCSS, "TILES_UNDER_UNKNOWN_LICENSE.md"), "licenses/dcss/TILES_UNDER_UNKNOWN_LICENSE.md")
lic10 = os.path.join(RAW, "dcss", "crawl-tiles Oct-5-2010", "LICENSE.txt")
if os.path.exists(lic10):
    copy(lic10, "licenses/dcss/LICENSE.txt")
os.makedirs(os.path.join(OUT, "licenses", "0x72"), exist_ok=True)
with open(os.path.join(OUT, "licenses", "0x72", "NOTICE.md"), "w", encoding="utf-8") as f:
    f.write("# 0x72 DungeonTileset II v1.7\n\n来源：https://0x72.itch.io/dungeontileset-ii\n\n素材许可为 CC0（见该页面）。压缩包里没有许可文件，这里只记来源。\n")

with open(os.path.join(OUT, "manifest.json"), "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=1)

total = 0
for root, _, files in os.walk(OUT):
    for fn in files:
        total += os.path.getsize(os.path.join(root, fn))
print("assets written:", OUT)
print("files:", sum(len(fs) for _, _, fs in os.walk(OUT)), "size: %.1f MB" % (total / 1048576))
for k in ["actors", "monsters", "bosses", "fx"]:
    print(k, len(manifest[k]))
