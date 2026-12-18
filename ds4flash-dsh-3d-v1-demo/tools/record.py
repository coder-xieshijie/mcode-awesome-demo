#!/usr/bin/env python3
"""Render the 48 s showreel, preview GIF and README stills for Midnight Line.

Usage:
  python3 tools/record.py            # all frames (48 s at 24 fps) + mp4 + gif + stills
  python3 tools/record.py --quick    # stills only (fast)
Requires Google Chrome, Playwright for Python and ffmpeg.
"""
import argparse, math, shutil, subprocess, sys, time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
FRAMES = ROOT / "frames"
DOCS = ROOT / "docs"
TMP = ROOT / ".verify"
ARGS = ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"]


def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def camera_at(t, duration=48.0):
    """Closed-loop camera choreography shared by the film and the loop."""
    u = t / duration
    tau = 2 * math.pi * u
    # two smooth push-ins: ticket hall / platform then the street
    z1 = smooth(8.0, 11.5, t) * (1 - smooth(16.5, 20.0, t))
    z2 = smooth(26.0, 29.5, t) * (1 - smooth(34.5, 38.0, t))
    base = dict(theta=0.58 + 0.28 * math.sin(tau), phi=0.59, radius=93.0, target=[0.2, -2.4, 2.6])
    station = dict(theta=0.35, phi=0.34, radius=40.0, target=[0.5, -5.4, 10.2])
    street = dict(theta=0.35, phi=0.38, radius=48.0, target=[0.0, -1.5, -2.5])
    theta = base["theta"] + (station["theta"] - base["theta"]) * z1 + (street["theta"] - base["theta"]) * z2
    phi = base["phi"] + (station["phi"] - base["phi"]) * z1 + (street["phi"] - base["phi"]) * z2
    radius = base["radius"] + (station["radius"] - base["radius"]) * z1 + (street["radius"] - base["radius"]) * z2
    target = [base["target"][i] + (station["target"][i] - base["target"][i]) * z1 + (street["target"][i] - base["target"][i]) * z2 for i in range(3)]
    return {"theta": theta, "phi": phi, "radius": radius, "target": target}, (z1, z2)


def launch(pw):
    return pw.chromium.launch(channel="chrome", headless=True, args=ARGS)


def page_with(pw, query, width=1600, height=900):
    browser = launch(pw)
    ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
    page = ctx.new_page()
    logs = []
    page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
    page.goto(INDEX.as_uri() + query, wait_until="load", timeout=120000)
    page.wait_for_function("window.__diorama && window.__diorama.ready === true", timeout=120000)
    page.wait_for_timeout(550)
    return browser, ctx, page, logs


def shoot(page, path, quality=92):
    page.screenshot(path=str(path), type="jpeg", quality=quality)


def set_view(page, t, cam, dt=1 / 24):
    page.evaluate("(p) => { const a = window.__diorama; a.setTime(p.t, p.dt); a.setCamera(p.cam); }", {"t": t, "dt": dt, "cam": cam})
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")


def render_stills(pw):
    DOCS.mkdir(exist_ok=True)
    # 1) hero poster — live HUD, default framing
    b, ctx, page, logs = page_with(pw, "?dpr=1&t=7.5", 1600, 900)
    page.evaluate("window.__diorama.setTime(7.5)")
    page.wait_for_timeout(450)
    shoot(page, DOCS / "poster.jpg", 94)
    b.close()
    if logs: print("poster logs:", logs[:5])

    # 2) close-ups without HUD, for the README
    b, ctx, page, logs = page_with(pw, "?capture=1&dpr=1&hud=0", 1600, 900)
    shots = [
        ("still_station.jpg", 11.2, {"theta": 0.35, "phi": 0.34, "radius": 40, "target": [0.5, -5.4, 10.2]}),
        ("still_street.jpg", 30.0, {"theta": 0.35, "phi": 0.38, "radius": 48, "target": [0.0, -1.5, -2.5]}),
        ("still_line2.jpg", 7.5, {"theta": 0.2, "phi": 0.26, "radius": 24, "target": [-4.0, -9.6, 10.8]}),
        ("still_orbit.jpg", 21.3, {"theta": 1.0, "phi": 0.55, "radius": 84, "target": [0.0, -3.2, 3.0]}),
    ]
    for name, t, cam in shots:
        set_view(page, t, cam)
        page.wait_for_timeout(420)
        shoot(page, DOCS / name, 92)
        print("still", name, "t", t)
    b.close()
    if logs: print("stills logs:", logs[:5])


def render_video(pw, fps=24):
    if FRAMES.exists(): shutil.rmtree(FRAMES)
    FRAMES.mkdir(parents=True)
    TMP.mkdir(exist_ok=True)
    b, ctx, page, logs = page_with(pw, "?capture=1&dpr=1&t=0", 1600, 900)
    # show the HUD in the film, but hide the auto-orbit hint (the camera is choreographed)
    page.evaluate("document.body.classList.remove('capture'); document.body.classList.add('filming')")
    page.evaluate("window.__diorama.setTime(0, 0)")
    frames = int(round(48 * fps))
    t0 = time.time()
    for i in range(frames):
        t = i / fps
        cam, _ = camera_at(t)
        set_view(page, t, cam, 1 / fps)
        shoot(page, FRAMES / f"f_{i:05d}.jpg", 91)
        if i % 96 == 0:
            el = time.time() - t0
            print(f"frame {i}/{frames}  t={t:.2f}s  elapsed={el:.1f}s", flush=True)
    b.close()
    if logs: print("video logs:", logs[:5])
    # encode
    docs = DOCS
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-framerate", str(fps), "-i", str(FRAMES / "f_%05d.jpg"),
        "-vf", "scale=1280:720:flags=lanczos", "-c:v", "libx264", "-preset", "slow", "-crf", "23",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(docs / "demo.mp4"),
    ], check=True)
    # 5 s looping preview, 10 fps, 560 px, 64 colours, extracted from the finished film
    subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", "8.4", "-t", "5.0", "-i", str(docs / "demo.mp4"),
        "-vf", "fps=10,scale=560:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=64:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
        "-loop", "0", str(docs / "preview.gif"),
    ], check=True)
    print("recorded", frames, "frames in", round(time.time() - t0, 1), "s (before encoding)")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true", help="stills only")
    ap.add_argument("--fps", type=int, default=24)
    args = ap.parse_args()
    with sync_playwright() as pw:
        render_stills(pw)
        if not args.quick:
            render_video(pw, args.fps)


if __name__ == "__main__":
    main()
