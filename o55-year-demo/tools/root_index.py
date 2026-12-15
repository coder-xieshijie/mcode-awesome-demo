#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把本 demo 的条目幂等地写进根目录 README.md / README.zh-CN.md 的四处：首屏表格、索引、快速演示、许可。

用法：
  python3 tools/root_index.py apply <文件>...      就地修改工作区文件
  python3 tools/root_index.py stage                 以 HEAD 版本为底加入本 demo 条目后只暂存这一版，
                                                    工作区里其他会话的在途改动不进暂存区
"""
import subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
D = "o55-year-demo"
ENTRY = {
    "README.zh-CN.md": dict(
        name="年度判决书",
        row=f"| [`{D}`]({D}/README.md) | MCode 特别法庭 · 年度判决书 | 读完本机 MCode 全部会话写成的年度锐评单页（单 HTML，三个交互机关 + 可截屏判词卡） | Claude Opus 5.5（Antigravity），SQLite、Python、Playwright、ffmpeg | 2026-12-15 | [PROMPT.md]({D}/PROMPT.md) | [PROCESS.md]({D}/PROCESS.md) · 约 40 分钟 | [index.html]({D}/index.html) | [demo.mp4]({D}/docs/demo.mp4) |",
        quick=f"# MCode 特别法庭 · 年度判决书：演示视频 / 浏览器直接打开单文件 HTML\nopen {D}/docs/demo.mp4\nopen {D}/index.html\n",
        lic=f"- `{D}/`：只有文字、数据和代码绘制的印章，无第三方图片或代码；字体从 Google Fonts 加载（Noto Serif SC、Ma Shan Zheng、Bodoni Moda、JetBrains Mono，SIL OFL），离线时回退系统字体；会话内容只以统计和短引文形式出现。",
        idx="## 索引", qs="## 快速演示", ls="## 许可"),
    "README.md": dict(
        name="Annual Verdict",
        row=f"| [`{D}`]({D}/README.md) | MCode Tribunal · Annual Verdict | Year-in-Review Roast Built from Every Local MCode Session (Single HTML, Three Interactive Gadgets + Shareable Verdict Card) | Claude Opus 5.5 (Antigravity); SQLite, Python, Playwright, ffmpeg | 2026-12-15 | [PROMPT.md]({D}/PROMPT.md) | [PROCESS.md]({D}/PROCESS.md) · ~40 min | [index.html]({D}/index.html) | [demo.mp4]({D}/docs/demo.mp4) |",
        quick=f"# MCode Tribunal · Annual Verdict: demo video / open the single-file HTML directly in the browser\nopen {D}/docs/demo.mp4\nopen {D}/index.html\n",
        lic=f"- `{D}/`: text, data and a code-drawn seal only, with no third-party images or code; fonts load from Google Fonts (Noto Serif SC, Ma Shan Zheng, Bodoni Moda, JetBrains Mono; SIL OFL) and fall back to system fonts offline; session content appears only as statistics and short quotes.",
        idx="## Demos", qs="## Quick Start", ls="## License"),
}


def patch(text: str, e: dict) -> str:
    if f"]({D}/README.md)" in text:
        return text  # 已写入
    lines = text.split("\n")
    # 1. 首屏表格：第一张表的表头、分隔行、GIF 行各追加一格
    i = next(k for k, l in enumerate(lines) if l.startswith("| [") and "/README.md) |" in l)
    lines[i] += f" [{e['name']}]({D}/README.md) |"
    lines[i + 1] += "---|"
    lines[i + 2] += f" ![{e['name']}]({D}/docs/preview.gif) |"
    # 2. 索引：该节表格最后一行之后
    s = lines.index(e["idx"])
    k = s + 1
    while not lines[k].startswith("|"):
        k += 1
    while k < len(lines) and lines[k].startswith("|"):
        k += 1
    lines.insert(k, e["row"])
    # 3. 快速演示：该节代码块的结束 ``` 之前
    s = lines.index(e["qs"])
    opened = False
    for k in range(s, len(lines)):
        if lines[k].startswith("```"):
            if opened:
                lines[k:k] = [""] + e["quick"].rstrip("\n").split("\n")
                break
            opened = True
    # 4. 许可：该节列表最后一条之后
    s = lines.index(e["ls"])
    last = max(k for k in range(s, len(lines)) if lines[k].startswith("- ") and
               all(not lines[j].startswith("## ") for j in range(s + 1, k + 1)))
    lines.insert(last + 1, e["lic"])
    return "\n".join(lines)


def main():
    cmd = sys.argv[1]
    if cmd == "apply":
        for f in sys.argv[2:]:
            p = Path(f)
            key = "README.zh-CN.md" if p.name.endswith("zh-CN.md") else "README.md"
            p.write_text(patch(p.read_text(encoding="utf-8"), ENTRY[key]), encoding="utf-8")
            print("patched", p)
    elif cmd == "stage":
        for name, e in ENTRY.items():
            head = subprocess.run(["git", "show", f"HEAD:{name}"], cwd=ROOT, capture_output=True, text=True, check=True).stdout
            new = patch(head, e)
            sha = subprocess.run(["git", "hash-object", "-w", "--stdin"], cwd=ROOT, input=new, capture_output=True, text=True, check=True).stdout.strip()
            subprocess.run(["git", "update-index", "--cacheinfo", f"100644,{sha},{name}"], cwd=ROOT, check=True)
            print("staged", name, sha[:8])


main()
