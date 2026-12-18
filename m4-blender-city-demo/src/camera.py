"""相机：第 1 帧远、第 300 帧近的线性推进，外加手持抖动。"""
import bpy
from mathutils import Vector

from util import iter_fcurves


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def build_camera(scene, coll, start, end, target_start, target_end, lens=35.0, shake=1.0):
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = lens
    cam_data.sensor_width = 36.0
    cam_data.clip_start = 0.5
    cam_data.clip_end = 2000.0
    cam = bpy.data.objects.new("Camera", cam_data)
    coll.objects.link(cam)
    scene.camera = cam
    for frame, pos, tgt in ((1, start, target_start), (300, end, target_end)):
        cam.location = pos
        look_at(cam, tgt)
        cam.keyframe_insert("location", frame=frame)
        cam.keyframe_insert("rotation_euler", frame=frame)
    for fc in iter_fcurves(cam):
        for kp in fc.keyframe_points:
            kp.interpolation = 'LINEAR'
        if "rotation" in fc.data_path:
            md = fc.modifiers.new('NOISE')
            md.strength = 0.0035 * shake
            md.scale = 26.0
            md.phase = 17.0 * fc.array_index
            md.depth = 2
        elif "location" in fc.data_path:
            md = fc.modifiers.new('NOISE')
            md.strength = 0.06 * shake
            md.scale = 30.0
            md.phase = 41.0 * fc.array_index
            md.depth = 2
    return cam
