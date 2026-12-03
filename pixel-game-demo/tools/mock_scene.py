#!/usr/bin/env python3
"""Compose a 1:1 mock scene from exported sheets, to judge scale against the 24 px grid."""
import json, sys, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FX = os.path.join(ROOT, "assets", "fx")
TILE = 24

def load(key):
    with open(os.path.join(FX, key + ".json")) as f:
        info = json.load(f)
    img = Image.open(os.path.join(FX, key + ".png")).convert("RGBA")
    return info, img

def frame(info, img, i):
    i = max(0, min(info["frames"] - 1, i))
    x = (i % info["cols"]) * info["w"]; y = (i // info["cols"]) * info["h"]
    return img.crop((x, y, x + info["w"], y + info["h"]))

def put(canvas, key, x, y, at=0.3, anchor=True, label=None):
    info, img = load(key)
    f = frame(info, img, int(info["frames"] * at) if isinstance(at, float) else at)
    px, py = info["pivot"]
    ox = int(x - (px if anchor else f.width // 2)); oy = int(y - (py if anchor else f.height // 2))
    canvas.alpha_composite(f, (max(0, ox), max(0, oy))) if ox >= 0 and oy >= 0 else None
    return info

def grid(w, h):
    bg = Image.new("RGBA", (w, h), (20, 32, 30, 255))
    d = ImageDraw.Draw(bg)
    for gx in range(0, w, TILE):
        d.line([(gx, 0), (gx, h)], fill=(28, 44, 40, 255))
    for gy in range(0, h, TILE):
        d.line([(0, gy), (w, gy)], fill=(28, 44, 40, 255))
    return bg

def scene(name, items, w=480, h=300, scale=3):
    c = grid(w, h)
    for it in items:
        key, x, y = it[0], it[1], it[2]
        at = it[3] if len(it) > 3 else 0.3
        put(c, key, x, y, at)
    out = os.path.join(ROOT, "build", name + ".png")
    c.resize((w * scale, h * scale), Image.NEAREST).save(out)
    print(out)

if __name__ == "__main__":
    which = sys.argv[1] if len(sys.argv) > 1 else "small"
    if which == "small":
        items = []
        xs = 30
        for k in ["e_slime", "e_ghost", "e_bat", "e_skull", "e_eyeball", "e_jelly", "e_wisp", "e_snake", "e_frog", "e_bird", "e_butterfly", "e_slime_fire", "e_slime_gold"]:
            items.append((k, xs, 40, 0.35)); xs += 34
        xs = 30
        for k in ["hit_spark", "hit_zap", "hit_blunt", "hit_bullet", "hit_crit", "d_poof", "ice_snow", "fire_ring"]:
            items.append((k, xs, 100, 0.2)); xs += 56
        items += [("fire_camp_l", 60, 190, 0.4), ("fire_torch", 110, 190, 0.4), ("arc_portal", 170, 190, 0.4), ("fire_brazier", 240, 190, 0.4)]
        items += [("e_slime", 300, 190, 0.3), ("st_burning", 300, 190, 0.4), ("e_ghost", 350, 190, 0.3), ("st_frozen", 350, 190, 0.4), ("e_slime_ice", 400, 190, 0.3), ("st_slowed", 400, 190, 0.4)]
        items += [("e_slime_shadow", 300, 250, 0.3), ("st_cursed", 300, 250, 0.4), ("e_frog", 350, 250, 0.3), ("st_stunned", 350, 250, 0.4), ("e_bat", 400, 250, 0.3), ("st_shocked", 400, 250, 0.4)]
        items += [("arc_rune", 60, 270, 0.4), ("holy_halo", 120, 270, 0.4), ("ln_spark", 170, 270, 0.4), ("ice_crystal", 220, 270, 0.4), ("pk_coin", 260, 270, 0.4), ("holy_blessing", 300, 270, 0.4), ("p_arrow", 400, 270, 0.4)]
        scene("mock_small", items)
    else:
        items = []
        xs = 40
        for k in ["ex_small_s", "ex_small", "ex_plasma", "ex_implosion", "ice_nova_s", "ice_nova_l"]:
            items.append((k, xs, 150, 0.25)); xs += 76
        items += [("fire_meteor", 120, 290, 0.55), ("ln_strike", 240, 290, 0.3), ("ex_dark", 340, 290, 0.3), ("arc_circle", 430, 290, 0.5)]
        scene("mock_big", items)
