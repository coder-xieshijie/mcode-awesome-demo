"""资产替身。

教程用的机甲、战斗机、飞艇、小机器人、兜帽小人、招牌、弧形前景都来自 UP 主的素材包，这里全部用基本体程序化搭出来。
发光面沿用教程第 4 章的做法：复制一份材质，把基础色接到自发光（glow_copy）。
"""
import math

import bpy

from materials import _new, emission, principled, ramp
from util import Builder, iter_fcurves, sock


# ---------- 材质 ----------

def panel_metal(name, base, metallic=0.85, rough=0.4, scale=1.2, bump=0.25):
    """带面板分缝的金属：砖墙纹理给粗糙度和凹凸。"""
    m, nt, out = _new(name)
    n, lk = nt.nodes, nt.links
    b = n.new("ShaderNodeBsdfPrincipled")
    sock(b, "Base Color").default_value = (base[0], base[1], base[2], 1)
    sock(b, "Metallic").default_value = metallic
    tc = n.new("ShaderNodeTexCoord")
    br = n.new("ShaderNodeTexBrick")
    br.offset = 0.5
    sock(br, "Scale").default_value = scale
    sock(br, "Mortar Size").default_value = 0.012
    sock(br, "Mortar Smooth").default_value = 0.1
    sock(br, "Brick Width").default_value = 0.9
    sock(br, "Row Height").default_value = 0.35
    sock(br, "Color1").default_value = (rough, rough, rough, 1)
    sock(br, "Color2").default_value = (rough * 0.7, rough * 0.7, rough * 0.7, 1)
    sock(br, "Mortar").default_value = (min(1.0, rough + 0.35),) * 3 + (1,)
    bp = n.new("ShaderNodeBump")
    sock(bp, "Strength").default_value = bump
    sock(bp, "Distance").default_value = 0.2
    lk.new(sock(tc, "Object", out=True), sock(br, "Vector"))
    lk.new(sock(br, "Color", out=True), sock(b, "Roughness"))
    lk.new(sock(br, "Color", out=True), sock(bp, "Height"))
    lk.new(bp.outputs[0], sock(b, "Normal"))
    lk.new(b.outputs[0], sock(out, "Surface"))
    return m


def hex_canopy(name="mech_canopy", scale=0.55):
    """机甲座舱罩：Voronoi 距离到边做蜂窝，亮边青色、暗格深蓝。"""
    m, nt, out = _new(name)
    n, lk = nt.nodes, nt.links
    b = n.new("ShaderNodeBsdfPrincipled")
    sock(b, "Metallic").default_value = 0.2
    sock(b, "Roughness").default_value = 0.22
    tc = n.new("ShaderNodeTexCoord")
    vor = n.new("ShaderNodeTexVoronoi")
    vor.voronoi_dimensions = '3D'
    vor.feature = 'DISTANCE_TO_EDGE'
    sock(vor, "Scale").default_value = scale
    r = ramp(nt, [(0.0, (0.55, 0.95, 1.0)), (0.07, (0.01, 0.05, 0.10))])
    lk.new(sock(tc, "Object", out=True), sock(vor, "Vector"))
    lk.new(sock(vor, "Distance", out=True), r.inputs[0])
    lk.new(r.outputs[0], sock(b, "Base Color"))
    lk.new(b.outputs[0], sock(out, "Surface"))
    return m


def glow_copy(name, src, strength=33.0):
    """教程第 4 章：材质副本，基础色 → 自发光。"""
    m = src.copy()
    m.name = name
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled")
    base = sock(b, "Base Color")
    if base.is_linked:
        nt.links.new(base.links[0].from_socket, sock(b, "Emission Color"))
    else:
        sock(b, "Emission Color").default_value = base.default_value
    sock(b, "Emission Strength").default_value = strength
    return m


def flame_material(color=(0.3, 0.85, 1.0), strength=26.0):
    m, nt, out = _new("engine_fire")
    n, lk = nt.nodes, nt.links
    tc = n.new("ShaderNodeTexCoord")
    sep = n.new("ShaderNodeSeparateXYZ")
    r = ramp(nt, [(0.0, (1, 1, 1)), (0.5, (0.3, 0.3, 0.3)), (1.0, (0, 0, 0))])
    e = n.new("ShaderNodeEmission")
    sock(e, "Color").default_value = (color[0], color[1], color[2], 1)
    sock(e, "Strength").default_value = strength
    t = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    lk.new(sock(tc, "Generated", out=True), sep.inputs[0])
    lk.new(sep.outputs[0], r.inputs[0])
    lk.new(r.outputs[0], mix.inputs[0])
    lk.new(t.outputs[0], mix.inputs[1])
    lk.new(e.outputs[0], mix.inputs[2])
    lk.new(mix.outputs[0], sock(out, "Surface"))
    return m


def logo_material(image, w, h, strength=1.3):
    m, nt, out = _new("logo")
    n, lk = nt.nodes, nt.links
    tc = n.new("ShaderNodeTexCoord")
    mp = n.new("ShaderNodeMapping")
    mp.vector_type = 'POINT'
    sock(mp, "Location").default_value = (0.5, 0.5, 0)
    sock(mp, "Scale").default_value = (1 / w, 1 / h, 1)
    img = n.new("ShaderNodeTexImage")
    img.image = image
    img.extension = 'CLIP'
    e = n.new("ShaderNodeEmission")
    sock(e, "Strength").default_value = strength
    t = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    lk.new(sock(tc, "Object", out=True), sock(mp, "Vector"))
    lk.new(mp.outputs[0], sock(img, "Vector"))
    lk.new(sock(img, "Color", out=True), sock(e, "Color"))
    lk.new(sock(img, "Alpha", out=True), mix.inputs[0])
    lk.new(t.outputs[0], mix.inputs[1])
    lk.new(e.outputs[0], mix.inputs[2])
    lk.new(mix.outputs[0], sock(out, "Surface"))
    return m


def asset_materials():
    mats = {}
    mats["gun"] = panel_metal("mech_gunmetal", (0.045, 0.05, 0.06), 0.9, 0.42, 0.5)
    mats["armor"] = panel_metal("mech_armor", (0.62, 0.66, 0.72), 0.35, 0.45, 0.45)
    mats["canopy"] = glow_copy("mech_canopy_glow", hex_canopy(), 20.0)
    mats["orange"] = emission("light_orange", (1.0, 0.5, 0.18), 40.0)
    mats["blue"] = emission("light_blue", (0.3, 0.8, 1.0), 22.0)
    mats["arm_light"] = emission("arm_light", (0.3, 0.8, 1.0), 5.0)
    mats["jet"] = panel_metal("jet_metal", (0.20, 0.18, 0.17), 0.8, 0.45, 0.9)
    mats["glass"] = principled("jet_glass", base=(0.01, 0.015, 0.025), metallic=0.9, rough=0.08)
    mats["engine"] = emission("jet_engine", (0.35, 0.85, 1.0), 60.0)
    mats["flame"] = flame_material()
    mats["headlight"] = emission("headlight", (1.0, 0.72, 0.42), 14.0)
    mats["pod"] = panel_metal("pod_metal", (0.05, 0.045, 0.045), 0.85, 0.4, 0.8)
    mats["cloth"] = principled("cloak", base=(0.6, 0.6, 0.58), rough=0.9)
    mats["tower"] = panel_metal("tower_metal", (0.02, 0.045, 0.085), 0.7, 0.4, 0.35)
    mats["arc"] = panel_metal("arc_metal", (0.06, 0.07, 0.085), 0.85, 0.38, 0.22, bump=0.6)
    mats["frame"] = principled("logo_frame", base=(0.02, 0.02, 0.025), metallic=0.8, rough=0.4)
    mats["pillar"] = principled("pillar", base=(0.015, 0.02, 0.03), metallic=0.4, rough=0.5)
    return mats


# ---------- 模型 ----------

def build_mech(coll, mats, loc, rot_z=0.0):
    """四足机甲，机头朝 -X。"""
    G, W, C, O, B = mats["gun"], mats["armor"], mats["canopy"], mats["orange"], mats["blue"]
    b = Builder()
    b.box((24, 11, 6.0), (3, 0, 13.5), mat=G)
    b.box((20, 9, 1.2), (3, 0, 17.0), mat=W)
    b.box((9, 12.6, 3.0), (8, 0, 13.0), mat=W)
    b.sphere(1.0, (-8.2, 0, 15.6), scale=(8.5, 4.3, 2.6), mat=C)
    b.box((7.5, 7.4, 1.0), (-8.0, 0, 14.6), rot=(0, -8, 0), mat=W)
    b.box((5.0, 6.0, 3.4), (-16.5, 0, 11.5), mat=G)
    b.box((1.2, 4.4, 1.6), (-19.2, 0, 11.8), mat=W)
    for dy in (-1.5, -0.5, 0.5, 1.5):
        b.sphere(0.3, (-19.9, dy, 11.8), mat=O)
    b.cyl(1.6, 6.0, (-12.5, 0, 12.2), rot=(0, 90, 0), mat=G)
    for sy in (-3.2, 3.2):
        b.cyl(2.3, 9.0, (11.5, sy, 17.2), rot=(0, 90, 0), mat=G)
        b.cyl(1.7, 0.4, (16.2, sy, 17.2), rot=(0, 90, 0), mat=B)
    for sx, sy in ((-6, -7.2), (-6, 7.2), (10, -7.2), (10, 7.2)):
        lean = -12 if sx < 0 else 12
        b.sphere(2.3, (sx, sy, 12.5), mat=G)
        b.box((3.0, 2.6, 9.0), (sx + 1.0, sy * 1.25, 8.2), rot=(0, lean, 0), mat=G)
        b.box((3.6, 0.6, 5.0), (sx + 1.0, sy * 1.25 + (1.6 if sy > 0 else -1.6), 8.6), rot=(0, lean, 0), mat=W)
        b.cyl(2.2, 3.2, (sx + 2.0, sy * 1.45, 4.4), rot=(90, 0, 0), mat=G)
        b.box((2.6, 2.4, 5.0), (sx + 2.2, sy * 1.45, 2.4), mat=G)
        b.box((6.0, 4.2, 1.4), (sx + 1.6, sy * 1.45, 0.7), mat=W)
    b.sphere(1.0, (2, 0, 10.2), mat=B)
    return b.build("Mech", coll, loc=loc, rot=(0, 0, rot_z), bevel=0.12)


def build_mech_arm(coll, mats, loc):
    """前景里伸向镜头的一条机甲肢体，带圆形蓝灯。"""
    b = Builder()
    b.cyl(3.4, 18.0, (0, 0, 0), rot=(38, 0, 62), r2=2.0, mat=mats["gun"])
    b.sphere(3.8, (0, 0, 0), mat=mats["gun"])
    b.cyl(0.9, 0.4, (-1.2, -3.5, 1.0), rot=(78, 0, -18), mat=mats["arm_light"])
    b.box((6.0, 1.0, 3.4), (-1.6, 0.6, -1.2), rot=(0, 20, 62), mat=mats["armor"])
    return b.build("MechArm", coll, loc=loc, bevel=0.1)


def build_jet(coll, mats):
    """战斗机，机头朝 -X；尾焰是单独的空物体 engine_fire。"""
    J, GL, E, FL, HL = mats["jet"], mats["glass"], mats["engine"], mats["flame"], mats["headlight"]
    b = Builder()
    b.sphere(1.0, (0, 0, 0), scale=(8.0, 1.25, 1.05), mat=J)
    b.cyl(0.05, 3.2, (-8.6, 0, 0), rot=(0, 90, 0), r2=1.0, mat=J)
    b.sphere(1.0, (-3.4, 0, 0.85), scale=(2.3, 0.75, 0.65), mat=GL)
    for s in (-1, 1):
        b.prism([(1.5, 0.8 * s), (7.0, 6.6 * s), (9.2, 6.6 * s), (8.0, 0.8 * s)], 0.28, (0, 0, -0.1), mat=J)
        b.prism([(-2.5, 1.0 * s), (0.8, 3.4 * s), (2.2, 3.4 * s), (1.5, 1.0 * s)], 0.2, (0, 0, -0.1), mat=J)
        b.prism([(4.8, 0), (8.0, 2.9), (9.4, 2.9), (8.2, 0)], 0.22, (0, 1.1 * s, 0.6), rot=(90 - 14 * s, 0, 0), mat=J)
        b.cyl(0.8, 4.2, (7.4, 0.75 * s, 0.1), rot=(0, 90, 0), mat=J)
        b.cyl(0.62, 0.3, (9.6, 0.75 * s, 0.1), rot=(0, 90, 0), mat=E)
        b.cyl(0.18, 3.0, (5.0, 4.2 * s, -0.45), rot=(0, 90, 0), mat=J)
    b.sphere(0.3, (-9.4, 0, -0.35), mat=HL)
    jet = b.build("Jet", coll, loc=(30, 26, 53), rot=(0, 5, 0), scale=(0.62, 0.62, 0.62), smooth=True, sharp=50)
    f = Builder()
    for s in (-1, 1):
        f.cyl(0.7, 10.0, (14.7, 0.75 * s, 0.1), rot=(0, 90, 0), r2=0.04, mat=FL)
    fire = f.build("engine_fire", coll, loc=(0, 0, 0), smooth=True, sharp=80, parent=jet)
    fire.visible_shadow = False
    return jet


def animate_jet(jet, start, end):
    for frame, pos in ((1, start), (300, end)):
        jet.location = pos
        jet.keyframe_insert("location", frame=frame)
    for fc in iter_fcurves(jet):
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'


def build_pod(coll, mats, loc, rot_z=70.0):
    P, HL, B = mats["pod"], mats["headlight"], mats["blue"]
    b = Builder()
    b.sphere(1.0, (0, 0, 0), scale=(4.6, 3.6, 3.1), mat=P)
    b.torus(2.4, 0.4, (-3.7, 0, 0), rot=(0, 90, 0), mat=P)
    b.cyl(1.9, 0.3, (-4.0, 0, 0), rot=(0, 90, 0), mat=HL)
    for s in (-1, 1):
        b.box((3.2, 0.3, 2.2), (1.5, 3.4 * s, 0.6), mat=P)
        b.sphere(0.25, (-2.6, 2.6 * s, 1.2), mat=B)
    b.cyl(1.1, 1.2, (4.5, 0, 0), rot=(0, 90, 0), mat=B)
    return b.build("Pod", coll, loc=loc, rot=(0, 0, rot_z), scale=(0.8, 0.8, 0.8))


def build_robot(coll, mats, loc, name="Robot"):
    G, W, B, O = mats["gun"], mats["armor"], mats["blue"], mats["orange"]
    b = Builder()
    b.box((1.3, 1.0, 1.5), (0, 0, 1.6), mat=G)
    b.box((0.95, 0.8, 0.7), (0, 0, 2.75), mat=W)
    for s in (-1, 1):
        b.sphere(0.14, (0.22 * s, -0.42, 2.8), mat=B)
        b.cyl(0.18, 1.1, (0.35 * s, 0, 0.55), mat=G)
        b.box((0.3, 0.3, 1.1), (0.85 * s, 0, 1.7), mat=G)
    b.cyl(0.04, 0.8, (0.25, 0, 3.5), mat=G)
    b.sphere(0.1, (0.25, 0, 3.95), mat=O)
    b.box((0.5, 0.1, 0.2), (0, -0.52, 1.9), mat=B)
    robot = b.build(name, coll, loc=loc, scale=(1.6, 1.6, 1.6), bevel=0.04)
    p = Builder()
    p.box((4.2, 4.2, loc[2]), (loc[0], loc[1], loc[2] / 2), mat=mats["pillar"])
    p.build(name + "Pillar", coll, smooth=False)
    return robot


def build_figure(coll, cloth, loc, rot_z=0.0, height=3.6):
    """兜帽小人，背对镜头。披风是参数曲面：绕后背 256°，下摆外扩并带褶皱。"""
    s = height / 3.2
    b = Builder()

    def cloak(u, v):
        th = math.radians(142 + u * 256)  # 绕后背一圈，正面留口
        r = 0.56 + 0.52 * v ** 1.15 + 0.13 * v * math.sin(th * 7 + 1.3) + 0.06 * v * math.sin(th * 13 + 0.4)
        return (r * math.cos(th), r * math.sin(th) - 0.20 * v * v, 2.40 - 2.38 * v)

    b.surface(cloak, 72, 26, mat=cloth)
    b.sphere(1.0, (0, 0.02, 2.34), scale=(0.66, 0.50, 0.40), mat=cloth)
    b.sphere(1.0, (0, 0.0, 2.88), scale=(0.40, 0.45, 0.46), mat=cloth)
    b.cyl(0.26, 0.55, (0, -0.30, 3.10), rot=(-50, 0, 0), r2=0.02, mat=cloth)
    ob = b.build("HoodedFigure", coll, loc=loc, rot=(0, 0, rot_z), scale=(s, s, s), smooth=True, sharp=80)
    md = ob.modifiers.new("Solidify", 'SOLIDIFY')
    md.thickness = 0.05
    return ob


def build_logo(coll, mats, image, loc, roll=12.0, yaw=8.0, width=15.8):
    height = width * 360 / 1400
    mat = logo_material(image, width, height)
    b = Builder()
    b.prism([(-width / 2, -height / 2), (width / 2, -height / 2), (width / 2, height / 2), (-width / 2, height / 2)],
            0.12, (0, 0, 0), mat=mat)
    b.box((width + 0.7, height + 0.7, 0.5), (0, 0, -0.35), mat=mats["frame"])
    sign = b.build("Logo", coll, loc=loc, rot=(90, roll, yaw), smooth=False)
    sign.visible_shadow = False
    p = Builder()
    for dx in (-4.5, 4.5):
        p.cyl(0.22, loc[2] - 18.0, (loc[0] + dx, loc[1] + 0.6, 18.0 + (loc[2] - 18.0) / 2), mat=mats["frame"])
    p.build("LogoPole", coll)
    return sign


def build_tower(coll, mats, loc, top=53.0):
    M, G = mats["tower"], mats["blue"]
    b = Builder()
    b.cyl(7.0, top - 9, (0, 0, (top - 9) / 2), seg=48, mat=M)
    b.cyl(8.4, 2.0, (0, 0, top - 8.0), seg=48, mat=M)
    b.cyl(6.4, 6.0, (0, 0, top - 4.0), seg=48, mat=M)
    b.cyl(7.2, 1.0, (0, 0, top - 0.5), seg=48, mat=M)
    for i in range(14):
        a = math.tau * i / 14
        for zc, hh in ((top - 5.5, 6.0), (top - 17.0, 5.0)):
            b.box((0.25, 0.9, hh), (7.05 * math.cos(a), 7.05 * math.sin(a), zc), rot=(0, 0, math.degrees(a)), mat=G)
    return b.build("Tower", coll, loc=(loc[0], loc[1], 0))


def build_arc(coll, mat, center=(-40, -150), radius=100.0, a0=15.0, a1=50.0, z0=18.0, z1=72.0):
    """教程里的弧形前景（model.001）：一段大圆柱壳，挡在镜头右侧。"""
    b = Builder()

    def f(u, v):
        a = math.radians(a0 + (a1 - a0) * u)
        return (center[0] + radius * math.cos(a), center[1] + radius * math.sin(a), z0 + (z1 - z0) * v)

    b.surface(f, 48, 8, mat=mat)
    ob = b.build("ForegroundArc", coll, smooth=True, sharp=80)
    md = ob.modifiers.new("Solidify", 'SOLIDIFY')
    md.thickness = 1.6
    return ob
