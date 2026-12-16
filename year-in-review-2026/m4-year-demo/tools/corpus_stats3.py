#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""第三轮：去重计数、认错/夸奖/否定占比、自打字数。"""
import json, re, os
from collections import Counter
from datetime import datetime, timedelta, timezone
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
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
seen = set(); uniq = []
for r in rows:
    key = (r["ts"].strftime("%Y-%m-%d %H:%M"), re.sub(r"\s+", " ", r["text"].strip()))
    if key in seen: continue
    seen.add(key); uniq.append(r)
CJK = re.compile(r"[\u4e00-\u9fff]")
def chars(rs): return sum(len(CJK.findall(r["text"])) for r in rs)
typed = [r for r in uniq if len(r["text"]) <= 300]
pasted = [r for r in uniq if len(r["text"]) > 300]
KEY = ["继续", "hi", "yes", "为什么", "看下这个", "按照推荐", "其他按照推荐", "都按推荐", "这一轮只出方案", "不改任何文件",
       "把你的顶级能力", "请尽情炫技", "避免过度设计", "这里我没理解", "鹈鹕骑自行车", "现在什么进度", "先别", "先不要",
       "不对吧", "我错了", "错了", "我错", "我的问题", "是我", "抱歉", "不好意思", "对不起", "谢谢", "辛苦", "厉害", "牛",
       "棒", "赞", "不错", "好的", "同意", "确认", "合入", "Try again", "不对", "主线", "一模一样", "裁判", "坚持", "聚焦",
       "以后", "下次", "再说", "待定", "暂停", "规则", "直接", "不用", "不要", "别", "不需要", "验证", "复现", "实测",
       "e2e", "computer use", "token", "额度", "成本", "并行", "subagent", "总控", "进度", "方案", "问题"]
df_raw = {k: sum(1 for r in rows if k.lower() in r["text"].lower()) for k in KEY}
df_uniq = {k: sum(1 for r in uniq if k.lower() in r["text"].lower()) for k in KEY}
neg = re.compile(r"(不要|别|不用|不需要|先别|先不要|不改|不做|不用管|没必要)")
neg_msgs = [r for r in uniq if neg.search(r["text"])]
exact = Counter(re.sub(r"\s+", " ", r["text"].strip()) for r in uniq if len(r["text"].strip()) <= 30)
res = {
  "raw": len(rows), "uniq": len(uniq), "dup_removed": len(rows) - len(uniq),
  "uniq_cjk": chars(uniq), "typed_msgs": len(typed), "typed_cjk": chars(typed),
  "pasted_msgs": len(pasted), "pasted_cjk": chars(pasted),
  "df_raw": df_raw, "df_uniq": df_uniq,
  "neg_msgs": len(neg_msgs), "neg_share": round(len(neg_msgs) / len(uniq) * 100, 1),
  "exact_top": exact.most_common(20),
}
with open(os.path.join(BASE, "data", "stats_dedup.json"), "w", encoding="utf-8") as fh:
    json.dump(res, fh, ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in res.items() if k not in ("df_raw",)}, ensure_ascii=False, indent=1))
