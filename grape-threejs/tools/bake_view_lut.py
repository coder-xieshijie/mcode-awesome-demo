# -*- coding: utf-8 -*-
"""把 Blender 的「Filmic + 中高对比度」视图变换烘成 3D LUT，three.js 里原样套用。

用法：
  blender -b -P tools/bake_view_lut.py

输出：
  assets/filmic_lut.json   size / log2min / log2max / bg（成片背景色对应的场景线性值）/ data（base64 的 RGBA8）
"""
import base64
import json
import os

import bpy
import numpy as np
import PyOpenColorIO as ocio

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(os.path.dirname(HERE), "assets")

LOG2_MIN, LOG2_MAX = -8.0, 4.0         # LUT 覆盖的场景线性范围：2^-8 … 2^4，低于下限的值在着色器里淡到黑
BG_SRGB = (236, 230, 237)               # 成片背景色（取自 grape-blender/docs/demo.mp4）
WALL_HEX = (0xE4, 0xCE, 0xE7)           # 背景墙颜色（grape-blender/build_grape.py）

cfg = ocio.Config.CreateFromFile(os.path.join(bpy.utils.system_resource("DATAFILES"), "colormanagement", "config.ocio"))
tr = ocio.DisplayViewTransform(src=ocio.ROLE_SCENE_LINEAR, display="sRGB", view="Filmic")
vp = ocio.LegacyViewingPipeline()
vp.setDisplayViewTransform(tr)
vp.setLooksOverrideEnabled(True)
vp.setLooksOverride("Medium High Contrast")
cpu = vp.getProcessor(cfg, cfg.getCurrentContext()).getDefaultCPUProcessor()


def filmic(rgb):
    out = np.array(rgb, dtype=np.float32).reshape(-1, 3).copy()
    cpu.applyRGB(out)
    return out


def srgb_to_linear(c):
    c = np.array(c, dtype=np.float64) / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def build(size):
    v = (2.0 ** np.linspace(LOG2_MIN, LOG2_MAX, size)).astype(np.float32)
    grid = np.empty((size, size, size, 3), dtype=np.float32)      # 顺序 [B][G][R]，和 Data3DTexture 一致
    grid[..., 0] = v[None, None, :]
    grid[..., 1] = v[None, :, None]
    grid[..., 2] = v[:, None, None]
    return np.clip(filmic(grid.reshape(-1, 3)), 0.0, 1.0).reshape(size, size, size, 3)


def sample(lut, rgb):
    """三线性插值，和着色器里的采样方式一致。"""
    size = lut.shape[0]
    l = np.clip(np.log2(np.maximum(rgb, 1e-12)), LOG2_MIN, LOG2_MAX)
    f = (l - LOG2_MIN) / (LOG2_MAX - LOG2_MIN) * (size - 1)
    i0 = np.clip(np.floor(f).astype(np.int64), 0, size - 2)
    t = f - i0
    out = np.zeros_like(rgb)
    for dz in (0, 1):
        for dy in (0, 1):
            for dx in (0, 1):
                w = (t[:, 0] if dx else 1.0 - t[:, 0]) * (t[:, 1] if dy else 1.0 - t[:, 1]) * (t[:, 2] if dz else 1.0 - t[:, 2])
                out += w[:, None] * lut[i0[:, 2] + dz, i0[:, 1] + dy, i0[:, 0] + dx]
    return out


rng = np.random.default_rng(7)
test = (2.0 ** rng.uniform(LOG2_MIN, 3.0, size=(20000, 3))).astype(np.float32)
exact = filmic(test)
for size in (33, 49, 65):
    lut = build(size)
    err = np.abs(sample(lut, test) - exact) * 255.0
    print("[lut] %d³ 最大误差 %.3f/255 平均 %.4f/255" % (size, err.max(), err.mean()))
    if err.max() < 0.6:
        break

# 成片背景色对应的场景线性值：背景墙颜色乘一个强度 k，使视图变换后正好是成片背景色
wall = srgb_to_linear(WALL_HEX)
target = np.array(BG_SRGB, dtype=np.float64) / 255.0
ks = np.linspace(0.5, 12.0, 231)
k = ks[int(np.argmin(((filmic(ks[:, None] * wall[None, :]) - target) ** 2).sum(axis=1)))]
bg = k * wall
print("[lut] 背景 k = %.2f，场景线性 %s → %s" % (k, bg.round(4).tolist(), (filmic(bg)[0] * 255).round(1).tolist()))

data = np.concatenate([lut.reshape(-1, 3), np.ones((lut.shape[0] ** 3, 1))], axis=1)
data = (data * 255.0 + 0.5).astype(np.uint8)
out = {"view": "Filmic + Medium High Contrast", "size": int(lut.shape[0]), "log2min": LOG2_MIN, "log2max": LOG2_MAX,
       "bg": [float(x) for x in bg], "data": base64.b64encode(data.tobytes()).decode("ascii")}
path = os.path.join(ASSETS, "filmic_lut.json")
with open(path, "w", encoding="utf-8") as f:
    json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
print("[lut] %s %.1f KB" % (path, os.path.getsize(path) / 1024))
