"""渲染单帧。用法：

blender -b m4_city.blend -P render.py -- --frame 300 --res 1920x1080 --samples 312 --out docs/final.png
可选：--threshold 0.1  --no-comp（关掉合成器）  --hide 05_Atmosphere,06_Lights（按集合隐藏）
"""
import sys
import time

import bpy

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, default=None):
    return argv[argv.index(name) + 1] if name in argv else default


scene = bpy.context.scene
scene.frame_set(int(arg("--frame", "300")))
w, h = (int(v) for v in arg("--res", "1920x1080").split("x"))
scene.render.resolution_x, scene.render.resolution_y = w, h
scene.render.resolution_percentage = 100
scene.cycles.samples = int(arg("--samples", "312"))
scene.cycles.adaptive_threshold = float(arg("--threshold", "0.1"))
if "--no-comp" in argv:
    scene.render.use_compositing = False
hide = arg("--hide")
if hide:
    for name in hide.split(","):
        c = bpy.data.collections.get(name)
        if c:
            c.hide_render = True
scene.render.filepath = arg("--out", "//render.png")
t = time.time()
bpy.ops.render.render(write_still=True)
print("RENDER_SECONDS %.1f" % (time.time() - t))
