"""材质库。"""
import bpy

from util import sock


def _new(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def ramp(nt, stops, interp='LINEAR'):
    node = nt.nodes.new("ShaderNodeValToRGB")
    cr = node.color_ramp
    cr.interpolation = interp
    while len(cr.elements) < len(stops):
        cr.elements.new(0.5)
    for e, (pos, col) in zip(cr.elements, stops):
        e.position = pos
        e.color = (col[0], col[1], col[2], 1.0)
    return node


def principled(name, base=(0.8, 0.8, 0.8), metallic=0.0, rough=0.5, emis=None, emis_strength=0.0, alpha=1.0):
    m, nt, out = _new(name)
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    sock(b, "Base Color").default_value = (base[0], base[1], base[2], 1)
    sock(b, "Metallic").default_value = metallic
    sock(b, "Roughness").default_value = rough
    sock(b, "Alpha").default_value = alpha
    if emis is not None:
        sock(b, "Emission Color").default_value = (emis[0], emis[1], emis[2], 1)
        sock(b, "Emission Strength").default_value = emis_strength
    nt.links.new(b.outputs[0], sock(out, "Surface"))
    return m


def emission(name, color, strength):
    m, nt, out = _new(name)
    e = nt.nodes.new("ShaderNodeEmission")
    sock(e, "Color").default_value = (color[0], color[1], color[2], 1)
    sock(e, "Strength").default_value = strength
    nt.links.new(e.outputs[0], sock(out, "Surface"))
    return m


def city_material(name, image, strength=3.2, scale_b=1.7, offset_b=(0.37, 0.21)):
    """教程第 2 章的楼体材质：物体坐标 → 映射 → 夜景贴图 → 渐变（橙 / 青）→ 混合 0.5 → 自发光。

    两份贴图用不同的映射，亮斑落在不同位置，所以有的灯橙、有的灯青。
    """
    m, nt, out = _new(name)
    n, lk = nt.nodes, nt.links
    b = n.new("ShaderNodeBsdfPrincipled")
    sock(b, "Base Color").default_value = (0.006, 0.007, 0.01, 1)
    sock(b, "Metallic").default_value = 0.1
    sock(b, "Roughness").default_value = 0.5
    tc = n.new("ShaderNodeTexCoord")
    ramps = []
    for color, scale, off in (((1.0, 0.56, 0.22), 1.0, (0.0, 0.0)), ((0.22, 0.78, 1.0), scale_b, offset_b)):
        mp = n.new("ShaderNodeMapping")
        sock(mp, "Location").default_value = (off[0], off[1], 0.8)
        sock(mp, "Scale").default_value = (scale, scale, 2.4)
        img = n.new("ShaderNodeTexImage")
        img.image = image
        img.extension = 'REPEAT'
        r = ramp(nt, [(0.0, (0, 0, 0)), (0.773, color), (1.0, (0, 0, 0))])
        lk.new(sock(tc, "Object", out=True), sock(mp, "Vector"))
        lk.new(mp.outputs[0], sock(img, "Vector"))
        lk.new(sock(img, "Color", out=True), r.inputs[0])
        ramps.append(r)
    mix = n.new("ShaderNodeMix")
    mix.data_type = 'RGBA'
    mix.blend_type = 'MIX'
    mix.inputs[0].default_value = 0.5
    lk.new(ramps[0].outputs[0], mix.inputs[6])
    lk.new(ramps[1].outputs[0], mix.inputs[7])
    lk.new(mix.outputs[2], sock(b, "Emission Color"))
    sock(b, "Emission Strength").default_value = strength
    lk.new(b.outputs[0], sock(out, "Surface"))
    return m
