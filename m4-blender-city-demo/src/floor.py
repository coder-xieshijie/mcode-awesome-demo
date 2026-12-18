"""跳板地板：带倒角的厚板 + 教程第 3 章的金属地板材质。"""
import bpy

from materials import emission
from util import Builder, sock


def build_floor(coll, center, size, top_z, thickness=1.6):
    mat = floor_material((size[0], size[1], thickness))
    b = Builder()
    b.box((size[0], size[1], thickness), (0, 0, -thickness / 2), mat=mat)
    slab = b.build("Floor", coll, loc=(center[0], center[1], top_z), smooth=True, sharp=30, bevel=0.05)
    # 远端边缘的橙色发光边
    edge = emission("floor_edge", (1.0, 0.42, 0.12), 6.0)
    e = Builder()
    e.box((size[0], 0.1, 0.1), (0, 0, 0), mat=edge)
    e.build("FloorEdge", coll, loc=(center[0], center[1] + size[1] / 2 - 0.05, top_z + 0.02), smooth=False)
    return slab


def floor_material(size):
    """金属度 1、粗糙度 0.5；法线来自噪波与旋转砖墙纹理；自发光来自 Voronoi 距离 → 砖墙纹理的环带。

    教程里地板是放大的单位立方体，物体坐标在 ±1 之间；这里网格按真实尺寸建，
    所以先把物体坐标缩回 ±1，纹理缩放才对应教程里的疏密。
    """
    m = bpy.data.materials.new("floor")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    n, lk = nt.nodes, nt.links
    out = n.new("ShaderNodeOutputMaterial")
    bsdf = n.new("ShaderNodeBsdfPrincipled")
    sock(bsdf, "Base Color").default_value = (0.16, 0.16, 0.16, 1)
    sock(bsdf, "Metallic").default_value = 1.0
    sock(bsdf, "Roughness").default_value = 0.5

    tc = n.new("ShaderNodeTexCoord")
    unit = n.new("ShaderNodeMapping")
    sock(unit, "Scale").default_value = (2 / size[0], 2 / size[1], 2 / size[2])
    lk.new(sock(tc, "Object", out=True), sock(unit, "Vector"))

    mp_brick = n.new("ShaderNodeMapping")
    mp_brick.vector_type = 'POINT'
    sock(mp_brick, "Rotation").default_value = (0, 0.3316, 0.6702)  # 0° / 19° / 38.4°
    br = n.new("ShaderNodeTexBrick")
    br.offset = 0.5
    br.offset_frequency = 2
    br.squash = 1.0
    br.squash_frequency = 2
    sock(br, "Color1").default_value = (1, 1, 1, 1)
    sock(br, "Color2").default_value = (0, 0, 0, 1)
    sock(br, "Mortar").default_value = (0, 0, 0, 1)
    sock(br, "Scale").default_value = 9.3
    sock(br, "Mortar Size").default_value = 0.02
    sock(br, "Mortar Smooth").default_value = 0.1
    sock(br, "Bias").default_value = 0.0
    sock(br, "Brick Width").default_value = 0.5
    sock(br, "Row Height").default_value = 0.25
    bump_brick = n.new("ShaderNodeBump")
    sock(bump_brick, "Strength").default_value = 0.383
    sock(bump_brick, "Distance").default_value = 1.0
    noise = n.new("ShaderNodeTexNoise")
    sock(noise, "Scale").default_value = 50.0
    sock(noise, "Detail").default_value = 9.7
    sock(noise, "Roughness").default_value = 0.5
    sock(noise, "Lacunarity").default_value = 2.0
    bump_noise = n.new("ShaderNodeBump")
    sock(bump_noise, "Strength").default_value = 1.0
    sock(bump_noise, "Distance").default_value = 0.001
    vor = n.new("ShaderNodeTexVoronoi")
    vor.voronoi_dimensions = '3D'
    vor.feature = 'F1'
    vor.distance = 'EUCLIDEAN'
    sock(vor, "Scale").default_value = 3.6
    sock(vor, "Randomness").default_value = 1.0
    br2 = n.new("ShaderNodeTexBrick")
    br2.offset = 0.0
    sock(br2, "Color1").default_value = (0.485, 0.485, 0.485, 1)
    sock(br2, "Color2").default_value = (0.30, 0.30, 0.30, 1)
    sock(br2, "Mortar").default_value = (0, 0, 0, 1)
    sock(br2, "Scale").default_value = 10.7
    sock(br2, "Mortar Size").default_value = 0.02
    sock(br2, "Mortar Smooth").default_value = 0.1
    sock(br2, "Bias").default_value = 0.0
    sock(br2, "Brick Width").default_value = 0.5
    sock(br2, "Row Height").default_value = 0.25
    ramp1 = n.new("ShaderNodeValToRGB")
    ramp1.color_ramp.elements[0].position = 0.0
    ramp1.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp1.color_ramp.elements[1].position = 0.758
    ramp1.color_ramp.elements[1].color = (1, 1, 1, 1)
    mr = n.new("ShaderNodeMapRange")
    sock(mr, "From Min").default_value = 0.0
    sock(mr, "From Max").default_value = 0.3
    sock(mr, "To Min").default_value = 0.0
    sock(mr, "To Max").default_value = 1.0
    # 教程里这一级渐变是 0 → 0.695 的黑到白，会让整块砖面发光；成片里地板是暗的，
    # 这里改成窄带，只让砖缝过渡带发光，得到细的线路。
    ramp2 = n.new("ShaderNodeValToRGB")
    cr = ramp2.color_ramp
    cr.elements[0].position = 0.30
    cr.elements[0].color = (0, 0, 0, 1)
    cr.elements[1].position = 0.70
    cr.elements[1].color = (0, 0, 0, 1)
    mid = cr.elements.new(0.50)
    mid.color = (1, 1, 1, 1)
    emis = n.new("ShaderNodeEmission")
    sock(emis, "Color").default_value = (0.45, 0.8, 1.0, 1)
    sock(emis, "Strength").default_value = 3.0
    mix = n.new("ShaderNodeMixShader")

    lk.new(unit.outputs[0], sock(mp_brick, "Vector"))
    lk.new(sock(mp_brick, "Vector", out=True), sock(br, "Vector"))
    lk.new(unit.outputs[0], sock(noise, "Vector"))
    lk.new(noise.outputs[1], sock(bump_noise, "Height"))
    lk.new(sock(br, "Color", out=True), sock(bump_brick, "Height"))
    lk.new(bump_noise.outputs[0], sock(bump_brick, "Normal"))
    lk.new(bump_brick.outputs[0], sock(bsdf, "Normal"))
    lk.new(unit.outputs[0], sock(vor, "Vector"))
    lk.new(sock(vor, "Distance", out=True), sock(br2, "Vector"))
    lk.new(sock(br2, "Color", out=True), ramp1.inputs[0])
    lk.new(ramp1.outputs[0], sock(mr, "Value"))
    lk.new(mr.outputs[0], ramp2.inputs[0])
    lk.new(ramp2.outputs[0], mix.inputs[0])
    lk.new(bsdf.outputs[0], mix.inputs[1])
    lk.new(emis.outputs[0], mix.inputs[2])
    lk.new(mix.outputs[0], sock(out, "Surface"))
    return m
