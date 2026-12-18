"""从空场景搭出整座方块能源都市，存成 m4_city.blend。

用法：blender -b --factory-startup -P build_city.py [-- --out m4_city.blend]
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "src"))

import assets  # noqa: E402
import atmosphere  # noqa: E402
import camera  # noqa: E402
import city  # noqa: E402
import compositor  # noqa: E402
import domain  # noqa: E402
import floor  # noqa: E402
import lights  # noqa: E402
import materials  # noqa: E402
from util import new_collection  # noqa: E402

# 布局（米）。相机在 -Y 一侧朝 +Y 看，方块领域在城市中心上方。
CUBE = (-9.55, 9.27, 41.0)
SLAB_TOP = 40.0
SLAB_CENTER = (-12.5, -45.2)
SLAB_SIZE = (26.0, 22.0)
FIGURE = (-13.4, -34.6, 40.0)
MECH = (19.0, 5.0, 17.0)
MECH_ARM = (3.3, -20.0, 35.0)
JET_START = (40.0, 30.0, 54.0)
JET_END = (2.0, 24.0, 50.5)
POD = (-30.0, -5.0, 49.0)
LOGO = (-21.4, 15.0, 48.0)
TOWER = (-9.5, 38.0)
ROBOTS = ((-30.5, 5.0, 31.7), (5.0, 16.0, 27.0))
CAM_START = (-12.0, -100.0, 64.0)
CAM_END = (-12.15, -54.7, 49.0)
TARGET_START = (-10.0, 9.0, 36.0)
TARGET_END = (-12.15, 9.3, 36.9)


def setup_render(scene, samples=312, threshold=0.1):
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    try:
        prefs.compute_device_type = 'METAL'
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True
        scene.cycles.device = 'GPU'
    except Exception as e:  # 没有 GPU 的机器退回 CPU
        print("GPU unavailable:", e)
        scene.cycles.device = 'CPU'
    c = scene.cycles
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = threshold
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 6
    c.diffuse_bounces = 2
    c.glossy_bounces = 3
    c.transmission_bounces = 4
    c.transparent_max_bounces = 16
    c.volume_bounces = 0
    c.volume_step_rate = 1.5
    c.volume_max_steps = 256
    c.sample_clamp_indirect = 8.0
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 300
    scene.render.image_settings.file_format = 'PNG'
    scene.view_settings.view_transform = 'AgX'


def build(out_path):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    setup_render(scene)

    c_city = new_collection("01_City")
    c_floor = new_collection("02_Floor")
    c_domain = new_collection("03_EnergyDomain")
    c_assets = new_collection("04_Assets")
    c_fog = new_collection("05_Atmosphere")
    c_lights = new_collection("06_Lights")
    c_cam = new_collection("07_Camera")

    # 城市：低层主城 + 高楼层 + 左右两片低层
    img = bpy.data.images.load(os.path.join(HERE, "assets", "city_night.png"))
    mat_city = materials.city_material("city", img)
    mat_city_hi = materials.city_material("city.001", img, strength=3.2, scale_b=1.45, offset_b=(0.61, 0.13))
    city.build_city("city", c_city, mat_city)
    city.build_city("city.001", c_city, mat_city_hi, loc=(0, 52, 0), rot_z=90, z_scale=1.5)
    city.build_city("city.002", c_city, mat_city, loc=(-66, 18, 0), rot_z=32)
    city.build_city("city.003", c_city, mat_city, loc=(66, 22, 0), rot_z=-28)

    # 跳板地板
    floor.build_floor(c_floor, SLAB_CENTER, SLAB_SIZE, SLAB_TOP)

    # 方块领域
    domain.build_domain(c_domain, CUBE)

    # 资产
    am = assets.asset_materials()
    logo_img = bpy.data.images.load(os.path.join(HERE, "assets", "logo.png"))
    assets.build_mech(c_assets, am, MECH, rot_z=15)
    assets.build_mech_arm(c_assets, am, MECH_ARM)
    jet = assets.build_jet(c_assets, am)
    assets.animate_jet(jet, JET_START, JET_END)
    assets.build_pod(c_assets, am, POD, rot_z=70)
    for i, p in enumerate(ROBOTS):
        assets.build_robot(c_assets, am, p, "Robot.%d" % i)
    assets.build_figure(c_assets, am["cloth"], FIGURE, height=3.6)
    assets.build_logo(c_assets, am, logo_img, LOGO)
    assets.build_tower(c_assets, am, TOWER, top=56.0)
    assets.build_arc(c_assets, am["arc"])

    # 氛围
    atmosphere.setup_world(scene)
    atmosphere.build_fog(c_fog)
    atmosphere.build_fog_patch(c_fog, center=(-34.0, -10.0, 34.0), size=(46.0, 46.0, 16.0))
    atmosphere.build_backdrop(c_fog, atmosphere.backdrop_material())

    # 打光与相机
    lights.build_lights(c_lights, CUBE, FIGURE, jet, ROBOTS, (SLAB_CENTER[0], SLAB_CENTER[1], SLAB_TOP))
    camera.build_camera(scene, c_cam, CAM_START, CAM_END, TARGET_START, TARGET_END)
    compositor.setup_compositor(scene)

    scene.frame_set(300)
    bpy.ops.file.pack_all()  # 贴图打进工程，换目录打开不丢
    bpy.ops.wm.save_as_mainfile(filepath=out_path)
    print("SAVED", out_path)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = os.path.join(HERE, "m4_city.blend")
    if "--out" in argv:
        out = os.path.abspath(argv[argv.index("--out") + 1])
    build(out)
