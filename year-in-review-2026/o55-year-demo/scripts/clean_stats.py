#!/usr/bin/env python3
"""把 data/user_msgs.jsonl 进一步过滤成「人手打的」消息 data/human.jsonl，并输出基础统计 data/stats.json。"""
import json, re, collections
from pathlib import Path
from datetime import datetime, timezone, timedelta

D = Path(__file__).resolve().parent.parent / "data"
TZ = timezone(timedelta(hours=8))
AUTO_PREFIX = (
    "[runaway guard]", "<archon_internal_context", "[System CronTask]", "<cross-session-message",
    "只输出一行 JSON", "You are an execution endpoint", "# Goal\n你是 clarification pipeline",
    "[agent-lord-continuation", "Reply with exactly", "Reply exactly", "Reply with the single word",
    "Return only OK", "/var/folders/", "/private/var/folders/", "<user-provided-context",
    "## 任务目标与在三阶段流程中的位置", "## 目标\n用户要求对每个目录启动多个 MCode",
    "本次源仓库：", "[Goal", "<goal", "<turn_aborted", "[Request interrupted",
)
# 今天其它并行的「年度总结」会话本身不计入证据
EXCLUDE_TITLE = re.compile(r"年度(锐评|总结)")

msgs = [json.loads(l) for l in open(D / "user_msgs.jsonl")]
human = []
for m in msgs:
    t = m["text"]
    if t.startswith(AUTO_PREFIX):
        continue
    if m.get("title") and EXCLUDE_TITLE.search(m["title"]) and m["created"] > 1797300000000:
        continue
    human.append(m)

for m in human:
    m["dt"] = datetime.fromtimestamp((m["created"] or 0) / 1000, TZ).strftime("%Y-%m-%d %H:%M")

with open(D / "human.jsonl", "w") as f:
    for m in human:
        f.write(json.dumps(m, ensure_ascii=False) + "\n")

sess = json.load(open(D / "sessions.json"))
by_month = collections.Counter(s["date"][:7] for s in sess)
hours = collections.Counter(int(m["dt"][11:13]) for m in human)
wd = collections.Counter(datetime.strptime(m["dt"], "%Y-%m-%d %H:%M").weekday() for m in human)
ws = collections.Counter((m["ws"] or "").replace(str(Path.home()), "~") for m in human)
lens = sorted(m["len"] for m in human)
phr = collections.Counter()
PHRASES = ["继续", "hi", "你好", "不要", "直接", "为什么", "怎么", "不改任何文件", "只出方案", "不提交", "先", "确认", "验证",
           "检查", "review", "MR", "提交", "push", "简单", "不对", "还是", "又", "重新", "重启", "测试", "截图", "录屏",
           "demo", "飞书", "skill", "goal", "sandbox", "沙箱", "bunny", "plan", "现在什么进度", "进度", "好的", "可以",
           "不用", "不需要", "别", "必须", "严禁", "禁止", "不准", "太", "啥", "咋", "吗", "?", "？", "!", "！",
           "codex", "claude", "opus", "gpt", "deepseek", "m4", "对比", "最好", "完美", "优雅", "简洁", "清晰",
           "删", "回滚", "revert", "冲突", "rebase", "worktree", "子 agent", "subagent", "并行", "多个"]
for m in human:
    tl = m["text"].lower()
    for p in PHRASES:
        if p.lower() in tl:
            phr[p] += 1
exact = collections.Counter(m["text"].strip() for m in human if m["len"] <= 20)
stats = {
    "root_sessions": len(sess), "human_msgs": len(human),
    "first": sess[0]["date"], "last": sess[-1]["date"],
    "sessions_by_month": dict(sorted(by_month.items())),
    "msgs_by_hour": dict(sorted(hours.items())),
    "msgs_by_weekday": dict(sorted(wd.items())),
    "top_ws": ws.most_common(25),
    "len_median": lens[len(lens) // 2], "len_p90": lens[int(len(lens) * .9)], "len_max": lens[-1],
    "phrase_hits": phr.most_common(),
    "short_exact": exact.most_common(60),
}
json.dump(stats, open(D / "stats.json", "w"), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in stats.items() if k not in ("phrase_hits", "short_exact", "top_ws")}, ensure_ascii=False))
