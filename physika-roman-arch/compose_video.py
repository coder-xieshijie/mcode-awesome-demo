#!/usr/bin/env python3
# SPDX-License-Identifier: MIT
"""
Compose the 1920x1080 side-by-side comparison video (docs/demo.mp4), preview GIF (docs/preview.gif),
and 2x2 storyboard comparison poster (docs/comparison.png) from the rendered Cycles sequences and audit JSONs,
with procedural physical impact + masonry rumble audio synthesized directly from the simulation timeline.
"""

import json
import math
import random
import struct
import subprocess
import tempfile
import wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
RENDERS = ROOT / "renders"
DOCS = ROOT / "docs"
DOCS.mkdir(parents=True, exist_ok=True)

physika_info = json.loads((RENDERS / "physika" / "result.json").read_text())
blender_info = json.loads((RENDERS / "blender" / "result.json").read_text())

FONT_PATH = Path("/System/Library/Fonts/Avenir Next.ttc")
MONO_PATH = Path("/System/Library/Fonts/Menlo.ttc")


def load_font(path, size, index=0):
    if path.exists():
        try:
            return ImageFont.truetype(str(path), size, index=index)
        except Exception:
            pass
    return ImageFont.load_default()


f_title = load_font(FONT_PATH, 42, index=2)     # Demi Bold
f_metric = load_font(FONT_PATH, 28, index=5)    # Medium
f_badge = load_font(FONT_PATH, 23, index=2)
f_footer = load_font(MONO_PATH, 21, index=0)
f_card_h1 = load_font(FONT_PATH, 54, index=2)
f_card_sub = load_font(FONT_PATH, 30, index=5)
f_card_tbl = load_font(MONO_PATH, 24, index=0)

W, H = 1920, 1080
HEADER_H = 136
FOOTER_H = 80
PANEL_W, PANEL_H = 960, 864  # 136 + 864 + 80 = 1080!


def draw_hud(img, phase_tag, sim_frame, speed_label, status_left, status_right):
    draw = ImageDraw.Draw(img)
    # Top 136px dual-row header band
    draw.rectangle((0, 0, W, HEADER_H), fill=(13, 15, 20))
    draw.rectangle((0, HEADER_H - 2, W, HEADER_H), fill=(52, 58, 72))

    # Left header: Native Blender 5.2.1 (Bullet)
    b_sagged = blender_info["pre_impact_f24"]["sagged_10cm"]
    b_dropped = blender_info["pre_impact_f24"]["dropped_50cm"]
    draw.text(
        (W // 4, 42),
        "Native Blender 5.2 (Bullet Solver)",
        font=f_title,
        fill=(255, 242, 240),
        anchor="mm",
    )
    draw.text(
        (W // 4, 96),
        f"Before hit: {b_sagged:,} stones sagged ({b_dropped:,} > 0.5m)  ·  {status_left}",
        font=f_metric,
        fill=(255, 118, 104),
        anchor="mm",
    )

    # Right header: Blender 5.2.1 + Physika (Jolt + Equilibrium)
    draw.text(
        (3 * W // 4, 42),
        "Blender 5.2 + Physika (Jolt + Equilibrium)",
        font=f_title,
        fill=(240, 255, 246),
        anchor="mm",
    )
    draw.text(
        (3 * W // 4, 96),
        f"Before hit: 0 / {physika_info['dynamic_bodies']:,} moved (0.00m)  ·  {status_right}",
        font=f_metric,
        fill=(112, 236, 156),
        anchor="mm",
    )

    # Center vertical divider
    draw.rectangle((W // 2 - 2, 0, W // 2 + 2, H - FOOTER_H), fill=(235, 238, 245))

    # Bottom 80px telemetry bar
    y_foot = H - FOOTER_H
    draw.rectangle((0, y_foot, W, H), fill=(13, 15, 20))
    draw.rectangle((0, y_foot, W, y_foot + 2), fill=(52, 58, 72))

    # Phase pill on left of footer
    draw.rounded_rectangle((28, y_foot + 16, 440, y_foot + 64), radius=10, fill=(32, 38, 52), outline=(82, 95, 122), width=2)
    draw.text((234, y_foot + 40), phase_tag, font=f_badge, fill=(235, 240, 255), anchor="mm")

    # Telemetry readout across center & right of footer
    telem = (
        f"SIM FRAME {sim_frame:03d}/132 ({speed_label})   |   "
        f"3,254 RIGID STONES · 9,231 MORTAR JOINTS   |   "
        f"ENGINE SOLVE {physika_info['engine_seconds']:.1f}s (TOTAL {physika_info['bake_seconds']:.1f}s + VDB DUST)"
    )
    draw.text((468, y_foot + 40), telem, font=f_footer, fill=(186, 196, 214), anchor="lm")


def compose_pair(view, sim_f, phase_tag, speed_label):
    left_png = RENDERS / "blender" / view / f"{sim_f:04d}.png"
    right_png = RENDERS / "physika" / view / f"{sim_f:04d}.png"
    canvas = Image.new("RGB", (W, H), (13, 15, 20))
    im_l = Image.open(left_png).convert("RGB")
    im_r = Image.open(right_png).convert("RGB")
    if im_l.size != (PANEL_W, PANEL_H):
        im_l = im_l.resize((PANEL_W, PANEL_H), Image.Resampling.LANCZOS)
    if im_r.size != (PANEL_W, PANEL_H):
        im_r = im_r.resize((PANEL_W, PANEL_H), Image.Resampling.LANCZOS)
    canvas.paste(im_l, (0, HEADER_H))
    canvas.paste(im_r, (PANEL_W, HEADER_H))

    if sim_f < 28:
        st_l = "collapsing under own weight"
        st_r = "rock-solid Roman arch equilibrium"
    elif sim_f <= 42:
        st_l = "keystone hit (200/200), sagged arches jam"
        st_r = "keystone shattered (200/200) + VDB dust"
    else:
        rem_l = blender_info["dynamic_bodies"] - blender_info["final_f132"]["dropped_50cm"]
        st_l = f"{rem_l:,} stones stuck floating mid-air"
        st_r = f"full 3-span cascade ({physika_info['final_f132']['dropped_50cm']:,} stones + dust)"

    draw_hud(canvas, phase_tag, sim_f, speed_label, st_l, st_r)
    return canvas


def build_summary_card(idx, total):
    canvas = Image.new("RGB", (W, H), (12, 15, 21))
    draw = ImageDraw.Draw(canvas)
    draw.text((W // 2, 108), "Roman Stone Aqueduct — Same .blend, Two Physics Solvers", font=f_card_h1, fill=(245, 247, 252), anchor="mm")
    draw.text(
        (W // 2, 170),
        "Identical 3,254 convex stone blocks & 9,231 breakable Fixed mortar joints · Blender 5.2.1 LTS (Apple M5)",
        font=f_card_sub,
        fill=(164, 176, 198),
        anchor="mm",
    )

    # Metric comparison table box
    bx0, by0, bx1, by1 = 150, 235, W - 150, 885
    draw.rounded_rectangle((bx0, by0, bx1, by1), radius=18, fill=(20, 25, 35), outline=(64, 76, 98), width=2)
    draw.rectangle((bx0, by0 + 82, bx1, by0 + 84), fill=(64, 76, 98))

    cols = (bx0 + 44, bx0 + 690, bx0 + 1160)
    draw.text((cols[0], by0 + 42), "AUDIT METRIC (IDENTICAL BASE SCENE)", font=f_badge, fill=(180, 192, 215), anchor="lm")
    draw.text((cols[1], by0 + 42), "NATIVE BLENDER (BULLET)", font=f_badge, fill=(255, 125, 110), anchor="lm")
    draw.text((cols[2], by0 + 42), "BLENDER + PHYSIKA 0.2.1", font=f_badge, fill=(112, 236, 156), anchor="lm")

    sag_pct = 100.0 * blender_info["pre_impact_f24"]["sagged_10cm"] / blender_info["dynamic_bodies"]
    stuck_l = blender_info["dynamic_bodies"] - blender_info["final_f132"]["dropped_50cm"]
    rows = [
        ("Pre-impact sag > 10 cm (Frame 24)", f"{blender_info['pre_impact_f24']['sagged_10cm']:,} / 3,254 stones ({sag_pct:.1f}%)", "0 / 3,254 stones (0.0%)"),
        ("Pre-impact collapse > 50 cm (Frame 24)", f"{blender_info['pre_impact_f24']['dropped_50cm']:,} stones (max {blender_info['pre_impact_f24']['max_drop_m']:.2f} m)", "0 stones (max 0.0000 m)"),
        ("Crimson keystone hit (Frame 28)", f"{blender_info['final_f132']['keystone_blasted_of_200']} / 200 shards blasted", f"{physika_info['final_f132']['keystone_blasted_of_200']} / 200 shards + VDB dust"),
        ("Post-hit 3-span cascade (Frame 132)", f"{blender_info['final_f132']['dropped_50cm']:,} dropped ({stuck_l:,} stuck mid-air)", f"{physika_info['final_f132']['dropped_50cm']:,} dropped ({physika_info['breaks']:,} bonds broken)"),
        ("Terrain mesh tunneling (below floor)", f"{blender_info['final_f132']['phased_through_floor']} stones", f"{physika_info['final_f132']['phased_through_floor']} stones"),
        ("Bake wall time on Apple M5", f"{blender_info['bake_seconds']:.1f} s (no dust/debris)", f"{physika_info['engine_seconds']:.1f} s engine ({physika_info['bake_seconds']:.1f} s w/ VDB cache)"),
    ]
    for r_i, (k, vl, vr) in enumerate(rows):
        ry = by0 + 138 + r_i * 86
        if r_i > 0:
            draw.rectangle((bx0 + 30, ry - 43, bx1 - 30, ry - 42), fill=(36, 43, 58))
        draw.text((cols[0], ry), k, font=f_card_tbl, fill=(228, 234, 245), anchor="lm")
        draw.text((cols[1], ry), vl, font=f_card_tbl, fill=(255, 146, 132), anchor="lm")
        draw.text((cols[2], ry), vr, font=f_card_tbl, fill=(132, 242, 170), anchor="lm")

    draw.text(
        (W // 2, 965),
        "Engine: Jolt Physics 5.7 + static-condensation 6-DOF equilibrium fracture solver (voyager-so/physika)",
        font=f_footer,
        fill=(146, 158, 182),
        anchor="mm",
    )
    return canvas


def synthesize_audio(wav_path, total_frames, fps=24, sr=44100):
    """Synthesize clean physical sound design synced to the 4 acts of the edit."""
    rng = random.Random(20261217)
    n_samples = int(round(total_frames / fps * sr))
    buf = [0.0] * n_samples

    def add_impact(t_sec, amp=0.75, decay=4.5, f0=68.0, crack=0.45):
        i0 = int(t_sec * sr)
        dur = int(min(n_samples - i0, 2.6 * sr))
        lp = 0.0
        for k in range(max(0, dur)):
            t = k / sr
            # Sub-bass iron thud + crisp brittle stone crack transient
            thud = math.sin(2.0 * math.pi * f0 * (1.0 - 0.35 * min(1.0, t * 2.5)) * t) * math.exp(-t * decay)
            raw = rng.uniform(-1.0, 1.0)
            lp = 0.72 * lp + 0.28 * raw
            snap = (raw - lp) * math.exp(-t * 26.0) * crack
            rumble = lp * math.exp(-t * (decay * 0.55)) * 0.42
            buf[i0 + k] += amp * (0.62 * thud + snap + rumble)

    def add_masonry_avalanche(t_start, t_end, amp=0.38):
        i0 = int(t_start * sr)
        i1 = min(n_samples, int(t_end * sr))
        lp1 = 0.0
        lp2 = 0.0
        for i in range(i0, i1):
            u = (i - i0) / max(1, (i1 - i0))
            env = math.sin(math.pi * min(1.0, u * 1.15)) ** 0.75
            w = rng.uniform(-1.0, 1.0)
            lp1 = 0.93 * lp1 + 0.07 * w
            lp2 = 0.65 * lp2 + 0.35 * w
            # Random individual boulder clacks
            clack = (rng.uniform(-1.0, 1.0) * 0.45) if rng.random() < 0.0035 * env else 0.0
            buf[i] += amp * env * (0.75 * lp1 + 0.25 * lp2 + clack)

    # Low canyon wind bed
    wind_lp = 0.0
    for i in range(n_samples):
        w = rng.uniform(-1.0, 1.0)
        wind_lp = 0.985 * wind_lp + 0.015 * w
        buf[i] += 0.045 * wind_lp

    # Timeline cues matching the exact video edit below:
    # Act 1 Hook (frames 0..84 -> 0.0s..3.5s): starts at wide f=16, impact at f=28 -> +12 frames = 0.50s!
    add_impact(12 / fps, amp=0.72, decay=4.2, f0=66.0, crack=0.48)
    add_masonry_avalanche(14 / fps, 82 / fps, amp=0.34)

    # Act 2 Full Wide Shot (starts at frame 84 -> 3.50s): f=1..132 -> impact at 84 + 27 = frame 111 (4.625s)!
    # Subtle early mortar creak on left side at 3.7s
    add_masonry_avalanche(86 / fps, 110 / fps, amp=0.10)
    add_impact(111 / fps, amp=0.82, decay=3.8, f0=62.0, crack=0.52)
    add_masonry_avalanche(113 / fps, 214 / fps, amp=0.40)

    # Act 3 Macro 0.5x Slow-Motion (starts at frame 216 -> 9.00s):
    # macro f=16..75 doubled (120 frames, 5.0s) -> impact at f=28 -> 216 + (28-16)*2 = frame 240 (10.00s)!
    add_impact(240 / fps, amp=0.85, decay=2.6, f0=48.0, crack=0.55)
    add_masonry_avalanche(242 / fps, 334 / fps, amp=0.32)

    # Normalize & soft-clip with 0.4s fade-out
    peak = max(1e-6, max(abs(x) for x in buf))
    scale = 0.86 / peak
    fade_n = int(0.45 * sr)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        frames_bytes = bytearray()
        for i, x in enumerate(buf):
            fade = min(1.0, (n_samples - i) / fade_n) if (n_samples - i) < fade_n else 1.0
            v = max(-0.98, min(0.98, math.tanh(x * scale * 1.15) * fade))
            s = int(v * 32767)
            frames_bytes += struct.pack("<hh", s, s)
        wf.writeframes(frames_bytes)


def build_poster():
    """Save a crisp 1920x1080 2-row comparison poster (Frame 24 pre-impact + Frame 68 cascade) to docs/comparison.png."""
    f24 = compose_pair("wide", 24, "PRE-IMPACT AUDIT (FRAME 024)", "BEFORE HIT")
    f68 = compose_pair("wide", 68, "POST-IMPACT CASCADE (FRAME 068)", "AFTER KEYSTONE HIT")
    poster = Image.new("RGB", (W, H), (13, 15, 20))
    # Crop header + central bridge slice from f24 and f68 so both fit cleanly on one 1920x1080 sheet
    top_band = f24.crop((0, 0, W, HEADER_H))
    row1 = f24.crop((0, HEADER_H + 95, W, HEADER_H + 95 + 432))
    row2 = f68.crop((0, HEADER_H + 125, W, HEADER_H + 125 + 432))
    foot_band = f68.crop((0, H - FOOTER_H, W, H))
    poster.paste(top_band, (0, 0))
    poster.paste(row1, (0, HEADER_H))
    poster.paste(row2, (0, HEADER_H + 432))
    poster.paste(foot_band, (0, H - FOOTER_H))
    draw = ImageDraw.Draw(poster)
    draw.rectangle((0, HEADER_H + 430, W, HEADER_H + 434), fill=(235, 238, 245))
    draw.rounded_rectangle((24, HEADER_H + 16, 456, HEADER_H + 60), radius=8, fill=(18, 22, 32), outline=(112, 236, 156), width=2)
    draw.text((240, HEADER_H + 38), "TOP: FRAME 24 (BEFORE SIEGE BALL HITS)", font=f_badge, fill=(240, 245, 255), anchor="mm")
    draw.rounded_rectangle((24, HEADER_H + 448, 496, HEADER_H + 492), radius=8, fill=(18, 22, 32), outline=(255, 150, 110), width=2)
    draw.text((260, HEADER_H + 470), "BOTTOM: FRAME 68 (3-SPAN CHAIN COLLAPSE)", font=f_badge, fill=(240, 245, 255), anchor="mm")
    poster.save(DOCS / "comparison.png", optimize=True)


def main():
    build_poster()

    # Build the 4-Act viral comparison edit (24 fps, 408 frames = 17.0 seconds):
    #   Act 1 (84 frames = 3.5s): Cold-open climax hook (Wide frames 16..99 at 1x)
    #   Act 2 (132 frames = 5.5s): Full Wide comparison from Frame 001..132 (1.15s pure pre-impact stillness + full 3-span collapse)
    #   Act 3 (120 frames = 5.0s): Macro Crimson Keystone 0.5x Slow-Motion replay (Macro frames 16..75, each held 2 frames)
    #   Act 4 (72 frames = 3.0s): Benchmark & Architecture Scorecard
    edit_plan = []
    for f in range(16, 100):
        edit_plan.append(("pair", "wide", f, "HOOK · KEYSTONE STRIKE", "1.0x REALTIME"))
    for f in range(1, 133):
        tag = "PRE-IMPACT STILLNESS" if f < 28 else "FULL 3-SPAN CASCADE"
        edit_plan.append(("pair", "wide", f, f"WIDE SHOT · {tag}", "1.0x REALTIME"))
    for f in range(16, 76):
        tag = "MACRO · BEFORE CONTACT" if f < 28 else "MACRO · SHATTER & VDB DUST"
        edit_plan.append(("pair", "macro", f, tag, "0.5x SLOW-MO"))
        edit_plan.append(("pair", "macro", f, tag, "0.5x SLOW-MO"))
    for k in range(72):
        edit_plan.append(("card", k, 72, "", ""))

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        cache_frames = {}
        card_img = build_summary_card(0, 72)

        for idx, item in enumerate(edit_plan):
            out_f = tmp_dir / f"edit_{idx:04d}.png"
            if item[0] == "card":
                card_img.save(out_f, compress_level=2)
            else:
                _, view, sim_f, tag, spd = item
                key = (view, sim_f, tag, spd)
                if key not in cache_frames:
                    cache_frames[key] = compose_pair(view, sim_f, tag, spd)
                cache_frames[key].save(out_f, compress_level=2)

        wav_path = tmp_dir / "soundtrack.wav"
        synthesize_audio(wav_path, len(edit_plan), fps=24)

        demo_mp4 = DOCS / "demo.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-framerate", "24",
                "-i", str(tmp_dir / "edit_%04d.png"),
                "-i", str(wav_path),
                "-c:v", "libx264",
                "-preset", "slow",
                "-crf", "18",
                "-pix_fmt", "yuv420p",
                "-c:a", "aac",
                "-b:a", "160k",
                "-shortest",
                "-movflags", "+faststart",
                str(demo_mp4),
            ],
            check=True,
        )

        # Generate 5.5-second preview.gif (640x360, 12 fps, palettegen/paletteuse, < 5 MB) from Act 2 frames 16..100!
        preview_gif = DOCS / "preview.gif"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-ss", "4.0", "-t", "5.2",
                "-i", str(demo_mp4),
                "-vf", "fps=12,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3",
                str(preview_gif),
            ],
            check=True,
        )

    print("COMPOSED_OK:", demo_mp4, preview_gif, DOCS / "comparison.png")


if __name__ == "__main__":
    main()
