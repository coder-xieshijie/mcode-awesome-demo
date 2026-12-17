# SPDX-License-Identifier: MIT
"""
Photographic Cycles (Apple Metal GPU) camera, procedural Roman travertine/crimson porphyry/canyon shaders,
golden-hour HDRI + directional sun lighting, and frame renderer for baked Physika / Native Blender scenes.

Usage:
  blender -b <baked_scene.blend> -P render_camera.py -- <view:wide|macro> <frames_spec> <out_dir>
  where <frames_spec> is either "1-132" or "24,34,75".
"""

import sys
import time
from pathlib import Path
import bpy
from mathutils import Vector

bpy.context.preferences.view.language = "en_US"
bpy.context.preferences.view.use_translate_new_dataname = False

argv = sys.argv[sys.argv.index("--") + 1:]
view_mode = argv[0]     # "wide" or "macro"
frames_spec = argv[1]   # "1-132" or "24,34,75"
out_dir = Path(argv[2]).resolve()
out_dir.mkdir(parents=True, exist_ok=True)

if "-" in frames_spec and "," not in frames_spec:
    a, b = frames_spec.split("-")
    frame_list = list(range(int(a), int(b) + 1))
else:
    frame_list = [int(x) for x in frames_spec.split(",") if x.strip()]

scene = bpy.context.scene
# Freeze live constraint evaluation during rendering: the baked point cache already owns all poses!
if scene.rigidbody_world:
    scene.rigidbody_world.constraints = None

# Configure Cycles with Apple Metal GPU
scene.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = (d.type == "METAL")
    scene.cycles.device = "GPU"
except Exception:
    scene.cycles.device = "CPU"

# Split-screen half-frame resolution: 960 x 864 (stacked side-by-side -> 1920 x 864 inside 1920 x 1080 with 216px clean header/footer!)
scene.render.resolution_x = 960
scene.render.resolution_y = 864
scene.render.resolution_percentage = 100
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.cycles.diffuse_bounces = 2
scene.cycles.glossy_bounces = 2
scene.cycles.volume_bounces = 1
scene.render.use_motion_blur = True
scene.render.motion_blur_shutter = 0.35
scene.render.use_persistent_data = True

scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.15
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.compression = 15

# World Environment: Blender's bundled courtyard/sunrise EXR (CC0, Poly Haven) + warm Mediterranean sky fallback
world = bpy.data.worlds.new("MediterraneanSky")
scene.world = world
wt = world.node_tree
wt.nodes.clear()
w_out = wt.nodes.new("ShaderNodeOutputWorld")
w_bg = wt.nodes.new("ShaderNodeBackground")
w_bg.inputs["Strength"].default_value = 0.85

studio_hdr = Path(bpy.utils.resource_path("LOCAL")) / "datafiles" / "studiolights" / "world" / "sunrise.exr"
if studio_hdr.exists():
    w_env = wt.nodes.new("ShaderNodeTexEnvironment")
    w_env.image = bpy.data.images.load(str(studio_hdr), check_existing=True)
    wt.links.new(w_env.outputs["Color"], w_bg.inputs["Color"])
else:
    w_bg.inputs["Color"].default_value = (0.58, 0.71, 0.88, 1.0)
wt.links.new(w_bg.outputs["Background"], w_out.inputs["Surface"])

# Upgrade authored materials with procedural 3D stone grain & bump so blocks & cuts read crisply
def upgrade_stone_mat(mat_name, c_dark, c_light, rough_base=0.80, noise_scale=3.2, bump_str=0.28, metal=0.0):
    m = bpy.data.materials.get(mat_name)
    if not m or not m.node_tree:
        return
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough_base
    bsdf.inputs["Metallic"].default_value = metal

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = noise_scale
    noise.inputs["Detail"].default_value = 7.0
    noise.inputs["Roughness"].default_value = 0.62
    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.28
    ramp.color_ramp.elements[0].color = (*c_dark, 1.0)
    ramp.color_ramp.elements[1].position = 0.74
    ramp.color_ramp.elements[1].color = (*c_light, 1.0)
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = bump_str
    bump.inputs["Distance"].default_value = 0.025
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

upgrade_stone_mat("RomanLimestone", (0.64, 0.56, 0.44), (0.87, 0.80, 0.67), rough_base=0.78, noise_scale=2.6, bump_str=0.25)
upgrade_stone_mat("RomanTravertine", (0.53, 0.45, 0.35), (0.76, 0.68, 0.55), rough_base=0.84, noise_scale=3.4, bump_str=0.30)
upgrade_stone_mat("CrimsonKeystone", (0.72, 0.06, 0.04), (1.00, 0.16, 0.10), rough_base=0.58, noise_scale=4.0, bump_str=0.22)
upgrade_stone_mat("CanyonBedrock", (0.18, 0.16, 0.14), (0.34, 0.31, 0.27), rough_base=0.92, noise_scale=0.55, bump_str=0.55)
upgrade_stone_mat("SiegeIron", (0.09, 0.10, 0.12), (0.22, 0.24, 0.27), rough_base=0.28, noise_scale=6.0, bump_str=0.12, metal=0.92)

# Tune Physika Dust volume density so dust plume looks sunlit & chalky without obscuring the arch
dust_mat = bpy.data.materials.get("Physika Dust")
if dust_mat and dust_mat.node_tree:
    for n in dust_mat.node_tree.nodes:
        if n.type == "VOLUME_PRINCIPLED":
            n.inputs["Color"].default_value = (0.86, 0.81, 0.73, 1.0)
            n.inputs["Density"].default_value = 1.45

# Enable Fracture relief modifier in render (already enabled on render by Physika, verify!)
# Add warm Golden-Hour Key Sun + subtle cool Rim Light
bpy.ops.object.light_add(type="SUN", location=(-18.0, -22.0, 24.0))
sun = bpy.context.object
sun.name = "MediterraneanSun"
sun.rotation_euler = (Vector((0.0, 0.0, 5.0)) - sun.location).to_track_quat("-Z", "Y").to_euler()
sun.data.energy = 4.2
sun.data.angle = 0.045
sun.data.color = (1.0, 0.94, 0.85)

bpy.ops.object.light_add(type="SUN", location=(16.0, 18.0, 14.0))
rim = bpy.context.object
rim.name = "CanyonRimSun"
rim.rotation_euler = (Vector((0.0, 0.0, 5.0)) - rim.location).to_track_quat("-Z", "Y").to_euler()
rim.data.energy = 0.9
rim.data.angle = 0.15
rim.data.color = (0.78, 0.88, 1.0)

# Camera setup
bpy.ops.object.camera_add()
cam = bpy.context.object
cam.name = "RenderCam"
scene.camera = cam
cam.data.dof.use_dof = True

for f in frame_list:
    t0 = time.perf_counter()
    scene.frame_set(f)
    u = (f - 1) / max(1, (scene.frame_end - 1))

    if view_mode == "wide":
        # Tight, monumental full 3-span Roman Aqueduct elevation filling the 960x864 half-frame!
        cam_pos = Vector((2.6 - 1.2 * u, -21.2 + 1.8 * u, 6.2 - 0.5 * u))
        drop_follow = min(1.0, max(0.0, (f - 42) / 55.0))
        drop_follow = drop_follow * drop_follow * (3.0 - 2.0 * drop_follow)
        target = Vector((0.0, 0.0, 5.4 - 1.3 * drop_follow))
        cam.location = cam_pos
        cam.data.lens = 35.0
        cam.data.dof.focus_distance = (target - cam_pos).length
        cam.data.dof.aperture_fstop = 8.0
        cam.rotation_euler = (target - cam_pos).to_track_quat("-Z", "Y").to_euler()
    else:
        # "macro": Dramatic close-up on the Crimson Keystone, flanking arch haunches & upper aqueduct channel!
        cam_pos = Vector((3.2 - 0.6 * u, -7.4 + 0.5 * u, 8.2 - 0.5 * u))
        drop_follow = min(1.0, max(0.0, (f - 30) / 36.0))
        drop_follow = drop_follow * drop_follow * (3.0 - 2.0 * drop_follow)
        target = Vector((0.0, 0.0, 7.85 - 2.0 * drop_follow))
        cam.location = cam_pos
        cam.data.lens = 44.0
        cam.data.dof.focus_distance = (target - cam_pos).length
        cam.data.dof.aperture_fstop = 4.5
        cam.rotation_euler = (target - cam_pos).to_track_quat("-Z", "Y").to_euler()

    out_png = out_dir / f"{f:04d}.png"
    scene.render.filepath = str(out_png)
    bpy.ops.render.render(write_still=True)
    dt = time.perf_counter() - t0
    print(f"RENDER_FRAME: view={view_mode} frame={f} sec={dt:.2f} path={out_png}", flush=True)
