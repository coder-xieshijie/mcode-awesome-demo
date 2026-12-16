#!/usr/bin/env python3
"""Compute the session statistics quoted on ds-year-demo/index.html.

Usage: python3 scripts/analyze.py [path-to-shijie-hub/brain/data]
Default data path is the sibling repo ../../../shijie-hub/brain/data (relative to this script: ../../../shijie-hub/brain/data from ds-year-demo/scripts).
Outputs data/evidence.json inside ds-year-demo.
"""
import json, os, sys, statistics
from collections import Counter, defaultdict
from datetime import datetime, timezone, timedelta

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT = os.path.normpath(os.path.join(HERE, "..", "..", "..", "shijie-hub", "brain", "data"))
BASE = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
TZ = timezone(timedelta(hours=8))
FILES = ["claude-user-messages.jsonl", "codex-user-messages.jsonl", "mcode-user-messages.jsonl"]

rows = []
for fn in FILES:
    path = os.path.join(BASE, fn)
    if not os.path.exists(path):
        continue
    with open(path) as f:
        for line in f:
            try:
                o = json.loads(line)
            except Exception:
                continue
            text = (o.get("text") or "").strip()
            if not text:
                continue
            dt = datetime.fromisoformat(o["ts"].replace("Z", "+00:00")).astimezone(TZ)
            rows.append({"ts": dt, "text": text, "session": o.get("session", ""), "src": fn.split("-")[0]})

rows.sort(key=lambda r: r["ts"])
days = sorted(set(r["ts"].strftime("%Y-%m-%d") for r in rows))
by_day = Counter(r["ts"].strftime("%Y-%m-%d") for r in rows)
by_hour = Counter(r["ts"].hour for r in rows)
sessions = set(r["session"] for r in rows)
late = [r for r in rows if r["ts"].hour >= 23 or r["ts"].hour < 6]
exact = Counter(r["text"] for r in rows if len(r["text"]) <= 12)
latest = max(rows, key=lambda r: (r["ts"].hour, r["ts"].minute, r["ts"].second))["ts"]

def kw(k):
    return sum(1 for r in rows if k in r["text"])

patterns = {}
pfile = os.path.join(BASE, "pattern-counts.json")
if os.path.exists(pfile):
    patterns = json.load(open(pfile))

w47 = {}
for d in ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]:
    w47[d] = sum(1 for r in rows if r["ts"].strftime("%Y-%m-%d") == d and r["ts"].hour == 15)

hh = sorted(by_hour.items(), key=lambda kv: -kv[1])
out = {
    "source": "Claude / Codex / MCode three clients, user messages only (AI replies excluded)",
    "window": {"start": rows[0]["ts"].isoformat(), "end": rows[-1]["ts"].isoformat()},
    "total_messages": len(rows),
    "sessions": len(sessions),
    "active_days": len(days),
    "calendar_days": (datetime(2026, 12, 13, tzinfo=TZ) - datetime(2026, 7, 13, tzinfo=TZ)).days + 1,
    "avg_messages_per_active_day": round(len(rows) / len(days), 1),
    "median_message_chars": statistics.median(len(r["text"]) for r in rows),
    "by_month": dict(sorted(Counter(r["ts"].strftime("%Y-%m") for r in rows).items())),
    "by_hour": dict(sorted(by_hour.items())),
    "top_hours": [{"hour": h, "messages": n} for h, n in hh[:6]],
    "peak_day": {"date": by_day.most_common(1)[0][0], "messages": by_day.most_common(1)[0][1]},
    "latest_time": latest.strftime("%H:%M:%S"),
    "after_23_count": len(late),
    "exact_short": {
        "继续": exact.get("继续", 0),
        "现在什么进度了": exact.get("现在什么进度了", 0) + exact.get("现在什么进度了?", 0),
        "合入": exact.get("合入", 0),
    },
    "keyword_hits": {k: kw(k) for k in ["按推荐", "合入", "快进", "继续", "review", "验证", "为什么", "复用", "减法", "100 倍", "10 倍", "先给方案"]},
    "w47_15h": w47,
    "patterns": {k: patterns.get(k) for k in [
        "按推荐/都同意", "进度/待办查询", "合入/快进", "没理解/解释", "减法/轻量/不要过度",
        "存记忆/写规则", "先给方案/先别实现", "一次写成/不要补丁", "三家理论", "做成 skill", "最少改动/复用"
    ] if k in patterns},
}
outpath = os.path.join(HERE, "..", "data", "evidence.json")
os.makedirs(os.path.dirname(outpath), exist_ok=True)
json.dump(out, open(outpath, "w"), ensure_ascii=False, indent=2)
print(json.dumps(out, ensure_ascii=False, indent=2))
