"""世界、体积雾、远景氛围片。"""
import bpy

from util import Builder, add_driver, sock


def setup_world(scene, color=(0.0, 0.165, 0.18), strength=0.1):
    w = bpy.data.worlds.new("World")
    w.use_nodes = True
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (color[0], color[1], color[2], 1)
    bg.inputs[1].default_value = strength
    scene.world = w
    return w


def fog_material(size, density=0.0007, lo=0.42, hi=0.80):
    """4D 噪波 → 渐变 → 体积密度；W 由帧驱动，雾会慢慢流动。

    教程里雾是一个放大的单位立方体，物体坐标在 ±1 之间；这里网格按真实尺寸建，
    所以先把物体坐标缩回 ±1，噪波缩放 8 才是教程里的疏密。
    """
    m = bpy.data.materials.new("fog")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    n, lk = nt.nodes, nt.links
    out = n.new("ShaderNodeOutputMaterial")
    vol = n.new("ShaderNodeVolumePrincipled")
    sock(vol, "Color").default_value = (0.75, 0.85, 0.95, 1)
    sock(vol, "Anisotropy").default_value = 0.35
    tc = n.new("ShaderNodeTexCoord")
    unit = n.new("ShaderNodeMapping")
    sock(unit, "Scale").default_value = (2 / size[0], 2 / size[1], 2 / size[2])
    noise = n.new("ShaderNodeTexNoise")
    noise.noise_dimensions = '4D'
    sock(noise, "Scale").default_value = 8.0
    sock(noise, "Detail").default_value = 5.0
    sock(noise, "Roughness").default_value = 0.5
    sock(noise, "Lacunarity").default_value = 2.0
    sock(noise, "Distortion").default_value = 0.0
    r = n.new("ShaderNodeValToRGB")
    r.color_ramp.elements[0].position = lo
    r.color_ramp.elements[0].color = (0, 0, 0, 1)
    r.color_ramp.elements[1].position = hi
    r.color_ramp.elements[1].color = (1, 1, 1, 1)
    mul = n.new("ShaderNodeMath")
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = density
    lk.new(sock(tc, "Object", out=True), sock(unit, "Vector"))
    lk.new(unit.outputs[0], sock(noise, "Vector"))
    lk.new(noise.outputs[0], r.inputs[0])
    lk.new(r.outputs[0], mul.inputs[0])
    lk.new(mul.outputs[0], sock(vol, "Density"))
    lk.new(vol.outputs[0], sock(out, "Volume"))
    add_driver(sock(noise, "W"), "default_value", "frame/2000")
    return m


def build_fog(coll, center=(0, 0, 30), size=(260, 260, 110)):
    b = Builder()
    b.box(size, (0, 0, 0), mat=fog_material(size))
    ob = b.build("Fog", coll, loc=center, smooth=False)
    ob.display_type = 'WIRE'
    return ob


def build_fog_patch(coll, center, size, density=0.07):
    """左下角那一团被橙光照暖的雾。"""
    b = Builder()
    b.box(size, (0, 0, 0), mat=fog_material(size, density, 0.30, 0.70))
    ob = b.build("FogPatch", coll, loc=center, smooth=False)
    ob.display_type = 'WIRE'
    return ob


def backdrop_material(color=(0.05, 0.35, 0.6), alpha=0.1, strength=0.15):
    """教程里的「氛围感神器」：一片低透明度的蓝色发光面，给远景垫一层雾光。"""
    m = bpy.data.materials.new("backdrop")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    n, lk = nt.nodes, nt.links
    out = n.new("ShaderNodeOutputMaterial")
    e = n.new("ShaderNodeEmission")
    sock(e, "Color").default_value = (color[0], color[1], color[2], 1)
    sock(e, "Strength").default_value = strength
    t = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    mix.inputs[0].default_value = alpha
    lk.new(t.outputs[0], mix.inputs[1])
    lk.new(e.outputs[0], mix.inputs[2])
    lk.new(mix.outputs[0], sock(out, "Surface"))
    return m


def build_backdrop(coll, material, loc=(0, 120, 40), size=(420, 150)):
    b = Builder()
    b.box((size[0], 0.5, size[1]), (0, 0, 0), mat=material)
    ob = b.build("Backdrop", coll, loc=loc, smooth=False)
    ob.visible_shadow = False
    return ob
