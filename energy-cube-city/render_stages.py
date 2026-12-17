# -*- coding: utf-8 -*-
"""
渲染演示视频用的五个阶段定帧（1280x720，16 采样）。

用法：
    blender -b energy_cube_city.blend -P render_stages.py

产物（docs/stages/）：
    01_city_clay.png      城市搭建：几何节点实例化楼群（白膜）
    02_city_floor.png     地板材质 + 城市夜景窗格材质
    03_domain_assets.png  方块领域（三层方块、光环、基座）+ 资产布局
    04_fog.png            体积雾（未开后期合成）
    05_final_comp.png     场景打光 + 后期合成（辉光、色散）
"""
import os
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "docs", "stages")
os.makedirs(OUT, exist_ok=True)

sc = bpy.context.scene
sc.render.resolution_x = 1280
sc.render.resolution_y = 720
sc.render.resolution_percentage = 100
sc.cycles.samples = 16
sc.cycles.use_denoising = True
sc.cycles.use_adaptive_sampling = True
sc.cycles.adaptive_threshold = 0.03
sc.frame_set(150)

ALL_COLLS = [c for c in bpy.data.collections]
TEXTURES = ["01_City", "02_Floor", "03_EnergyDomain", "04_Assets", "05_Fog", "06_Lights", "07_Camera"]


def show_only(names):
    for c in ALL_COLLS:
        c.hide_render = c.name not in names


def render(name):
    sc.render.filepath = os.path.join(OUT, name)
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print("STAGE_DONE", name, round(time.time() - t, 1), flush=True)


vl = bpy.context.view_layer

# --- 01 城市白膜 ---
show_only(["01_City"])
for o in bpy.data.objects:
    if o.type == "MESH":
        pass
clay = bpy.data.materials.new("STAGE_Clay")
clay.use_nodes = True
bsdf = clay.node_tree.nodes.get("Principled BSDF")
if bsdf is None:
    bsdf = [n for n in clay.node_tree.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled"][0]
bsdf.inputs["Base Color"].default_value = (0.42, 0.46, 0.52, 1)
bsdf.inputs["Roughness"].default_value = 0.55
vl.material_override = clay

# 临时太阳光与浅色天空
sun_data = bpy.data.lights.new("STAGE_Sun", type="SUN")
sun_data.energy = 3.2
sun_data.angle = 0.2
sun_obj = bpy.data.objects.new("STAGE_Sun", sun_data)
sc.collection.objects.link(sun_obj)
sun_obj.rotation_euler = (0.95, 0.15, -0.75)

world = sc.world
orig_world_bg = None
if world and world.use_nodes:
    bg = world.node_tree.nodes.get("Background")
    if bg:
        orig_world_bg = tuple(bg.inputs["Color"].default_value)
        orig_world_strength = bg.inputs["Strength"].default_value
        bg.inputs["Color"].default_value = (0.035, 0.045, 0.07, 1)
        bg.inputs["Strength"].default_value = 0.9

sc.render.use_compositing = False
render("01_city_clay.png")

# 复原白膜设置
vl.material_override = None
bpy.data.objects.remove(sun_obj, do_unlink=True)
if world and world.use_nodes and orig_world_bg is not None:
    bg.inputs["Color"].default_value = orig_world_bg
    bg.inputs["Strength"].default_value = orig_world_strength

# --- 02 城市 + 地板 ---
show_only(["01_City", "02_Floor", "06_Lights"])
sc.render.use_compositing = False
render("02_city_floor.png")

# --- 03 方块领域 + 资产 ---
show_only(["01_City", "02_Floor", "03_EnergyDomain", "04_Assets", "06_Lights"])
render("03_domain_assets.png")

# --- 04 体积雾 ---
show_only(["01_City", "02_Floor", "03_EnergyDomain", "04_Assets", "05_Fog", "06_Lights"])
render("04_fog.png")

# --- 05 打光 + 后期合成 ---
show_only(["01_City", "02_Floor", "03_EnergyDomain", "04_Assets", "05_Fog", "06_Lights", "07_Camera"])
sc.render.use_compositing = True
render("05_final_comp.png")
print("STAGES_ALL_DONE")
