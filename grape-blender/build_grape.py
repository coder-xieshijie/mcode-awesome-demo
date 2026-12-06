# -*- coding: utf-8 -*-
"""
葡萄建模：按 B 站教程《blender | 葡萄建模教程》（BV1j4tw66ExR，作者 奶油小狗设计）逐步复刻。

用法：
  blender -b -P build_grape.py          # 无界面重建并保存 grape.blend
  或在 Blender 里打开后运行（会清空当前场景）。

脚本按教程字幕的先后顺序实现；教程没讲的相机、灯光、世界环境在最后单独列出。
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__)) if "__file__" in globals() else os.getcwd()
OUT_BLEND = os.path.join(HERE, "grape.blend")

# ---------------------------------------------------------------- 教程里读到的数值
CUP_BOTTOM_SCALE = 0.3065      # 框选最下方的点，S 缩小
CUP_BOTTOM_DZ = -0.1855        # G+Z 往下移一点
CUP_RIM_DZ = 0.5138            # 框选上方的点，E+Z 往上挤出
CUP_RIM_SCALE = 0.649          # S 缩小
CUP_MID_DZ = -0.17127          # 框选中间的点，G+Z 往下移一点
CUP_LOOP1_SY = 1.468           # Ctrl+R 环切后 S+Y 放大
CUP_LOOP2_SX = 1.41            # 再 Ctrl+R 横向环切后 S+X 放大

GRAPE_DZ = 1.2739              # 经纬球 G+Z 移上来
GRAPE_S = 0.225                # S 缩小
GRAPE_SZ = 1.115               # S+Z 拉长一点
ARRAY_OFFSET = 1.1             # 三个阵列修改器的相对偏移
ARRAY_COUNTS = (3, 3, 6)       # 三个阵列修改器的数量
CLUSTER_DX = -0.46             # 顶视图 G+X 移动
CLUSTER_DY = -0.48813          # 再 G+Y 往下移
CLUSTER_S = 0.92               # S 缩小一点，对齐下面模型的开口

GRAPE_FRICTION = 0.3
GRAPE_MARGIN = 0.004
CUP_FRICTION = 0.8
CUP_MARGIN = 0.004
GRAPE_MASS = 3.0

# 教程是手动播放、在满意的一帧（第 44 帧）暂停。刚体模拟是混沌的，每次结果都不同，
# 所以脚本模拟到第 110 帧，按下面的判据自动挑一帧；不合格就整场重建再来。
SIM_MAX_FRAME = 110
SIM_PICK_RANGE = (50, 110)
SIM_MAX_ATTEMPTS = 2         # 整场重建的次数上限（每次模拟结果不同；单次约半分钟）
SIM_TARGET_RATIO = 1.0         # 落定后的葡萄串高宽比约 0.9–1.0（教程成片约 1.4，是回弹中暂停的结果）
SIM_ACCEPT_PENALTY = 0.3

SKIN_SCALE = 0.1954            # A 全选后 Ctrl+A 缩小（蒙皮半径 0.25 × 0.1954）
SKIN_END_SCALE = 2.329         # 葡萄末端挤出后放大
SKIN_TOP_SCALE = 1.3275        # 最上方的点挤出后放大
STEM_ABOVE_TOP = 0.55          # 枝干顶端高出葡萄串顶部的距离（教程里顶端在 2.1639，串顶约 1.6）

BACKDROP_BEVEL = 0.7379        # 背景倒角宽度
BACKDROP_BEVEL_SEGMENTS = 14   # 滚轮调出来的倒角段数
BACKDROP_SCALE = 28.552        # S 放大

HEX_DEEP_RED = "#671332FF"     # 颜色渐变：黑 → 深红
HEX_PURPLE = "#A874A3FF"       # 颜色渐变：白 → 紫
HEX_DEEP_PINK = "#BC7383FF"    # 混合节点 B
HEX_TRANSLUCENT = "#E28787FF"  # 半透颜色（教程里是粉色 #E29FC7FF，见 README）
HEX_STEM_GREEN = "#375716FF"
HEX_STEM_BROWN = "#65562CFF"
HEX_STEM_YELLOW_GREEN = "#575633FF"
HEX_BACKDROP = "#E4CEE7FF"

# 布光（教程没讲，自定）
KEY_ENERGY = 2000             # 主光：右前上方的小圆盘，负责清晰的高光
KEY_SIZE = 0.8
BACK_ENERGY = 400             # 背光：左后方的弱面光，让半透的葡萄透出一点光
WORLD_STRENGTH = 0.25         # 环境 HDR 的强度
WALL_EMIT_CAMERA = 2.5        # 背景自发光：镜头里看到的亮度
WALL_EMIT_LIGHT = 0.4         # 背景自发光：照到葡萄上的亮度（太亮会把葡萄冲成白色）
VIEW_LOOK = "Medium High Contrast"   # 色彩管理的「中高对比度」（教程只设了 Filmic）
RAMP1_STOPS = (0.45, 0.95)    # 深红 → 紫的色标位置（教程里是 0 和 0.582，见 README）


# ---------------------------------------------------------------- 小工具
def log(msg):
    print("[grape] " + msg)


def hex_rgba(h):
    """#RRGGBBFF（sRGB）→ 节点用的线性 RGBA。"""
    h = h.lstrip("#")
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255.0
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return (out[0], out[1], out[2], 1.0)


def clear_scene():
    if bpy.context.object and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    scene = bpy.context.scene
    if scene.rigidbody_world is not None:
        bpy.ops.rigidbody.world_remove()
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)
    for blocks in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights,
                   bpy.data.images, bpy.data.worlds):
        for b in list(blocks):
            if b.users == 0:
                blocks.remove(b)


def get_collection(name):
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def new_object(name, data, collection):
    o = bpy.data.objects.new(name, data)
    collection.objects.link(o)
    return o


def mesh_from_bm(bm, name):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.update()
    return me


def select_only(objs, active=None):
    for o in bpy.context.view_layer.objects:
        o.select_set(False)
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = active or objs[0]


def scale_about(verts, pivot, sx, sy, sz=1.0):
    for v in verts:
        v.co = Vector((pivot.x + (v.co.x - pivot.x) * sx,
                       pivot.y + (v.co.y - pivot.y) * sy,
                       pivot.z + (v.co.z - pivot.z) * sz))


def median(verts):
    c = Vector()
    for v in verts:
        c += v.co
    return c / len(verts)


def sock(sockets, identifier):
    """按 identifier 取插槽（Mix 节点里 Factor/A/B 重名，只能按 identifier 找）。"""
    for s in sockets:
        if s.identifier == identifier:
            return s
    raise KeyError(identifier)


def is_vert(g):
    return isinstance(g, bmesh.types.BMVert)


# ---------------------------------------------------------------- 1 杯托
def build_cup_stages():
    """Shift+A 立方体 → 收底、挤出、缩小、移中间 → 删顶面 → 两次环切。

    返回 [(名称, 网格)]，最后一个是教程里用来接葡萄的杯托。
    """
    stages = []
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)                       # Shift+A 新建立方体
    stages.append(("杯托_1_立方体", mesh_from_bm(bm.copy(), "杯托_1")))

    bottom = [v for v in bm.verts if v.co.z < 0]                # 框选最下方的点
    scale_about(bottom, median(bottom), CUP_BOTTOM_SCALE, CUP_BOTTOM_SCALE)
    for v in bottom:
        v.co.z += CUP_BOTTOM_DZ                                 # G+Z 往下移一点

    top_face = max(bm.faces, key=lambda f: f.calc_center_median().z)
    ret = bmesh.ops.extrude_face_region(bm, geom=[top_face])    # 框选上方的点，E+Z 往上挤出
    rim = [g for g in ret["geom"] if is_vert(g)]
    for v in rim:
        v.co.z += CUP_RIM_DZ
    # 编辑模式里挤出不会留下原来的面；bmesh 算子会留，删掉免得杯里多一层挡板
    lid = [f for f in bm.faces if all(abs(v.co.z - 1.0) < 1e-6 for v in f.verts)]
    bmesh.ops.delete(bm, geom=lid, context="FACES")
    scale_about(rim, median(rim), CUP_RIM_SCALE, CUP_RIM_SCALE)  # S 缩小

    middle = [v for v in bm.verts if abs(v.co.z - 1.0) < 1e-6]   # 框选中间的点
    for v in middle:
        v.co.z += CUP_MID_DZ                                    # G+Z 往下移一点
    bm.normal_update()
    stages.append(("杯托_2_收底挤出", mesh_from_bm(bm.copy(), "杯托_2")))

    top_face = max(bm.faces, key=lambda f: f.calc_center_median().z)
    bmesh.ops.delete(bm, geom=[top_face], context="FACES")      # 选中上方的面，Delete
    stages.append(("杯托_3_删顶面", mesh_from_bm(bm.copy(), "杯托_3")))

    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    ret = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6,      # Ctrl+R 环切一下
                                 plane_co=(0, 0, 0), plane_no=(1, 0, 0))
    for v in [g for g in ret["geom_cut"] if is_vert(g)]:
        v.co.y *= CUP_LOOP1_SY                                  # S+Y 放大

    z_bottom = -1.0 + CUP_BOTTOM_DZ
    z_middle = 1.0 + CUP_MID_DZ
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    ret = bmesh.ops.bisect_plane(bm, geom=geom, dist=1e-6,      # 再 Ctrl+R 横向环切
                                 plane_co=(0, 0, (z_bottom + z_middle) / 2), plane_no=(0, 0, 1))
    for v in [g for g in ret["geom_cut"] if is_vert(g)]:
        v.co.x *= CUP_LOOP2_SX                                  # S+X 放大

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    stages.append(("杯托", mesh_from_bm(bm, "杯托")))
    return stages


# ---------------------------------------------------------------- 2 葡萄与阵列
def grape_scale():
    return Vector((GRAPE_S, GRAPE_S, GRAPE_S * GRAPE_SZ))


def build_grape_array(coll):
    """Shift+A 经纬球 → 缩小拉长 → 三个阵列修改器 → 移到杯口上方并缩小。

    返回 (葡萄对象, [三个阶段网格])，阶段网格是阵列 3 / 3×3 / 3×3×6 的结果，给演示视频用。
    """
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=1.0)
    for f in bm.faces:
        f.smooth = True
    grape = new_object("球体", mesh_from_bm(bm, "球体"), coll)
    grape.location = (0, 0, GRAPE_DZ)                           # G+Z 移上来
    grape.scale = grape_scale()                                 # S 缩小，S+Z 拉长一点

    for axis, count in zip("XYZ", ARRAY_COUNTS):                # 三个阵列修改器
        m = grape.modifiers.new("阵列", "ARRAY")
        m.count = count
        m.use_relative_offset = True
        off = [0.0, 0.0, 0.0]
        off["XYZ".index(axis)] = ARRAY_OFFSET
        m.relative_offset_displace = off

    grape.location.x += CLUSTER_DX                              # 顶视图 G+X 移动
    grape.location.y += CLUSTER_DY                              # 再 G+Y 往下移
    grape.scale = grape.scale * CLUSTER_S                       # S 缩小一点，对齐开口
    bpy.context.view_layer.update()

    # 阶段网格：阵列修改器逐个叠加后的样子
    s = grape_scale() * CLUSTER_S
    step = Vector((2 * s.x * ARRAY_OFFSET, 2 * s.y * ARRAY_OFFSET, 2 * s.z * ARRAY_OFFSET))
    stage_meshes = []
    for n_axes in (1, 2, 3):
        sb = bmesh.new()
        nx, ny, nz = (ARRAY_COUNTS[0], ARRAY_COUNTS[1] if n_axes >= 2 else 1,
                      ARRAY_COUNTS[2] if n_axes >= 3 else 1)
        for iz in range(nz):
            for iy in range(ny):
                for ix in range(nx):
                    mat = (Matrix.Translation(grape.location + Vector((ix * step.x, iy * step.y, iz * step.z)))
                           @ Matrix.Diagonal((s.x, s.y, s.z, 1.0)))
                    bmesh.ops.create_uvsphere(sb, u_segments=32, v_segments=16, radius=1.0, matrix=mat)
        for f in sb.faces:
            f.smooth = True
        stage_meshes.append(mesh_from_bm(sb, "阵列_%d" % n_axes))
    return grape, stage_meshes


def apply_arrays_and_split(grape, coll):
    """从上到下应用三个阵列修改器，再按松散块分离成 54 个葡萄。

    返回 (葡萄对象列表, {名称: 网格中心})。
    """
    dg = bpy.context.evaluated_depsgraph_get()
    baked = bpy.data.meshes.new_from_object(grape.evaluated_get(dg), depsgraph=dg)
    grape.modifiers.clear()
    grape.data = baked
    bpy.context.view_layer.update()

    bm = bmesh.new()
    bm.from_mesh(baked)
    bm.verts.ensure_lookup_table()
    seen, islands = set(), []
    for v in bm.verts:
        if v.index in seen:
            continue
        seen.add(v.index)
        stack, comp = [v], []
        while stack:
            x = stack.pop()
            comp.append(x)
            for e in x.link_edges:
                o = e.other_vert(x)
                if o.index not in seen:
                    seen.add(o.index)
                    stack.append(o)
        islands.append(comp)

    world = grape.matrix_world.copy()
    centers = [(world @ median(comp), comp) for comp in islands]
    centers.sort(key=lambda t: (-round(t[0].z, 3), round(t[0].x, 3), round(t[0].y, 3)))

    # 教程里分离出来的球都沿用原物体的原点，随后 Ctrl+A 应用全部变换，
    # 于是每个球的原点都落在世界原点（刚体质心也在原点），堆出来的葡萄串更松散。
    grapes, mesh_centers = [], {}
    for i, (center, comp) in enumerate(centers, 1):
        nb = bmesh.new()
        vmap = {v: nb.verts.new(world @ v.co) for v in comp}
        for f in bm.faces:
            if f.verts[0] in vmap:
                nf = nb.faces.new([vmap[v] for v in f.verts])
                nf.smooth = True
        nb.normal_update()
        o = new_object("葡萄.%03d" % i, mesh_from_bm(nb, "葡萄.%03d" % i), coll)
        grapes.append(o)
        mesh_centers[o.name] = center.copy()
    bm.free()
    old_mesh = grape.data
    bpy.data.objects.remove(grape, do_unlink=True)
    bpy.data.meshes.remove(old_mesh)
    return grapes, mesh_centers


# ---------------------------------------------------------------- 3 刚体模拟
def bunch_shape(centers):
    """葡萄串的外形指标，用来挑「满意的一帧」。"""
    rx, rz = GRAPE_S * CLUSTER_S, GRAPE_S * GRAPE_SZ * CLUSTER_S
    xs = [c.x for c in centers]
    ys = [c.y for c in centers]
    zs = [c.z for c in centers]
    width = max(max(xs) - min(xs), max(ys) - min(ys)) + 2 * rx
    height = max(zs) - min(zs) + 2 * rz
    cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
    z0, z1 = min(zs), max(zs)
    span = z1 - z0
    return {
        "width": width,
        "height": height,
        "ratio": height / width,
        "outliers": sum(1 for c in centers if math.hypot(c.x - cx, c.y - cy) > 1.7),
        "bottom": sum(1 for c in centers if c.z < z0 + 0.25 * span),   # 最下面四分之一高度里的葡萄数
        "top": sum(1 for c in centers if c.z > z1 - 0.25 * span),      # 最上面四分之一高度里的葡萄数
        "gap": max(b - a for a, b in zip(zs, zs[1:])),                 # 相邻两层之间最大的空隙（悬空葡萄会拉大它）
    }


def frame_penalty(shape, speed):
    """罚分越小越好：上宽下尖、高宽比接近教程成片、没有飞出去或悬空的葡萄、已基本静止。"""
    return (abs(shape["ratio"] - SIM_TARGET_RATIO)
            + 2.0 * shape["outliers"]
            + 0.3 * max(0, shape["bottom"] - 8)
            + 0.3 * max(0, 8 - shape["top"])
            + 2.0 * max(0.0, speed - 0.6)
            + 2.0 * max(0.0, shape["gap"] - 0.55))


def simulate(grapes, cup, mesh_centers):
    """葡萄和杯托设成刚体，播放模拟，挑一帧，把下落过程写成关键帧。"""
    scene = bpy.context.scene
    fps = scene.render.fps
    if scene.rigidbody_world is None:
        bpy.ops.rigidbody.world_add()
    rbw = scene.rigidbody_world
    rbw.enabled = True
    rbw.point_cache.frame_start = 1
    rbw.point_cache.frame_end = SIM_MAX_FRAME
    rbw.time_scale = 1.0

    # 选中一个圆球 → 物理 → 刚体；形状网格，摩擦 0.3，边距 0.004；再从活动项复制给全部
    select_only(grapes)
    bpy.ops.rigidbody.objects_add(type="ACTIVE")
    for o in grapes:
        rb = o.rigid_body
        rb.type = "ACTIVE"
        rb.collision_shape = "MESH"
        rb.mass = GRAPE_MASS
        rb.friction = GRAPE_FRICTION
        rb.use_margin = True
        rb.collision_margin = GRAPE_MARGIN

    # 选中杯托 → 刚体；类型被动，形状网格，摩擦 0.8，边距 0.004
    select_only([cup])
    bpy.ops.rigidbody.object_add(type="PASSIVE")
    rb = cup.rigid_body
    rb.type = "PASSIVE"
    rb.collision_shape = "MESH"
    rb.friction = CUP_FRICTION
    rb.use_margin = True
    rb.collision_margin = CUP_MARGIN

    best = None
    for attempt in range(1, SIM_MAX_ATTEMPTS + 1):
        frames = {o.name: [] for o in grapes}
        prev = None
        for f in range(1, SIM_MAX_FRAME + 1):
            scene.frame_set(f)                                   # 时间轴从首帧开始播放
            if f % 10 == 0:
                log("模拟到第 %d 帧" % f)
            for o in grapes:
                frames[o.name].append(o.matrix_world.copy())
            centers = [o.matrix_world @ mesh_centers[o.name] for o in grapes]
            if f >= SIM_PICK_RANGE[0]:
                speed = 0.0 if prev is None else max((c - p).length for c, p in zip(centers, prev)) * fps
                shape = bunch_shape(centers)
                penalty = frame_penalty(shape, speed)
                if best is None or penalty < best["penalty"]:
                    best = {"frame": f, "penalty": penalty, "speed": speed, "shape": shape,
                            "frames": {k: v[:f] for k, v in frames.items()}}
            prev = centers
        log("第 %d 次模拟：最佳第 %d 帧，罚分 %.2f，高宽比 %.2f，%s" % (
            attempt, best["frame"], best["penalty"], best["shape"]["ratio"],
            "通过" if best["penalty"] <= SIM_ACCEPT_PENALTY else "重跑"))
        if best["penalty"] <= SIM_ACCEPT_PENALTY:
            break

    # 移除刚体世界，把模拟结果写成关键帧（等价于教程的「应用可视变换」，且能回放下落）
    select_only(grapes)
    bpy.ops.rigidbody.objects_remove()
    if scene.rigidbody_world is not None:
        bpy.ops.rigidbody.world_remove()
    for o in grapes:
        o.rotation_mode = "QUATERNION"
        prev_q = None
        for i, m in enumerate(best["frames"][o.name], 1):
            loc, quat, _ = m.decompose()
            if prev_q is not None and prev_q.dot(quat) < 0:
                quat.negate()
            prev_q = quat.copy()
            o.location = loc
            o.rotation_quaternion = quat
            o.keyframe_insert("location", frame=i)
            o.keyframe_insert("rotation_quaternion", frame=i)
    scene.frame_start = 1
    scene.frame_end = best["frame"]
    scene.frame_set(best["frame"])
    cup.hide_render = True          # 大纲视图里关掉杯托的视图和摄像机可见性
    cup.hide_viewport = True
    bpy.context.view_layer.update()
    return best


# ---------------------------------------------------------------- 4 枝干
def nearest_grape_center(centers, target):
    return min(centers, key=lambda c: (c - Vector(target)).length)


def build_stem(centers, coll):
    """平面删到只剩一个点 → 往上移 → 往下挤出一串点 → 蒙皮 + 表面细分。"""
    rz = GRAPE_S * GRAPE_SZ * CLUSTER_S
    z_top = max(c.z for c in centers) + rz                        # 葡萄串顶部
    top = Vector((0.0, 0.0, z_top + STEM_ABOVE_TOP))
    # 枝干末端要埋进葡萄里：按目标位置找最近的葡萄中心
    end_main = nearest_grape_center(centers, (0.08, 0.0, z_top - 0.45))
    end_side = nearest_grape_center(centers, (-0.45, 0.05, z_top - 0.22))
    fork = Vector((-0.02, 0.0, top.z - 0.26))
    r = 0.25 * SKIN_SCALE                                        # A 全选，Ctrl+A 缩小后的蒙皮半径

    main = [top,
            Vector((0.03, 0.0, top.z - 0.13)),
            fork,                                                  # 上方的点：移动到合适的分叉角度
            Vector((0.06, -0.02, top.z - 0.50)),
            Vector((0.09, -0.02, top.z - 0.74))]
    side = [Vector((-0.17, 0.02, top.z - 0.42)),
            Vector((-0.31, 0.04, top.z - 0.56)),
            end_side.copy()]                                       # 下方的点：移动到合适的角度
    tip = Vector((0.0, 0.0, top.z + 0.16))                         # 最上方的点：E 往上挤出

    verts = [v.copy() for v in main + side + [end_main.copy(), tip]]
    n_main, n_side = len(main), len(side)
    i_main_end = n_main + n_side
    i_tip = i_main_end + 1
    i_fork = 2
    i_side_end = n_main + n_side - 1
    edges = [(i, i + 1) for i in range(n_main - 1)]
    edges += [(i_fork, n_main + j) for j in range(n_side)]
    edges += [(n_main - 1, i_main_end), (0, i_tip)]

    me = bpy.data.meshes.new("枝干")
    me.from_pydata([tuple(v) for v in verts], edges, [])
    me.update()
    stem = new_object("枝干", me, coll)
    skin = stem.modifiers.new("蒙皮", "SKIN")                     # 蒙皮修改器
    skin.use_smooth_shade = True                                  # 勾选平滑着色
    skin.branch_smoothing = 0.1                                   # 分支平滑改为 0.1
    sub = stem.modifiers.new("表面细分", "SUBSURF")               # Ctrl+2 表面细分
    sub.levels = 2
    sub.render_levels = 2

    if me.skin_vertices is None:
        me.create_skin_vertices()
    data = me.skin_vertices[0].data
    for i in range(len(verts)):
        data[i].radius = (r, r)
        data[i].use_root = False
    data[0].use_root = True
    data[i_main_end].radius = (r * SKIN_END_SCALE, r * SKIN_END_SCALE)   # 末端挤出后放大
    data[i_tip].radius = (r * SKIN_TOP_SCALE, r * SKIN_TOP_SCALE)         # 最上方挤出后放大
    data[i_fork].radius = (r * 0.8, r * 0.8)
    data[i_side_end].radius = (r * 0.75, r * 0.75)
    return stem


# ---------------------------------------------------------------- 5 背景
def build_backdrop(coll):
    """立方体删掉四个面留下地面和背墙 → 倒角 → 放大 → 平滑着色。"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)
    keep = [f for f in bm.faces if f.normal.z < -0.9 or f.normal.y > 0.9]
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f not in keep], context="FACES")
    edge = [e for e in bm.edges if len(e.link_faces) == 2][0]
    bmesh.ops.bevel(bm, geom=[edge], offset=BACKDROP_BEVEL, offset_type="OFFSET",
                    segments=BACKDROP_BEVEL_SEGMENTS, profile=0.5, affect="EDGES")
    for f in bm.faces:
        f.smooth = True
    backdrop = new_object("背景", mesh_from_bm(bm, "背景"), coll)
    backdrop.scale = (BACKDROP_SCALE,) * 3                        # S 放大
    return backdrop


# ---------------------------------------------------------------- 6 材质
def new_material(name):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    return m, nt


def add(nt, kind, x, y):
    n = nt.nodes.new(kind)
    n.location = (x, y)
    return n


def set_ramp(node, stops):
    """stops: [(位置, 颜色)]，颜色为线性 RGBA。"""
    elems = node.color_ramp.elements
    while len(elems) < len(stops):
        elems.new(0.5)
    for e, (pos, col) in zip(elems, stops):
        e.position = pos
        e.color = col


def build_grape_material():
    m, nt = new_material("葡萄")
    link = nt.links.new
    tc1 = add(nt, "ShaderNodeTexCoord", -1500, 300)
    map1 = add(nt, "ShaderNodeMapping", -1300, 300)
    link(tc1.outputs["Object"], map1.inputs["Vector"])             # 纹理坐标的物体 → 映射的矢量

    noise1 = add(nt, "ShaderNodeTexNoise", -1050, 500)            # 噪波纹理：缩放 1.3，细节 10，糙度 0.6
    noise1.inputs["Scale"].default_value = 1.3
    noise1.inputs["Detail"].default_value = 10
    noise1.inputs["Roughness"].default_value = 0.6
    link(map1.outputs["Vector"], noise1.inputs["Vector"])

    ramp1 = add(nt, "ShaderNodeValToRGB", -800, 500)              # 颜色渐变：深红 → 紫
    set_ramp(ramp1, [(RAMP1_STOPS[0], hex_rgba(HEX_DEEP_RED)), (RAMP1_STOPS[1], hex_rgba(HEX_PURPLE))])
    link(noise1.outputs["Factor"], ramp1.inputs["Factor"])

    vor = add(nt, "ShaderNodeTexVoronoi", -1050, 150)             # 沃罗诺伊：缩放 50，细节 5
    vor.inputs["Scale"].default_value = 50
    vor.inputs["Detail"].default_value = 5
    link(map1.outputs["Vector"], vor.inputs["Vector"])

    ramp2 = add(nt, "ShaderNodeValToRGB", -800, 150)              # 复制一份并重置：黑色标移到 0.686
    set_ramp(ramp2, [(0.0, (0, 0, 0, 1)), (0.686, (0, 0, 0, 1)), (1.0, (1, 1, 1, 1))])
    link(vor.outputs["Distance"], ramp2.inputs["Factor"])          # 距离 → 系数

    mix = add(nt, "ShaderNodeMix", -500, 350)                      # 混合两个颜色渐变
    mix.data_type = "RGBA"
    mix.blend_type = "MIX"
    sock(mix.inputs, "Factor_Float").default_value = 0.5
    link(ramp2.outputs["Color"], sock(mix.inputs, "Factor_Float"))  # 上面的颜色渐变 → 系数
    link(ramp1.outputs["Color"], sock(mix.inputs, "A_Color"))       # 下面的颜色渐变 → A
    sock(mix.inputs, "B_Color").default_value = hex_rgba(HEX_DEEP_PINK)  # B 改为深粉色

    noise2 = add(nt, "ShaderNodeTexNoise", -1050, -150)           # 复制噪波：缩放 8.5
    noise2.inputs["Scale"].default_value = 8.5
    noise2.inputs["Detail"].default_value = 10
    noise2.inputs["Roughness"].default_value = 0.6
    link(map1.outputs["Vector"], noise2.inputs["Vector"])

    ramp3 = add(nt, "ShaderNodeValToRGB", -800, -150)             # 再复制一份颜色渐变：黑色标移到 0.726
    set_ramp(ramp3, [(0.0, (0, 0, 0, 1)), (0.726, (0, 0, 0, 1)), (1.0, (1, 1, 1, 1))])
    link(noise2.outputs["Factor"], ramp3.inputs["Factor"])

    tc2 = add(nt, "ShaderNodeTexCoord", -1500, -450)
    map2 = add(nt, "ShaderNodeMapping", -1300, -450)
    link(tc2.outputs["Object"], map2.inputs["Vector"])
    noise3 = add(nt, "ShaderNodeTexNoise", -1050, -450)           # 再复制噪波：缩放 10，细节 15
    noise3.inputs["Scale"].default_value = 10
    noise3.inputs["Detail"].default_value = 15
    noise3.inputs["Roughness"].default_value = 0.6
    link(map2.outputs["Vector"], noise3.inputs["Vector"])

    bump = add(nt, "ShaderNodeBump", -500, -450)                  # 凹凸：强度 0.2，距离 0.01
    bump.inputs["Strength"].default_value = 0.2
    bump.inputs["Distance"].default_value = 0.01
    link(noise3.outputs["Factor"], bump.inputs["Height"])         # 系数 → 高度

    bsdf = add(nt, "ShaderNodeBsdfPrincipled", -200, 300)
    link(sock(mix.outputs, "Result_Color"), bsdf.inputs["Base Color"])  # 混合结果 → 基础色
    link(ramp3.outputs["Color"], bsdf.inputs["Roughness"])        # 颜色 → 糙度
    link(bump.outputs["Normal"], bsdf.inputs["Normal"])           # 凹凸法向 → 法向
    bsdf.inputs["Subsurface Weight"].default_value = 0.63         # 次表面权重 0.63
    bsdf.inputs["Subsurface Radius"].default_value = (5.0, 2.0, 0.5)
    bsdf.inputs["Subsurface Scale"].default_value = 1.0
    bsdf.inputs["Transmission Weight"].default_value = 0.3        # 透射权重 0.3

    trans = add(nt, "ShaderNodeBsdfTranslucent", -200, -450)      # 半透节点
    trans.inputs["Color"].default_value = hex_rgba(HEX_TRANSLUCENT)
    mixs = add(nt, "ShaderNodeMixShader", 150, 100)               # 连接半透和原理化
    sock(mixs.inputs, "Fac").default_value = 0.7
    link(bsdf.outputs["BSDF"], sock(mixs.inputs, "Shader"))
    link(trans.outputs["BSDF"], sock(mixs.inputs, "Shader_001"))
    out = add(nt, "ShaderNodeOutputMaterial", 400, 100)
    link(mixs.outputs["Shader"], out.inputs["Surface"])
    return m


def build_stem_material():
    m, nt = new_material("枝干")
    link = nt.links.new
    tc = add(nt, "ShaderNodeTexCoord", -1300, 0)
    mp = add(nt, "ShaderNodeMapping", -1100, 0)
    link(tc.outputs["Object"], mp.inputs["Vector"])

    noise_col = add(nt, "ShaderNodeTexNoise", -850, 250)          # 颜色噪波：缩放 10
    noise_col.inputs["Scale"].default_value = 10
    noise_col.inputs["Detail"].default_value = 10
    noise_col.inputs["Roughness"].default_value = 0.6
    link(mp.outputs["Vector"], noise_col.inputs["Vector"])
    ramp = add(nt, "ShaderNodeValToRGB", -600, 250)
    set_ramp(ramp, [(0.159, hex_rgba(HEX_STEM_YELLOW_GREEN)),    # 黑 → 黄绿
                    (0.323, hex_rgba(HEX_STEM_BROWN)),            # 中间 → 黄棕
                    (0.682, hex_rgba(HEX_STEM_GREEN))])           # 白 → 绿
    link(noise_col.outputs["Factor"], ramp.inputs["Factor"])

    noise_bump = add(nt, "ShaderNodeTexNoise", -850, -250)        # 凹凸噪波：缩放 5，细节 10
    noise_bump.inputs["Scale"].default_value = 5
    noise_bump.inputs["Detail"].default_value = 10
    noise_bump.inputs["Roughness"].default_value = 0.6
    link(mp.outputs["Vector"], noise_bump.inputs["Vector"])
    bump = add(nt, "ShaderNodeBump", -600, -250)                  # 凹凸：强度 0.6，距离 0.4
    bump.inputs["Strength"].default_value = 0.6
    bump.inputs["Distance"].default_value = 0.4
    link(noise_bump.outputs["Factor"], bump.inputs["Height"])

    bsdf = add(nt, "ShaderNodeBsdfPrincipled", -250, 100)
    link(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    link(bump.outputs["Normal"], bsdf.inputs["Normal"])
    out = add(nt, "ShaderNodeOutputMaterial", 100, 100)
    link(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m


def build_backdrop_material():
    m, nt = new_material("背景")
    bsdf = add(nt, "ShaderNodeBsdfPrincipled", -300, 100)
    bsdf.inputs["Base Color"].default_value = hex_rgba(HEX_BACKDROP)   # 基础色改为浅紫色
    # 教程没讲布光：背景自带一点光，镜头里是明亮的浅紫，照到葡萄上只留一点
    bsdf.inputs["Emission Color"].default_value = hex_rgba(HEX_BACKDROP)
    path = add(nt, "ShaderNodeLightPath", -800, -100)
    mix = add(nt, "ShaderNodeMix", -550, -100)
    mix.data_type = "FLOAT"
    sock(mix.inputs, "A_Float").default_value = WALL_EMIT_LIGHT
    sock(mix.inputs, "B_Float").default_value = WALL_EMIT_CAMERA
    nt.links.new(path.outputs["Is Camera Ray"], sock(mix.inputs, "Factor_Float"))
    nt.links.new(sock(mix.outputs, "Result_Float"), bsdf.inputs["Emission Strength"])
    out = add(nt, "ShaderNodeOutputMaterial", 0, 100)
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m


def assign_material(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)


# ---------------------------------------------------------------- 7 相机、灯光、环境（教程没讲，自定）
def build_camera_and_light(coll, target):
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new("相机")
    cam_data.lens = 85
    cam = new_object("相机", cam_data, coll)
    cam.location = (0.0, -11.5, target.z + 0.15)
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam

    light_data = bpy.data.lights.new("主光", "AREA")
    light_data.shape = "DISK"
    light_data.size = KEY_SIZE
    light_data.energy = KEY_ENERGY
    light = new_object("主光", light_data, coll)
    light.location = target + Vector((3.5, -5.0, 4.0))
    light.rotation_euler = (Vector(target) - light.location).to_track_quat("-Z", "Y").to_euler()

    back_data = bpy.data.lights.new("背光", "AREA")
    back_data.shape = "DISK"
    back_data.size = 4.0
    back_data.energy = BACK_ENERGY
    back = new_object("背光", back_data, coll)
    back.location = target + Vector((-2.5, 4.5, -0.5))
    back.rotation_euler = (Vector(target) - back.location).to_track_quat("-Z", "Y").to_euler()
    back.visible_camera = False
    return cam, light


def build_world():
    scene = bpy.context.scene
    world = bpy.data.worlds.new("环境")
    if not world.use_nodes:
        world.use_nodes = True
    nt = world.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    env = nt.nodes.new("ShaderNodeTexEnvironment")
    hdr = os.path.join(bpy.utils.system_resource("DATAFILES"), "studiolights", "world", "sunset.exr")
    img = bpy.data.images.load(hdr)
    img.pack()                                                  # 打包进 .blend，换机器也能打开
    env.image = img
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = WORLD_STRENGTH
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    scene.world = world


def setup_render(frame_end):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"                              # 把 EEVEE 改为 Cycles
    scene.cycles.samples = 128
    scene.cycles.use_denoising = True
    scene.view_settings.view_transform = "Filmic"               # 色彩管理视图改为 Filmic
    try:
        scene.view_settings.look = VIEW_LOOK
    except Exception:
        pass
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = 24
    scene.frame_start = 1
    scene.frame_end = frame_end


# ---------------------------------------------------------------- 主流程
def build(max_attempts=None):
    """重建整个场景。刚体模拟每次结果都不同，形状不合格就整场重来；最后保存 grape.blend。"""
    max_attempts = max_attempts or SIM_MAX_ATTEMPTS
    summary = None
    for attempt in range(1, max_attempts + 1):
        summary = build_once(attempt)
        if summary["penalty"] <= SIM_ACCEPT_PENALTY:
            break
    bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND)
    log("已保存 " + OUT_BLEND)
    return summary


def build_once(attempt):
    clear_scene()
    scene = bpy.context.scene
    c_main = get_collection("葡萄")
    c_stage = get_collection("过程阶段")

    cup_stages = build_cup_stages()
    cup = new_object(cup_stages[-1][0], cup_stages[-1][1], c_main)
    for name, me in cup_stages[:-1]:
        o = new_object(name, me, c_stage)
        o.hide_render = True
        o.hide_viewport = True

    grape, array_meshes = build_grape_array(c_main)
    for i, me in enumerate(array_meshes, 1):
        o = new_object("阵列_%d" % i, me, c_stage)
        o.hide_render = True
        o.hide_viewport = True
    grapes, mesh_centers = apply_arrays_and_split(grape, c_main)
    log("葡萄数量 %d" % len(grapes))

    picked = simulate(grapes, cup, mesh_centers)
    log("停在第 %d 帧" % picked["frame"])
    centers = [o.matrix_world @ mesh_centers[o.name] for o in grapes]   # 这一帧每颗葡萄的实际位置

    stem = build_stem(centers, c_main)
    backdrop = build_backdrop(c_main)

    grape_mat = build_grape_material()
    for o in grapes:                                            # Ctrl+L 关联材质
        assign_material(o, grape_mat)
    assign_material(stem, build_stem_material())
    assign_material(backdrop, build_backdrop_material())

    rz = GRAPE_S * GRAPE_SZ * CLUSTER_S
    z_bottom = min(c.z for c in centers) - rz
    z_tip = max(c.z for c in centers) + rz + STEM_ABOVE_TOP + 0.16
    target = Vector((0.0, 0.0, (z_bottom + z_tip) / 2))
    build_camera_and_light(c_main, target)
    build_world()
    setup_render(picked["frame"])
    scene.frame_set(picked["frame"])

    log("第 %d 次整场重建：停在第 %d 帧，罚分 %.2f，高宽比 %.2f，底 %d 顶 %d 空隙 %.2f" % (
        attempt, picked["frame"], picked["penalty"], picked["shape"]["ratio"],
        picked["shape"]["bottom"], picked["shape"]["top"], picked["shape"]["gap"]))
    return {
        "grapes": len(grapes),
        "frame": picked["frame"],
        "attempts": attempt,
        "penalty": round(picked["penalty"], 3),
        "shape": {k: round(v, 3) for k, v in picked["shape"].items()},
        "z_range": [round(min(c.z for c in centers), 3), round(max(c.z for c in centers), 3)],
        "x_range": [round(min(c.x for c in centers), 3), round(max(c.x for c in centers), 3)],
        "y_range": [round(min(c.y for c in centers), 3), round(max(c.y for c in centers), 3)],
        "cup_verts": len(cup.data.vertices),
        "stem_verts": len(stem.data.vertices),
        "backdrop_verts": len(backdrop.data.vertices),
        "rigid_body_left": sum(1 for o in bpy.data.objects if o.rigid_body is not None),
    }


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if len(argv) >= 1:                       # 可选：输出路径、重建次数上限
        OUT_BLEND = os.path.abspath(argv[0])
    if len(argv) >= 2:
        SIM_MAX_ATTEMPTS = int(argv[1])
    if len(argv) >= 3:                       # 试拍用：改葡萄串的缩放
        CLUSTER_S = float(argv[2])
    print("[grape] " + repr(build()))
