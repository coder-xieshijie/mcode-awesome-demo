#!/usr/bin/env python3
"""把 record_demo.js 录下的帧剪成演示视频。

用法：python3 tools/edit_demo.py [素材目录] [输出 mp4]
SEGMENTS 用页面时间（秒）表示，按 frames.jsonl 里每帧的 vt 找到对应帧。
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'out', 'rec'))
OUT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'docs', 'demo.mp4'))

# (开始, 结束, 内容)，页面时间（秒），按这次录制抽帧选定
SEGMENTS = [
    (0.0, 12.2, '整张画纸逐个印出，巡游自动飞进第 1 章 The Hat 并浮现章节卡片'),
    (17.5, 29.8, '自动巡游飞到第 2 章 The Sheep，滚轮放大到网点细节，再拖拽平移'),
    (32.0, 38.2, '按 0 退回整张画纸，双击飞进第 8 章 The Rose'),
    (40.5, 45.2, '双击飞进第 10 章 The King'),
    (47.5, 52.2, '双击飞进第 14 章 The Lamplighter'),
    (54.5, 59.2, '双击飞进第 21 章 The Fox'),
    (61.5, 66.2, '双击飞进第 25 章 The Well'),
    (68.5, 71.73, '双击飞进第 26 章 The Wall'),
]


def main():
    rows = [json.loads(line) for line in open(os.path.join(SRC, 'frames.jsonl'))]

    def nearest(vt):
        return min(range(len(rows)), key=lambda i: abs(rows[i]['vt'] - vt))

    args = ['ffmpeg', '-v', 'error', '-y']
    parts = []
    for k, (t0, t1, _) in enumerate(SEGMENTS):
        i0, i1 = nearest(t0), nearest(t1)
        n = i1 - i0 + 1
        args += ['-framerate', '30', '-start_number', str(i0), '-t', f'{n / 30:.4f}',
                 '-i', os.path.join(SRC, 'frames', 'f%05d.jpg')]
        parts.append((k, n))
    f = [f'[{k}:v]trim=end_frame={n},setpts=PTS-STARTPTS[v{k}]' for k, n in parts]
    f.append(''.join(f'[v{k}]' for k, _ in parts) + f'concat=n={len(parts)}:v=1:a=0,scale=1152:720:flags=lanczos,format=yuv420p[vo]')
    args += ['-filter_complex', ';'.join(f), '-map', '[vo]',
             '-c:v', 'libx264', '-preset', 'slow', '-crf', '31', '-maxrate', '2500k', '-bufsize', '5000k', '-movflags', '+faststart', OUT]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    subprocess.run(args, check=True)
    total = sum(n for _, n in parts) / 30
    print(f'{OUT}  {total:.1f}s  {len(parts)} segments')


if __name__ == '__main__':
    main()
