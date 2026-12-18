"""方块领域：三层嵌套方块（内黑核、中蓝、外红）、五个发光圆环、接收器基座。

对应教程第 6 章。三层方块共用一个父级空物体，父级 Z 轴旋转由驱动器 frame/100 匀速带动。
教程里的等离子贴图是素材包里的视频「魔法光球 low speed.mov」，这里换成程序化的 Plasma 节点组：
噪波扭曲的 Voronoi 距离到边，同样接「色相饱和度 → 混合颜色 → 自发光」。
"""
import math

import bpy

from materials import _new, emission, principled, ramp
from util import Builder, add_driver, empty, sock

CUBE_LOC = (-9.55, 9.27, 41.0)
RINGS = ((24.2, 4.6), (27.5, 6.4), (31.5, 8.6), (36.0, 11.0), (41.0, 13.6))  # (高度, 半径)


def plasma_group():
    ng = bpy.data.node_groups.new("Plasma", "ShaderNodeTree")
    ng.interface.new_socket(name="Color", in_out='OUTPUT', socket_type='NodeSocketColor')
    ng.interface.new_socket(name="Mask", in_out='OUTPUT', socket_type='NodeSocketFloat')
    n, lk = ng.nodes, ng.links
    go = n.new("NodeGroupOutput")
    tc = n.new("ShaderNodeTexCoord")
    noise = n.new("ShaderNodeTexNoise")
    noise.noise_dimensions = '4D'
    sock(noise, "Scale").default_value = 1.3
    sock(noise, "Detail").default_value = 3.0
    sock(noise, "Roughness").default_value = 0.55
    add_driver(sock(noise, "W"), "default_value", "frame/400")
    warp = n.new("ShaderNodeVectorMath")
    warp.operation = 'SCALE'
    warp.inputs[3].default_value = 0.6
    add = n.new("ShaderNodeVectorMath")
    add.operation = 'ADD'
    vor = n.new("ShaderNodeTexVoronoi")
    vor.voronoi_dimensions = '4D'
    vor.feature = 'DISTANCE_TO_EDGE'
    sock(vor, "Scale").default_value = 2.4
    add_driver(sock(vor, "W"), "default_value", "frame/600")
    veins = ramp(ng, [(0.0, (1, 1, 1)), (0.04, (0.7, 0.7, 0.7)), (0.12, (0, 0, 0))])
    patch_noise = n.new("ShaderNodeTexNoise")
    patch_noise.noise_dimensions = '4D'
    sock(patch_noise, "Scale").default_value = 0.9
    sock(patch_noise, "Detail").default_value = 2.0
    add_driver(sock(patch_noise, "W"), "default_value", "frame/900")
    patch = ramp(ng, [(0.40, (0, 0, 0)), (0.62, (1, 1, 1))])
    gain = n.new("ShaderNodeMath")
    gain.operation = 'MULTIPLY_ADD'  # 脉络 × (0.2 + 0.8 × 斑块)
    gain.inputs[1].default_value = 0.8
    gain.inputs[2].default_value = 0.2
    mul = n.new("ShaderNodeMath")
    mul.operation = 'MULTIPLY'
    glow = n.new("ShaderNodeMath")
    glow.operation = 'MULTIPLY_ADD'  # 脉络 × 增益 + 斑块 × 0.22：斑块处的格子也微微发光
    glow.inputs[1].default_value = 0.25
    lk.new(sock(tc, "Object", out=True), sock(noise, "Vector"))
    lk.new(noise.outputs[1], warp.inputs[0])
    lk.new(sock(tc, "Object", out=True), add.inputs[0])
    lk.new(warp.outputs[0], add.inputs[1])
    lk.new(add.outputs[0], sock(vor, "Vector"))
    lk.new(sock(vor, "Distance", out=True), veins.inputs[0])
    lk.new(sock(tc, "Object", out=True), sock(patch_noise, "Vector"))
    lk.new(patch_noise.outputs[0], patch.inputs[0])
    lk.new(patch.outputs[0], gain.inputs[0])
    lk.new(veins.outputs[0], mul.inputs[0])
    lk.new(gain.outputs[0], mul.inputs[1])
    lk.new(patch.outputs[0], glow.inputs[0])
    lk.new(mul.outputs[0], glow.inputs[2])
    lk.new(glow.outputs[0], go.inputs[0])
    lk.new(veins.outputs[0], go.inputs[1])
    return ng


def plasma_material(name, plasma, color, strength, use_alpha):
    m, nt, out = _new(name)
    n, lk = nt.nodes, nt.links
    b = n.new("ShaderNodeBsdfPrincipled")
    sock(b, "Base Color").default_value = (0.01, 0.012, 0.02, 1)
    sock(b, "Roughness").default_value = 0.8
    sock(b, "Specular IOR Level").default_value = 0.1
    g = n.new("ShaderNodeGroup")
    g.node_tree = plasma
    hs = n.new("ShaderNodeHueSaturation")
    sock(hs, "Hue").default_value = 0.5
    sock(hs, "Saturation").default_value = 0.0
    sock(hs, "Value").default_value = 1.0
    mix = n.new("ShaderNodeMix")
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'  # 灰度脉络 × 颜色
    mix.inputs[0].default_value = 1.0
    mix.inputs[7].default_value = (color[0], color[1], color[2], 1)
    lk.new(g.outputs[0], sock(hs, "Color"))
    lk.new(sock(hs, "Color", out=True), mix.inputs[6])
    lk.new(mix.outputs[2], sock(b, "Emission Color"))
    sock(b, "Emission Strength").default_value = strength
    if use_alpha:
        a = n.new("ShaderNodeMath")
        a.operation = 'MULTIPLY_ADD'
        a.inputs[1].default_value = 0.9
        a.inputs[2].default_value = 0.1
        lk.new(g.outputs[1], a.inputs[0])
        lk.new(a.outputs[0], sock(b, "Alpha"))
    lk.new(b.outputs[0], sock(out, "Surface"))
    return m


def build_domain(coll, loc=CUBE_LOC):
    plasma = plasma_group()
    root = empty("Cube.002", coll, loc=loc, rot=(0, 0, 0))
    root.rotation_euler = (math.radians(24), math.radians(-16), 0)
    add_driver(root, "rotation_euler", "frame/100", index=2)

    def cube(name, scale, rot, mat):
        b = Builder()
        b.box((2, 2, 2), (0, 0, 0), mat=mat)
        return b.build(name, coll, loc=(0, 0, 0), rot=rot, scale=(scale,) * 3, smooth=False, parent=root)

    core = principled("core", base=(0.02, 0.02, 0.025), metallic=0.6, rough=0.3)
    cube("Cube.019", 3.4, (8, 12, 20), core)
    cube("Cube.003", 5.072, (0, 0, 45), plasma_material("blue", plasma, (0.12, 0.62, 1.0), 5.0, False))
    cube("Cube.004", 6.133, (0, 0, 0), plasma_material("red", plasma, (1.0, 0.30, 0.12), 4.0, True))

    ring_mat = emission("glow circle", (0.5, 0.9, 1.0), 30.0)
    for i, (z, r) in enumerate(RINGS):
        b = Builder()
        b.ring(r, r - 0.30, 0.22, (0, 0, 0), mat=ring_mat)
        b.build("Circle.%03d" % i, coll, loc=(loc[0], loc[1], z), smooth=True, sharp=60)

    build_pedestal(coll, loc)
    return root


def build_pedestal(coll, loc):
    metal = principled("pedestal_metal", base=(0.03, 0.05, 0.085), metallic=0.85, rough=0.38)
    plate = principled("pedestal_plate", base=(0.32, 0.36, 0.42), metallic=0.6, rough=0.42)
    glow = emission("pedestal_glow", (0.25, 0.75, 1.0), 14.0)
    b = Builder()
    b.cyl(9.5, 3.0, (0, 0, 1.5), seg=8, mat=metal)
    b.cyl(8.0, 1.2, (0, 0, 3.6), seg=8, mat=plate)
    for i in range(8):
        a = math.tau * (i + 0.5) / 8
        x, y = 9.5 * math.cos(a), 9.5 * math.sin(a)
        b.box((3.2, 3.2, 6.0), (x, y, 3.0), rot=(0, 0, math.degrees(a)), mat=metal)
        b.box((0.5, 3.3, 3.6), (x * 0.87, y * 0.87, 3.4), rot=(0, 0, math.degrees(a)), mat=glow)
    b.cyl(2.2, 19.0, (0, 0, 12.5), mat=metal)
    b.cyl(4.8, 0.9, (0, 0, 11.5), mat=plate)
    b.cyl(3.8, 0.7, (0, 0, 16.5), mat=plate)
    b.cyl(5.2, 1.5, (0, 0, 22.2), seg=8, mat=metal)
    b.cyl(4.4, 0.5, (0, 0, 23.2), seg=8, mat=plate)
    b.torus(4.2, 0.22, (0, 0, 23.6), mat=glow)
    b.cyl(2.2, 0.2, (0, 0, 23.5), mat=glow)
    for i in range(4):
        a = math.tau * i / 4 + 0.4
        b.box((4.0, 0.7, 0.7), (2.8 * math.cos(a), 2.8 * math.sin(a), 14.0), rot=(0, 0, math.degrees(a)), mat=metal)
        b.box((0.5, 0.5, 3.0), (4.3 * math.cos(a), 4.3 * math.sin(a), 24.6), mat=plate)
    return b.build("Receiver", coll, loc=(loc[0], loc[1], 0), bevel=0.08)
