# -*- coding: utf-8 -*-
"""
方块能源都市 — 按 B 站教程 BV1ebYd6iEym（萧阿雨）全流程复刻的 Blender 5.2 场景构建脚本。

用法：
    blender -b -P build_city.py            # 生成 energy_cube_city.blend

章节对应：
    01 城市搭建      -> build_city_layers()     几何节点：Voronoi -> 砖墙纹理 -> 抬升
    02 地板材质      -> build_floor()           金属湿地砖 + 发光网格
    03 导入模型材质  -> build_assets()          程序化替身模型，自发光材质
    04 优化场景      -> 集合分层、材质复用
    05 方块领域      -> build_energy_domain()   三层方块 + 光环
    06 体积雾        -> build_fog()             体积散射 + 噪波驱动
    07 场景打光      -> build_lights()          冷蓝主光 + 暖橙点缀 + 体积光
    08 后期合成      -> build_compositor()      辉光 + 镜头畸变 + 调色
"""
import bpy
import bmesh
import math
import random
import os
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
random.seed(20261217)

# ----------------------------------------------------------------------------
# 基础工具
# ----------------------------------------------------------------------------

def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for coll in list(bpy.data.collections):
        bpy.data.collections.remove(coll)


def new_collection(name, parent=None):
    coll = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(coll)
    return coll


def link_obj(obj, coll):
    if obj.name not in coll.objects:
        coll.objects.link(obj)


def move_to(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)
    return obj


def shade_smooth(obj, angle=None):
    for p in obj.data.polygons:
        p.use_smooth = True


# ----------------------------------------------------------------------------
# 材质工具
# ----------------------------------------------------------------------------

def new_mat(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (400, 0)
    return mat, nt, out


def principled(name, base=(0.02, 0.03, 0.05, 1), metallic=0.0, roughness=0.5,
               emission=None, strength=0.0, coat=0.0, alpha=1.0):
    mat, nt, out = new_mat(name)
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (80, 0)
    b = bsdf.inputs
    b["Base Color"].default_value = base
    b["Metallic"].default_value = metallic
    b["Roughness"].default_value = roughness
    if coat:
        b["Coat Weight"].default_value = coat
        b["Coat Roughness"].default_value = 0.05
    if emission is not None:
        b["Emission Color"].default_value = emission
        b["Emission Strength"].default_value = strength
    if alpha < 1.0:
        b["Alpha"].default_value = alpha
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def emission_mat(name, color=(0.2, 0.8, 1.0, 1), strength=10.0):
    mat, nt, out = new_mat(name)
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = color
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


# ----------------------------------------------------------------------------
# 网格工具
# ----------------------------------------------------------------------------

def mesh_obj(name, bm, coll, mat=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), parent=None):
    me = bpy.data.meshes.new(name + "_mesh")
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    coll.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = Euler(rot)
    obj.scale = scale
    if mat is not None:
        me.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def add_box(name, dims, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, coll=None, bevel=0.0, segments=2, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= dims[0]
        v.co.y *= dims[1]
        v.co.z *= dims[2]
    obj = mesh_obj(name, bm, coll, mat, loc, rot, parent=parent)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
    return obj


def add_cylinder(name, radius, depth, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, coll=None, segments=64, radius2=None, bevel=0.0, parent=None, smooth=False):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments,
                          radius1=radius, radius2=(radius if radius2 is None else radius2), depth=depth)
    obj = mesh_obj(name, bm, coll, mat, loc, rot, parent=parent)
    if smooth:
        shade_smooth(obj)
    if bevel > 0:
        mod = obj.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
        mod.angle_limit = math.radians(40)
    return obj


def add_sphere(name, radius, loc=(0, 0, 0), mat=None, coll=None, subdiv=2, scale=(1, 1, 1), smooth=True, parent=None):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    obj = mesh_obj(name, bm, coll, mat, loc, (0, 0, 0), scale, parent=parent)
    if smooth:
        shade_smooth(obj)
    return obj


def add_torus(name, major, minor, loc=(0, 0, 0), rot=(0, 0, 0), mat=None, coll=None, major_segments=160, minor_segments=10, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=major, minor_radius=minor,
                                     major_segments=major_segments, minor_segments=minor_segments,
                                     location=(0, 0, 0), rotation=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    move_to(obj, coll)
    obj.location = loc
    obj.rotation_euler = Euler(rot)
    if parent is not None:
        obj.parent = parent
    if mat is not None:
        obj.data.materials.append(mat)
    shade_smooth(obj)
    return obj


def rot_to(target, loc=(0, 0, 0)):
    d = Vector(target) - Vector(loc)
    return d.to_track_quat("-Z", "Y").to_euler()


# ----------------------------------------------------------------------------
# 01 城市搭建：几何节点（Voronoi -> 砖墙纹理 -> Set Position 抬升）
# ----------------------------------------------------------------------------

def make_city_material(name, warm_ratio=0.18, emission_strength=9.0, tint=(0.12, 0.62, 1.0)):
    """夜景都市玻璃幕墙：暗色金属墙 + 小窗点阵自发光（冷蓝为主、少量暖黄）。"""
    mat, nt, out = new_mat(name)
    N = nt.nodes
    L = nt.links

    bsdf = N.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (500, 0)
    bsdf.inputs["Base Color"].default_value = (0.012, 0.02, 0.04, 1)
    bsdf.inputs["Metallic"].default_value = 0.7
    bsdf.inputs["Roughness"].default_value = 0.32
    L.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = N.new("ShaderNodeTexCoord")
    tc.location = (-1400, 0)

    # 小窗：Voronoi F1 距离 -> 色带，每个小格中心一个发光点
    vor = N.new("ShaderNodeTexVoronoi")
    vor.location = (-1100, 150)
    vor.voronoi_dimensions = "3D"
    vor.feature = "F1"
    vor.distance = "CHEBYCHEV"
    vor.inputs["Scale"].default_value = 5.0
    vor.inputs["Randomness"].default_value = 0.85
    L.new(tc.outputs["Object"], vor.inputs["Vector"])

    ramp_win = N.new("ShaderNodeValToRGB")
    ramp_win.location = (-850, 220)
    cr = ramp_win.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].position = 0.0
    cr.elements[0].color = (1, 1, 1, 1)
    cr.elements[1].position = 0.21
    cr.elements[1].color = (0, 0, 0, 1)
    L.new(vor.outputs["Distance"], ramp_win.inputs["Factor"])

    # 逐窗随机亮度：Voronoi 颜色 -> 阈值
    sep = N.new("ShaderNodeSeparateColor")
    sep.location = (-1100, -120)
    L.new(vor.outputs["Color"], sep.inputs["Color"])
    thr = N.new("ShaderNodeMath")
    thr.operation = "GREATER_THAN"
    thr.location = (-880, -80)
    thr.inputs[1].default_value = 0.30
    L.new(sep.outputs["Red"], thr.inputs[0])

    # 窗户横竖分格：Brick 纹理的灰泥线把发光点切成窗格
    brick = N.new("ShaderNodeTexBrick")
    brick.location = (-1100, -400)
    brick.offset = 0.5
    brick.offset_frequency = 2
    brick.squash = 1.0
    brick.squash_frequency = 2
    brick.inputs["Color1"].default_value = (1, 1, 1, 1)
    brick.inputs["Color2"].default_value = (1, 1, 1, 1)
    brick.inputs["Mortar"].default_value = (0, 0, 0, 1)
    brick.inputs["Scale"].default_value = 1.0
    brick.inputs["Mortar Size"].default_value = 0.06
    brick.inputs["Mortar Smooth"].default_value = 0.1
    brick.inputs["Brick Width"].default_value = 0.5
    brick.inputs["Row Height"].default_value = 0.25
    mp = N.new("ShaderNodeMapping")
    mp.location = (-1300, -400)
    mp.inputs["Scale"].default_value = (2.8, 2.8, 1.9)
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    L.new(mp.outputs["Vector"], brick.inputs["Vector"])

    # 亮窗团簇：低频噪波
    cluster = N.new("ShaderNodeTexNoise")
    cluster.location = (-1100, 520)
    cluster.inputs["Scale"].default_value = 0.16
    cluster.inputs["Detail"].default_value = 2.0
    L.new(tc.outputs["Object"], cluster.inputs["Vector"])
    cl_ramp = N.new("ShaderNodeMapRange")
    cl_ramp.location = (-880, 520)
    cl_ramp.inputs["From Min"].default_value = 0.42
    cl_ramp.inputs["From Max"].default_value = 0.62
    cl_ramp.inputs["To Min"].default_value = 0.14
    cl_ramp.inputs["To Max"].default_value = 1.0
    L.new(cluster.outputs["Factor"], cl_ramp.inputs["Value"])

    mul1 = N.new("ShaderNodeMath"); mul1.operation = "MULTIPLY"
    mul1.location = (-620, 150)
    L.new(ramp_win.outputs["Color"], mul1.inputs[0])
    L.new(thr.outputs["Value"], mul1.inputs[1])
    mul2 = N.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"
    mul2.location = (-440, 150)
    L.new(mul1.outputs["Value"], mul2.inputs[0])
    L.new(brick.outputs["Color"], mul2.inputs[1])
    mul3 = N.new("ShaderNodeMath"); mul3.operation = "MULTIPLY"
    mul3.location = (-260, 150)
    L.new(mul2.outputs["Value"], mul3.inputs[0])
    L.new(cl_ramp.outputs["Result"], mul3.inputs[1])

    # 高度越高暖色窗比例越大
    sepz = N.new("ShaderNodeSeparateXYZ")
    sepz.location = (-1100, 820)
    L.new(tc.outputs["Object"], sepz.inputs["Vector"])
    hmap = N.new("ShaderNodeMapRange")
    hmap.location = (-880, 820)
    hmap.inputs["From Min"].default_value = 2.0
    hmap.inputs["From Max"].default_value = 18.0
    hmap.inputs["To Min"].default_value = 0.0
    hmap.inputs["To Max"].default_value = 1.0
    L.new(sepz.outputs["Z"], hmap.inputs["Value"])
    mix_warm = N.new("ShaderNodeMix")
    mix_warm.data_type = "RGBA"
    mix_warm.location = (-620, 620)
    mix_warm.inputs[6].default_value = (tint[0], tint[1], tint[2], 1)
    mix_warm.inputs[7].default_value = (1.0, 0.62, 0.22, 1)
    L.new(hmap.outputs["Result"], mix_warm.inputs[0])

    # 再叠一层独立冷暖：红通道大的格子偏暖
    warm_sel = N.new("ShaderNodeMath"); warm_sel.operation = "GREATER_THAN"
    warm_sel.location = (-620, 380)
    warm_sel.inputs[1].default_value = 0.86
    L.new(sep.outputs["Green"], warm_sel.inputs[0])
    mix_col = N.new("ShaderNodeMix"); mix_col.data_type = "RGBA"
    mix_col.location = (-380, 500)
    L.new(warm_sel.outputs["Value"], mix_col.inputs[0])
    L.new(mix_warm.outputs[2], mix_col.inputs[6])
    mix_col.inputs[7].default_value = (1.0, 0.72, 0.35, 1)

    # 顶面（法线朝上）压暗，让亮窗集中在立面
    nrm = N.new("ShaderNodeTexCoord"); nrm.location = (-1100, 1160)
    sepn = N.new("ShaderNodeSeparateXYZ"); sepn.location = (-900, 1160)
    L.new(nrm.outputs["Normal"], sepn.inputs["Vector"])
    nrm_mr = N.new("ShaderNodeMapRange"); nrm_mr.location = (-700, 1160)
    nrm_mr.inputs["From Min"].default_value = 0.25
    nrm_mr.inputs["From Max"].default_value = 0.9
    nrm_mr.inputs["To Min"].default_value = 1.0
    nrm_mr.inputs["To Max"].default_value = 0.10
    L.new(sepn.outputs["Z"], nrm_mr.inputs["Value"])

    em_mul = N.new("ShaderNodeMath"); em_mul.operation = "MULTIPLY"
    em_mul.location = (-80, 200)
    em_mul.inputs[1].default_value = emission_strength
    L.new(mul3.outputs["Value"], em_mul.inputs[0])
    em_mul2 = N.new("ShaderNodeMath"); em_mul2.operation = "MULTIPLY"; em_mul2.location = (120, 260)
    L.new(em_mul.outputs["Value"], em_mul2.inputs[0])
    L.new(nrm_mr.outputs["Result"], em_mul2.inputs[1])
    L.new(mix_col.outputs[2], bsdf.inputs["Emission Color"])
    L.new(em_mul2.outputs["Value"], bsdf.inputs["Emission Strength"])

    return mat


def make_city_gn(name, size, vertices, base_h, rand_h, radial_in, radial_full,
                 radial_out_start, radial_out_end, height_mat, tall=False,
                 footprint=0.88, zone_min=0.38, zone_max=0.50, fg_min=0.22,
                 fg_y0=-38.0, fg_y1=-8.0, clear_spots=None):
    """几何节点城市：网格点 -> 每点一个单位方块 -> 按半径/噪波/区域缩放并抬升。"""
    g = bpy.data.node_groups.new(name + "_GN", "GeometryNodeTree")
    g.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    N, L = g.nodes, g.links

    gout = N.new("NodeGroupOutput"); gout.location = (1900, 300)

    grid = N.new("GeometryNodeMeshGrid"); grid.location = (-1700, 500)
    grid.inputs["Size X"].default_value = size
    grid.inputs["Size Y"].default_value = size
    grid.inputs["Vertices X"].default_value = vertices
    grid.inputs["Vertices Y"].default_value = vertices

    pos = N.new("GeometryNodeInputPosition"); pos.location = (-1700, 100)

    def maprange(loc, fmin, fmax, tmin, tmax, interp="SMOOTHSTEP"):
        n = N.new("ShaderNodeMapRange"); n.location = loc
        n.interpolation_type = interp
        n.inputs["From Min"].default_value = fmin
        n.inputs["From Max"].default_value = fmax
        n.inputs["To Min"].default_value = tmin
        n.inputs["To Max"].default_value = tmax
        return n

    # ---- 平面坐标与半径 ----
    sepxyz = N.new("ShaderNodeSeparateXYZ"); sepxyz.location = (-1480, 100)
    L.new(pos.outputs["Position"], sepxyz.inputs["Vector"])
    comb_xy = N.new("ShaderNodeCombineXYZ"); comb_xy.location = (-1290, 100)
    L.new(sepxyz.outputs["X"], comb_xy.inputs["X"])
    L.new(sepxyz.outputs["Y"], comb_xy.inputs["Y"])
    vlen = N.new("ShaderNodeVectorMath"); vlen.operation = "LENGTH"; vlen.location = (-1100, 100)
    L.new(comb_xy.outputs["Vector"], vlen.inputs[0])

    # 径向遮罩：广场内清空 / 外缘渐隐
    mr_in = maprange((-900, 220), radial_in, radial_full, 0.0, 1.0)
    L.new(vlen.outputs["Value"], mr_in.inputs["Value"])
    mr_out = maprange((-900, -20), radial_out_start, radial_out_end, 1.0, 0.0)
    L.new(vlen.outputs["Value"], mr_out.inputs["Value"])
    m_rad = N.new("ShaderNodeMath"); m_rad.operation = "MULTIPLY"; m_rad.location = (-680, 100)
    L.new(mr_in.outputs["Result"], m_rad.inputs[0])
    L.new(mr_out.outputs["Result"], m_rad.inputs[1])
    mask = m_rad

    # 中心广场完全清空
    center = maprange((-900, -260), 9.0, 11.6, 0.0, 1.0)
    L.new(vlen.outputs["Value"], center.inputs["Value"])
    m_center = N.new("ShaderNodeMath"); m_center.operation = "MULTIPLY"; m_center.location = (-460, 0)
    L.new(mask.outputs["Value"], m_center.inputs[0])
    L.new(center.outputs["Result"], m_center.inputs[1])
    mask = m_center

    # 前景压低：靠近镜头的一侧楼更矮，给画面留出视线
    fg = maprange((-680, -800), fg_y0, fg_y1, fg_min, 1.0)
    L.new(sepxyz.outputs["Y"], fg.inputs["Value"])
    m_fg = N.new("ShaderNodeMath"); m_fg.operation = "MULTIPLY"; m_fg.location = (-440, -700)
    L.new(mask.outputs["Value"], m_fg.inputs[0])
    L.new(fg.outputs["Result"], m_fg.inputs[1])
    mask = m_fg

    if tall:
        zone_noise = N.new("ShaderNodeTexNoise"); zone_noise.location = (-900, -560)
        zone_noise.inputs["Scale"].default_value = 0.052
        zone_noise.inputs["Detail"].default_value = 2.0
        zone_noise.inputs["Roughness"].default_value = 0.55
        L.new(pos.outputs["Position"], zone_noise.inputs["Vector"])
        zone_mr = maprange((-680, -560), zone_min, zone_max, 0.0, 1.0)
        L.new(zone_noise.outputs["Factor"], zone_mr.inputs["Value"])
        m2 = N.new("ShaderNodeMath"); m2.operation = "MULTIPLY"; m2.location = (-260, -480)
        L.new(zone_mr.outputs["Result"], m2.inputs[0])
        L.new(mask.outputs["Value"], m2.inputs[1])
        mask = m2

    # 指定圆形区域清空高楼（给大型资产和招牌留位置）
    for (sx_, sy_, sr0, sr1) in (clear_spots or []):
        sub = N.new("ShaderNodeVectorMath"); sub.operation = "SUBTRACT"; sub.location = (-900, -1040)
        sub.inputs[1].default_value = (sx_, sy_, 0.0)
        L.new(pos.outputs["Position"], sub.inputs[0])
        slen = N.new("ShaderNodeVectorMath"); slen.operation = "LENGTH"; slen.location = (-700, -1040)
        L.new(sub.outputs["Vector"], slen.inputs[0])
        smr = maprange((-500, -1040), sr0, sr1, 0.0, 1.0)
        L.new(slen.outputs["Value"], smr.inputs["Value"])
        mm = N.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.location = (-240, -1040)
        L.new(mask.outputs["Value"], mm.inputs[0])
        L.new(smr.outputs["Result"], mm.inputs[1])
        mask = mm

    # ---- 高度：低频噪波给每栋楼不同身高 ----
    hn = N.new("ShaderNodeTexNoise"); hn.location = (-900, 560)
    hn.inputs["Scale"].default_value = 0.62
    hn.inputs["Detail"].default_value = 2.0
    hn.inputs["Roughness"].default_value = 0.5
    L.new(pos.outputs["Position"], hn.inputs["Vector"])
    h_rand = maprange((-680, 560), 0.28, 0.72, 0.0, 1.0, interp="LINEAR")
    L.new(hn.outputs["Factor"], h_rand.inputs["Value"])

    h_range = N.new("ShaderNodeMath"); h_range.operation = "MULTIPLY_ADD"; h_range.location = (-440, 560)
    h_range.inputs[1].default_value = rand_h
    h_range.inputs[2].default_value = base_h
    L.new(h_rand.outputs["Result"], h_range.inputs[0])

    h_masked = N.new("ShaderNodeMath"); h_masked.operation = "MULTIPLY"; h_masked.location = (-200, 420)
    L.new(h_range.outputs["Value"], h_masked.inputs[0])
    L.new(mask.outputs["Value"], h_masked.inputs[1])

    # ---- 占地宽窄：第二层噪波 ----
    wn = N.new("ShaderNodeTexNoise"); wn.location = (-900, 820)
    wn.inputs["Scale"].default_value = 1.9
    wn.inputs["Detail"].default_value = 1.0
    wn.inputs["Roughness"].default_value = 0.5
    L.new(pos.outputs["Position"], wn.inputs["Vector"])
    w_rand = maprange((-680, 820), 0.3, 0.7, 0.72, 1.08, interp="LINEAR")
    L.new(wn.outputs["Factor"], w_rand.inputs["Value"])
    # 第二层错开一些的噪波控制另一方向
    wn2 = N.new("ShaderNodeTexNoise"); wn2.location = (-900, 1060)
    wn2.inputs["Scale"].default_value = 2.1
    wn2.inputs["Detail"].default_value = 1.0
    wn2.inputs["Roughness"].default_value = 0.5
    mp2 = N.new("ShaderNodeVectorMath"); mp2.operation = "ADD"; mp2.location = (-1100, 1060)
    mp2.inputs[1].default_value = (7.3, 3.1, 0.0)
    L.new(pos.outputs["Position"], mp2.inputs[0])
    L.new(mp2.outputs["Vector"], wn2.inputs["Vector"])
    w_rand2 = maprange((-680, 1060), 0.3, 0.7, 0.72, 1.08, interp="LINEAR")
    L.new(wn2.outputs["Factor"], w_rand2.inputs["Value"])

    sx = N.new("ShaderNodeMath"); sx.operation = "MULTIPLY"; sx.location = (-200, 780)
    sx.inputs[1].default_value = footprint
    L.new(w_rand.outputs["Result"], sx.inputs[0])
    sy = N.new("ShaderNodeMath"); sy.operation = "MULTIPLY"; sy.location = (-200, 940)
    sy.inputs[1].default_value = footprint
    L.new(w_rand2.outputs["Result"], sy.inputs[0])

    scale_vec = N.new("ShaderNodeCombineXYZ"); scale_vec.location = (40, 620)
    L.new(sx.outputs["Value"], scale_vec.inputs["X"])
    L.new(sy.outputs["Value"], scale_vec.inputs["Y"])
    L.new(h_masked.outputs["Value"], scale_vec.inputs["Z"])

    # 只保留高度大于阈值的位置
    sel = N.new("ShaderNodeMath"); sel.operation = "GREATER_THAN"; sel.location = (40, 300)
    sel.inputs[1].default_value = 0.5
    L.new(h_masked.outputs["Value"], sel.inputs[0])

    # 单位方块：底部在 z=0，向上 1 米
    cube = N.new("GeometryNodeMeshCube"); cube.location = (40, 40)
    cube.inputs["Size"].default_value = (1.0, 1.0, 1.0)
    trans = N.new("GeometryNodeTransform"); trans.location = (260, 40)
    trans.inputs["Translation"].default_value = (0.0, 0.0, 0.5)
    L.new(cube.outputs["Mesh"], trans.inputs["Geometry"])

    inst = N.new("GeometryNodeInstanceOnPoints"); inst.location = (560, 420)
    L.new(grid.outputs["Mesh"], inst.inputs["Points"])
    L.new(sel.outputs["Value"], inst.inputs["Selection"])
    L.new(trans.outputs["Geometry"], inst.inputs["Instance"])
    L.new(scale_vec.outputs["Vector"], inst.inputs["Scale"])

    realize = N.new("GeometryNodeRealizeInstances"); realize.location = (1000, 420)
    L.new(inst.outputs["Instances"], realize.inputs["Geometry"])

    setmat = N.new("GeometryNodeSetMaterial"); setmat.location = (1280, 420)
    setmat.inputs["Material"].default_value = height_mat
    L.new(realize.outputs["Geometry"], setmat.inputs["Geometry"])
    L.new(setmat.outputs["Geometry"], gout.inputs[0])
    return g


def build_city_layers(coll):
    mat_base = make_city_material("MAT_City_Base", emission_strength=4.6, tint=(0.10, 0.58, 1.0))
    mat_tall = make_city_material("MAT_City_Tall", emission_strength=7.5, tint=(0.16, 0.66, 1.0))

    # 低层城区
    gn_base = make_city_gn("GN_City_Base", size=98.0, vertices=66, base_h=2.2, rand_h=3.4,
                           radial_in=7.6, radial_full=11.2, radial_out_start=43.0, radial_out_end=49.0,
                           height_mat=mat_base, tall=False, footprint=0.92,
                           fg_y0=-40.0, fg_y1=-6.0, fg_min=0.42)
    me = bpy.data.meshes.new("City_Base_mesh")
    ob = bpy.data.objects.new("City_Base", me)
    coll.objects.link(ob)
    mod = ob.modifiers.new("City_Base_GN", "NODES")
    mod.node_group = gn_base

    # 高层楼群
    gn_tall = make_city_gn("GN_City_Tall", size=98.0, vertices=56, base_h=7.0, rand_h=17.0,
                           radial_in=9.8, radial_full=14.5, radial_out_start=41.5, radial_out_end=47.5,
                           height_mat=mat_tall, tall=True, footprint=0.74, zone_min=0.38, zone_max=0.50,
                           fg_min=0.0, fg_y0=-19.0, fg_y1=1.0,
                           clear_spots=[(-20.5, 3.8, 3.8, 6.2), (19.0, 3.2, 3.8, 6.4), (-12.2, 8.2, 5.5, 9.8)])
    me2 = bpy.data.meshes.new("City_Tall_mesh")
    ob2 = bpy.data.objects.new("City_Tall", me2)
    coll.objects.link(ob2)
    mod2 = ob2.modifiers.new("City_Tall_GN", "NODES")
    mod2.node_group = gn_tall
    return ob, ob2


# ----------------------------------------------------------------------------
# 02 地板材质
# ----------------------------------------------------------------------------

def make_floor_material():
    mat, nt, out = new_mat("MAT_Floor_WetMetal")
    N, L = nt.nodes, nt.links
    bsdf = N.new("ShaderNodeBsdfPrincipled"); bsdf.location = (500, 0)
    bsdf.inputs["Metallic"].default_value = 0.86
    bsdf.inputs["Roughness"].default_value = 0.22
    L.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

    tc = N.new("ShaderNodeTexCoord"); tc.location = (-1300, 0)

    # 底色：深蓝黑与稍亮的蓝灰斑驳
    noise_c = N.new("ShaderNodeTexNoise"); noise_c.location = (-1050, 380)
    noise_c.inputs["Scale"].default_value = 0.22
    noise_c.inputs["Detail"].default_value = 4.0
    noise_c.inputs["Roughness"].default_value = 0.6
    L.new(tc.outputs["Object"], noise_c.inputs["Vector"])
    ramp_c = N.new("ShaderNodeValToRGB"); ramp_c.location = (-810, 380)
    ramp_c.color_ramp.elements[0].position = 0.35
    ramp_c.color_ramp.elements[0].color = (0.004, 0.008, 0.016, 1)
    ramp_c.color_ramp.elements[1].position = 0.72
    ramp_c.color_ramp.elements[1].color = (0.02, 0.045, 0.08, 1)
    L.new(noise_c.outputs["Factor"], ramp_c.inputs["Factor"])
    L.new(ramp_c.outputs["Color"], bsdf.inputs["Base Color"])

    # 粗糙度：湿地面反光
    noise_r = N.new("ShaderNodeTexNoise"); noise_r.location = (-1050, 80)
    noise_r.inputs["Scale"].default_value = 0.35
    noise_r.inputs["Detail"].default_value = 3.0
    L.new(tc.outputs["Object"], noise_r.inputs["Vector"])
    mr_r = N.new("ShaderNodeMapRange"); mr_r.location = (-810, 80)
    mr_r.inputs["From Min"].default_value = 0.32
    mr_r.inputs["From Max"].default_value = 0.7
    mr_r.inputs["To Min"].default_value = 0.08
    mr_r.inputs["To Max"].default_value = 0.4
    L.new(noise_r.outputs["Factor"], mr_r.inputs["Value"])
    L.new(mr_r.outputs["Result"], bsdf.inputs["Roughness"])

    # 地砖凹凸
    brick = N.new("ShaderNodeTexBrick"); brick.location = (-1050, -260)
    brick.offset = 0.5
    brick.offset_frequency = 2
    brick.squash = 1.0
    brick.squash_frequency = 2
    brick.inputs["Color1"].default_value = (0.5, 0.5, 0.5, 1)
    brick.inputs["Color2"].default_value = (0.42, 0.42, 0.42, 1)
    brick.inputs["Mortar"].default_value = (0, 0, 0, 1)
    brick.inputs["Scale"].default_value = 0.9
    brick.inputs["Mortar Size"].default_value = 0.025
    brick.inputs["Mortar Smooth"].default_value = 0.2
    brick.inputs["Brick Width"].default_value = 0.5
    brick.inputs["Row Height"].default_value = 0.5
    mp = N.new("ShaderNodeMapping"); mp.location = (-1280, -260)
    mp.inputs["Scale"].default_value = (1, 1, 1)
    mp.inputs["Rotation"].default_value = (0, 0, math.radians(45))
    L.new(tc.outputs["Object"], mp.inputs["Vector"])
    L.new(mp.outputs["Vector"], brick.inputs["Vector"])
    bump = N.new("ShaderNodeBump"); bump.location = (-400, -260)
    bump.inputs["Strength"].default_value = 0.18
    bump.inputs["Distance"].default_value = 0.08
    L.new(brick.outputs["Color"], bump.inputs["Height"])
    L.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    # 发光网格线：Voronoi 距边 -> 窄带青色
    vor = N.new("ShaderNodeTexVoronoi"); vor.location = (-1050, -600)
    vor.voronoi_dimensions = "3D"
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 0.55
    vor.inputs["Randomness"].default_value = 0.15
    L.new(tc.outputs["Object"], vor.inputs["Vector"])
    ramp_l = N.new("ShaderNodeValToRGB"); ramp_l.location = (-810, -600)
    cr = ramp_l.color_ramp
    cr.interpolation = "CONSTANT"
    cr.elements[0].position = 0.0
    cr.elements[0].color = (0.05, 0.5, 1.0, 1)
    cr.elements[1].position = 0.022
    cr.elements[1].color = (0, 0, 0, 1)
    L.new(vor.outputs["Distance"], ramp_l.inputs["Factor"])
    # 网格线亮度随低频噪波变化
    noise_l = N.new("ShaderNodeTexNoise"); noise_l.location = (-1050, -880)
    noise_l.inputs["Scale"].default_value = 0.12
    noise_l.inputs["Detail"].default_value = 2.0
    L.new(tc.outputs["Object"], noise_l.inputs["Vector"])
    mr_l = N.new("ShaderNodeMapRange"); mr_l.location = (-810, -880)
    mr_l.inputs["From Min"].default_value = 0.45
    mr_l.inputs["From Max"].default_value = 0.75
    mr_l.inputs["To Min"].default_value = 0.0
    mr_l.inputs["To Max"].default_value = 1.0
    L.new(noise_l.outputs["Factor"], mr_l.inputs["Value"])
    em_mul = N.new("ShaderNodeMath"); em_mul.operation = "MULTIPLY"; em_mul.location = (-520, -640)
    em_mul.inputs[1].default_value = 2.2
    L.new(mr_l.outputs["Result"], em_mul.inputs[0])
    L.new(ramp_l.outputs["Color"], bsdf.inputs["Emission Color"])
    L.new(em_mul.outputs["Value"], bsdf.inputs["Emission Strength"])

    return mat


def build_floor(coll):
    mat_floor = make_floor_material()
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=75.0)
    floor = mesh_obj("Floor_WetMetal", bm, coll, mat_floor, loc=(0, 0, -0.03))
    return floor, mat_floor


# ----------------------------------------------------------------------------
# 05 方块领域：三层方块 + 光环 + 基座
# ----------------------------------------------------------------------------

def make_plasma_material(name, c0, c1, c2, c3, strength, scale=1.5, speed=0.02, opacity=1.0,
                         rot=(0.4, 0.2, 0.7)):
    """方块领域材质：两层 4D 噪波叠加成流动的等离子纹理，四段色带，可选半透明。"""
    mat, nt, out = new_mat(name)
    N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord"); tc.location = (-1100, 0)
    mp = N.new("ShaderNodeMapping"); mp.location = (-900, 0)
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    mp.inputs["Rotation"].default_value = rot
    L.new(tc.outputs["Object"], mp.inputs["Vector"])

    noise = N.new("ShaderNodeTexNoise"); noise.location = (-660, 200)
    noise.noise_dimensions = "4D"
    noise.inputs["Scale"].default_value = 1.05
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.62
    noise.inputs["Distortion"].default_value = 2.6
    L.new(mp.outputs["Vector"], noise.inputs["Vector"])
    w = noise.inputs["W"]
    w.default_value = 0.0
    w.keyframe_insert("default_value", frame=1)
    w.default_value = speed * 300.0
    w.keyframe_insert("default_value", frame=301)

    noise2 = N.new("ShaderNodeTexNoise"); noise2.location = (-660, -180)
    noise2.noise_dimensions = "4D"
    noise2.inputs["Scale"].default_value = 2.6
    noise2.inputs["Detail"].default_value = 4.0
    noise2.inputs["Roughness"].default_value = 0.6
    noise2.inputs["Distortion"].default_value = 1.4
    L.new(mp.outputs["Vector"], noise2.inputs["Vector"])
    w2 = noise2.inputs["W"]
    w2.default_value = 3.0
    w2.keyframe_insert("default_value", frame=1)
    w2.default_value = 3.0 - speed * 220.0
    w2.keyframe_insert("default_value", frame=301)

    mixn = N.new("ShaderNodeMath"); mixn.operation = "MULTIPLY_ADD"; mixn.location = (-400, 80)
    mixn.inputs[1].default_value = 0.68
    mixn.inputs[2].default_value = 0.0
    L.new(noise.outputs["Factor"], mixn.inputs[0])
    mixn2 = N.new("ShaderNodeMath"); mixn2.operation = "MULTIPLY_ADD"; mixn2.location = (-220, 80)
    mixn2.inputs[1].default_value = 0.34
    L.new(noise2.outputs["Factor"], mixn2.inputs[0])
    L.new(mixn.outputs["Value"], mixn2.inputs[2])

    ramp = N.new("ShaderNodeValToRGB"); ramp.location = (0, 160)
    cr = ramp.color_ramp
    cr.interpolation = "EASE"
    cr.elements[0].position = 0.31; cr.elements[0].color = c0
    cr.elements[1].position = 0.77; cr.elements[1].color = c3
    e1 = cr.elements.new(0.47); e1.color = c1
    e2 = cr.elements.new(0.60); e2.color = c2
    L.new(mixn2.outputs["Value"], ramp.inputs["Factor"])

    em = N.new("ShaderNodeEmission"); em.location = (520, 120)
    em.inputs["Strength"].default_value = strength
    L.new(ramp.outputs["Color"], em.inputs["Color"])
    if opacity < 1.0:
        trans = N.new("ShaderNodeBsdfTransparent"); trans.location = (520, 320)
        mixs = N.new("ShaderNodeMixShader"); mixs.location = (760, 200)
        mixs.inputs[0].default_value = opacity
        L.new(trans.outputs["BSDF"], mixs.inputs[1])
        L.new(em.outputs["Emission"], mixs.inputs[2])
        L.new(mixs.outputs[0], out.inputs["Surface"])
        out.location = (1000, 200)
    else:
        L.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def make_wire_mat(name, color, strength):
    mat, nt, out = new_mat(name)
    N, L = nt.nodes, nt.links
    em = N.new("ShaderNodeEmission"); em.location = (0, 0)
    em.inputs["Color"].default_value = color
    em.inputs["Strength"].default_value = strength
    L.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def spin_keyframes(obj, axis, start, end, frame0=1, frame1=300):
    obj.rotation_euler[axis] = start
    obj.keyframe_insert("rotation_euler", index=axis, frame=frame0)
    obj.rotation_euler[axis] = end
    obj.keyframe_insert("rotation_euler", index=axis, frame=frame1)
    try:
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "LINEAR"
            fc.extrapolation = "LINEAR"
    except Exception:
        pass


def build_energy_domain(coll, center=(0, 0, 5.6)):
    cx, cy, cz = center

    metal_dark = principled("MAT_DarkMetal", base=(0.012, 0.018, 0.03, 1), metallic=0.85, roughness=0.28)
    cyan_glow = emission_mat("MAT_CyanGlow", (0.08, 0.62, 1.0, 1), 4.6)
    cyan_glow_soft = emission_mat("MAT_CyanGlow_Soft", (0.06, 0.42, 1.0, 1), 2.6)
    white_glow = emission_mat("MAT_WhiteGlow", (0.55, 0.82, 1.0, 1), 5.6)
    core_mat = principled("MAT_CubeCore", base=(0.004, 0.008, 0.02, 1), metallic=0.6, roughness=0.2,
                          emission=(0.02, 0.15, 0.5, 1), strength=1.2)

    plasma_blue = make_plasma_material(
        "MAT_Domain_Blue",
        c0=(0.0, 0.002, 0.02, 1), c1=(0.0, 0.06, 0.58, 1), c2=(0.0, 0.42, 1.0, 1),
        c3=(0.55, 0.9, 1.0, 1),
        strength=4.4, scale=1.45, speed=0.018, opacity=0.92, rot=(0.4, 0.2, 0.7))
    plasma_red = make_plasma_material(
        "MAT_Domain_Red",
        c0=(0.03, 0.002, 0.0, 1), c1=(0.48, 0.035, 0.003, 1), c2=(1.0, 0.25, 0.015, 1),
        c3=(1.0, 0.72, 0.20, 1),
        strength=7.0, scale=1.35, speed=0.022, opacity=0.16, rot=(-0.5, 0.34, 0.3))
    wire_blue = make_wire_mat("MAT_Domain_WireBlue", (0.10, 0.58, 1.0, 1), 6.0)
    wire_red = make_wire_mat("MAT_Domain_WireRed", (1.0, 0.26, 0.03, 1), 9.5)

    # 核心黑方块 + 中层蓝 + 外层橙红（三层嵌套，旋转不同）
    core = add_box("Domain_Core", (1.75, 1.75, 1.75), (cx, cy, cz), (0.5, 0.3, 0.6), core_mat, coll,
                   bevel=0.06, segments=2)
    blue = add_box("Domain_Blue", (2.6, 2.6, 2.6), (cx, cy, cz), (0.42, 0.3, 0.68), plasma_blue, coll,
                   bevel=0.02)
    red = add_box("Domain_Red", (3.7, 3.7, 3.7), (cx, cy, cz), (-0.5, 0.34, 0.3), plasma_red, coll,
                  bevel=0.02)

    blue_wire = add_box("Domain_BlueWire", (2.78, 2.78, 2.78), (0, 0, 0), (0, 0, 0), wire_blue, coll)
    blue_wire.parent = blue
    wm = blue_wire.modifiers.new("Wireframe", "WIREFRAME")
    wm.thickness = 0.05
    wm.use_replace = True

    red_wire = add_box("Domain_RedWire", (3.86, 3.86, 3.86), (0, 0, 0), (0, 0, 0), wire_red, coll)
    red_wire.parent = red
    wm2 = red_wire.modifiers.new("Wireframe", "WIREFRAME")
    wm2.thickness = 0.075
    wm2.use_replace = True

    # 外层再套一圈斜向细线框，加强“领域”的线笼层次
    red_wire2 = add_box("Domain_RedWireOuter", (4.25, 4.25, 4.25), (0, 0, 0), (0.35, -0.3, 0.5), wire_red, coll)
    red_wire2.parent = red
    wm3 = red_wire2.modifiers.new("Wireframe", "WIREFRAME")
    wm3.thickness = 0.03
    wm3.use_replace = True

    # 方块自转：中层与外星系反向
    spin_keyframes(blue, 2, 0.55, 0.55 + math.radians(360 * 0.35))
    spin_keyframes(red, 2, 0.2, 0.2 - math.radians(360 * 0.22))
    spin_keyframes(core, 2, 0.6, 0.6 + math.radians(360 * 0.5))

    # 环绕光圈
    ring_specs = [
        (4.1, 0.055, (0.0, 0.0, 0.0), (18, 8, 0), white_glow, 0.5),
        (4.95, 0.048, (0.0, 0.0, 0.0), (-12, -22, 25), cyan_glow, 0.7),
        (5.7, 0.045, (0.0, 0.0, 0.0), (64, 6, 18), white_glow, -0.5),
        (6.45, 0.04, (0.0, 0.0, 0.3), (-24, 30, -18), cyan_glow, 0.35),
        (5.35, 0.035, (0.0, 0.0, -0.4), (80, -15, 55), cyan_glow_soft, -0.3),
    ]
    rings = []
    for i, (rad, minor, off, rot, mat, rate) in enumerate(ring_specs):
        r = add_torus("Domain_Ring_%d" % (i + 1), rad, minor, (cx + off[0], cy + off[1], cz + off[2]),
                      tuple(math.radians(a) for a in rot), mat, coll)
        if rate:
            spin_keyframes(r, 2, math.radians(rot[2]), math.radians(rot[2]) + math.radians(360 * rate))
        rings.append(r)

    # 外层大光环：主环 + 细环 + 刻度
    halo_z = cz + 4.1
    halo = add_torus("Domain_HaloRing", 11.6, 0.075, (cx, cy, halo_z), (math.radians(4), math.radians(-3), 0), white_glow, coll)
    halo2 = add_torus("Domain_HaloRingInner", 10.65, 0.03, (cx, cy, halo_z + 0.02), (math.radians(4), math.radians(-3), 0), cyan_glow, coll)
    halo3 = add_torus("Domain_HaloRingOuter", 12.5, 0.028, (cx, cy, halo_z - 0.02), (math.radians(4), math.radians(-3), 0), cyan_glow_soft, coll)

    # 刻度环：120 个小方块沿圆周
    bm = bmesh.new()
    for i in range(144):
        a = 2 * math.pi * i / 144
        rr = 11.6
        rotm = bmesh.ops.create_cube(bm, size=1.0)
        verts = rotm["verts"]
        length = 0.62 if i % 6 == 0 else 0.26
        for v in verts:
            v.co.x *= length
            v.co.y *= 0.12
            v.co.z *= 0.05
        # 旋转到圆周方向
        ca, sa = math.cos(a), math.sin(a)
        for v in verts:
            x, y, z = v.co
            v.co.x = x * ca - y * sa + rr * ca
            v.co.y = x * sa + y * ca + rr * sa
            v.co.z = z
    ticks = mesh_obj("Domain_HaloTicks", bm, coll, white_glow)
    ticks.location = (cx, cy, halo_z + 0.12)
    ticks.rotation_euler = (math.radians(4), math.radians(-3), 0)

    # 基座：同心台阶圆柱 + 发光环
    pedistal = []
    steps = [(6.2, 0.3, 0.15), (5.0, 0.32, 0.44), (3.7, 0.4, 0.78), (2.35, 0.5, 1.22), (1.25, 0.9, 1.9)]
    for i, (rad, dep, z) in enumerate(steps):
        c = add_cylinder("Pedestal_Step_%d" % (i + 1), rad, dep, (cx, cy, z), mat=metal_dark, coll=coll,
                         segments=96, bevel=0.05, smooth=True)
        pedistal.append(c)
    for i, (rad, z) in enumerate([(6.15, 0.315), (4.95, 0.61), (3.65, 0.99), (2.3, 1.48), (1.2, 2.36)]):
        add_torus("Pedestal_GlowRing_%d" % (i + 1), rad, 0.055 if i < 3 else 0.07, (cx, cy, z), (0, 0, 0),
                  cyan_glow if i % 2 == 0 else white_glow, coll, major_segments=128)

    # 基座顶上的放射状发光片与光柱
    for i in range(12):
        a = 2 * math.pi * i / 12
        add_box("Pedestal_Fin_%02d" % i, (0.16, 0.5, 0.65),
                (cx + 1.75 * math.cos(a), cy + 1.75 * math.sin(a), 1.75), (0, 0, a), cyan_glow, coll,
                bevel=0.02)

    # 中央光柱 + 方块下方的能量束
    beam = add_cylinder("Energy_Beam", 0.36, cz - 2.2, (cx, cy, (cz + 2.1) / 2 + 0.55), mat=white_glow if False else cyan_glow_soft,
                        coll=coll, segments=48, radius2=0.55, smooth=True)
    beam2 = add_cylinder("Energy_BeamCore", 0.1, cz - 2.3, (cx, cy, (cz + 2.0) / 2 + 0.55), mat=white_glow,
                         coll=coll, segments=24, smooth=True)

    # 基座四周竖立光栅（细长发光条）
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8
        h = 5.5 + 1.5 * math.sin(i * 2.3)
        add_box("LightPillar_%02d" % i, (0.16, 0.16, h),
                (cx + 7.8 * math.cos(a), cy + 7.8 * math.sin(a), 0.2 + h / 2), (0, 0, a),
                cyan_glow if i % 3 else cyan_glow_soft, coll)

    # 广场外圈地面光环与放射光带
    for i, rr in enumerate([8.3, 9.3, 10.8]):
        add_torus("Plaza_FloorRing_%d" % i, rr, 0.045 if i < 2 else 0.06, (0, 0, 0.06), (0, 0, 0),
                  cyan_glow if i != 1 else white_glow, coll, major_segments=128)
    for i in range(10):
        a = 2 * math.pi * i / 10 + 0.31
        r0, r1 = 7.2, 10.4
        add_box("Plaza_FloorSpoke_%02d" % i, (r1 - r0, 0.09, 0.05),
                ((r0 + r1) / 2 * math.cos(a), (r0 + r1) / 2 * math.sin(a), 0.055), (0, 0, a),
                cyan_glow_soft if i % 2 else cyan_glow, coll)

    # 漂浮碎块
    debris_mats = [plasma_red, plasma_blue, cyan_glow, white_glow]
    for i in range(46):
        ang = random.uniform(0, 2 * math.pi)
        rr = random.uniform(3.2, 8.0)
        zz = cz + random.uniform(-2.6, 4.2)
        s = random.uniform(0.06, 0.24)
        mat = random.choice(debris_mats)
        d = add_box("Debris_%02d" % i, (s, s, s),
                    (cx + rr * math.cos(ang), cy + rr * math.sin(ang), zz),
                    (random.random() * 3, random.random() * 3, random.random() * 3), mat, coll)
        spin_keyframes(d, 1, 0, random.uniform(-4, 4))

    return {
        "core": core, "blue": blue, "red": red, "halo": halo, "ticks": ticks, "pedestal": pedistal,
    }


# ----------------------------------------------------------------------------
# 03 导入模型替身（程序化建模，自发光材质）
# ----------------------------------------------------------------------------

def build_billboard(coll, loc=(-12.2, 8.2, 16.8), rot=(math.radians(66), 0, math.radians(-24))):
    """橙色圆角招牌 CH0BBY：自发光面板 + 奶油色描边 + 白字 + 圆点 Logo。"""
    parent = bpy.data.objects.new("Billboard_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = Euler(rot)
    parent.scale = (1.0, 1.0, 1.0)

    orange = emission_mat("MAT_Sign_Orange", (1.0, 0.27, 0.02, 1), 2.0)
    deep = emission_mat("MAT_Sign_Deep", (0.42, 0.06, 0.005, 1), 1.2)
    cream = emission_mat("MAT_Sign_Cream", (1.0, 0.72, 0.30, 1), 3.0)
    white = emission_mat("MAT_Sign_White", (1.0, 0.93, 0.80, 1), 5.5)
    dark = principled("MAT_Sign_Frame", base=(0.015, 0.018, 0.025, 1), metallic=0.5, roughness=0.5)

    # 外描边（奶油色）与面板（橙色）
    add_box("Sign_Border", (9.85, 0.16, 3.35), (0, 0.04, 0), mat=cream, coll=coll, bevel=0.34, segments=4, parent=parent)
    add_box("Sign_Panel", (9.5, 0.22, 3.0), (0, -0.05, 0), mat=orange, coll=coll, bevel=0.3, segments=4, parent=parent)
    add_box("Sign_Frame", (10.15, 0.1, 3.65), (0, 0.17, 0), mat=dark, coll=coll, bevel=0.34, segments=3, parent=parent)

    # 左侧圆点 logo（深色圆 + 奶油色小圆）
    add_cylinder("Sign_Logo", 0.66, 0.07, (-3.45, -0.2, 0.06), (math.radians(90), 0, 0), deep, coll, segments=48, parent=parent)
    add_cylinder("Sign_LogoDot", 0.3, 0.06, (-3.45, -0.25, 0.06), (math.radians(90), 0, 0), white, coll, segments=32, parent=parent)

    # 文字 CH0BBY
    cu = bpy.data.curves.new("Sign_Text", type="FONT")
    cu.body = "CH0BBY"
    cu.size = 1.42
    cu.extrude = 0.035
    cu.align_x = "CENTER"
    cu.align_y = "CENTER"
    txt = bpy.data.objects.new("Sign_Text", cu)
    coll.objects.link(txt)
    txt.parent = parent
    txt.location = (0.62, -0.2, -0.05)
    txt.rotation_euler = Euler((math.radians(90), 0, 0))
    cu.materials.append(white)

    # 底部一条深色细横带，呼应参考图的描边
    add_box("Sign_Stripe", (8.5, 0.06, 0.11), (0.15, -0.17, -1.1), mat=deep, coll=coll, bevel=0.04, segments=2, parent=parent)
    return parent


def build_small_robot(coll, loc=(-6.6, -4.8, 0.41), rot_z=math.radians(35)):
    parent = bpy.data.objects.new("SmallRobot_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = Euler((0, 0, rot_z))

    white = principled("MAT_Robot_White", base=(0.42, 0.46, 0.54, 1), metallic=0.55, roughness=0.28, coat=0.4)
    dark = principled("MAT_Robot_Dark", base=(0.02, 0.025, 0.035, 1), metallic=0.6, roughness=0.35)
    eye = emission_mat("MAT_Robot_Eyes", (0.2, 0.85, 1.0, 1), 14.0)
    accent = emission_mat("MAT_Robot_Cyan", (0.12, 0.6, 1.0, 1), 7.0)

    add_box("SmallRobot_Body", (0.85, 0.72, 0.85), (0, 0, 0.72), mat=white, coll=coll, bevel=0.16, segments=3, parent=parent)
    add_box("SmallRobot_Head", (0.78, 0.66, 0.52), (0, -0.02, 1.42), mat=white, coll=coll, bevel=0.15, segments=3, parent=parent)
    add_box("SmallRobot_Visor", (0.6, 0.1, 0.26), (0, -0.34, 1.42), mat=dark, coll=coll, bevel=0.04, parent=parent)
    for sx in (-0.16, 0.16):
        add_sphere("SmallRobot_Eye_%s" % ("L" if sx < 0 else "R"), 0.065, (sx, -0.4, 1.43), eye, coll, subdiv=2, parent=parent)
    for sx in (-0.24, 0.24):
        add_box("SmallRobot_Leg_%s" % ("L" if sx < 0 else "R"), (0.26, 0.32, 0.4), (sx, 0, 0.2), mat=dark, coll=coll, bevel=0.06, parent=parent)
        add_box("SmallRobot_Arm_%s" % ("L" if sx < 0 else "R"), (0.2, 0.24, 0.55), (sx * 2.35, 0, 0.75), (0, math.radians(12 if sx < 0 else -12), 0), mat=white, coll=coll, bevel=0.06, parent=parent)
    add_box("SmallRobot_ChestGlow", (0.36, 0.06, 0.1), (0, -0.38, 0.92), mat=accent, coll=coll, bevel=0.02, parent=parent)
    # 天线
    add_cylinder("SmallRobot_Antenna", 0.025, 0.36, (0.18, 0, 1.86), mat=dark, coll=coll, segments=12, parent=parent)
    add_sphere("SmallRobot_AntennaTip", 0.055, (0.18, 0, 2.06), accent, coll, subdiv=2, parent=parent)
    return parent


def build_giant_robot(coll, loc=(-20.5, 3.5, 7.2), rot_z=math.radians(24)):
    """左侧大型机器人（替身模型）：白色装甲 + 深色关节 + 青色发光条，约 11 米高。"""
    parent = bpy.data.objects.new("GiantRobot_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = Euler((0, 0, rot_z))

    white = principled("MAT_GiantRobot_White", base=(0.34, 0.38, 0.45, 1), metallic=0.55, roughness=0.32, coat=0.25)
    grey = principled("MAT_GiantRobot_Grey", base=(0.07, 0.085, 0.12, 1), metallic=0.7, roughness=0.35)
    dark = principled("MAT_GiantRobot_Dark", base=(0.02, 0.025, 0.035, 1), metallic=0.6, roughness=0.4)
    cyan = emission_mat("MAT_GiantRobot_Cyan", (0.15, 0.7, 1.0, 1), 9.0)
    amber = emission_mat("MAT_GiantRobot_Amber", (1.0, 0.45, 0.1, 1), 7.0)

    # 腿与脚
    for sx in (-1.05, 1.05):
        add_box("GR_Leg_%s" % sx, (1.35, 1.5, 3.6), (sx, 0, 1.9), mat=grey, coll=coll, bevel=0.16, parent=parent)
        add_box("GR_Shin_%s" % sx, (1.55, 1.7, 1.1), (sx, -0.15, 3.35), mat=white, coll=coll, bevel=0.2, parent=parent)
        add_box("GR_Foot_%s" % sx, (1.7, 2.4, 0.75), (sx, -0.35, 0.38), mat=white, coll=coll, bevel=0.16, parent=parent)
        add_box("GR_KneeGlow_%s" % sx, (0.85, 0.1, 0.18), (sx, -0.92, 2.2), mat=cyan, coll=coll, bevel=0.04, parent=parent)
    # 腰胯
    add_box("GR_Pelvis", (3.0, 1.6, 1.2), (0, 0, 4.1), mat=grey, coll=coll, bevel=0.18, parent=parent)
    # 躯干
    add_box("GR_Torso", (3.9, 2.1, 2.9), (0, 0, 6.05), mat=white, coll=coll, bevel=0.28, segments=3, parent=parent)
    add_box("GR_ChestCore", (1.35, 0.16, 1.0), (0, -1.1, 6.15), mat=dark, coll=coll, bevel=0.1, parent=parent)
    add_cylinder("GR_ChestGlow", 0.34, 0.1, (0, -1.2, 6.15), (math.radians(90), 0, 0), cyan, coll, segments=32, parent=parent)
    add_box("GR_BellyGlow", (2.2, 0.1, 0.12), (0, -1.08, 5.15), mat=amber, coll=coll, bevel=0.03, parent=parent)
    # 肩甲
    for sx in (-2.65, 2.65):
        add_box("GR_Shoulder_%s" % sx, (1.75, 2.15, 1.7), (sx, 0, 7.25), mat=white, coll=coll, bevel=0.28, segments=3, parent=parent)
        add_box("GR_ShoulderGlow_%s" % sx, (0.9, 0.1, 0.18), (sx, -1.1, 7.25), mat=cyan, coll=coll, bevel=0.04, parent=parent)
        # 手臂
        add_box("GR_UpperArm_%s" % sx, (1.1, 1.25, 2.2), (sx * 1.08, 0, 5.9), mat=grey, coll=coll, bevel=0.16, parent=parent)
        add_box("GR_ForeArm_%s" % sx, (1.3, 1.45, 2.3), (sx * 1.12, -0.08, 3.95), mat=white, coll=coll, bevel=0.2, parent=parent)
        add_box("GR_Fist_%s" % sx, (1.2, 1.3, 0.9), (sx * 1.12, -0.08, 2.55), mat=dark, coll=coll, bevel=0.14, parent=parent)
    # 头与面罩
    add_box("GR_Neck", (1.1, 1.0, 0.55), (0, 0, 7.65), mat=grey, coll=coll, bevel=0.1, parent=parent)
    add_box("GR_Head", (1.95, 1.7, 1.45), (0, -0.05, 8.55), mat=white, coll=coll, bevel=0.24, segments=3, parent=parent)
    add_box("GR_Visor", (1.6, 0.14, 0.5), (0, -0.89, 8.55), mat=dark, coll=coll, bevel=0.08, parent=parent)
    add_box("GR_EyeBar", (1.15, 0.08, 0.16), (0, -0.98, 8.58), mat=cyan, coll=coll, bevel=0.04, parent=parent)
    for sx in (-0.78, 0.78):
        add_box("GR_Ear_%s" % sx, (0.34, 0.7, 0.7), (sx, 0, 8.55), mat=grey, coll=coll, bevel=0.08, parent=parent)
    add_cylinder("GR_Antenna", 0.05, 1.1, (0.45, 0.2, 9.65), (math.radians(-12), 0, 0), mat=grey, coll=coll, segments=12, parent=parent)
    add_sphere("GR_AntennaTip", 0.12, (0.45, 0.32, 10.25), amber, coll, subdiv=2, parent=parent)
    # 背部推进器
    for sx in (-0.9, 0.9):
        add_cylinder("GR_Thruster_%s" % sx, 0.4, 1.7, (sx, 1.1, 6.6), (math.radians(10), 0, 0), grey, coll, segments=24, parent=parent)
        add_cylinder("GR_ThrusterGlow_%s" % sx, 0.28, 0.15, (sx, 1.24, 5.78), (math.radians(10), 0, 0), cyan, coll, segments=24, parent=parent)
    return parent


def build_mecha(coll, loc=(19.0, 3.2, 5.0), rot_z=math.radians(-30)):
    """右侧重装机甲（替身模型）：厚重肩甲 + 炮管 + 冷蓝/暖橙点缀，约 11 米高。"""
    parent = bpy.data.objects.new("Mecha_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = Euler((0, 0, rot_z))

    armor = principled("MAT_Mecha_Armor", base=(0.085, 0.10, 0.14, 1), metallic=0.75, roughness=0.3)
    light = principled("MAT_Mecha_Light", base=(0.16, 0.19, 0.24, 1), metallic=0.6, roughness=0.32)
    dark = principled("MAT_Mecha_Dark", base=(0.03, 0.035, 0.045, 1), metallic=0.65, roughness=0.38)
    warm = emission_mat("MAT_Mecha_Warm", (1.0, 0.40, 0.07, 1), 9.0)
    cyan = emission_mat("MAT_Mecha_Cyan", (0.15, 0.65, 1.0, 1), 8.0)

    for sx in (-1.25, 1.25):
        add_box("Mecha_Leg_%s" % sx, (1.5, 1.7, 3.4), (sx, 0, 1.8), mat=dark, coll=coll, bevel=0.2, parent=parent)
        add_box("Mecha_Thigh_%s" % sx, (1.75, 1.9, 1.5), (sx, -0.15, 3.3), mat=armor, coll=coll, bevel=0.24, parent=parent)
        add_box("Mecha_Foot_%s" % sx, (1.9, 2.8, 0.8), (sx, -0.45, 0.4), mat=armor, coll=coll, bevel=0.18, parent=parent)
    add_box("Mecha_Waist", (3.1, 1.8, 1.2), (0, 0, 4.2), mat=dark, coll=coll, bevel=0.2, parent=parent)
    # 躯干更宽厚
    add_box("Mecha_Torso", (4.8, 2.7, 3.0), (0, 0, 6.15), mat=armor, coll=coll, bevel=0.35, segments=3, parent=parent)
    add_box("Mecha_ChestPlate", (3.4, 0.35, 2.0), (0, -1.45, 6.3), mat=light, coll=coll, bevel=0.22, parent=parent)
    add_box("Mecha_ChestGlow", (1.9, 0.14, 0.22), (0, -1.68, 6.65), mat=warm, coll=coll, bevel=0.06, parent=parent)
    add_box("Mecha_ChestGlow2", (1.1, 0.14, 0.16), (0, -1.68, 6.05), mat=cyan, coll=coll, bevel=0.05, parent=parent)
    add_cylinder("Mecha_Reactor", 0.5, 0.25, (0, -1.6, 5.4), (math.radians(90), 0, 0), warm, coll, segments=32, parent=parent)

    # 左肩巨型肩甲 + 右臂炮
    add_box("Mecha_ShoulderL", (2.5, 2.9, 2.6), (-3.35, 0, 7.35), mat=armor, coll=coll, bevel=0.4, segments=3, parent=parent)
    add_box("Mecha_ShoulderL_Glow", (1.6, 0.14, 0.22), (-3.35, -1.5, 7.4), mat=warm, coll=coll, bevel=0.06, parent=parent)
    add_box("Mecha_ArmL", (1.45, 1.6, 2.8), (-3.45, -0.1, 5.45), mat=dark, coll=coll, bevel=0.2, parent=parent)
    add_box("Mecha_ForeL", (1.75, 1.95, 2.5), (-3.5, -0.25, 3.45), mat=armor, coll=coll, bevel=0.26, parent=parent)
    add_box("Mecha_FistL", (1.5, 1.7, 1.05), (-3.5, -0.25, 2.2), mat=dark, coll=coll, bevel=0.16, parent=parent)

    add_box("Mecha_ShoulderR", (2.3, 2.6, 2.3), (3.25, 0, 7.25), mat=armor, coll=coll, bevel=0.36, segments=3, parent=parent)
    add_box("Mecha_ArmR", (1.4, 1.55, 2.4), (3.4, -0.35, 5.75), mat=dark, coll=coll, bevel=0.2, parent=parent)
    # 炮管组件
    add_box("Mecha_Cannon", (1.25, 3.0, 1.15), (3.5, -1.9, 5.2), (math.radians(-8), 0, 0), armor, coll, bevel=0.2, parent=parent)
    add_cylinder("Mecha_Barrel", 0.34, 3.0, (3.5, -4.1, 5.05), (math.radians(82), 0, 0), dark, coll, segments=24, parent=parent)
    add_cylinder("Mecha_Muzzle", 0.44, 0.35, (3.5, -5.55, 4.95), (math.radians(82), 0, 0), warm, coll, segments=24, parent=parent)
    add_box("Mecha_ArmR_Glow", (0.16, 0.14, 1.4), (2.62, -0.5, 6.2), mat=cyan, coll=coll, bevel=0.05, parent=parent)

    # 头部
    add_box("Mecha_Neck", (1.3, 1.2, 0.5), (0, 0.15, 7.75), mat=dark, coll=coll, bevel=0.1, parent=parent)
    add_box("Mecha_Head", (1.8, 1.9, 1.35), (0, -0.05, 8.55), mat=light, coll=coll, bevel=0.26, segments=3, parent=parent)
    add_box("Mecha_Visor", (1.45, 0.16, 0.32), (0, -1.02, 8.6), mat=dark, coll=coll, bevel=0.06, parent=parent)
    add_box("Mecha_Eye", (0.95, 0.08, 0.12), (0, -1.12, 8.6), mat=cyan, coll=coll, bevel=0.03, parent=parent)
    add_box("Mecha_Crest", (0.55, 1.5, 0.42), (0, 0.3, 9.42), mat=armor, coll=coll, bevel=0.1, parent=parent)
    add_cylinder("Mecha_Horn", 0.1, 1.5, (-0.55, 0.0, 9.75), (0, math.radians(-22), 0), light, coll, segments=12, parent=parent)
    add_cylinder("Mecha_Horn2", 0.1, 1.5, (0.55, 0.0, 9.75), (0, math.radians(22), 0), light, coll, segments=12, parent=parent)
    # 背部引擎
    for sx in (-1.3, 1.3):
        add_box("Mecha_Backpack_%s" % sx, (1.5, 1.2, 2.3), (sx, 1.55, 6.7), mat=dark, coll=coll, bevel=0.2, parent=parent)
        add_cylinder("Mecha_Jet_%s" % sx, 0.32, 0.7, (sx, 2.1, 5.6), (math.radians(-20), 0, 0), warm, coll, segments=20, parent=parent)
    return parent


def build_ship(coll, loc=(11.6, 0.8, 11.3), rot=(math.radians(18), math.radians(-6), math.radians(202)),
               scale=1.18, name="Ship"):
    """右侧亮青色飞船（替身模型）：白机身 + 青蓝发光侧板 + 橙色尾焰。"""
    parent = bpy.data.objects.new(name + "_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = Euler(rot)
    parent.scale = (scale, scale, scale)

    white = principled("MAT_%s_White" % name, base=(0.34, 0.42, 0.52, 1), metallic=0.5, roughness=0.28, coat=0.3,
                       emission=(0.05, 0.28, 0.55, 1), strength=0.35)
    grey = principled("MAT_%s_Grey" % name, base=(0.09, 0.11, 0.15, 1), metallic=0.7, roughness=0.33)
    dark = principled("MAT_%s_Dark" % name, base=(0.02, 0.03, 0.04, 1), metallic=0.6, roughness=0.35)
    cyan = emission_mat("MAT_%s_Cyan" % name, (0.12, 0.66, 1.0, 1), 7.0)
    flame = emission_mat("MAT_%s_Flame" % name, (1.0, 0.40, 0.08, 1), 11.0)

    # 机身（沿 X 轴为机头方向）
    body = add_box(name + "_Body", (5.2, 1.15, 0.62), (0, 0, 0), mat=white, coll=coll, bevel=0.26, segments=3, parent=parent)
    nose = add_box(name + "_Nose", (1.3, 0.7, 0.34), (3.05, 0, -0.02), mat=white, coll=coll, bevel=0.15, segments=3, parent=parent)
    canopy = add_box(name + "_Canopy", (1.5, 0.62, 0.3), (0.9, 0, 0.42), mat=cyan, coll=coll, bevel=0.13, segments=3, parent=parent)
    # 侧翼发光板
    for sy in (-1.45, 1.45):
        add_box(name + "_Wing_%s" % sy, (2.8, 1.45, 0.16), (-0.35, sy, -0.08), (math.radians(6 * (1 if sy > 0 else -1)), 0, math.radians(8 * (1 if sy > 0 else -1))), grey, coll, bevel=0.12, segments=2, parent=parent)
        add_box(name + "_WingGlow_%s" % sy, (2.35, 1.05, 0.14), (-0.3, sy * 1.04, 0.08), (0, 0, math.radians(10 * (1 if sy > 0 else -1))), cyan, coll, bevel=0.07, parent=parent)
        add_box(name + "_WingTip_%s" % sy, (0.55, 0.5, 0.5), (-1.65, sy * 1.25, 0.05), (0, 0, 0), white, coll, bevel=0.12, parent=parent)
    # 尾翼
    add_box(name + "_TailFin", (0.9, 0.14, 1.15), (-2.1, 0, 0.68), (0, math.radians(-18), 0), grey, coll, bevel=0.08, parent=parent)
    add_box(name + "_TailFinTip", (0.45, 0.16, 0.18), (-2.45, 0, 1.18), (0, math.radians(-18), 0), cyan, coll, bevel=0.04, parent=parent)
    # 引擎
    for sy in (-0.42, 0.42):
        add_cylinder(name + "_Engine_%s" % sy, 0.28, 0.85, (-2.8, sy, -0.02), (0, math.radians(90), 0), dark, coll, segments=24, parent=parent)
        add_cylinder(name + "_EngineGlow_%s" % sy, 0.22, 0.2, (-3.28, sy, -0.02), (0, math.radians(90), 0), flame, coll, segments=24, parent=parent)
    add_box(name + "_Stripe", (3.2, 0.06, 0.1), (-0.2, -0.59, 0.05), mat=grey, coll=coll, parent=parent)
    return parent


def build_hover_ship(coll, loc=(20.0, 17.0, 15.5), rot=(math.radians(12), math.radians(18), math.radians(-118))):
    """远景悬浮艇：深色机体 + 橙色尾焰。"""
    parent = bpy.data.objects.new("HoverShip_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc
    parent.rotation_euler = Euler(rot)

    dark = principled("MAT_Hover_Dark", base=(0.05, 0.065, 0.09, 1), metallic=0.75, roughness=0.3)
    light = principled("MAT_Hover_Light", base=(0.45, 0.5, 0.56, 1), metallic=0.6, roughness=0.32)
    warm = emission_mat("MAT_Hover_Warm", (1.0, 0.45, 0.1, 1), 20.0)
    cyan = emission_mat("MAT_Hover_Cyan", (0.2, 0.75, 1.0, 1), 14.0)

    add_box("Hover_Body", (3.6, 1.3, 0.7), (0, 0, 0), mat=dark, coll=coll, bevel=0.28, segments=3, parent=parent)
    add_box("Hover_Cockpit", (1.2, 0.75, 0.42), (0.8, 0, 0.42), mat=cyan, coll=coll, bevel=0.16, segments=3, parent=parent)
    for sy in (-1.0, 1.0):
        add_box("Hover_Pod_%s" % sy, (2.0, 0.55, 0.4), (-0.4, sy, -0.12), mat=light, coll=coll, bevel=0.15, segments=2, parent=parent)
        add_cylinder("Hover_Engine_%s" % sy, 0.26, 0.5, (-2.0, sy * 0.7, 0.0), (0, math.radians(90), 0), warm, coll, segments=20, parent=parent)
    add_box("Hover_Tail", (0.7, 0.12, 0.9), (-1.5, 0, 0.5), (0, math.radians(-20), 0), light, coll, bevel=0.06, parent=parent)
    return parent


def build_tree_island(coll, loc=(-14.6, -8.0, 6.6)):
    """左侧浮空岛 + 橙色发光树（替身模型）。"""
    parent = bpy.data.objects.new("TreeIsland_ROOT", None)
    coll.objects.link(parent)
    parent.location = loc

    rock = principled("MAT_Island_Rock", base=(0.03, 0.035, 0.05, 1), metallic=0.35, roughness=0.55)
    rock_em = principled("MAT_Island_RockGlow", base=(0.025, 0.03, 0.045, 1), metallic=0.3, roughness=0.5,
                         emission=(1.0, 0.3, 0.04, 1), strength=0.10)
    bark = principled("MAT_Tree_Bark", base=(0.04, 0.022, 0.012, 1), metallic=0.2, roughness=0.6,
                      emission=(1.0, 0.22, 0.02, 1), strength=0.35)
    leaf_a = emission_mat("MAT_Tree_LeafA", (1.0, 0.14, 0.004, 1), 1.15)
    leaf_b = emission_mat("MAT_Tree_LeafB", (1.0, 0.32, 0.03, 1), 1.35)
    leaf_c = emission_mat("MAT_Tree_LeafC", (1.0, 0.05, 0.002, 1), 0.9)

    # 浮空岛：倒置的变形球体
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=2.9)
    for v in bm.verts:
        v.co.z *= 0.5
        if v.co.z < 0:
            v.co.z *= 1.5 + 0.5 * math.sin(v.co.x * 2.3) * math.cos(v.co.y * 1.7)
        v.co.x += 0.25 * math.sin(v.co.z * 2.1)
        v.co.y += 0.25 * math.cos(v.co.z * 1.7)
    isl = mesh_obj("Island_Rock", bm, coll, rock, loc=(0, 0, 0), parent=parent)
    shade_smooth(isl)

    # 岛顶发光草皮
    add_cylinder("Island_Top", 2.65, 0.22, (0, 0, 1.42), mat=rock_em, coll=coll, segments=40, parent=parent)

    # 树干与枝丫
    trunk = add_cylinder("Tree_Trunk", 0.26, 2.7, (0, 0, 2.7), (math.radians(4), math.radians(6), 0), bark, coll, segments=16, radius2=0.13, parent=parent)
    branches = [
        ((0.75, 0.15, 3.85), (math.radians(8), math.radians(38), 0), 2.1, 0.1),
        ((-0.65, -0.2, 3.75), (math.radians(-5), math.radians(-40), 0), 1.9, 0.09),
        ((0.1, 0.7, 3.9), (math.radians(-42), math.radians(4), 0), 1.7, 0.085),
        ((-0.25, -0.65, 3.8), (math.radians(40), math.radians(-12), 0), 1.6, 0.08),
        ((0.05, 0.05, 4.3), (0, 0, 0), 1.3, 0.08),
    ]
    for i, (pos, rot, dep, rad) in enumerate(branches):
        add_cylinder("Tree_Branch_%d" % i, rad, dep, pos, rot, bark, coll, segments=12, radius2=rad * 0.4, parent=parent)

    # 树冠：发光球簇（暖橙/金/红三层）
    random.seed(77)
    clusters = [
        (0.95, 0.2, 5.0), (-0.85, -0.15, 4.85), (0.3, 0.95, 4.9), (-0.25, -0.85, 4.75),
        (0.7, -0.55, 5.15), (-0.55, 0.65, 5.05), (0.05, 0.1, 5.75), (0.0, 0.0, 5.2),
    ]
    for ci, (cx_, cy_, cz_) in enumerate(clusters):
        for j in range(6):
            rr = random.uniform(0.22, 0.44)
            ox = random.uniform(-0.55, 0.55); oy = random.uniform(-0.55, 0.55); oz = random.uniform(-0.35, 0.4)
            m = [leaf_a, leaf_b, leaf_c][(ci + j) % 3]
            add_sphere("Tree_Leaf_%d_%d" % (ci, j), rr, (cx_ + ox, cy_ + oy, cz_ + oz), m, coll, subdiv=1, parent=parent)
    # 飘落的发光粒子
    for j in range(16):
        add_sphere("Tree_Spark_%02d" % j, random.uniform(0.035, 0.08),
                   (random.uniform(-2.4, 2.4), random.uniform(-2.2, 2.2), random.uniform(1.8, 6.2)),
                   random.choice([leaf_b, leaf_a]), coll, subdiv=1, parent=parent)
    return parent


def build_foreground(coll, cam_loc=(0, -30.5, 15.0)):
    """前景：底部橙色发光边缘的平台 + 戴兜帽的小人剪影。"""
    dark = principled("MAT_Foreground_Dark", base=(0.006, 0.008, 0.012, 1), metallic=0.4, roughness=0.5)
    cloth = principled("MAT_Figure_Cloak", base=(0.016, 0.022, 0.034, 1), metallic=0.1, roughness=0.8)
    rim = emission_mat("MAT_Foreground_Orange", (1.0, 0.34, 0.05, 1), 6.5)
    rim_bright = emission_mat("MAT_Foreground_OrangeBright", (1.0, 0.55, 0.16, 1), 10.0)

    # 前景楼顶：位于镜头下方，顶边横穿画面底部（顶面高 2.8 米）
    add_box("FG_Ledge", (26.0, 3.6, 2.9), (-4.5, -13.6, 1.45), mat=dark, coll=coll, bevel=0.14)
    add_box("FG_LedgeParapet", (26.0, 0.26, 0.4), (-4.5, -11.92, 3.08), mat=dark, coll=coll, bevel=0.08)
    # 朝向镜头的一条橙色发光线
    add_box("FG_LedgeEdge", (26.0, 0.1, 0.14), (-4.5, -11.78, 3.06), mat=rim, coll=coll)
    add_box("FG_LedgeTopLine", (26.0, 0.07, 0.05), (-4.5, -11.82, 3.3), mat=rim_bright, coll=coll)

    # 兜帽小人：面向城市（背对镜头）
    fig = bpy.data.objects.new("FG_HoodedFigure_ROOT", None)
    coll.objects.link(fig)
    fig.location = (-6.4, -11.9, 3.3)
    fig.rotation_euler = Euler((0, 0, math.radians(8)))
    fig.scale = (1.6, 1.6, 1.6)
    add_cylinder("Figure_Cloak", 0.5, 1.3, (0, 0, 0.65), mat=cloth, coll=coll, segments=24, radius2=0.23, parent=fig, smooth=True)
    add_sphere("Figure_Shoulders", 0.42, (0, 0, 1.16), cloth, coll, subdiv=2, scale=(1.12, 0.85, 0.7), parent=fig)
    add_sphere("Figure_Hood", 0.32, (0, -0.02, 1.52), cloth, coll, subdiv=2, scale=(0.95, 1.0, 1.12), parent=fig)
    add_sphere("Figure_HoodTip", 0.16, (0, 0.06, 1.78), cloth, coll, subdiv=2, scale=(0.9, 1.0, 1.3), parent=fig)
    add_box("Figure_RimLight", (1.2, 0.05, 0.04), (-6.4, -12.25, 3.305), mat=rim, coll=coll)
    return fig


def build_assets(coll):
    plinth_mat = principled("MAT_AssetPlinth", base=(0.012, 0.016, 0.025, 1), metallic=0.7, roughness=0.35)
    add_box("GiantRobot_Plinth", (5.6, 4.6, 7.2), (-20.5, 3.5, 3.6), mat=plinth_mat, coll=coll, bevel=0.2)
    add_box("Mecha_Plinth", (5.8, 4.8, 5.0), (19.0, 3.2, 2.5), mat=plinth_mat, coll=coll, bevel=0.2)
    build_billboard(coll)
    build_small_robot(coll)
    build_giant_robot(coll)
    build_mecha(coll)
    build_ship(coll)
    build_hover_ship(coll)
    build_tree_island(coll)
    build_foreground(coll)


# ----------------------------------------------------------------------------
# 06 体积雾
# ----------------------------------------------------------------------------

def build_fog(coll):
    mat, nt, out = new_mat("MAT_Fog_Volume")
    N, L = nt.nodes, nt.links

    vol = N.new("ShaderNodeVolumePrincipled"); vol.location = (60, 0)
    vol.inputs["Color"].default_value = (0.20, 0.38, 0.82, 1)
    vol.inputs["Density"].default_value = 0.0075
    vol.inputs["Anisotropy"].default_value = 0.4
    vol.inputs["Absorption Color"].default_value = (0.02, 0.05, 0.15, 1)
    L.new(vol.outputs["Volume"], out.inputs["Volume"])

    # 低频 4D 噪波轻微扰动密度，W 关键帧慢速漂移
    tc = N.new("ShaderNodeTexCoord"); tc.location = (-900, 120)
    noise = N.new("ShaderNodeTexNoise"); noise.location = (-680, 120)
    noise.noise_dimensions = "4D"
    noise.inputs["Scale"].default_value = 0.055
    noise.inputs["Detail"].default_value = 2.0
    noise.inputs["Roughness"].default_value = 0.55
    L.new(tc.outputs["Object"], noise.inputs["Vector"])
    w = noise.inputs["W"]
    w.default_value = 0.0
    w.keyframe_insert("default_value", frame=1)
    w.default_value = 0.35
    w.keyframe_insert("default_value", frame=301)

    mr = N.new("ShaderNodeMapRange"); mr.location = (-440, 120)
    mr.inputs["From Min"].default_value = 0.3
    mr.inputs["From Max"].default_value = 0.7
    mr.inputs["To Min"].default_value = 0.55
    mr.inputs["To Max"].default_value = 1.45
    L.new(noise.outputs["Factor"], mr.inputs["Value"])
    mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.location = (-200, 120)
    mul.inputs[1].default_value = 0.0078
    L.new(mr.outputs["Result"], mul.inputs[0])
    L.new(mul.outputs["Value"], vol.inputs["Density"])

    # 雾体：覆盖整个城区的立方体
    obj = add_box("Fog_Volume", (86.0, 86.0, 26.0), (0, 2.0, 8.5), mat=None, coll=coll)
    obj.data.materials.append(mat)
    obj.display_type = "WIRE"
    return obj


# ----------------------------------------------------------------------------
# 07 场景打光
# ----------------------------------------------------------------------------

def add_area_light(name, loc, target, power, color, size, coll):
    light = bpy.data.lights.new(name, type="AREA")
    light.energy = power
    light.color = color
    light.shape = "DISK"
    light.size = size
    obj = bpy.data.objects.new(name, light)
    coll.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot_to(target, loc)
    return obj


def add_point_light(name, loc, power, color, radius, coll):
    light = bpy.data.lights.new(name, type="POINT")
    light.energy = power
    light.color = color
    light.shadow_soft_size = radius
    obj = bpy.data.objects.new(name, light)
    coll.objects.link(obj)
    obj.location = loc
    return obj


def add_spot_light(name, loc, target, power, color, size, blend, spot_size_deg, coll):
    light = bpy.data.lights.new(name, type="SPOT")
    light.energy = power
    light.color = color
    light.shadow_soft_size = size
    light.spot_size = math.radians(spot_size_deg)
    light.spot_blend = blend
    obj = bpy.data.objects.new(name, light)
    coll.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rot_to(target, loc)
    return obj


def build_lights(coll):
    # 世界背景：深蓝夜空
    world = bpy.data.worlds.new("World_Night")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.002, 0.004, 0.012, 1)
        bg.inputs["Strength"].default_value = 0.25

    # 冷蓝主光：左后上方大面积
    add_area_light("Light_Key_Cool", (-16, -4, 24), (0, 0, 4), 2600, (0.35, 0.6, 1.0), 16, coll)
    add_area_light("Light_Front_Fill", (0, -27, 15), (0, 0, 6), 950, (0.30, 0.52, 1.0), 18, coll)
    # 右后暖色轮廓
    add_area_light("Light_Rim_Warm", (20, 18, 14), (0, 0, 5), 2300, (1.0, 0.42, 0.14), 12, coll)
    # 顶部偏蓝补光
    add_area_light("Light_Top_Fill", (4, 2, 27), (0, 0, 4), 900, (0.3, 0.5, 0.95), 20, coll)
    # 镜头左侧斜射体积光
    add_spot_light("Light_Ray_Left", (-24, -16, 22), (0, 2, 4), 18000, (0.45, 0.72, 1.0), 0.8, 0.3, 36, coll)
    add_spot_light("Light_Ray_Right", (24, -10, 19), (0, 2, 5), 8500, (0.4, 0.68, 1.0), 0.8, 0.35, 32, coll)
    add_area_light("Light_Back_Glow", (0, 44, 20), (0, 0, 6), 7000, (0.22, 0.5, 1.0), 34, coll)
    add_point_light("Light_FG_Rim", (-5.2, -10.2, 5.4), 70, (0.4, 0.7, 1.0), 0.8, coll)
    # 方块领域内暖光 + 冷光
    add_point_light("Light_Core_Warm", (0, 0, 5.4), 700, (1.0, 0.38, 0.1), 1.6, coll)
    add_point_light("Light_Core_Blue", (0, -2.6, 4.6), 420, (0.2, 0.55, 1.0), 1.2, coll)
    # 基座下方青色补光
    add_point_light("Light_Plaza_Cyan", (0, 4.8, 2.6), 300, (0.15, 0.55, 1.0), 1.2, coll)
    # 招牌暖光
    add_point_light("Light_Sign_Warm", (-11.5, 11.5, 13.2), 320, (1.0, 0.45, 0.12), 2.0, coll)
    # 浮空树暖光
    add_point_light("Light_Tree_Warm", (-13.8, -8.6, 9.5), 420, (1.0, 0.42, 0.1), 1.6, coll)
    # 飞船冷光
    add_point_light("Light_Ship_Cyan", (10.5, -7.0, 9.2), 220, (0.3, 0.75, 1.0), 1.2, coll)
    # 前景暖光轮廓
    add_point_light("Light_FG_Warm", (-5.0, -11.2, 4.4), 90, (1.0, 0.42, 0.12), 0.6, coll)
    add_point_light("Light_Robot_Cyan", (-19.5, 1.0, 13.0), 420, (0.25, 0.6, 1.0), 2.0, coll)
    add_point_light("Light_Mecha_Warm", (17.5, 2.0, 11.5), 420, (1.0, 0.45, 0.15), 2.0, coll)


# ----------------------------------------------------------------------------
# 08 后期合成
# ----------------------------------------------------------------------------

def build_compositor():
    sc = bpy.context.scene
    c = bpy.data.node_groups.new("Compositor_EnergyCity", "CompositorNodeTree")
    c.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    N, L = c.nodes, c.links

    rl = N.new("CompositorNodeRLayers"); rl.location = (-700, 0)
    out = N.new("NodeGroupOutput"); out.location = (700, 0)

    glare = N.new("CompositorNodeGlare"); glare.location = (-400, 100)
    try:
        glare.inputs["Type"].default_value = "Bloom"
    except Exception:
        try:
            glare.inputs["Type"].default_value = "Fog Glow"
        except Exception:
            pass
    try:
        glare.inputs["Quality"].default_value = "High"
    except Exception:
        pass
    for k, v in (("Threshold", 1.15), ("Strength", 0.72), ("Size", 0.68), ("Satisfaction", None)):
        if k in glare.inputs and v is not None:
            try:
                glare.inputs[k].default_value = v
            except Exception:
                pass

    streaks = N.new("CompositorNodeGlare"); streaks.location = (-120, 100)
    try:
        streaks.inputs["Type"].default_value = "Streaks"
        streaks.inputs["Quality"].default_value = "High"
    except Exception:
        pass
    for k, v in (("Threshold", 3.0), ("Strength", 0.18), ("Streaks", 5), ("Fade", 0.88), ("Angle", math.radians(15))):
        if k in streaks.inputs:
            try:
                streaks.inputs[k].default_value = v
            except Exception:
                pass

    lens = N.new("CompositorNodeLensdist"); lens.location = (160, 100)
    for k, v in (("Distortion", 0.012), ("Dispersion", 0.012)):
        if k in lens.inputs:
            lens.inputs[k].default_value = v

    cb = N.new("CompositorNodeColorBalance"); cb.location = (400, 100)
    try:
        cb.inputs["Type"].default_value = "Lift/Gamma/Gain"
    except Exception:
        pass

    L.new(rl.outputs["Image"], glare.inputs["Image"])
    L.new(glare.outputs["Image"], streaks.inputs["Image"])
    L.new(streaks.outputs["Image"], lens.inputs["Image"])
    L.new(lens.outputs["Image"], cb.inputs["Image"])
    L.new(cb.outputs["Image"], out.inputs[0])

    sc.compositing_node_group = c
    sc.render.use_compositing = True
    sc.render.compositor_device = "GPU" if False else "CPU"
    return c


# ----------------------------------------------------------------------------
# 摄像机与渲染设置
# ----------------------------------------------------------------------------

def build_camera(coll):
    cam_data = bpy.data.cameras.new("Camera_EnergyCity")
    cam_data.lens = 24.0
    cam_data.sensor_width = 36.0
    cam = bpy.data.objects.new("Camera", cam_data)
    coll.objects.link(cam)
    bpy.context.scene.camera = cam

    # 动画：镜头缓慢推进并略微下降（帧 1-300）
    key_a = (1.2, -31.0, 15.4)
    key_b = (0.2, -25.0, 12.6)
    tgt_a = (0.0, 0.8, 5.9)
    tgt_b = (0.0, 0.4, 5.8)
    cam.location = key_a
    cam.rotation_euler = rot_to(tgt_a, key_a)
    cam.keyframe_insert("location", frame=1)
    cam.keyframe_insert("rotation_euler", frame=1)
    cam.location = key_b
    cam.rotation_euler = rot_to(tgt_b, key_b)
    cam.keyframe_insert("location", frame=300)
    cam.keyframe_insert("rotation_euler", frame=300)
    # 结束帧放回与起始一致以便静态渲染用帧 1? 只给关键帧
    return cam


def setup_render():
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.cycles.device = "GPU"
    sc.cycles.samples = 96
    sc.cycles.use_denoising = True
    try:
        sc.cycles.denoiser = "OPENIMAGEDENOISE"
    except Exception:
        pass
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 4
    sc.cycles.volume_bounces = 1
    sc.cycles.transparent_max_bounces = 6
    sc.cycles.sample_clamp_indirect = 6.0
    sc.cycles.volume_step_rate = 1.0
    sc.cycles.use_light_tree = True
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080
    sc.render.resolution_percentage = 100
    sc.render.fps = 24
    sc.frame_start = 1
    sc.frame_end = 300
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = "Medium High Contrast"
    except Exception:
        pass
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0


# ----------------------------------------------------------------------------
# 主流程
# ----------------------------------------------------------------------------

def main():
    reset_scene()
    setup_render()

    c_city = new_collection("01_City")
    c_floor = new_collection("02_Floor")
    c_energy = new_collection("03_EnergyDomain")
    c_assets = new_collection("04_Assets")
    c_fog = new_collection("05_Fog")
    c_lights = new_collection("06_Lights")
    c_cam = new_collection("07_Camera")

    build_city_layers(c_city)
    build_floor(c_floor)
    build_energy_domain(c_energy)
    build_assets(c_assets)
    build_fog(c_fog)
    build_lights(c_lights)
    build_camera(c_cam)
    build_compositor()

    bpy.context.scene.frame_set(1)
    blend_path = os.path.join(HERE, "energy_cube_city.blend")
    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    print("SAVED", blend_path)


if __name__ == "__main__":
    main()
