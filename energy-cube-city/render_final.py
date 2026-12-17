# -*- coding: utf-8 -*-
"""
渲染正式产物。

用法：
    blender -b energy_cube_city.blend -P render_final.py -- still
    blender -b energy_cube_city.blend -P render_final.py -- anim

产物：
    docs/final.png              1920x1080 主视觉（第 150 帧）
    docs/frames/anim_####.png   960x540 镜头推进动画（第 96-167 帧，共 72 帧，24 fps 3 秒）
"""
import os
import sys
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, "docs")
FRAMES = os.path.join(DOCS, "frames")

args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["still"]
sc = bpy.context.scene
sc.cycles.use_denoising = True
sc.cycles.use_adaptive_sampling = True

if "still" in args:
    os.makedirs(DOCS, exist_ok=True)
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080
    sc.render.resolution_percentage = 100
    sc.cycles.samples = 48
    sc.cycles.adaptive_threshold = 0.02
    sc.frame_set(150)
    sc.render.filepath = os.path.join(DOCS, "final.png")
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print("STILL_DONE", round(time.time() - t, 1))

if "anim" in args:
    os.makedirs(FRAMES, exist_ok=True)
    sc.render.resolution_x = 960
    sc.render.resolution_y = 540
    sc.render.resolution_percentage = 100
    sc.cycles.samples = 14
    sc.cycles.adaptive_threshold = 0.03
    sc.render.use_persistent_data = True
    t0 = time.time()
    for i, f in enumerate(range(96, 168)):
        sc.frame_set(f)
        sc.render.filepath = os.path.join(FRAMES, "anim_%04d.png" % i)
        bpy.ops.render.render(write_still=True)
        if i % 8 == 0:
            print("ANIM_PROGRESS", i, "/ 72 elapsed", round(time.time() - t0, 1), flush=True)
    print("ANIM_DONE", round(time.time() - t0, 1))
