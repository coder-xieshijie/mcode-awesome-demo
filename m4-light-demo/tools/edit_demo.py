#!/usr/bin/env python3
"""Cut the recorded frames into docs/demo.mp4 and docs/preview.gif.

Usage: python3 edit_demo.py [recDir] [outDir]

The recorder writes one JPEG per 1/30 s of game time plus frames.jsonl with the game state of every
frame. The cut points below are given in game time (seconds after the page was opened) and are read
from that log, so a re-recording with the same seed and script gives the same video.
"""
import json
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REC = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HERE, '..', 'out', 'rec')
OUT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.join(HERE, '..', 'docs')
FPS = 30

# (start s, end s, what it shows). None = to the end of the recording.
SEGMENTS = [
    (0.8, 46.2, 'start screen, play, storm force II, eval panel'),
    (56.0, None, 'three wrecks, game over, restart'),
]
GIF = (20.0, 5.5)        # start s in the finished video, length s


def load():
    with open(os.path.join(REC, 'frames.jsonl')) as f:
        return [json.loads(line) for line in f if line.strip()]


def main():
    rows = load()
    last = rows[-1]
    print('recorded %d frames, %.2f s of game time' % (len(rows), last['vt']))
    for key in ('mode', 'score', 'wrecks', 'storm', 'evalOpen'):
        prev, marks = None, []
        for r in rows:
            if r[key] != prev:
                if prev is not None:
                    marks.append('%.2f:%s' % (r['vt'], r[key]))
                prev = r[key]
        print('  %-9s %s' % (key, ' '.join(marks)))
    if last['errors']:
        sys.exit('the recording logged runtime errors: %d' % last['errors'])

    tmp = os.path.join(REC, 'cut')
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(tmp)
    n = 0
    for start, end, what in SEGMENTS:
        a = next(r['frame'] for r in rows if r['vt'] >= start)
        b = next((r['frame'] for r in rows if r['vt'] >= end), rows[-1]['frame'] + 1) if end else rows[-1]['frame'] + 1
        for fr in range(a, b):
            src = os.path.join(REC, 'frames', 'f%05d.jpg' % fr)
            os.link(src, os.path.join(tmp, '%05d.jpg' % n))
            n += 1
        print('  segment %.2f-%.2f s (%d frames): %s' % (rows[a]['vt'], rows[b - 1]['vt'], b - a, what))
    os.makedirs(OUT, exist_ok=True)
    mp4 = os.path.join(OUT, 'demo.mp4')
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(tmp, '%05d.jpg'),
                           '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '2500k', '-bufsize', '5000k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4])
    gif = os.path.join(OUT, 'preview.gif')
    start, length = GIF
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(start), '-t', str(length), '-i', mp4,
                           '-filter_complex', 'fps=12,scale=560:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4',
                           gif])
    shutil.rmtree(tmp, ignore_errors=True)
    for path in (mp4, gif):
        print('  %s  %.2f MB' % (os.path.relpath(path, os.path.join(HERE, '..')), os.path.getsize(path) / 1e6))


if __name__ == '__main__':
    main()
