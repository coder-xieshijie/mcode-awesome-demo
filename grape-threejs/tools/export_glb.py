# -*- coding: utf-8 -*-
"""
给 three.js 用：给葡萄和枝干展 UV，把程序化材质烘焙成贴图，导出 glb（含下落动画）。

用法：
  blender -b assets/grape.blend -P tools/export_glb.py

输出：
  assets/grape.glb          54 颗葡萄、枝干、背景、杯托，带第 1–88 帧的下落动画
  assets/sunset.hdr         环境光（Blender 自带的 sunset.exr 转成 Radiance HDR）
  assets/grape_color_soft.png  模糊过的葡萄基础色，给 three.js 的次表面散射项用
  assets/textures/*.png     烘焙出的贴图（glb 里也内嵌了一份）
"""
import math
import os

import bpy
import numpy as np
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(HERE), "assets")
TEX = os.path.join(ASSETS, "textures")
os.makedirs(TEX, exist_ok=True)

ATLAS_COLS, ATLAS_ROWS, TILE = 8, 7, 512      # 54 颗葡萄，每颗一块 512×512 的图块
INSET = 0.04                                   # 图块四周留的边
STEM_SIZE = 1024

scene = bpy.context.scene
grapes = sorted([o for o in bpy.data.objects if o.name.startswith("葡萄")], key=lambda o: o.name)
stem = bpy.data.objects["枝干"]
backdrop = bpy.data.objects["背景"]
cup = bpy.data.objects["杯托"]


def log(msg):
    print("[export] " + msg)


def select_only(objs, active=None):
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active or objs[0]


def principled(mat):
    return [n for n in mat.node_tree.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled"][0]


def sock(sockets, identifier):
    """按 identifier 取插槽（Mix 节点的输出都叫 Result，只能按 identifier 区分）。"""
    for s in sockets:
        if s.identifier == identifier:
            return s
    raise KeyError(identifier)


# ---------------------------------------------------------------- 1 葡萄展 UV（经纬度，每颗一块图块）
def lonlat_uvs(me):
    """按经纬度给每个面角算 0–1 的 UV，处理经度接缝和两极。"""
    center = Vector()
    for v in me.vertices:
        center += v.co
    center /= len(me.vertices)
    out = []
    for poly in me.polygons:
        dirs = [(me.vertices[vi].co - center).normalized() for vi in poly.vertices]
        lons = [math.atan2(d.y, d.x) for d in dirs]
        lats = [math.asin(max(-1.0, min(1.0, d.z))) for d in dirs]
        # 极点没有经度：先只看其余顶点做跨 ±180° 的修正，再把极点放在它们中间
        pole = [i for i, d in enumerate(dirs) if abs(d.z) > 0.9999]
        rest = [i for i in range(len(lons)) if i not in pole]
        if len(rest) >= 2 and max(lons[i] for i in rest) - min(lons[i] for i in rest) > math.pi:
            for i in rest:
                if lons[i] < 0:
                    lons[i] += 2 * math.pi
        for i in pole:
            lons[i] = sum(lons[j] for j in rest) / len(rest)
        out.append([((l + math.pi) / (2 * math.pi), (la + math.pi / 2) / math.pi) for l, la in zip(lons, lats)])
    return out


def set_atlas_uv(obj, index):
    me = obj.data
    uv = me.uv_layers.get("atlas") or me.uv_layers.new(name="atlas")
    col, row = index % ATLAS_COLS, index // ATLAS_COLS
    for poly, fuv in zip(me.polygons, lonlat_uvs(me)):
        for li, (u, v) in zip(poly.loop_indices, fuv):
            uv.data[li].uv = ((col + INSET + u * (1 - 2 * INSET)) / ATLAS_COLS,
                              (row + INSET + v * (1 - 2 * INSET)) / ATLAS_ROWS)


scene.frame_set(1)                                         # 第 1 帧所有葡萄都还在原位，局部坐标即世界坐标
for i, o in enumerate(grapes):
    set_atlas_uv(o, i)
log("葡萄 UV 完成")

# 复制一份并合并成一个物体来烘焙（合并后局部坐标不变，程序化纹理算出来的结果和原来一样）
dups = []
for o in grapes:
    d = o.copy()
    d.data = o.data.copy()
    scene.collection.objects.link(d)
    dups.append(d)
select_only(dups, dups[0])
bpy.ops.object.join()
bake_obj = bpy.context.view_layer.objects.active
bake_obj.name = "葡萄_烘焙"

# ---------------------------------------------------------------- 2 烘焙
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 4
scene.cycles.use_denoising = False


def new_image(name, w, h, colorspace):
    img = bpy.data.images.new(name, w, h, alpha=False)
    img.colorspace_settings.name = colorspace
    return img


def bake(obj, mat, image, kind, color_socket=None):
    """color_socket 不为空时把该颜色接到自发光上烘 EMIT（得到纯颜色，不受灯光影响）。"""
    nt = mat.node_tree
    nodes, links = nt.nodes, nt.links
    out_node = [n for n in nodes if n.bl_idname == "ShaderNodeOutputMaterial"][0]
    tex = nodes.get("烘焙目标") or nodes.new("ShaderNodeTexImage")
    tex.name = "烘焙目标"
    tex.image = image
    for n in nodes:
        n.select = False
    tex.select = True
    nodes.active = tex
    if color_socket is not None:
        em = nodes.get("烘焙发光") or nodes.new("ShaderNodeEmission")
        em.name = "烘焙发光"
        links.new(color_socket, em.inputs["Color"])
        links.new(em.outputs["Emission"], out_node.inputs["Surface"])
    else:
        links.new(principled(mat).outputs["BSDF"], out_node.inputs["Surface"])
    select_only([obj])
    bpy.ops.object.bake(type=kind, margin=8, use_clear=True)


def save(img, filename):
    img.filepath_raw = os.path.join(TEX, filename)
    img.file_format = "PNG"
    img.save()
    log("贴图 " + filename)


W, H = ATLAS_COLS * TILE, ATLAS_ROWS * TILE
gm = bpy.data.materials["葡萄"]
gnt = gm.node_tree
mix_color = [n for n in gnt.nodes if n.bl_idname == "ShaderNodeMix"][0]
ramp_rough = principled(gm).inputs["Roughness"].links[0].from_node
atlas_color = new_image("葡萄_基础色", W, H, "sRGB")
atlas_rough = new_image("葡萄_粗糙度", W, H, "Non-Color")
atlas_normal = new_image("葡萄_法线", W, H, "Non-Color")
bake(bake_obj, gm, atlas_color, "EMIT", sock(mix_color.outputs, "Result_Color"))
bake(bake_obj, gm, atlas_rough, "EMIT", ramp_rough.outputs["Color"])
bake(bake_obj, gm, atlas_normal, "NORMAL")
save(atlas_color, "grape_color.png")


# 次表面散射把基础色糊成一片：另存一张模糊过的基础色（1/4 分辨率），three.js 里给次表面项用
def soften(img, factor=4, sigma=24.0):
    """归一化高斯模糊：只让图块内的像素参与，图块边缘不会混进黑色。"""
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    rgb = px.reshape(h, w, 4)[..., :3]
    lin = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)      # sRGB → 线性
    cover = (rgb.max(axis=2) > 1e-4).astype(np.float32)                               # 图块外是黑色
    a = lin.reshape(h // factor, factor, w // factor, factor, 3).sum(axis=(1, 3))
    c = cover.reshape(h // factor, factor, w // factor, factor).sum(axis=(1, 3))
    a /= np.maximum(c, 1e-6)[..., None]
    valid = (c > 0).astype(np.float32)
    r = int(sigma * 3)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2)
    k /= k.sum()
    for axis in (0, 1):
        n = a.shape[axis]
        ap = np.pad(a, [(r, r) if i == axis else (0, 0) for i in range(3)])
        vp = np.pad(valid, [(r, r) if i == axis else (0, 0) for i in range(2)])
        num, den = np.zeros_like(a), np.zeros_like(valid)
        for i, kv in enumerate(k):
            sa = [slice(None)] * 3
            sa[axis] = slice(i, i + n)
            sv = [slice(None)] * 2
            sv[axis] = slice(i, i + n)
            num += kv * ap[tuple(sa)]
            den += kv * vp[tuple(sv)]
        a = np.where(den[..., None] > 1e-4, num / np.maximum(den, 1e-4)[..., None], a)
    return np.where(a <= 0.0031308, a * 12.92, 1.055 * np.maximum(a, 1e-8) ** (1 / 2.4) - 0.055)   # 线性 → sRGB


soft = soften(atlas_color)
soft_img = new_image("葡萄_基础色_模糊", soft.shape[1], soft.shape[0], "sRGB")
buf = np.ones((soft.shape[0], soft.shape[1], 4), dtype=np.float32)
buf[..., :3] = soft
soft_img.pixels.foreach_set(buf.ravel())
soft_img.filepath_raw = os.path.join(ASSETS, "grape_color_soft.png")
soft_img.file_format = "PNG"
soft_img.save()
log("贴图 grape_color_soft.png")
save(atlas_rough, "grape_roughness.png")
save(atlas_normal, "grape_normal.png")
bpy.data.objects.remove(bake_obj, do_unlink=True)

# 枝干：应用修改器后展 UV 再烘焙
dg = bpy.context.evaluated_depsgraph_get()
stem_me = bpy.data.meshes.new_from_object(stem.evaluated_get(dg), depsgraph=dg)
stem_bake = bpy.data.objects.new("枝干_烘焙", stem_me)
scene.collection.objects.link(stem_bake)
select_only([stem_bake])
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(island_margin=0.02)
bpy.ops.object.mode_set(mode="OBJECT")
sm = bpy.data.materials["枝干"]
ramp_stem = principled(sm).inputs["Base Color"].links[0].from_node
stem_color = new_image("枝干_基础色", STEM_SIZE, STEM_SIZE, "sRGB")
stem_normal = new_image("枝干_法线", STEM_SIZE, STEM_SIZE, "Non-Color")
bake(stem_bake, sm, stem_color, "EMIT", ramp_stem.outputs["Color"])
bake(stem_bake, sm, stem_normal, "NORMAL")
save(stem_color, "stem_color.png")
save(stem_normal, "stem_normal.png")
stem.modifiers.clear()
stem.data = stem_me
bpy.data.objects.remove(stem_bake, do_unlink=True)
log("枝干烘焙完成")

# ---------------------------------------------------------------- 3 导出用的材质（只含贴图）
def export_material(name, color_img, rough_img, normal_img, roughness=0.5):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    nt = m.node_tree
    b = principled(m)
    tc = nt.nodes.new("ShaderNodeTexImage")
    tc.image = color_img
    nt.links.new(tc.outputs["Color"], b.inputs["Base Color"])
    if rough_img is not None:
        tr = nt.nodes.new("ShaderNodeTexImage")
        tr.image = rough_img
        sep = nt.nodes.new("ShaderNodeSeparateColor")
        nt.links.new(tr.outputs["Color"], sep.inputs["Color"])
        nt.links.new(sep.outputs["Green"], b.inputs["Roughness"])
    else:
        b.inputs["Roughness"].default_value = roughness
    tn = nt.nodes.new("ShaderNodeTexImage")
    tn.image = normal_img
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
    return m


grape_mat = export_material("葡萄", atlas_color, atlas_rough, atlas_normal)
for o in grapes:
    o.data.materials.clear()
    o.data.materials.append(grape_mat)
stem_mat = export_material("枝干", stem_color, None, stem_normal)
stem.data.materials.clear()
stem.data.materials.append(stem_mat)

# ---------------------------------------------------------------- 4 环境光转成 HDR
import OpenImageIO as oiio                          # Blender 自带，EXR → Radiance HDR
src_exr = os.path.join(bpy.utils.system_resource("DATAFILES"), "studiolights", "world", "sunset.exr")
oiio.ImageBuf(src_exr).write(os.path.join(ASSETS, "sunset.hdr"))
log("环境光 sunset.hdr")

# ---------------------------------------------------------------- 5 导出 glb
cup.hide_viewport = False
cup.hide_render = False
select_only(grapes + [stem, backdrop, cup], grapes[0])
out = os.path.join(ASSETS, "grape.glb")
bpy.ops.export_scene.gltf(
    filepath=out, export_format="GLB", use_selection=True, export_apply=False,
    export_animations=True, export_animation_mode="SCENE", export_yup=True,
    export_image_format="WEBP", export_image_quality=92,
    export_cameras=False, export_lights=False, export_tangents=False)
log("glb %.2f MB" % (os.path.getsize(out) / 1e6))
