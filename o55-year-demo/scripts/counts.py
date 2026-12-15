#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""统计页面「口头禅触发器」与卷宗数据用到的计数，输出 data/counts.json。"""
import json, re, sqlite3, collections
from pathlib import Path

D = Path(__file__).resolve().parent.parent / "data"
L = [json.loads(l) for l in open(D / "human.jsonl", encoding="utf-8")]
P = {
    "看下/看看": r"看下|看看|看一下",
    "继续": r"^\s*继续",
    "你现在是什么模型": r"(什么|啥)模型",
    "这一轮只出方案，不改任何文件、不提交": r"只出方案",
    "explain as fool": r"explain[ -]as[ -]fool|explain like",
    "100 倍": r"100 ?倍|百倍",
    "创建一个 xx 目录，所有内容和过程都在这个目录执行": r"所有内容和过程都在这个目录执行",
    "我不设限制…请尽情炫技": r"尽情炫技",
    "现在什么进度了": r"什么进度|进度如何|进度到哪",
    "刚刚重启了, 继续任务": r"重启了",
    "鹈鹕骑自行车": r"鹈鹕",
    "严禁": r"严禁", "禁止": r"禁止", "必须": r"必须",
    "hi": r"^\s*(hi|你好|介绍(下)?你自己|who are)",
    "提交, 推送": r"提交|推送|push",
}
counts = {k: sum(1 for m in L if re.search(p, m["text"], re.I)) for k, p in P.items()}

db = sqlite3.connect(f"file:{Path.home()}/.minimax/v2/sqlite/runtime-state.sqlite?mode=ro", uri=True)
models = collections.Counter()
for (m,) in db.execute("select json_extract(extra_data_json,'$.effectiveModel') from local_runtime_sessions where parent_session_id is null"):
    m = (m or "").lower()
    fam = ("claude" if any(x in m for x in ("claude", "opus", "fable")) else
           "minimax" if "minimax" in m else
           "gemini" if "gemini" in m else
           "gpt" if "gpt" in m else
           "deepseek" if "deepseek" in m else
           "unknown" if not m else "other")
    models[fam] += 1
tok = db.execute("select count(*), sum(input_tokens), sum(output_tokens), sum(cache_read_tokens) from local_runtime_token_usage").fetchone()
skills = db.execute("select skill_key, use_count from local_runtime_skill_usage order by use_count desc limit 8").fetchall()
crons = db.execute("select count(*) from local_runtime_v2_cron_definitions").fetchone()[0]
goals = db.execute("select count(*) from local_runtime_v2_goals").fetchone()[0]
first = db.execute("select min(created_at_ms) from local_runtime_sessions").fetchone()[0]
out = {"phrases": counts, "model_family_sessions": models, "llm_calls": tok[0], "input": tok[1], "output": tok[2],
       "cache_read": tok[3], "skills": skills, "crons": crons, "goals": goals, "first_session_ms": first}
json.dump(out, open(D / "counts.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1))
