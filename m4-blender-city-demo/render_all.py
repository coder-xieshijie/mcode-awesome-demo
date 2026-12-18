"""一次跑完正式产物：主视觉、阶段图、细节机位、镜头推进动画。已存在的文件会跳过，可断点续跑。

blender -b m4_city.blend -P render_all.py -- --only hero,stages,details,anim
"""
import os
import sys
import time

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "src"))
from materials import principled  # noqa: E402
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ONLY = argv[argv.index("--only") + 1].split(",") if "--only" in argv else ["hero", "stages", "details", "anim"]
scene = bpy.context.scene
cols = {c.name: c for c in bpy.data.collections}
world_bg = scene.world.node_tree.nodes["Background"]


def render(path, res, samples, frame=300, threshold=0.1):
    if os.path.exists(path):
        print("SKIP", path)
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    scene.frame_set(frame)
    scene.render.resolution_x, scene.render.resolution_y = res
    scene.render.resolution_percentage = 100
    scene.cycles.samples = samples
    scene.cycles.adaptive_threshold = threshold
    scene.render.filepath = path
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print("RENDERED %s %.1fs" % (path, time.time() - t), flush=True)


def show(*names):
    for n, c in cols.items():
        c.hide_render = n not in names


def reset():
    show(*cols.keys())
    for ob in bpy.data.objects:
        ob.hide_render = False
    scene.view_layers[0].material_override = None
    scene.render.use_compositing = True
    world_bg.inputs[1].default_value = 0.1
    world_bg.inputs[0].default_value = (0.0, 0.165, 0.18, 1)


def hero():
    reset()
    render(os.path.join(HERE, "docs", "final.png"), (1920, 1080), 312)


def stages():
    clay = principled("clay", base=(0.8, 0.8, 0.8), rough=0.6)
    out = os.path.join(HERE, "docs", "stages")

    reset()
    show("01_City")
    scene.view_layers[0].material_override = clay
    world_bg.inputs[0].default_value = (0.6, 0.65, 0.7, 1)
    world_bg.inputs[1].default_value = 1.0
    scene.render.use_compositing = False
    render(os.path.join(out, "01_city_clay.png"), (1280, 720), 64)

    reset()
    show("01_City", "02_Floor", "06_Lights")
    for ob in cols["06_Lights"].objects:
        ob.hide_render = ob.name != "SlabLight"
    world_bg.inputs[1].default_value = 0.15
    scene.render.use_compositing = False
    render(os.path.join(out, "02_city_floor.png"), (1280, 720), 64)

    reset()
    show("01_City", "02_Floor", "03_EnergyDomain", "04_Assets", "06_Lights")
    for ob in cols["06_Lights"].objects:
        ob.hide_render = ob.name != "SlabLight"
    scene.render.use_compositing = False
    render(os.path.join(out, "03_domain_assets.png"), (1280, 720), 64)

    reset()
    show("01_City", "02_Floor", "03_EnergyDomain", "04_Assets", "05_Atmosphere", "06_Lights")
    scene.render.use_compositing = False
    render(os.path.join(out, "04_fog_lights.png"), (1280, 720), 64)

    reset()
    scene.render.use_compositing = False
    render(os.path.join(out, "05_before_comp.png"), (1280, 720), 64)

    reset()
    render(os.path.join(out, "06_final_comp.png"), (1280, 720), 64)


def details():
    reset()
    cam_data = bpy.data.cameras.new("DetailCam")
    cam = bpy.data.objects.new("DetailCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam_data.clip_end = 3000.0
    shots = {
        "top": ((0, -8, 300), (-2, -2, 0), 35.0),
        "cube": ((-34, -34, 50), (-9.55, 9.27, 40.0), 50.0),
        "figure": ((-16.5, -41.5, 43.6), (-10.5, 9.0, 39.5), 28.0),
        "mech": ((-20, -15, 40), (14, 4, 31), 35.0),
        "city": ((-78, -66, 34), (-8, 8, 36), 28.0),
    }
    for name, (pos, tgt, lens) in shots.items():
        cam.location = pos
        cam.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
        cam_data.lens = lens
        render(os.path.join(HERE, "docs", "details", "d_%s.png" % name), (1280, 720), 64)
    scene.camera = bpy.data.objects["Camera"]


def anim():
    reset()
    scene.render.use_persistent_data = True
    out = os.path.join(HERE, "docs", "frames")
    for f in range(1, 300, 2):
        render(os.path.join(out, "f_%04d.png" % f), (960, 540), 32, frame=f, threshold=0.1)


for part in ONLY:
    {"hero": hero, "stages": stages, "details": details, "anim": anim}[part]()
print("ALL_DONE", ONLY)
