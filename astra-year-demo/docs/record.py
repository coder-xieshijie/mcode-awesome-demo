"""Render a deterministic, offline walkthrough from Chrome viewport captures."""
from pathlib import Path
from subprocess import Popen, run, PIPE
from playwright.sync_api import sync_playwright

here = Path(__file__).resolve().parent
width, height, fps = 1280, 864, 24

with sync_playwright() as pw, Popen([
    "ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(fps),
    "-vcodec", "mjpeg", "-i", "-", "-an", "-c:v", "libx264", "-preset", "fast",
    "-crf", "17", "-pix_fmt", "yuv420p", "-movflags", "+faststart", here / "demo.mp4"
], stdin=PIPE) as encoder:
    browser = pw.chromium.launch(channel="chrome", headless=True)
    page = browser.new_page(viewport={"width": width, "height": height},
                            reduced_motion="reduce", offline=True)
    page.goto((here.parent / "index.html").as_uri())

    def hold(frames):
        shot = page.screenshot(type="jpeg", quality=96)
        for _ in range(frames):
            encoder.stdin.write(shot)

    def scroll(target):
        start = page.evaluate("scrollY")
        for i in range(1, fps + 1):
            t = i / fps
            y = start + (target - start) * t * t * (3 - 2 * t)
            page.evaluate("y=>scrollTo(0,y)", round(y))
            hold(1)

    for i in range(15):
        if i in (5, 10):
            page.locator(".next").click()
        page.evaluate("i=>illustration(ctx,...phases[i%8])", i)
        hold(4 if i % 8 == 4 else 12)

    scroll(page.locator("#log").evaluate("e=>e.offsetTop+28"))
    hold(3 * fps)
    for section in page.locator(".record,.ending").all():
        scroll(section.evaluate("e=>e.offsetTop+e.offsetHeight/2-innerHeight/2"))
        hold(4 * fps)

    page.locator("#appeal").click()
    scroll(page.locator("#ruling").evaluate("e=>e.offsetTop-200"))
    hold(5 * fps)
    page.locator(".share").last.click()
    hold(5 * fps)
    browser.close()

if encoder.returncode:
    raise SystemExit(encoder.returncode)
run(["ffmpeg", "-loglevel", "error", "-y", "-i", here / "demo.mp4", "-t", "5.5",
     "-filter_complex", "fps=8,scale=576:-1:flags=lanczos,split[a][b];"
     "[a]palettegen[p];[b][p]paletteuse=dither=bayer",
     here / "preview.gif"], check=True)
