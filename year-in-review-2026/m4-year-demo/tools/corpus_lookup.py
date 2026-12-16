#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""第四轮：核对几条关键原话的时间戳、'错了'的上下文、12-13 凌晨那条消息。"""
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
seen = set()
def show(kw, k=3, maxlen=220):
    out = []
    for r in rows:
        if kw in r["text"]:
            key = (r["ts"].strftime("%H:%M"), r["text"][:80])
            if key in seen: continue
            seen.add(key)
            t = re.sub(r"\s+", " ", r["text"].strip())
            out.append(f'{r["ts"].strftime("%Y-%m-%d %H:%M")} [{r["client"]}] {t[:maxlen]}' + ("…" if len(t) > maxlen else ""))
            if len(out) >= k: break
    print("=====", kw)
    for o in out: print("  ", o)
for kw in ["FTL 为什么需要我去看", "30 分钟你是哪里看的", "prompt 有必要这么复杂吗", "加速 100 倍", "提升 100 倍的复刻方式",
           "涨粉速度提升 100 倍", "存档互通先不开", "为什么不用我之前选的配色", "12 个系统很随意", "不是说忽略已有的设定",
           "不应该是先把美术管线确定", "机制和逻辑完全一致", "先要做到一模一样", "我路好像走得有点偏", "第 2 条现在修",
           "全部交给 ai", "只做裁判", "裁判员", "先别实现", "先别修复", "你在干什么", "这么久了", "其他按照推荐", "两个待定问题都按照推荐",
           "这些待定我没问题", "以后再说", "先做 2-3 个", "为什么不优先", "能下载的都下载", "同时录制下视频", "默认不用带评论",
           "直说结论与证据", "汇报要回答三件事", "这一轮只出方案", "把你的顶级能力彰显无疑", "请尽情炫技", "避免过度设计",
           "这里我没理解", "现在什么进度了", "能力彰显无疑"]:
    show(kw)
print("===== 错了 上下文")
n = 0
for r in rows:
    if "错了" in r["text"]:
        t = re.sub(r"\s+", " ", r["text"].strip())
        print("  ", r["ts"].strftime("%Y-%m-%d %H:%M"), f'[{r["client"]}]', t[:160])
        n += 1
        if n >= 21: break
print("===== 我的问题 上下文")
n = 0
for r in rows:
    if "我的问题" in r["text"]:
        t = re.sub(r"\s+", " ", r["text"].strip())
        print("  ", r["ts"].strftime("%Y-%m-%d %H:%M"), f'[{r["client"]}]', t[:140])
        n += 1
        if n >= 8: break
print("===== 12-13 凌晨")
for r in rows:
    if r["ts"].strftime("%Y-%m-%d") == "2026-12-13" and r["ts"].hour < 6:
        t = re.sub(r"\s+", " ", r["text"].strip())
        print("  ", r["ts"].strftime("%H:%M"), f'[{r["client"]}]', t[:300])
print("===== 12-12 全天会话数（按 client 去重 session）")
from collections import defaultdict
s = defaultdict(set)
for r in rows:
    if r["ts"].strftime("%Y-%m-%d") == "2026-12-12":
        s[r["client"]].add(r["text"][:40])
print("  ", {k: len(v) for k, v in s.items()})
