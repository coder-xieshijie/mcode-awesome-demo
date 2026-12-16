#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""补充统计：精确口头禅词频、连珠问、最晚消息、按关键词抽原话样本。"""
import json, re, os
from collections import Counter
from datetime import datetime, timedelta, timezone

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.environ.get("SHIJIE_BRAIN_DATA", os.path.expanduser("~/code/github/xieshijie/shijie-hub/brain/data"))
CST = timezone(timedelta(hours=8))

def parse_ts(s):
    s = s.strip().rstrip("Z")
    if "." in s:
        h, f = s.split(".", 1); s = h + "." + (f + "000000")[:6]
    return datetime.fromisoformat(s).replace(tzinfo=timezone.utc).astimezone(CST)

rows = []
for fn, client in [("mcode-user-messages.jsonl", "mcode"), ("claude-user-messages.jsonl", "claude"), ("codex-user-messages.jsonl", "codex")]:
    with open(os.path.join(SRC, fn), encoding="utf-8") as fh:
        for line in fh:
            if not line.strip(): continue
            d = json.loads(line); t = d.get("text") or ""
            if not t.strip(): continue
            try: dt = parse_ts(d["ts"])
            except Exception: continue
            rows.append({"client": client, "ts": dt, "text": t, "cwd": d.get("cwd") or d.get("project") or ""})
rows.sort(key=lambda r: r["ts"])
N = len(rows)

EXTRA = ["把你的顶级能力", "请尽情炫技", "彰显无疑", "现在什么进度", "什么进度", "进度", "这一轮只出方案", "只出方案", "按照推荐", "其他按照推荐",
         "都按推荐", "按推荐", "避免过度设计", "过度设计", "这里我没理解", "没理解", "鹈鹕骑自行车", "看下这个", "看看这个", "看下",
         "有什么可以优化", "可以优化", "复用已有", "功能地图", "符合预期", "一模一样", "超越", "主线", "聚焦", "坚持", "半途而废",
         "复盘", "待定", "以后", "下次", "回头", "暂停", "收官", "实测", "复现", "e2e", "computer use", "截图", "额度", "token",
         "成本", "并行", "subagent", "总控", "规则", "落盘", "记忆", "裁判", "裁判长", "不一致", "对不上", "重新", "重做", "再来一次",
         "Try again", "yes", "继续", "确认", "合入", "为什么不用", "你在干什么", "有必要", "我错了", "不对", "重来", "先别", "先不要",
         "直接做", "直接", "不用管", "不用", "别做", "停", "先这样", "再说", "看看效果", "小样", "先做", "优先级", "排期", "ddl",
         "闭环", "收口", "收敛", "验收", "门禁", "口径", "分母", "证据", "结论", "判断", "黑名单", "白名单", "兜底", "备份", "删掉",
         "干净", "最小", "最少改动", "减法", "简化", "精简", "抽象", "正交", "SOT", "第一性", "金字塔", "二八", "奥卡姆"]
df = {p: sum(1 for r in rows if p.lower() in r["text"].lower()) for p in EXTRA}

multi_q = sum(1 for r in rows if len(re.findall(r"[?？]", r["text"])) >= 2)
q3 = sum(1 for r in rows if len(re.findall(r"[?？]", r["text"])) >= 3)
def tod(r):
    h = r["ts"].hour
    return (h if h >= 5 else h + 24, r["ts"].minute)
latest = max(rows, key=tod)
latest5 = sorted(rows, key=tod, reverse=True)[:5]

def samples(kw, k=6, maxlen=160):
    out = []
    for r in rows:
        if kw in r["text"]:
            t = re.sub(r"\s+", " ", r["text"].strip())
            out.append({"ts": r["ts"].strftime("%Y-%m-%d %H:%M"), "client": r["client"], "text": t[:maxlen] + ("…" if len(t) > maxlen else "")})
            if len(out) >= k: break
    return out

KW = ["主线", "半途而废", "裁判", "一模一样", "为什么不用", "你在干什么", "有必要", "我错了", "不对吧", "重新", "暂停", "待定", "以后再", "下次", "先别", "先不要", "看看效果", "先做", "收口", "闭环"]
samples_out = {k: samples(k) for k in KW}

res = {"N": N, "df": dict(sorted(df.items(), key=lambda kv: -kv[1])), "multi_q": multi_q, "q3": q3,
       "latest": latest["ts"].strftime("%Y-%m-%d %H:%M"), "latest5": [x["ts"].strftime("%Y-%m-%d %H:%M") for x in latest5],
       "samples": samples_out}
with open(os.path.join(BASE, "data", "stats_extra.json"), "w", encoding="utf-8") as fh:
    json.dump(res, fh, ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in res.items() if k != "samples"}, ensure_ascii=False, indent=1))
for k, v in samples_out.items():
    print("=====", k)
    for x in v: print(" ", x["ts"], x["client"], x["text"])
