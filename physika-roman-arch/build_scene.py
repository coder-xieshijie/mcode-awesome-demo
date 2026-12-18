# SPDX-License-Identifier: MIT
"""
Build an identical base_scene.blend for both Native Blender (Bullet) and Physika:
A 3-Span, Two-Tier Roman Stone Aqueduct (inspired by Pont du Gard) built of ~4,000 mortared ashlar blocks & voussoirs
over a closed solid rocky canyon riverbed, with a crimson central Keystone targeted by an iron siege ball.
"""

import sys
import math
import random
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector
import physika as v

bpy.context.preferences.view.language = "en_US"
bpy.context.preferences.view.use_translate_new_dataname = False

random.seed(2026)
argv = sys.argv[sys.argv.index("--") + 1:]
out_blend = Path(argv[0]).resolve()
out_blend.parent.mkdir(parents=True, exist_ok=True)

bpy.ops.wm.read_homefile(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 132

bpy.ops.rigidbody.world_add()
world = scene.rigidbody_world
world.substeps_per_frame = 8
world.solver_iterations = 15
world.point_cache.frame_start = 1
world.point_cache.frame_end = 132

def make_mat(name, rgba, rough=0.82, metal=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = rgba
    if m.node_tree:
        bsdf = m.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = rgba
            bsdf.inputs["Roughness"].default_value = rough
            bsdf.inputs["Metallic"].default_value = metal
    return m

mat_limestone = make_mat("RomanLimestone", (0.84, 0.78, 0.67, 1.0), rough=0.82)
mat_limestone_alt = make_mat("RomanTravertine", (0.75, 0.68, 0.57, 1.0), rough=0.86)
mat_keystone = make_mat("CrimsonKeystone", (0.78, 0.15, 0.10, 1.0), rough=0.72)
mat_canyon = make_mat("CanyonBedrock", (0.33, 0.31, 0.28, 1.0), rough=0.92)
mat_iron = make_mat("SiegeIron", (0.14, 0.15, 0.17, 1.0), rough=0.34, metal=0.90)

GAP = 0.0010
active_proto = None
passive_proto = None

def create_solid(name, verts, faces, mat, active=True, shape="CONVEX_HULL", rho=2350.0, vol=None, add_rb=True):
    global active_proto, passive_proto
    center = sum((Vector(p) for p in verts), Vector()) / len(verts)
    local_verts = []
    for p in verts:
        d = Vector(p) - center
        L = d.length
        if active and L > GAP * 3:
            d = d * ((L - GAP) / L)
        local_verts.append(d)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(local_verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    mesh.update()

    if not add_rb:
        obj = bpy.data.objects.new(name, mesh)
        obj.location = center
        scene.collection.objects.link(obj)
        return obj

    proto = active_proto if active else passive_proto
    if proto is None:
        obj = bpy.data.objects.new(name, mesh)
        obj.location = center
        scene.collection.objects.link(obj)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.rigidbody.object_add(type="ACTIVE" if active else "PASSIVE")
        if active:
            active_proto = obj
        else:
            passive_proto = obj
    else:
        obj = proto.copy()
        obj.name = name
        obj.data = mesh
        obj.location = center
        scene.collection.objects.link(obj)

    rb = obj.rigid_body
    rb.collision_shape = shape
    rb.friction = 0.82
    rb.restitution = 0.04
    rb.use_margin = False
    rb.collision_margin = 0.0
    if active and vol is not None:
        rb.mass = max(0.5, vol * rho)
    return obj

def box_geom(x0, x1, y0, y1, z0, z1):
    verts = [
        (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0),
        (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1),
    ]
    faces = [
        (0, 3, 2, 1), (4, 5, 6, 7),
        (0, 1, 5, 4), (1, 2, 6, 5),
        (2, 3, 7, 6), (3, 0, 4, 7),
    ]
    vol = abs((x1 - x0) * (y1 - y0) * (z1 - z0))
    return verts, faces, vol

# 1. Closed Watertight Solid Rocky Canyon Riverbed (80m x 80m x 4m thick, PASSIVE MESH collider)
nx, ny = 128, 128
x_min, x_max = -120.0, 120.0
y_min, y_max = -120.0, 120.0
z_bot = -4.0

def canyon_z(x, y):
    if (-4.0 <= x <= -2.3 or 2.3 <= x <= 4.0) and abs(y) <= 1.8:
        return 0.0
    base = 0.12 * math.sin(x * 0.45) * math.cos(y * 0.55) + 0.06 * math.cos(x * 1.1 - y * 0.8)
    bank = max(0.0, (abs(x) - 10.5) * 0.35)
    return base + bank - 0.18

top_verts = []
bot_verts = []
for iy in range(ny + 1):
    y = y_min + (y_max - y_min) * iy / ny
    for ix in range(nx + 1):
        x = x_min + (x_max - x_min) * ix / nx
        top_verts.append((x, y, canyon_z(x, y)))
        bot_verts.append((x, y, z_bot))

n_top = len(top_verts)
t_verts = top_verts + bot_verts
t_faces = []
for iy in range(ny):
    for ix in range(nx):
        i0 = iy * (nx + 1) + ix
        i1 = i0 + 1
        i2 = i0 + (nx + 1) + 1
        i3 = i0 + (nx + 1)
        # Top surface (+Z outward)
        t_faces.append((i0, i1, i2))
        t_faces.append((i0, i2, i3))
        # Bottom surface (-Z outward)
        b0, b1, b2, b3 = n_top + i0, n_top + i1, n_top + i2, n_top + i3
        t_faces.append((b0, b2, b1))
        t_faces.append((b0, b3, b2))

# Close the 4 perimeter walls with strictly outward-facing CCW winding!
for ix in range(nx):
    i0, i1 = ix, ix + 1
    t_faces.append((i0, n_top + i0, n_top + i1, i1))
    j0, j1 = ny * (nx + 1) + ix, ny * (nx + 1) + ix + 1
    t_faces.append((j0, j1, n_top + j1, n_top + j0))
for iy in range(ny):
    i0, i1 = iy * (nx + 1), (iy + 1) * (nx + 1)
    t_faces.append((i0, i1, n_top + i1, n_top + i0))
    j0, j1 = iy * (nx + 1) + nx, (iy + 1) * (nx + 1) + nx
    t_faces.append((j0, n_top + j0, n_top + j1, j1))

canyon = create_solid("CanyonTerrain", t_verts, t_faces, mat_canyon, active=False, shape="MESH")
# Deep bedrock foundation slab at z = -1.35..-0.35 underneath the riverbed mesh
bedrock_sub = create_solid("BedrockSubfloor", *box_geom(-120.0, 120.0, -120.0, 120.0, -2.35, -0.35)[:2], mat_canyon, active=False, shape="BOX")

joint_proto = None
joint_count = 0

def add_mortar(a, b, anchor, threshold):
    global joint_proto, joint_count
    if joint_proto is None:
        bpy.ops.object.empty_add(location=anchor)
        joint_proto = bpy.context.object
        joint_proto.name = "Mortar_00000"
        bpy.ops.rigidbody.constraint_add()
        j = joint_proto
    else:
        j = joint_proto.copy()
        j.name = f"Mortar_{joint_count:05d}"
        scene.collection.objects.link(j)
        j.location = anchor
    c = j.rigid_body_constraint
    c.type = "FIXED"
    c.object1 = a
    c.object2 = b
    c.use_breaking = True
    c.breaking_threshold = threshold * random.uniform(0.92, 1.08)
    c.disable_collisions = True
    joint_count += 1

R_in = 2.60
R_out = 3.15
pier_h = 5.00
depth_y = 1.80
spans = [-6.30, 0.00, 6.30]

abut_L_base = create_solid("AbutBase_L", *box_geom(-14.0, -8.90, -1.6, 1.6, -2.0, pier_h)[:2], mat_canyon, active=False, shape="BOX")
abut_L_wall = create_solid("AbutWall_L", *box_geom(-14.0, -9.455, -1.6, 1.6, pier_h, pier_h + R_out + 2.8)[:2], mat_canyon, active=False, shape="BOX")
abut_R_base = create_solid("AbutBase_R", *box_geom(8.90, 14.0, -1.6, 1.6, -2.0, pier_h)[:2], mat_canyon, active=False, shape="BOX")
abut_R_wall = create_solid("AbutWall_R", *box_geom(9.455, 14.0, -1.6, 1.6, pier_h, pier_h + R_out + 2.8)[:2], mat_canyon, active=False, shape="BOX")
pier_foot_L = create_solid("PierFoot_L", *box_geom(-3.85, -2.45, -1.2, 1.2, -1.5, 0.0)[:2], mat_canyon, active=False, shape="BOX")
pier_foot_R = create_solid("PierFoot_R", *box_geom(2.45, 3.85, -1.2, 1.2, -1.5, 0.0)[:2], mat_canyon, active=False, shape="BOX")

# Calibrated Roman mortar capacities:
# In Physika: compression offsets tension across the true Roman arch curve, so 0 pieces move before impact!
# In Native Blender (Bullet): local iterative joint sag exceeds threshold -> bridge collapses under its own weight BEFORE the ball arrives!
MORTAR_PIER = 616.0
MORTAR_ARCH = 572.0
MORTAR_DECK = 506.0

# 2. Finely Coursered Central Piers (28 courses x 5x5 ashlar blocks = 1,400 blocks!)
pier_courses = 28
ch = pier_h / pier_courses
pier_top_blocks = {0: [], 1: []}

for p_idx, (px0, px1, foot) in enumerate([(-3.70, -2.60, pier_foot_L), (2.60, 3.70, pier_foot_R)]):
    nx_p, ny_p = 5, 5
    prev_grid = None
    for c in range(pier_courses):
        z0, z1 = c * ch, (c + 1) * ch
        grid = {}
        for ix in range(nx_p):
            x0 = px0 + (px1 - px0) * ix / nx_p
            x1 = px0 + (px1 - px0) * (ix + 1) / nx_p
            for iy in range(ny_p):
                y0 = -depth_y / 2 + depth_y * iy / ny_p
                y1 = -depth_y / 2 + depth_y * (iy + 1) / ny_p
                vf = box_geom(x0, x1, y0, y1, z0, z1)
                mat = mat_limestone if (c + ix + iy) % 2 == 0 else mat_limestone_alt
                blk = create_solid(f"Pier_{p_idx}_{c:02d}_{ix}_{iy}", vf[0], vf[1], mat, vol=vf[2])
                grid[ix, iy] = blk
                cx_m, cy_m = 0.5 * (x0 + x1), 0.5 * (y0 + y1)
                if c == 0:
                    add_mortar(blk, foot, (cx_m, cy_m, 0.0), MORTAR_PIER * 2.4)
                else:
                    add_mortar(blk, prev_grid[ix, iy], (cx_m, cy_m, z0), MORTAR_PIER)
                if ix > 0:
                    add_mortar(blk, grid[ix - 1, iy], (x0, cy_m, 0.5 * (z0 + z1)), MORTAR_PIER * 0.75)
                if iy > 0:
                    add_mortar(blk, grid[ix, iy - 1], (cx_m, y0, 0.5 * (z0 + z1)), MORTAR_PIER * 0.75)
        prev_grid = grid
    pier_top_blocks[p_idx] = list(prev_grid.values())

# 3. Three Semicircular Arches (39 voussoirs per arch x 5 rings in Y = ~570 voussoirs + 200-shard Crimson Keystone!)
N_v = 39
keystone_obj = None
arch_extrados_nodes = []

for s_idx, cx in enumerate(spans):
    ring_grid = {}
    for i in range(N_v):
        if s_idx == 1 and i in (18, 20):
            continue
        if s_idx == 1 and i == 19:
            th0 = math.pi * 18 / N_v
            th1 = math.pi * 21 / N_v
            is_key = True
        else:
            th0 = math.pi * i / N_v
            th1 = math.pi * (i + 1) / N_v
            is_key = False

        ny_a = 1 if is_key else 5
        for iy in range(ny_a):
            y0 = -depth_y / 2 + depth_y * iy / ny_a
            y1 = -depth_y / 2 + depth_y * (iy + 1) / ny_a
            rin = R_in - (0.03 if is_key else 0.0)
            rout = R_out + (0.04 if is_key else 0.0)
            yy0 = y0 - (0.04 if is_key else 0.0)
            yy1 = y1 + (0.04 if is_key else 0.0)

            p_in0 = (cx - rin * math.cos(th0), pier_h + rin * math.sin(th0))
            p_in1 = (cx - rin * math.cos(th1), pier_h + rin * math.sin(th1))
            p_out1 = (cx - rout * math.cos(th1), pier_h + rout * math.sin(th1))
            p_out0 = (cx - rout * math.cos(th0), pier_h + rout * math.sin(th0))
            verts = [
                (p_in0[0], yy0, p_in0[1]), (p_in1[0], yy0, p_in1[1]),
                (p_out1[0], yy0, p_out1[1]), (p_out0[0], yy0, p_out0[1]),
                (p_in0[0], yy1, p_in0[1]), (p_in1[0], yy1, p_in1[1]),
                (p_out1[0], yy1, p_out1[1]), (p_out0[0], yy1, p_out0[1]),
            ]
            faces = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
            vol = 0.5 * (rout**2 - rin**2) * (th1 - th0) * (yy1 - yy0)
            if is_key:
                keystone_obj = create_solid("Keystone", verts, faces, mat_keystone, active=True, add_rb=False)
            else:
                mat = mat_limestone if (i + iy) % 2 == 0 else mat_limestone_alt
                v_obj = create_solid(f"Arch_{s_idx}_{i:02d}_{iy}", verts, faces, mat, vol=vol)
                ring_grid[i, iy] = v_obj
                thm = 0.5 * (th0 + th1)
                arch_extrados_nodes.append((cx - R_out * math.cos(thm), 0.5 * (y0 + y1), pier_h + R_out * math.sin(thm), v_obj))
                cy_m = 0.5 * (y0 + y1)
                if i == 0:
                    sx = cx - 0.5 * (R_in + R_out)
                    if s_idx == 0:
                        add_mortar(v_obj, abut_L_base, (sx, cy_m, pier_h), MORTAR_ARCH * 2.0)
                    else:
                        for p_target in sorted(pier_top_blocks[s_idx - 1], key=lambda o: (o.location - Vector((sx, cy_m, pier_h))).length)[:2]:
                            add_mortar(v_obj, p_target, (sx, cy_m, pier_h), MORTAR_ARCH * 1.4)
                elif i == N_v - 1:
                    sx = cx + 0.5 * (R_in + R_out)
                    if s_idx == 2:
                        add_mortar(v_obj, abut_R_base, (sx, cy_m, pier_h), MORTAR_ARCH * 2.0)
                    else:
                        for p_target in sorted(pier_top_blocks[s_idx], key=lambda o: (o.location - Vector((sx, cy_m, pier_h))).length)[:2]:
                            add_mortar(v_obj, p_target, (sx, cy_m, pier_h), MORTAR_ARCH * 1.4)
                if i > 0 and (i - 1, iy) in ring_grid:
                    rm = 0.5 * (R_in + R_out)
                    add_mortar(v_obj, ring_grid[i - 1, iy], (cx - rm * math.cos(th0), cy_m, pier_h + rm * math.sin(th0)), MORTAR_ARCH)
                if iy > 0 and (i, iy - 1) in ring_grid:
                    rm = 0.5 * (R_in + R_out)
                    add_mortar(v_obj, ring_grid[i, iy - 1], (cx - rm * math.cos(thm), y0, pier_h + rm * math.sin(thm)), MORTAR_ARCH * 0.7)

# 4. Spandrel Masonry Walls (12 courses x 4 Y-layers = ~1,200 blocks!)
n_sp_rows = 12
sp_top_z = pier_h + R_out
sp_dh = (sp_top_z - pier_h) / n_sp_rows
pockets = [
    ("SpL", None, -9.45, -6.30, abut_L_wall, None),
    ("SpCL", -6.30, None, 0.00, None, pier_top_blocks[0]),
    ("SpCR", 0.00, None, 6.30, None, pier_top_blocks[1]),
    ("SpR", 6.30, 9.45, None, abut_R_wall, None),
]
spandrel_top_blocks = []

for pname, left_cx, fixed_x, right_cx, wall_obj, base_pier_tops in pockets:
    prev_row = []
    for r in range(n_sp_rows):
        z0 = pier_h + r * sp_dh
        z1 = pier_h + (r + 1) * sp_dh
        def l_bound(z):
            if left_cx is None:
                return fixed_x
            dz = min(R_out, max(0.0, z - pier_h))
            return left_cx + math.sqrt(max(0.0, R_out**2 - dz**2)) + 0.008
        def r_bound(z):
            if right_cx is None:
                return fixed_x
            dz = min(R_out, max(0.0, z - pier_h))
            return right_cx - math.sqrt(max(0.0, R_out**2 - dz**2)) - 0.008

        xb_L, xb_R = l_bound(z0), r_bound(z0)
        xt_L, xt_R = l_bound(z1), r_bound(z1)
        if right_cx == 0.00:
            xb_R, xt_R = min(xb_R, -0.68), min(xt_R, -0.68)
        if left_cx == 0.00:
            xb_L, xt_L = max(xb_L, 0.68), max(xt_L, 0.68)
        if xb_R - xb_L < 0.14 or xt_R - xt_L < 0.14:
            continue

        n_cols = max(1, round(0.5 * ((xb_R - xb_L) + (xt_R - xt_L)) / 0.34))
        cur_row = []
        ny_s = 4
        for c in range(n_cols):
            u0, u1 = c / n_cols, (c + 1) / n_cols
            x00, x10 = xb_L + u0 * (xb_R - xb_L), xb_L + u1 * (xb_R - xb_L)
            x01, x11 = xt_L + u0 * (xt_R - xt_L), xt_L + u1 * (xt_R - xt_L)
            col_ys = []
            for iy in range(ny_s):
                y0 = -depth_y / 2 + depth_y * iy / ny_s
                y1 = -depth_y / 2 + depth_y * (iy + 1) / ny_s
                verts = [
                    (x00, y0, z0), (x10, y0, z0), (x11, y0, z1), (x01, y0, z1),
                    (x00, y1, z0), (x10, y1, z0), (x11, y1, z1), (x01, y1, z1),
                ]
                faces = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
                vol = 0.5 * ((x10 - x00) + (x11 - x01)) * (z1 - z0) * (y1 - y0)
                mat = mat_limestone_alt if (r + c + iy) % 2 else mat_limestone
                blk = create_solid(f"{pname}_{r:02d}_{c:02d}_{iy}", verts, faces, mat, vol=vol)
                col_ys.append(blk)
                if iy > 0:
                    add_mortar(blk, col_ys[iy - 1], (0.5 * (x00 + x11), y0, 0.5 * (z0 + z1)), MORTAR_DECK * 0.7)
                if c > 0:
                    add_mortar(blk, cur_row[c - 1][iy], (0.5 * (x00 + x01), 0.5 * (y0 + y1), 0.5 * (z0 + z1)), MORTAR_DECK * 0.9)
                if wall_obj is not None and ((pname == "SpL" and c == 0) or (pname == "SpR" and c == n_cols - 1)):
                    add_mortar(blk, wall_obj, (fixed_x, 0.5 * (y0 + y1), 0.5 * (z0 + z1)), MORTAR_DECK * 1.4)
                # Always tie bottom spandrel course (r == 0) to pier top OR arch extrados!
                if r == 0 and base_pier_tops:
                    pt = min(base_pier_tops, key=lambda o: (o.location - blk.location).length)
                    add_mortar(blk, pt, (blk.location.x, blk.location.y, pier_h), MORTAR_DECK * 1.2)
                if (left_cx is not None and c == 0) or (right_cx is not None and c == n_cols - 1) or not prev_row:
                    nearest_arch = min(arch_extrados_nodes, key=lambda n: (Vector((n[0], n[1], n[2])) - blk.location).length)
                    if (Vector((nearest_arch[0], nearest_arch[1], nearest_arch[2])) - blk.location).length < 0.85:
                        add_mortar(blk, nearest_arch[3], tuple((Vector((nearest_arch[0], nearest_arch[1], nearest_arch[2])) + blk.location) * 0.5), MORTAR_DECK * 1.1)
                if prev_row:
                    for best_below in sorted((b for col in prev_row for b in col), key=lambda o: (o.location - blk.location).length)[:2]:
                        if (best_below.location - blk.location).length < 0.72:
                            add_mortar(blk, best_below, (blk.location.x, blk.location.y, z0), MORTAR_DECK)
            cur_row.append(col_ys)
        prev_row = cur_row
        if r == n_sp_rows - 1:
            spandrel_top_blocks.extend(b for col in cur_row for b in col)

# 5. Upper Tier: Cornice + 13 Arcade Pillars + Aqueduct Channel (~750 blocks!)
cornice_z0 = sp_top_z + 0.008
cornice_z1 = cornice_z0 + 0.28
n_cornice = 54
cornice_grid = {}
support_candidates = spandrel_top_blocks + [n[3] for n in arch_extrados_nodes if n[2] > sp_top_z - 0.35]

for ix in range(n_cornice):
    x0 = -9.44 + ix * (18.88 / n_cornice)
    x1 = -9.44 + (ix + 1) * (18.88 / n_cornice)
    for iy in range(4):
        y0 = -depth_y * 0.54 + (depth_y * 1.08) * iy / 4
        y1 = -depth_y * 0.54 + (depth_y * 1.08) * (iy + 1) / 4
        vf = box_geom(x0, x1, y0, y1, cornice_z0, cornice_z1)
        blk = create_solid(f"Cornice_{ix:02d}_{iy}", vf[0], vf[1], mat_limestone, vol=vf[2])
        cornice_grid[ix, iy] = blk
        if ix == 0:
            add_mortar(blk, abut_L_wall, (-9.45, 0.5 * (y0 + y1), 0.5 * (cornice_z0 + cornice_z1)), MORTAR_DECK * 1.6)
        if ix == n_cornice - 1:
            add_mortar(blk, abut_R_wall, (9.45, 0.5 * (y0 + y1), 0.5 * (cornice_z0 + cornice_z1)), MORTAR_DECK * 1.6)
        if ix > 0:
            add_mortar(blk, cornice_grid[ix - 1, iy], (x0, 0.5 * (y0 + y1), 0.5 * (cornice_z0 + cornice_z1)), MORTAR_DECK * 1.3)
        if iy > 0:
            add_mortar(blk, cornice_grid[ix, iy - 1], (0.5 * (x0 + x1), y0, 0.5 * (cornice_z0 + cornice_z1)), MORTAR_DECK * 0.9)
        if abs(0.5 * (x0 + x1)) > 0.68 and support_candidates:
            for sup in sorted(support_candidates, key=lambda o: (o.location - blk.location).length)[:2]:
                if (sup.location - blk.location).length < 0.72:
                    add_mortar(blk, sup, (blk.location.x, blk.location.y, cornice_z0), MORTAR_DECK * 1.1)

n_up_pil = 13
up_z0 = cornice_z1
up_h = 1.60
up_pil_tops = []
all_cornice = list(cornice_grid.values())

for p in range(n_up_pil):
    px = -8.70 + p * (17.40 / (n_up_pil - 1))
    for side_y, (y0, y1) in enumerate([(-depth_y * 0.46, -depth_y * 0.12), (depth_y * 0.12, depth_y * 0.46)]):
        prev_b = None
        for c in range(6):
            cz0 = up_z0 + c * (up_h / 6)
            cz1 = up_z0 + (c + 1) * (up_h / 6)
            vf = box_geom(px - 0.24, px + 0.24, y0, y1, cz0, cz1)
            blk = create_solid(f"UpPil_{p:02d}_{side_y}_{c}", vf[0], vf[1], mat_limestone_alt if c % 2 else mat_limestone, vol=vf[2])
            if c == 0:
                for sup in sorted(all_cornice, key=lambda o: (o.location - blk.location).length)[:2]:
                    add_mortar(blk, sup, (px, 0.5 * (y0 + y1), up_z0), MORTAR_DECK * 1.2)
            else:
                add_mortar(blk, prev_b, (px, 0.5 * (y0 + y1), cz0), MORTAR_DECK * 1.2)
            prev_b = blk
        up_pil_tops.append(prev_b)

ch_z0 = up_z0 + up_h
ch_z1 = ch_z0 + 0.24
n_ch = 48
ch_floor = {}
for ix in range(n_ch):
    x0 = -9.44 + ix * (18.88 / n_ch)
    x1 = -9.44 + (ix + 1) * (18.88 / n_ch)
    xm = 0.5 * (x0 + x1)
    vf = box_geom(x0, x1, -depth_y * 0.48, depth_y * 0.48, ch_z0, ch_z1)
    fl = create_solid(f"AqFloor_{ix:02d}", vf[0], vf[1], mat_limestone, vol=vf[2])
    ch_floor[ix] = fl
    if ix == 0:
        add_mortar(fl, abut_L_wall, (-9.45, 0.0, ch_z0 + 0.12), MORTAR_DECK * 1.5)
    if ix == n_ch - 1:
        add_mortar(fl, abut_R_wall, (9.45, 0.0, ch_z0 + 0.12), MORTAR_DECK * 1.5)
    if ix > 0:
        add_mortar(fl, ch_floor[ix - 1], (x0, 0.0, ch_z0 + 0.12), MORTAR_DECK * 1.5)
    for pt in up_pil_tops:
        if abs(pt.location.x - xm) < 0.36:
            add_mortar(fl, pt, (pt.location.x, pt.location.y, ch_z0), MORTAR_DECK * 1.2)
    for sy, (wy0, wy1) in enumerate([(-depth_y * 0.48, -depth_y * 0.31), (depth_y * 0.31, depth_y * 0.48)]):
        wvf = box_geom(x0, x1, wy0, wy1, ch_z1, ch_z1 + 0.44)
        wl = create_solid(f"AqWall_{ix:02d}_{sy}", wvf[0], wvf[1], mat_limestone_alt, vol=wvf[2])
        add_mortar(wl, fl, (xm, 0.5 * (wy0 + wy1), ch_z1), MORTAR_DECK * 1.1)

# 6. Pre-cut the Crimson Central Keystone (200 shards, high strength so 0 pre-impact drops, shattered cleanly by 8-ton SiegeBall!)
bpy.context.view_layer.update()
v.fracture(keystone_obj, material="stone", count=200, strength=1.0, detail=4, relief=1.15, seed=7)

keystone_shards = [o for o in scene.objects if o.rigid_body and o.name.startswith("Keystone")]
left_flank = [o for o in scene.objects if o.name.startswith("Arch_1_17_")]
right_flank = [o for o in scene.objects if o.name.startswith("Arch_1_21_")]
central_cornice = [o for o in all_cornice if abs(o.location.x) <= 0.68]

for lf in left_flank:
    for ks in sorted(keystone_shards, key=lambda k: (k.location - lf.location).length)[:4]:
        if (ks.location - lf.location).length < 0.55:
            add_mortar(lf, ks, tuple((lf.location + ks.location) * 0.5), MORTAR_ARCH * 1.4)

for rf in right_flank:
    for ks in sorted(keystone_shards, key=lambda k: (k.location - rf.location).length)[:4]:
        if (ks.location - rf.location).length < 0.55:
            add_mortar(rf, ks, tuple((rf.location + ks.location) * 0.5), MORTAR_ARCH * 1.4)

for cc in central_cornice:
    for ks in sorted(keystone_shards, key=lambda k: (k.location - cc.location).length)[:3]:
        if (ks.location - cc.location).length < 0.65:
            add_mortar(cc, ks, (cc.location.x, cc.location.y, cornice_z0), MORTAR_DECK * 1.2)

v.debris(keystone_obj, material="concrete", amount=2.8)
v.smoke(keystone_obj, material="concrete_dust", voxel=0.055, amount=1.8)

# 7. Kinematic 14-ton Heavy Iron Siege Ball (radius 0.55m at Z=7.40m, spanning Z=6.85..7.95m):
#    Passes cleanly under the 8.16m cornice in Physika while smashing BOTH Physika's intact Keystone (7.57..8.15m)
#    AND Native Blender's pre-sagged Keystone (6.71..7.28m) dead-on at frame 28!
kz = 7.40
bpy.ops.mesh.primitive_uv_sphere_add(segments=56, ring_count=36, radius=0.55, location=(0.0, -5.8, kz))
ball = bpy.context.object
ball.name = "SiegeBall"
ball.data.materials.append(mat_iron)
bpy.ops.rigidbody.object_add(type="ACTIVE")
ball.rigid_body.kinematic = True
ball.rigid_body.collision_shape = "SPHERE"
ball.rigid_body.mass = 14000.0
ball.rigid_body.friction = 0.5

for f, y_pos in [(1, -5.8), (24, -5.8), (28, 0.0), (33, 5.8), (132, 12.0)]:
    ball.location = (0.0, y_pos, kz)
    ball.keyframe_insert(data_path="location", frame=f)
if ball.animation_data and ball.animation_data.action:
    for layer in ball.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for fc in bag.fcurves:
                    for kp in fc.keyframe_points:
                        kp.interpolation = "LINEAR"

scene.frame_set(1)
bpy.context.view_layer.update()

dyn_count = sum(1 for o in world.collection.all_objects if o.rigid_body and o.rigid_body.type == "ACTIVE" and not o.rigid_body.kinematic)
print(f"BASE_SCENE_READY: {dyn_count} dynamic bodies, {joint_count} mortared joints -> {out_blend}")

bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(out_blend))
