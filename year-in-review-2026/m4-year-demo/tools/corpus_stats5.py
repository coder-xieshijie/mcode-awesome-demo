#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""第五轮：核实凌晨消息是否本人手打、认错次数、23 点后消息样本。"""
import json, re, os
from datetime import datetime, timedelta, timezone
SRC = os.environ.get("SHIJIE_BRAIN_DATA", os.path.expanduser("~/code/github/xieshijie/shijie-hub/brain/data"))
def parse_ts(s):
    s = s.strip().rstrip("Z")
    if "." in s:
        h, f = s.split(".", 1); s = h + "." + (f + "000000")[:6]
    return datetime.fromisoformat(s).replace(tzinfo=timezone.utc).astimezone(timezone(timedelta(hours=8)))
rows = []
for fn, client in [("mcode-user-messages.jsonl", "mcode"), ("claude-user-messages.jsonl", "claude"), ("codex-user-messages.jsonl", "codex")]:
    with open(os.path.join(SRC, fn), encoding="utf-8") as fh:
        for line in fh:
            if not line.strip(): continue
            d = json.loads(line); t = d.get("text") or ""
            if not t.strip(): continue
            try: dt = parse_ts(d["ts"])
            except Exception: continue
            rows.append({"client": client, "ts": dt, "text": t})
rows.sort(key=lambda r: r["ts"])
AUTO = re.compile(r"(send it with session_send|Do not send thanks|<!-- reply|\[引用\]|\[问\]|\[答\]|PLEASE IMPLEMENT THIS PLAN|^目标 |^继续同一|^# 任务|^## task|^\x60|^\|)")
def human(r):
    t = r["text"].strip()
    return not AUTO.search(t)
print("== 0-5 点消息（全部）")
for r in rows:
    if r["ts"].hour < 5:
        t = re.sub(r"\s+", " ", r["text"].strip())
        print("  ", r["ts"].strftime("%Y-%m-%d %H:%M"), r["client"], "HUMAN" if human(r) else "auto?", t[:110])
print("== 我说错了 次数:", sum(1 for r in rows if "我说错了" in r["text"]))
seen = set(); n = 0
for r in rows:
    if "我说错了" in r["text"]:
        k = (r["ts"].strftime("%H:%M"), r["text"][:60])
        if k in seen: continue
        seen.add(k); n += 1
print("   去重后:", n)
late = [r for r in rows if r["ts"].hour == 23]
print("== 23 点消息：total", len(late), "human", sum(1 for r in late if human(r)))
h = [r for r in rows if human(r) and (r["ts"].hour >= 23 or r["ts"].hour < 5)]
def tod(r):
    return (r["ts"].hour if r["ts"].hour >= 5 else r["ts"].hour + 24, r["ts"].minute)
print("== 23 点后最晚的真人消息")
for r in sorted(h, key=tod, reverse=True)[:8]:
    t = re.sub(r"\s+", " ", r["text"].strip())
    print("  ", r["ts"].strftime("%Y-%m-%d %H:%M"), r["client"], t[:120])
days = sorted({(r["ts"] - timedelta(days=1)).date() if r["ts"].hour < 5 else r["ts"].date() for r in h})
print("   有真人凌晨消息的天数:", len(days))
print("== 23 点后真人消息按小时:", {hh: sum(1 for r in h if tod(r)[0] == hh) for hh in (23, 24, 25, 26, 27, 28)})