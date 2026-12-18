"""打光：蓝色主面光、橙色聚光、飞机与机器人的点光、人物补光。

瓦数按教程量级（场景约 100 m，教程里临时点光用的是 5 万瓦）。
"""
import math

import bpy
from mathutils import Vector


def _aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def area(name, coll, loc, target, power, color, size):
    d = bpy.data.lights.new(name, 'AREA')
    d.energy = power
    d.color = color
    d.size = size
    ob = bpy.data.objects.new(name, d)
    coll.objects.link(ob)
    ob.location = loc
    _aim(ob, target)
    ob.visible_volume_scatter = False  # 教程：蓝色主光不照体积雾
    return ob


def spot(name, coll, loc, target, power, color, angle=90.0, blend=1.0, radius=1.0):
    d = bpy.data.lights.new(name, 'SPOT')
    d.energy = power
    d.color = color
    d.spot_size = math.radians(angle)
    d.spot_blend = blend
    d.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, d)
    coll.objects.link(ob)
    ob.location = loc
    _aim(ob, target)
    return ob


def point(name, coll, loc, power, color, radius=0.1, parent=None):
    d = bpy.data.lights.new(name, 'POINT')
    d.energy = power
    d.color = color
    d.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, d)
    coll.objects.link(ob)
    ob.location = loc
    if parent is not None:
        ob.parent = parent
    return ob


BLUE = (0.30, 0.58, 1.0)
ORANGE = (1.0, 0.50, 0.22)
PEACH = (1.0, 0.82, 0.66)
YELLOW = (1.0, 0.86, 0.45)


def build_lights(coll, cube_loc, figure_loc, jet, robot_locs, slab=(-12.5, -45.2, 40.0)):
    out = {}
    out["key"] = area("KeyBlue", coll, (-45, -25, 95), cube_loc, 14000, BLUE, 45)
    out["fog"] = spot("FogOrange", coll, (-80, -50, 22), (-30, -20, 39), 120000, ORANGE, 90, 1.0, 2.0)
    out["figure"] = point("FigureWarm", coll, (figure_loc[0] - 4.5, figure_loc[1] - 3.0, figure_loc[2] + 4.6),
                          350, PEACH, 0.6)
    out["figure"].visible_glossy = False  # 教程：人物光不参与高光，地板保持暗
    out["jet"] = point("JetLight", coll, (-9.8, 0, -0.2), 2500, PEACH, 0.05, parent=jet)
    out["jet_tail"] = point("JetTail", coll, (11.5, 0, 0.1), 3500, BLUE, 0.3, parent=jet)
    out["mech"] = area("MechFill", coll, (0, -30, 50), (22, 5, 30), 35000, BLUE, 18)
    for i, p in enumerate(robot_locs):
        out["robot%d" % i] = point("RobotLight.%d" % i, coll, (p[0], p[1] - 1.6, p[2] + 3.0), 1500, YELLOW, 0.1)
        out["robot%d" % i].visible_glossy = False
    out["slab"] = point("SlabLight", coll, (slab[0], slab[1], slab[2] + 22.0), 12000, PEACH, 1.0)
    out["logo"] = spot("LogoSpot", coll, (-22, -30, 62), (-21.4, 15, 48), 12000, BLUE, 60, 0.6, 1.0)
    return out
