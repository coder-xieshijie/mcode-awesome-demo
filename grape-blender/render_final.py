# -*- coding: utf-8 -*-
"""
渲染封面静帧 docs/final.png（竖版 1080×1920，Cycles）。

用法：
  blender -b grape.blend -P render_final.py
"""
import os

import bpy

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs", "final.png")
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 128
scene.cycles.use_denoising = True
scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
scene.render.resolution_percentage = 100
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print("[final] 已写出 " + OUT)
