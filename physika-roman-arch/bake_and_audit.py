# SPDX-License-Identifier: MIT
"""Open the identical authored base_scene.blend, bake with either Physika or Native Blender, and audit metrics."""

import sys
import time
import json
import math
import shutil
from pathlib import Path
import bpy
import physika as v

bpy.context.preferences.view.language = "en_US"
bpy.context.preferences.view.use_translate_new_dataname = False

argv = sys.argv[sys.argv.index("--") + 1:]
base_blend = Path(argv[0]).resolve()
engine = argv[1]  # "physika" or "blender"
out_dir = Path(argv[2]).resolve()

if out_dir.exists():
    shutil.rmtree(out_dir)
out_dir.mkdir(parents=True, exist_ok=True)

work_blend = out_dir / "scene.blend"
shutil.copy2(base_blend, work_blend)
bpy.ops.wm.open_mainfile(filepath=str(work_blend))

scene = bpy.context.scene
world = scene.rigidbody_world
scene.frame_set(1)
bpy.context.view_layer.update()

dyn_objs = [
    o for o in world.collection.all_objects
    if o.rigid_body and o.rigid_body.type == "ACTIVE" and not o.rigid_body.kinematic
]
joints_count = sum(
    1 for o in (world.constraints.all_objects if world.constraints else [])
    if o.rigid_body_constraint
)

start_pos = {o.name: o.matrix_world.translation.copy() for o in dyn_objs}

# Terrain height function matching build_scene.py so we can detect rocks phasing through the canyon floor!
def canyon_floor_z(x, y):
    # Gentle rocky riverbed valley around z = 0 with side banks
    base = 0.12 * math.sin(x * 0.45) * math.cos(y * 0.55) + 0.06 * math.cos(x * 1.1 - y * 0.8)
    bank = max(0.0, (abs(x) - 10.5) * 0.35)
    return base + bank - 0.18

t0 = time.perf_counter()
if engine == "physika":
    report = v.bake()
else:
    report = None
    # Native Blender rigid body bake on the exact same bodies & constraints
    bpy.ops.ptcache.bake_all(bake=True)
elapsed = time.perf_counter() - t0

if not world.point_cache.is_baked:
    raise RuntimeError(f"Bake did not complete for {engine}")

def audit_frame(f):
    scene.frame_set(f)
    sagged_10cm = 0
    dropped_50cm = 0
    dropped_1m = 0
    center_dropped = 0
    outer_dropped = 0
    phased_floor = 0
    max_drop = 0.0
    for o in dyn_objs:
        p = o.matrix_world.translation
        p0 = start_pos[o.name]
        dz = p0.z - p.z
        if dz > max_drop:
            max_drop = dz
        if dz > 0.10:
            sagged_10cm += 1
        if dz > 0.50:
            dropped_50cm += 1
            if abs(p0.x) < 3.30:
                center_dropped += 1
            else:
                outer_dropped += 1
        if dz > 1.00:
            dropped_1m += 1
        if p.z < canyon_floor_z(p.x, p.y) - 0.35:
            phased_floor += 1
    keystone_blasted = sum(
        1 for o in dyn_objs
        if o.name.startswith("Keystone") and (o.matrix_world.translation.y > 1.20 or (start_pos[o.name].z - o.matrix_world.translation.z) > 1.20)
    )
    return {
        "frame": f,
        "sagged_10cm": sagged_10cm,
        "dropped_50cm": dropped_50cm,
        "dropped_1m": dropped_1m,
        "center_dropped_50cm": center_dropped,
        "outer_dropped_50cm": outer_dropped,
        "keystone_blasted_of_200": keystone_blasted,
        "phased_through_floor": phased_floor,
        "max_drop_m": round(max_drop, 4),
    }

metrics = {
    "engine": engine,
    "dynamic_bodies": len(dyn_objs),
    "breakable_joints": joints_count,
    "frame_start": scene.frame_start,
    "frame_end": scene.frame_end,
    "fps": scene.render.fps,
    "impact_frame": 28,
    "bake_seconds": round(elapsed, 3),
    "engine_seconds": round(report["timings"]["engine"], 3) if report else None,
    "timings": report.get("timings") if report else None,
    "breaks": report.get("breaks") if report else None,
    "pre_impact_f24": audit_frame(24),
    "impact_after_f45": audit_frame(45),
    "cascade_f85": audit_frame(85),
    "final_f132": audit_frame(132),
}

scene.frame_set(1)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(work_blend))
(out_dir / "result.json").write_text(json.dumps(metrics, indent=2))
print("AUDIT_JSON:", json.dumps(metrics))
