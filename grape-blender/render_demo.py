# -*- coding: utf-8 -*-
"""
渲染演示视频的各段画面（每段一串 PNG，可断点续渲）。

用法：
  blender -b grape.blend -P render_demo.py -- <输出目录> [段名 ...]

段名：cup1 cup2 cup3 cup4 arr1 arr2 arr3 sim stem1 stem2 stage final
不带段名时全部渲染。过程段用 EEVEE 黏土材质，成片段用 Cycles（Metal GPU）。
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0])
ONLY = set(argv[1:])
W, H = 1280, 720

# 每段的帧数（30 fps）；标题卡和字幕由 compose_video.py 合成时再加
SHOTS = [("cup1", 90), ("cup2", 90), ("cup3", 90), ("cup4", 90),
         ("arr1", 90), ("arr2", 90), ("arr3", 90),
         ("sim", 270), ("stem1", 120), ("stem2", 120), ("stage", 105), ("final", 480)]
SIM_DROP_FRAMES = 150        # sim 段里前 150 帧播放下落过程，其余停在选中的一帧
FINAL_SAMPLES = 20

scene = bpy.context.scene
grapes = sorted([o for o in bpy.data.objects if o.name.startswith("葡萄")], key=lambda o: o.name)
cup = bpy.data.objects["杯托"]
stem = bpy.data.objects["枝干"]
backdrop = bpy.data.objects["背景"]
stage = {n: bpy.data.objects[n] for n in ("杯托_1_立方体", "杯托_2_收底挤出", "杯托_3_删顶面",
                                         "阵列_1", "阵列_2", "阵列_3")}
PICK = scene.frame_end
cam = scene.camera
key_light = bpy.data.objects["主光"]
final_world = scene.world
final_mats = {o.name: o.data.materials[0] for o in grapes + [stem, backdrop]}
for o in stage.values():
    o.hide_render = True
    o.hide_viewport = False
cup.hide_render = True
cup.hide_viewport = False
backdrop.hide_render = True
stem.hide_render = True
for o in grapes:
    o.hide_render = True


# ---------------------------------------------------------------- 几何
def mesh_center(o):
    vs = o.data.vertices
    c = Vector()
    for v in vs:
        c += v.co
    return o.matrix_world @ (c / len(vs))


scene.frame_set(PICK)
centers = [mesh_center(o) for o in grapes]
rz = max(v.co.z for v in grapes[0].data.vertices) - min(v.co.z for v in grapes[0].data.vertices)
rz /= 2
z_bottom = min(c.z for c in centers) - rz
z_top = max(c.z for c in centers) + rz
z_tip = max(v.co.z for v in stem.data.vertices)


# ---------------------------------------------------------------- 材质与灯光
def principled(mat):
    return [n for n in mat.node_tree.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled"][0]


def make_mat(name, color, roughness=0.55, alpha=1.0, emission=0.0):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    b = principled(m)
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = roughness
    b.inputs["Alpha"].default_value = alpha
    if emission:
        b.inputs["Emission Color"].default_value = color
        b.inputs["Emission Strength"].default_value = emission
    if alpha < 1.0:
        try:
            m.surface_render_method = "BLENDED"      # 半透明，像教程里的透视模式
        except Exception:
            pass
    return m


CLAY = make_mat("过程_黏土", (0.6, 0.6, 0.6, 1))
CLAY_CUP = make_mat("过程_杯托", (0.62, 0.68, 0.78, 1), alpha=0.38)
CLAY_STAGE = make_mat("过程_阶段", (0.6, 0.6, 0.6, 1))
LINE = make_mat("过程_枝线", (0.9, 0.9, 0.9, 1), emission=1.2)
DOT = make_mat("过程_顶点", (1.0, 0.55, 0.1, 1), emission=2.5)


def set_mat(o, m):
    o.data.materials.clear()
    o.data.materials.append(m)


def make_process_world():
    w = bpy.data.worlds.new("过程环境")
    if not w.use_nodes:
        w.use_nodes = True
    bg = [n for n in w.node_tree.nodes if n.bl_idname == "ShaderNodeBackground"][0]
    bg.inputs["Color"].default_value = (0.047, 0.047, 0.05, 1)     # 接近 Blender 视口的深灰背景
    bg.inputs["Strength"].default_value = 1.0
    lights = []
    for name, energy, rot in (("过程主光", 1.8, (52, 0, -32)), ("过程辅光", 0.5, (60, 0, 140))):
        ld = bpy.data.lights.new(name, "SUN")
        ld.energy = energy
        ld.angle = math.radians(12)
        lo = bpy.data.objects.new(name, ld)
        lo.rotation_euler = [math.radians(a) for a in rot]
        scene.collection.objects.link(lo)
        lights.append(lo)
    return w, lights


PROCESS_WORLD, PROCESS_LIGHTS = make_process_world()


def make_skeleton():
    """教程里枝干是一串顶点：画成细线加小圆点。"""
    me = stem.data
    cu = bpy.data.curves.new("枝干骨架", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.011
    cu.bevel_resolution = 2
    for e in me.edges:
        sp = cu.splines.new("POLY")
        sp.points.add(1)
        a, b = (me.vertices[i].co for i in e.vertices)
        sp.points[0].co = (a.x, a.y, a.z, 1)
        sp.points[1].co = (b.x, b.y, b.z, 1)
    line = bpy.data.objects.new("枝干骨架", cu)
    scene.collection.objects.link(line)
    set_mat(line, LINE)
    bm = bmesh.new()
    for v in me.vertices:
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.034, matrix=Matrix.Translation(v.co))
    dots_me = bpy.data.meshes.new("枝干顶点")
    bm.to_mesh(dots_me)
    bm.free()
    dots = bpy.data.objects.new("枝干顶点", dots_me)
    scene.collection.objects.link(dots)
    set_mat(dots, DOT)
    return line, dots


SKELETON = make_skeleton()


# ---------------------------------------------------------------- 渲染辅助
def place_camera(target, dist, az_deg, el_deg, lens):
    az, el = math.radians(az_deg), math.radians(el_deg)
    pos = Vector(target) + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el),
                                   math.sin(el))) * dist
    cam.location = pos
    cam.rotation_euler = (Vector(target) - pos).to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = lens
    cam.data.type = "PERSP"


def lerp(a, b, t):
    return a + (b - a) * t


def smooth(t):
    return t * t * (3 - 2 * t)


def render_shot(name, n, per_frame):
    if ONLY and name not in ONLY:
        return
    n = max(2, min(n, int(os.environ.get("DEMO_LIMIT", "0")) or n))   # 试渲用：每段只渲几帧
    d = os.path.join(OUT, name)
    os.makedirs(d, exist_ok=True)
    for i in range(n):
        path = os.path.join(d, "%04d.png" % i)
        if os.path.exists(path):
            continue
        per_frame(i, n)
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)
    print("[demo] %s 完成" % name)


def use_process_look():
    scene.render.engine = "BLENDER_EEVEE"
    scene.eevee.taa_render_samples = 16
    scene.view_settings.view_transform = "Standard"
    scene.world = PROCESS_WORLD
    key_light.hide_render = True
    for lo in PROCESS_LIGHTS:
        lo.hide_render = False
    scene.render.resolution_x, scene.render.resolution_y = W, H
    scene.render.resolution_percentage = 100


def use_final_look():
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == "METAL")
    scene.cycles.device = "GPU"                                  # Metal GPU 比 CPU 快约 4 倍
    scene.cycles.samples = FINAL_SAMPLES
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.08
    scene.cycles.max_bounces = 6
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 6
    scene.cycles.use_denoising = True
    scene.render.use_persistent_data = True
    scene.view_settings.view_transform = "Filmic"
    scene.world = final_world
    key_light.hide_render = False
    for lo in PROCESS_LIGHTS:
        lo.hide_render = True
    scene.render.resolution_x, scene.render.resolution_y = W, H
    scene.render.resolution_percentage = 100


def show(objs):
    for o in bpy.data.objects:
        if o.type in ("MESH", "CURVE"):
            o.hide_render = True
    for o in objs:
        o.hide_render = False


def clay_all():
    for o in grapes:
        set_mat(o, CLAY)
    set_mat(stem, CLAY)
    set_mat(backdrop, CLAY)
    set_mat(cup, CLAY_CUP)
    for o in stage.values():
        set_mat(o, CLAY_STAGE)


clay_all()
use_process_look()
os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "pick.txt"), "w") as fh:      # 合成字幕要用「满意的一帧」是第几帧
    fh.write(str(PICK))

# ---------------------------------------------------------------- 1 杯托的四个阶段
for idx, name in enumerate(("杯托_1_立方体", "杯托_2_收底挤出", "杯托_3_删顶面", "杯托")):
    obj = cup if name == "杯托" else stage[name]
    el = 20 if idx < 2 else 34                      # 后两步把视角抬高，看得见杯口
    render_shot("cup%d" % (idx + 1), SHOTS[idx][1],
                lambda i, n, obj=obj, el=el: (show([obj]), set_mat(cup, CLAY_STAGE),
                                              place_camera((0, 0, 0.15), 8.5, lerp(-28, -8, i / (n - 1)), el, 50)))

# ---------------------------------------------------------------- 2 阵列的三个阶段
for idx, name in enumerate(("阵列_1", "阵列_2", "阵列_3")):
    obj = stage[name]
    render_shot("arr%d" % (idx + 1), SHOTS[4 + idx][1],
                lambda i, n, obj=obj: (show([cup, obj]), set_mat(cup, CLAY_STAGE),
                                       place_camera((0, 0, 1.75), 14.0, lerp(-30, -10, i / (n - 1)), 30, 50)))

# ---------------------------------------------------------------- 3 刚体模拟
def sim_frame(i, n):
    show([cup] + grapes)
    set_mat(cup, CLAY_CUP)                                     # 杯托半透明，看得见里面的葡萄
    if i < SIM_DROP_FRAMES:
        s = 1 + (PICK - 1) * i / (SIM_DROP_FRAMES - 1)       # 放慢到约一半速度
        scene.frame_set(int(s), subframe=s - int(s))
    else:
        scene.frame_set(PICK)
    place_camera((0, 0, 1.15), 13.5, lerp(-22, -6, i / (n - 1)), 18, 50)


render_shot("sim", SHOTS[7][1], sim_frame)
scene.frame_set(PICK)

# ---------------------------------------------------------------- 4 枝干
def stem_cam(i, n):
    place_camera((0, 0, z_top - 0.3), 8.0, lerp(-18, -2, i / (n - 1)), 8, 50)


render_shot("stem1", SHOTS[8][1], lambda i, n: (show(grapes + list(SKELETON)), stem_cam(i, n)))
render_shot("stem2", SHOTS[9][1], lambda i, n: (show(grapes + [stem]), stem_cam(i, n)))

# ---------------------------------------------------------------- 5 背景 + 黏土整体
def stage_frame(i, n):
    show(grapes + [stem, backdrop])
    d = lerp(13.5, 12.0, smooth(i / (n - 1)))
    place_camera((0, 0, (z_bottom + z_tip) / 2), d, 0, 1.5, 85)


render_shot("stage", SHOTS[10][1], stage_frame)

# ---------------------------------------------------------------- 6 成片（Cycles）
for o in grapes + [stem, backdrop]:
    set_mat(o, final_mats[o.name])
use_final_look()
SUBJECT_H = z_tip - z_bottom
FINAL_DIST = SUBJECT_H * 1.18 / (2 * math.tan(math.atan((18 * H / W) / 85)))


def final_frame(i, n):
    show(grapes + [stem, backdrop])
    t = smooth(i / (n - 1))
    place_camera((0, 0, (z_bottom + z_tip) / 2), lerp(FINAL_DIST * 1.06, FINAL_DIST, t),
                 lerp(-15, 15, t), 1.5, 85)


render_shot("final", SHOTS[11][1], final_frame)
print("[demo] 全部完成")
