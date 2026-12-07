# -*- coding: utf-8 -*-
"""录制演示视频的各帧：在无头 Chrome 里逐帧驱动页面（?capture），每帧截图存到 frames/。

用法（在 demo 目录下，另开一个终端先跑 python3 -m http.server 8765 --bind 127.0.0.1）：
  python3 tools/record_demo.py [frames 目录]

需要 Playwright（pip install playwright）和本机的 Google Chrome。
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "frames")
URL = "http://127.0.0.1:8765/?capture"
FPS = 30
TOTAL = 60 * FPS

# 字幕：开始时间（秒）→ 文字
CAPTIONS = [
    (0.0, "Blender 烘焙的模型，three.js 实时渲染"),
    (3.5, "重放下落：Blender 里的刚体模拟，逐帧导出"),
    (10.6, "拖动旋转 · 滚轮缩放"),
    (20.0, "点击葡萄摘下"),
    (33.0, "杯托透视"),
    (39.0, "时间轴：回到下落过程"),
    (51.0, "自动旋转"),
]
PLUCK_TIMES = [21.8, 24.0, 26.2, 28.4, 30.6]            # 每次摘葡萄的时刻
PLUCK_POINTS = [(590, 300), (705, 345), (560, 400), (745, 300), (640, 455)]
PLAY_AT, CUP_ON, CUP_OFF, RESET_AT = 4.2, 34.0, 38.6, 50.6


def ease(t):
    return t * t * (3 - 2 * t)


def prog(t, a, b):
    return ease(min(1.0, max(0.0, (t - a) / (b - a))))


def mix(a, b, k):
    return a + (b - a) * k


def q(s):
    return json.dumps(s, ensure_ascii=False)


# 页面里的模拟鼠标和点击涟漪（截图里没有真实鼠标）
INJECT = """() => {
  const c = document.createElement('div');
  c.id = 'fake-cursor';
  c.innerHTML = '<svg width="30" height="30" viewBox="0 0 28 28"><path d="M4 2 L4 22 L9.5 17 L13.5 26 L17 24.5 L13 15.5 L20.5 15.5 Z" fill="#fff" stroke="#222" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none;transform-origin:4px 2px';
  document.body.appendChild(c);
  const r = document.createElement('div');
  r.id = 'fake-ripple';
  r.style.cssText = 'position:fixed;left:0;top:0;z-index:98;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #b03a5c;opacity:0';
  document.body.appendChild(r);
  window.__fx = { x: -60, y: -60, down: false, clickFrame: -999, cx: 0, cy: 0 };
  window.__cursor = (x, y, down) => { Object.assign(window.__fx, { x, y, down: !!down }); };
  window.__click = (x, y, i) => { Object.assign(window.__fx, { x, y, down: true, clickFrame: i, cx: x, cy: y }); };
  window.__draw = (i) => {
    const f = window.__fx;
    document.getElementById('fake-cursor').style.transform =
      'translate(' + f.x + 'px,' + f.y + 'px) scale(' + (f.down ? 0.86 : 1) + ')';
    const r = document.getElementById('fake-ripple');
    const age = (i - f.clickFrame) / 30;
    if (age >= 0 && age < 0.5) {
      r.style.opacity = String(1 - age / 0.5);
      r.style.transform = 'translate(' + f.cx + 'px,' + f.cy + 'px) scale(' + (0.4 + age * 2.4) + ')';
    } else {
      r.style.opacity = '0';
    }
  };
  window.__ui = (id) => {
    const b = document.getElementById(id).getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  };
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True,
                                args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    page.on("pageerror", lambda e: print("PAGEERROR", str(e)[:300]))
    page.goto(URL)
    page.wait_for_function("window.__demoReady === true", timeout=120000)
    page.evaluate(INJECT)
    ui = {k: page.evaluate("id => window.__ui(id)", k) for k in ("play", "cup", "reset", "time")}
    slider = page.evaluate("() => { const b = document.getElementById('time').getBoundingClientRect(); return [b.left, b.width]; }")
    os.makedirs(OUT, exist_ok=True)

    # 鼠标轨迹的关键点（秒, x, y）；两段拖动期间按下
    keys = [(-1.0, -60, -60), (3.3, -60, -60), (4.0, *ui["play"]), (4.7, *ui["play"]), (5.4, 700, 600),
            (10.8, 700, 600), (11.4, 760, 330), (15.0, 520, 300), (15.3, 520, 300), (19.0, 820, 340), (20.0, 640, 360)]
    for tk, (gx, gy) in zip(PLUCK_TIMES, PLUCK_POINTS):
        keys += [(tk - 0.7, keys[-1][1], keys[-1][2]), (tk - 0.15, gx, gy), (tk + 0.5, gx, gy)]
    keys += [(33.2, keys[-1][1], keys[-1][2]), (33.9, *ui["cup"]), (38.9, *ui["cup"]), (39.8, slider[0] + slider[1], ui["time"][1]),
             (50.0, slider[0] + slider[1], ui["time"][1]), (50.5, *ui["reset"]), (51.2, *ui["reset"]), (52.0, -60, -60)]
    drags = [(11.4, 15.0), (15.3, 19.0)]
    clicks = [(PLAY_AT, ui["play"]), (CUP_ON, ui["cup"]), (CUP_OFF, ui["cup"]), (RESET_AT, ui["reset"])]
    pluck_names = {}
    camera = {"az": 0.0, "el": 1.5, "dist": 14.3}

    def cursor(t):
        if 40.0 <= t <= 50.0:                      # 时间轴：跟着滑块走
            f = frame_value(t)
            return slider[0] + slider[1] * f / 88.0, ui["time"][1]
        for (t0, x0, y0), (t1, x1, y1) in zip(keys, keys[1:]):
            if t0 <= t <= t1:
                k = prog(t, t0, t1)
                return mix(x0, x1, k), mix(y0, y1, k)
        return keys[-1][1], keys[-1][2]

    def frame_value(t):
        if t < 45.0:
            return mix(88.0, 12.0, prog(t, 40.2, 44.8))
        return mix(12.0, 88.0, prog(t, 45.4, 49.8))

    for i in range(TOTAL):
        t = i / FPS
        js = []
        cap = [text for t0, text in CAPTIONS if t >= t0]
        if cap:
            js.append("window.__demo.caption(" + q(cap[-1]) + ")")
        # 相机
        if i == 0:
            js.append("window.__demo.spin(true)")
        elif i == int(3.5 * FPS):
            js.append("window.__demo.spin(false)")
            camera["az"] = 3.5 * 0.7 * 6.0            # 开场自动旋转转过的角度（每秒 4.2°）
        if 11.4 <= t < 20.0:
            az = [camera["az"], 60.0, -30.0, 0.0]
            ts = [11.4, 15.0, 19.0, 20.0]
            for (ta, a0), (tb, a1) in zip(zip(ts, az), zip(ts[1:], az[1:])):
                if ta <= t <= tb:
                    camera["az"] = mix(a0, a1, prog(t, ta, tb))
            camera["el"] = 1.5 + 12.0 * prog(t, 11.4, 14.5) - 12.0 * prog(t, 15.5, 19.5)
            camera["dist"] = 14.3 - 2.6 * prog(t, 12.0, 15.0) + 3.6 * prog(t, 15.5, 18.5) - 1.0 * prog(t, 18.5, 20.0)
            js.append("window.__demo.setCamera(%.3f, %.3f, %.3f)" % (camera["az"], camera["el"], camera["dist"]))
        elif 34.2 <= t < 38.4:
            js.append("window.__demo.setCamera(%.3f, 1.5, 14.3)" % (24.0 * prog(t, 34.2, 38.4)))
        elif t >= 51.0:
            if i == int(51.0 * FPS):
                js.append("window.__demo.spin(true)")
            js.append("window.__demo.zoom(%.3f)" % mix(14.3, 12.4, prog(t, 51.5, 59.5)))
        # 重放、杯托、时间轴、复原
        if i == int(PLAY_AT * FPS):
            js.append("document.getElementById('play').click()")
        if i == int(CUP_ON * FPS):
            js.append("document.getElementById('cup').click()")
        if i == int(CUP_OFF * FPS):
            js.append("document.getElementById('cup').click()")
        if 40.0 <= t <= 50.0:
            js.append("window.__demo.scrub(%.2f)" % frame_value(t))
        if i == int(RESET_AT * FPS):
            js.append("document.getElementById('reset').click()")
        # 摘葡萄：先查这一点上是哪颗，再悬停、点击
        for tk, (gx, gy) in zip(PLUCK_TIMES, PLUCK_POINTS):
            if i == int((tk - 0.6) * FPS):
                pluck_names[tk] = page.evaluate("p => window.__demo.pickAt(p[0], p[1])", [gx, gy])
            if tk - 0.45 <= t < tk:
                js.append("window.__demo.hover(%s)" % q(pluck_names.get(tk)))
            if i == int(tk * FPS):
                js.append("window.__demo.hover(null); window.__demo.pluck(window.__demo.root.getObjectByName(%s))" % q(pluck_names.get(tk)))
        # 鼠标
        x, y = cursor(t)
        down = any(a <= t <= b for a, b in drags)
        for tc, (cx, cy) in clicks:
            if 0 <= i - int(tc * FPS) < 5:
                x, y, down = cx, cy, True
        for tk, (gx, gy) in zip(PLUCK_TIMES, PLUCK_POINTS):
            if 0 <= i - int(tk * FPS) < 5:
                x, y, down = gx, gy, True
        if i == int(PLAY_AT * FPS) or any(i == int(tk * FPS) for tk in PLUCK_TIMES) or \
                i in (int(CUP_ON * FPS), int(CUP_OFF * FPS), int(RESET_AT * FPS)):
            js.append("window.__click(%.1f, %.1f, %d)" % (x, y, i))
        js.append("window.__cursor(%.1f, %.1f, %s)" % (x, y, "true" if down else "false"))
        js.append("window.__demo.step(%d); window.__draw(%d)" % (i, i))
        page.evaluate("; ".join(js))
        page.screenshot(path=os.path.join(OUT, "%05d.jpg" % i), type="jpeg", quality=95)
        if i % 150 == 0:
            print("frame %d / %d" % (i, TOTAL), flush=True)
    browser.close()
print("done", OUT)
