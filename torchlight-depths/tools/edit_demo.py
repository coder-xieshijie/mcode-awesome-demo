#!/usr/bin/env python3
"""把 record_demo.js 录下的素材剪成演示视频。

用法：python3 tools/edit_demo.py [素材目录] [输出 mp4]
素材目录里要有 frames/*.jpg、frames.jsonl、audio.wav。SEGMENTS 用游戏内时间（秒）表示，
按 frames.jsonl 里每帧的 vt 找到对应帧；音频按同一时间截取，每段首尾做 0.12 秒淡入淡出。
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'out', 'rec'))
OUT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'docs', 'demo.mp4'))

# (开始, 结束, 内容)，游戏内时间，按这次录制抽帧选定
SEGMENTS = [
    (0.0, 9.5, '开局：自动开打，右下角 click for sound 提示，点开声音，第一个宝箱'),
    (43.0, 50.0, '键盘接管：HUD 变成 MANUAL，WASD 移动、空格挥剑'),
    (53.0, 57.0, '松手 4 秒后回到 AUTO，掉血后自动喝药'),
    (103.0, 109.0, '尖刺陷阱旁的战斗，拿到钥匙'),
    (143.5, 153.5, '开锁、下楼梯、淡出淡入到第 2 层'),
    (234.4, 239.0, '到达第 3 层'),
    (282.5, 296.5, '第 3 层 Boss THE WARDEN 的战斗与击杀'),
    (309.5, 313.9, '继续下到第 4 层'),
]
FADE = 0.12


def main():
    rows = [json.loads(line) for line in open(os.path.join(SRC, 'frames.jsonl'))]

    def nearest(vt):
        return min(range(len(rows)), key=lambda i: abs(rows[i]['vt'] - vt))

    args = ['ffmpeg', '-v', 'error', '-y']
    parts = []
    for k, (t0, t1, _) in enumerate(SEGMENTS):
        i0, i1 = nearest(t0), nearest(t1)
        n = i1 - i0 + 1
        args += ['-framerate', '30', '-start_number', str(i0), '-t', f'{n / 30:.4f}', '-i', os.path.join(SRC, 'frames', 'f%05d.jpg')]
        parts.append((k, n, rows[i0]['vt'] - 1 / 30))
    args += ['-i', os.path.join(SRC, 'audio.wav')]
    a = len(SEGMENTS)
    f = []
    for k, n, start in parts:
        dur = n / 30
        f.append(f'[{k}:v]trim=end_frame={n},setpts=PTS-STARTPTS[v{k}]')
        f.append(f'[{a}:a]atrim={start:.4f}:{start + dur:.4f},asetpts=PTS-STARTPTS,'
                 f'afade=t=in:d={FADE},afade=t=out:st={dur - FADE:.4f}:d={FADE}[a{k}]')
    f.append(''.join(f'[v{k}][a{k}]' for k, _, _ in parts) + f'concat=n={len(parts)}:v=1:a=1[v][a]')
    f.append('[v]format=yuv420p[vo]')
    args += ['-filter_complex', ';'.join(f), '-map', '[vo]', '-map', '[a]',
             '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-c:a', 'aac', '-b:a', '160k',
             '-movflags', '+faststart', OUT]
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    subprocess.run(args, check=True)
    total = sum(n for _, n, _ in parts) / 30
    print(f'{OUT}  {total:.1f}s  {len(parts)} segments')


if __name__ == '__main__':
    main()
