"""通用工具：套接字查找、集合、网格拼装器。"""
import math

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector


def sock(node, *names, out=False, index=None):
    """按名字或标识符找套接字，找不到退到索引。"""
    coll = node.outputs if out else node.inputs
    for n in names:
        for s in coll:
            if s.name == n or s.identifier == n:
                return s
    if index is not None:
        return coll[index]
    raise KeyError("%s: %s not in %s" % (node.bl_idname, names, [s.name for s in coll]))


def new_collection(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def trs(loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    """平移 * 欧拉旋转(度) * 缩放。"""
    r = Euler([math.radians(a) for a in rot], 'XYZ').to_matrix().to_4x4()
    return Matrix.Translation(Vector(loc)) @ r @ Matrix.Diagonal((scale[0], scale[1], scale[2], 1.0))


class Builder:
    """把多个基本体攒进同一个 bmesh，按材质分槽，最后落成一个物体。"""

    def __init__(self):
        self.bm = bmesh.new()
        self.mats = []

    def _mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def _assign(self, verts, mat):
        idx = self._mi(mat)
        faces = set()
        for v in verts:
            faces.update(v.link_faces)
        for f in faces:
            f.material_index = idx
        return faces

    def box(self, size, loc=(0, 0, 0), rot=(0, 0, 0), mat=None):
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=trs(loc, rot, size))
        return self._assign(r['verts'], mat)

    def cyl(self, r1, depth, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, seg=32, mat=None, scale=(1, 1, 1)):
        r = bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=seg,
                                  radius1=r1, radius2=r1 if r2 is None else r2, depth=depth,
                                  matrix=trs(loc, rot, scale))
        return self._assign(r['verts'], mat)

    def sphere(self, radius, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), seg=32, rings=16, mat=None):
        r = bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=rings, radius=radius,
                                      matrix=trs(loc, rot, scale))
        return self._assign(r['verts'], mat)

    def torus(self, R, r, loc=(0, 0, 0), rot=(0, 0, 0), seg=96, mseg=12, mat=None, arc=1.0):
        m = trs(loc, rot)
        idx = self._mi(mat)
        rings = []
        for i in range(seg + (0 if arc >= 1.0 else 1)):
            a = math.tau * i / seg * arc
            ring = []
            for j in range(mseg):
                b = math.tau * j / mseg
                p = Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
                ring.append(self.bm.verts.new(m @ p))
            rings.append(ring)
        n = len(rings)
        for i in range(seg):
            a, b = rings[i], rings[(i + 1) % n]
            for j in range(mseg):
                self.bm.faces.new((a[j], b[j], b[(j + 1) % mseg], a[(j + 1) % mseg])).material_index = idx

    def ring(self, r_out, r_in, height, loc=(0, 0, 0), rot=(0, 0, 0), seg=128, mat=None):
        """扁平圆环（教程里发光圆环的做法：圆环删掉内面后挤出）。"""
        m = trs(loc, rot)
        idx = self._mi(mat)
        h = height / 2
        loops = []
        for rad, z in ((r_out, -h), (r_out, h), (r_in, h), (r_in, -h)):
            loops.append([self.bm.verts.new(m @ Vector((rad * math.cos(math.tau * i / seg),
                                                        rad * math.sin(math.tau * i / seg), z))) for i in range(seg)])
        for k in range(4):
            a, b = loops[k], loops[(k + 1) % 4]
            for i in range(seg):
                self.bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i])).material_index = idx

    def prism(self, pts, depth, loc=(0, 0, 0), rot=(0, 0, 0), mat=None):
        """XY 平面多边形沿 Z 挤出 depth（居中）。"""
        m = trs(loc, rot)
        idx = self._mi(mat)
        h = depth / 2
        top = [self.bm.verts.new(m @ Vector((x, y, h))) for x, y in pts]
        bot = [self.bm.verts.new(m @ Vector((x, y, -h))) for x, y in pts]
        n = len(pts)
        faces = [self.bm.faces.new(top), self.bm.faces.new(list(reversed(bot)))]
        for i in range(n):
            faces.append(self.bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i])))
        for f in faces:
            f.material_index = idx

    def lathe(self, profile, seg=48, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), mat=None):
        """(r, z) 轮廓绕 Z 轴旋转成体；r 为 0 的端点自动收口。"""
        m = trs(loc, rot, scale)
        idx = self._mi(mat)
        rows = []
        for r, z in profile:
            if r <= 1e-6:
                rows.append([self.bm.verts.new(m @ Vector((0, 0, z)))])
            else:
                rows.append([self.bm.verts.new(m @ Vector((r * math.cos(math.tau * i / seg),
                                                          r * math.sin(math.tau * i / seg), z))) for i in range(seg)])
        for k in range(len(rows) - 1):
            a, b = rows[k], rows[k + 1]
            for i in range(seg):
                j = (i + 1) % seg
                if len(a) == 1 and len(b) == 1:
                    continue
                if len(a) == 1:
                    vs = (a[0], b[j], b[i])
                elif len(b) == 1:
                    vs = (a[i], a[j], b[0])
                else:
                    vs = (a[i], a[j], b[j], b[i])
                self.bm.faces.new(vs).material_index = idx

    def surface(self, func, nu, nv, mat=None, close_u=False):
        """参数曲面：func(u, v) -> (x, y, z)，u、v 取 0..1。"""
        idx = self._mi(mat)
        cols = nu if close_u else nu + 1
        grid = [[self.bm.verts.new(Vector(func(i / nu, j / nv))) for j in range(nv + 1)] for i in range(cols)]
        for i in range(nu):
            a, b = grid[i], grid[(i + 1) % cols]
            for j in range(nv):
                self.bm.faces.new((a[j], b[j], b[j + 1], a[j + 1])).material_index = idx

    def build(self, name, coll, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, sharp=38,
              bevel=None, parent=None):
        me = bpy.data.meshes.new(name)
        bmesh.ops.recalc_face_normals(self.bm, faces=self.bm.faces[:])
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        if smooth:
            for p in me.polygons:
                p.use_smooth = True
            try:
                me.set_sharp_from_angle(angle=math.radians(sharp))
            except Exception:
                pass
        ob = bpy.data.objects.new(name, me)
        coll.objects.link(ob)
        ob.location = loc
        ob.rotation_euler = [math.radians(a) for a in rot]
        ob.scale = scale
        if bevel:
            md = ob.modifiers.new("Bevel", 'BEVEL')
            md.width = bevel
            md.segments = 3
            md.limit_method = 'ANGLE'
            md.angle_limit = math.radians(30)
        if parent is not None:
            ob.parent = parent
        return ob


def empty(name, coll, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    ob = bpy.data.objects.new(name, None)
    coll.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = [math.radians(a) for a in rot]
    if parent is not None:
        ob.parent = parent
    return ob


def iter_fcurves(idblock):
    """兼容 5.x 分层动作与旧式 action.fcurves。"""
    ad = idblock.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    try:
        fcs = list(act.fcurves)
        if fcs:
            return fcs
    except Exception:
        pass
    out = []
    for layer in getattr(act, "layers", []):
        for strip in layer.strips:
            for cb in getattr(strip, "channelbags", []):
                out.extend(cb.fcurves)
    return out


def add_driver(idblock, path, expr, index=-1):
    fc = idblock.driver_add(path, index) if index >= 0 else idblock.driver_add(path)
    fc.driver.type = 'SCRIPTED'
    fc.driver.expression = expr
    return fc
