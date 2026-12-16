#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""逐条核对页面引用的原话确实出现在 data/human.jsonl 里，打印命中次数、时间和上下文。
用法：python3 scripts/verify_quotes.py "原话片段1" "原话片段2" ...（不带参数时核对 quotes.txt 每行）"""
import json, sys
from pathlib import Path

D = Path(__file__).resolve().parent.parent / "data"
L = [json.loads(l) for l in open(D / "human.jsonl", encoding="utf-8")]
qs = sys.argv[1:] or [q.strip() for q in open(Path(__file__).parent / "quotes.txt", encoding="utf-8") if q.strip()]
miss = 0
for q in qs:
    hits = [m for m in L if q in m["text"]]
    if hits:
        m = hits[0]
        i = m["text"].find(q)
        ctx = m["text"][max(0, i - 50):i + len(q) + 60].replace("\n", " ")
        print(f"[{len(hits)}] {m['dt']} | {ctx}")
    else:
        miss += 1
        print(f"[0] MISSING | {q}")
print(f"-- {len(qs) - miss}/{len(qs)} found")
