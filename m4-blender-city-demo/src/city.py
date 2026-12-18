"""几何节点城市：细分平面 → 砖墙纹理给高度 → 设置材质。

按教程第 2 章的节点图：网格 → 表面细分 5 → 表面细分 1 → 设置位置（偏移 = (0,0,1) × 砖墙纹理颜色，
砖墙纹理的矢量来自 Voronoi F2 切比雪夫距离）→ 设置材质。物体缩放约 50，平面 2×2，所以城市约 100 m 见方。
"""
import math

import bpy

from util import sock

SCALE = 49.878


def city_node_group(name, material):
    ng = bpy.data.node_groups.new(name, "GeometryNodeTree")
    ng.interface.new_socket(name="Geometry", in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket(name="Geometry", in_out='OUTPUT', socket_type='NodeSocketGeometry')
    n, lk = ng.nodes, ng.links
    gi, go = n.new("NodeGroupInput"), n.new("NodeGroupOutput")
    s1 = n.new("GeometryNodeSubdivideMesh")
    sock(s1, "Level").default_value = 5
    s2 = n.new("GeometryNodeSubdivideMesh")
    sock(s2, "Level").default_value = 1
    vor = n.new("ShaderNodeTexVoronoi")
    vor.voronoi_dimensions = '3D'
    vor.feature = 'F2'
    vor.distance = 'CHEBYCHEV'
    sock(vor, "Scale").default_value = 5.9
    sock(vor, "Randomness").default_value = 1.0
    br = n.new("ShaderNodeTexBrick")
    br.offset = 0.0
    sock(br, "Scale").default_value = 7.2
    sock(br, "Mortar Size").default_value = 0.02
    sock(br, "Mortar Smooth").default_value = 0.1
    sock(br, "Bias").default_value = 0.0
    sock(br, "Brick Width").default_value = 0.5
    sock(br, "Row Height").default_value = 0.25
    sock(br, "Color1").default_value = (0.485, 0.485, 0.485, 1)
    sock(br, "Color2").default_value = (0.30, 0.30, 0.30, 1)
    sock(br, "Mortar").default_value = (0, 0, 0, 1)
    sc = n.new("ShaderNodeVectorMath")
    sc.operation = 'SCALE'
    sc.inputs[0].default_value = (0, 0, 1)
    sp = n.new("GeometryNodeSetPosition")
    sm = n.new("GeometryNodeSetMaterial")
    sock(sm, "Material").default_value = material
    lk.new(gi.outputs[0], sock(s1, "Mesh"))
    lk.new(s1.outputs[0], sock(s2, "Mesh"))
    lk.new(s2.outputs[0], sock(sp, "Geometry"))
    lk.new(sock(vor, "Distance", out=True), sock(br, "Vector"))
    lk.new(sock(br, "Color", out=True), sock(sc, "Scale"))
    lk.new(sc.outputs[0], sock(sp, "Offset"))
    lk.new(sp.outputs[0], sock(sm, "Geometry"))
    lk.new(sm.outputs[0], go.inputs[0])
    return ng


def build_city(name, coll, material, loc=(0, 0, 0), rot_z=0.0, z_scale=1.0):
    me = bpy.data.meshes.new(name + "Mesh")
    me.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = (0, 0, math.radians(rot_z))
    ob.scale = (SCALE, SCALE, SCALE * z_scale)
    md = ob.modifiers.new("GeometryNodes", 'NODES')
    md.node_group = city_node_group(name + "GN", material)
    return ob
