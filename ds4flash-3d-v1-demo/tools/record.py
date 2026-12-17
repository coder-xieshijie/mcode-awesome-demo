#!/usr/bin/env python3
"""Deterministic 48 s loop recording: docs/demo.mp4, docs/preview.gif and stills. Requires Chrome + Playwright + ffmpeg."""
import json, math, shutil, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
FRAMES = ROOT / "frames"
DOCS = ROOT / "docs"
FFMPEG = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"
W, H, FPS, DUR = 1600, 900, 24, 48
NF = int(FPS * DUR)
TAU = math.pi * 2

def clamp(x, a, b): return max(a, min(b, x))
def smoother(t):
    t = clamp(t, 0.0, 1.0); return t * t * t * (t * (6 * t - 15) + 10)
def lerp(a, b, k): return a + (b - a) * k

TH0, PH0, R0, T0 = 0.67, 0.57, 83.0, [2.4, -2.7, 2.2]
# (time, theta, phi, radius, tx, ty, tz) -- scene time equals camera-script time
KEYS = [
    (0.0,  .67, .57, 83.0, 2.40, -2.70, 2.20),
    (5.0,  .62, .555, 78.0, 2.20, -2.75, 2.30),
    (10.2, .36, .465, 43.0, 1.40, -5.60, 8.10),
    (14.8, .30, .455, 41.0, 1.20, -5.65, 8.20),
    (17.8, 1.05, .25, 27.0, 22.30, -5.35, 8.60),
    (21.2, 1.12, .24, 25.0, 23.00, -5.30, 8.60),
    (22.8, .78, .50, 62.0, 5.80, -2.60, 2.80),
    (25.2, .32, .43, 39.0, -2.40, 1.60, -2.60),
    (30.8, .16, .42, 36.0, -3.20, 1.70, -2.40),
]
ORBIT0, ORBIT1 = 30.8, 44.2
ORBIT_END_TH = KEYS[-1][1] + TAU
END_TH = TH0 + TAU

def camera_at(t):
    if t <= KEYS[0][0]:
        k = KEYS[0]; return {"theta": k[1], "phi": k[2], "radius": k[3], "target": list(k[4:7])}
    if t <= ORBIT0:
        for i in range(len(KEYS) - 1):
            a, b = KEYS[i], KEYS[i + 1]
            if a[0] <= t <= b[0]:
                s = smoother((t - a[0]) / (b[0] - a[0]))
                return {"theta": lerp(a[1], b[1], s), "phi": lerp(a[2], b[2], s), "radius": lerp(a[3], b[3], s), "target": [lerp(a[j], b[j], s) for j in (4, 5, 6)]}
    if t <= ORBIT1:
        u = (t - ORBIT0) / (ORBIT1 - ORBIT0); s = smoother(u)
        a = KEYS[-1]; end_t = [2.4, -2.7, 2.2]
        return {"theta": lerp(a[1], ORBIT_END_TH, s), "phi": lerp(a[2], .52, s), "radius": lerp(a[3], 88.0, s), "target": [lerp(a[4 + j], end_t[j], s) for j in range(3)]}
    u = clamp((t - ORBIT1) / (48.0 - ORBIT1), 0, 1); s = smoother(u)
    return {"theta": lerp(ORBIT_END_TH, END_TH, s), "phi": lerp(.52, PH0, s), "radius": lerp(88.0, R0, s), "target": [lerp(2.4, T0[0], s), lerp(-2.7, T0[1], s), lerp(2.2, T0[2], s)]}

def shot_still(page, name, t, cam=None):
    page.evaluate("([t, cam]) => { const d = window.__diorama; if (cam) d.setCamera(cam); d.setTime(t, 1/24); }", [t, cam])
    page.wait_for_timeout(60)
    page.screenshot(path=str(DOCS / name), type="jpeg", quality=92)

def main():
    quick = "--quick" in sys.argv
    if FRAMES.exists(): shutil.rmtree(FRAMES)
    FRAMES.mkdir(parents=True)
    DOCS.mkdir(exist_ok=True)
    t_start = time.time()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True, args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"])
        ctx = browser.new_context(viewport={"width": W, "height": H}, device_scale_factor=1)
        page = ctx.new_page(); logs = []
        page.on("pageerror", lambda e: logs.append(str(e)))
        page.on("console", lambda m: logs.append(m.text) if m.type == "error" else None)
        page.goto(HTML.as_uri() + "?capture=1", wait_until="load")
        page.wait_for_function("window.__diorama && window.__diorama.ready === true", timeout=60000)
        # make the auto-orbit hint reflect the camera showcase (capture mode has input disabled)
        page.evaluate("() => { const h = document.getElementById('auto-hint'); h.textContent = 'Auto-orbit active'; h.classList.add('idle'); }")
        page.wait_for_timeout(400)
        # stills for README
        shot_still(page, "poster.jpg", 10.0, {"theta": TH0, "phi": PH0, "radius": R0, "target": T0})
        shot_still(page, "still_station.jpg", 10.2, camera_at(10.2))
        shot_still(page, "still_street.jpg", 27.2, camera_at(27.2))
        shot_still(page, "still_tunnel.jpg", 19.6, camera_at(19.6))
        shot_still(page, "still_orbit.jpg", 39.2, camera_at(39.2))
        shot_still(page, "still_line2.jpg", 33.8, {"theta": 0.2, "phi": 0.3, "radius": 24, "target": [-2.0, -9.6, 10.4]})

        frames_n = 24 if quick else NF
        for i in range(frames_n):
            t = i / FPS
            cam = camera_at(t)
            page.evaluate("([t, cam]) => { const d = window.__diorama; d.setCamera(cam); d.setTime(t, 1/24); }", [t, cam])
            page.screenshot(type="jpeg", quality=93, path=str(FRAMES / f"f_{i:05d}.jpg"))
            if i % 120 == 0:
                print(f"frame {i}/{frames_n}  t={t:.1f}s  elapsed={time.time()-t_start:.0f}s", flush=True)
        ctx.close(); browser.close()
    if logs: print("PAGE LOGS:", logs[:5])
    print(f"captured {frames_n} frames in {time.time()-t_start:.0f}s", flush=True)
    if quick:
        return
    mp4 = DOCS / "demo.mp4"; gif = DOCS / "preview.gif"
    # Master frames are 1600x900; the delivered MP4 is 1280x720 (CRF 26) to stay light while preserving detail.
    subprocess.run([FFMPEG, "-y", "-framerate", str(FPS), "-i", str(FRAMES / "f_%05d.jpg"),
                    "-vf", "scale=1280:720:flags=lanczos",
                    "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-pix_fmt", "yuv420p", "-profile:v", "high",
                    "-movflags", "+faststart", "-an", str(mp4)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    # 5 s preview GIF: station close-up / boarding / doors closing (input frames 228..347 = t 9.5..14.5 s, 10 fps -> 50 frames)
    subprocess.run([FFMPEG, "-y", "-framerate", str(FPS), "-start_number", "228", "-i", str(FRAMES / "f_%05d.jpg"), "-frames:v", "50",
                    "-vf", "fps=10,scale=560:-1:flags=lanczos,gblur=sigma=0.3,split[s0][s1];[s0]palettegen=max_colors=56:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle",
                    str(gif)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    subprocess.run([FFMPEG, "-v", "error", "-i", str(mp4), "-f", "null", "-"], check=True)
    subprocess.run([FFMPEG, "-v", "error", "-i", str(gif), "-f", "null", "-"], check=True)
    print(f"MP4 {mp4.stat().st_size/1048576:.2f} MB; GIF {gif.stat().st_size/1048576:.2f} MB; total {time.time()-t_start:.0f}s")

if __name__ == "__main__":
    main()
