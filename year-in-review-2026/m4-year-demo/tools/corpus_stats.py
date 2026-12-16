#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""三端会话原文 + 笔记语料的实测统计。
输入：shijie-hub/brain/data/*.jsonl（只读）
输出：m4-year-demo/data/stats.json 与控制台摘要
"""
import json, re, os, sys
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.environ.get("SHIJIE_BRAIN_DATA", os.path.expanduser("~/code/github/xieshijie/shijie-hub/brain/data"))
OUT = os.path.join(BASE, "data")
os.makedirs(OUT, exist_ok=True)
CST = timezone(timedelta(hours=8))

def parse_ts(s):
    s = s.strip()
    if s.endswith("Z"):
        s = s[:-1]
    if "." in s:
        head, frac = s.split(".", 1)
        frac = (frac + "000000")[:6]
        s = head + "." + frac
    return datetime.fromisoformat(s).replace(tzinfo=timezone.utc).astimezone(CST)

rows = []
for fn, client in [("mcode-user-messages.jsonl", "mcode"),
                   ("claude-user-messages.jsonl", "claude"),
                   ("codex-user-messages.jsonl", "codex")]:
    p = os.path.join(SRC, fn)
    with open(p, encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            d = json.loads(line)
            txt = d.get("text") or ""
            if not txt.strip():
                continue
            try:
                dt = parse_ts(d["ts"])
            except Exception:
                continue
            rows.append({
                "client": client,
                "ts": dt,
                "text": txt,
                "cwd": d.get("cwd") or d.get("project") or "",
                "session": d.get("session") or "",
                "kind": d.get("kind") or "",
            })

rows.sort(key=lambda r: r["ts"])
N = len(rows)
first, last = rows[0]["ts"], rows[-1]["ts"]
days = (last.date() - first.date()).days + 1

CJK = re.compile(r"[\u4e00-\u9fff]")
cjk_chars = sum(len(CJK.findall(r["text"])) for r in rows)
ascii_words = sum(len(re.findall(r"[A-Za-z][A-Za-z0-9_\-]*", r["text"])) for r in rows)

by_client = Counter(r["client"] for r in rows)
by_month = Counter(r["ts"].strftime("%Y-%m") for r in rows)
by_date = Counter(r["ts"].date() for r in rows)
by_hour = Counter(r["ts"].hour for r in rows)
sessions = defaultdict(set)
for r in rows:
    sessions[r["client"]].add(r["session"])

# 最长连续活跃天数
dates = sorted(by_date)
streak = best = 1
best_end = dates[0]
for i in range(1, len(dates)):
    if (dates[i] - dates[i - 1]).days == 1:
        streak += 1
        if streak > best:
            best, best_end = streak, dates[i]
    else:
        streak = 1

busiest_day = by_date.most_common(1)[0]
by_hour_bucket = Counter((r["ts"].date(), r["ts"].hour) for r in rows)
busiest_hour = by_hour_bucket.most_common(1)[0]

late_23 = sum(1 for r in rows if r["ts"].hour == 23)
late_0_5 = sum(1 for r in rows if r["ts"].hour < 5)
late_days = len({r["ts"].date() if r["ts"].hour >= 5 else (r["ts"] - timedelta(days=1)).date()
                 for r in rows if r["ts"].hour >= 23 or r["ts"].hour < 5})
weekend = sum(1 for r in rows if r["ts"].weekday() >= 5)
latest = max(rows, key=lambda r: (r["ts"].hour if r["ts"].hour >= 12 else r["ts"].hour + 24, r["ts"].minute))

# 疑问
Q = re.compile(r"[?？]")
q_msgs = [r for r in rows if Q.search(r["text"])]
why = [r for r in rows if "为什么" in r["text"] or "为何" in r["text"]]
nec = [r for r in rows if "有必要" in r["text"] or "需要吗" in r["text"] or "是不是" in r["text"]]
can = [r for r in rows if re.search(r"(能不能|可以吗|行不行|好不好|对不对|是不是|有没有|要不要|行吗|对吗)", r["text"])]

# 极短消息与重复消息
short = [r for r in rows if len(r["text"].strip()) <= 6]
short_top = Counter(r["text"].strip() for r in short).most_common(25)
norm = Counter(re.sub(r"\s+", " ", r["text"].strip()) for r in rows if len(r["text"].strip()) <= 30)
dup_top = norm.most_common(30)
hi_count = sum(1 for r in rows if r["text"].strip().lower() in ("hi", "hello", "你好", "嗨"))

# 口头禅候选（文档频率：出现过该词的条数）
PHRASES = ["为什么", "有必要", "是不是", "能不能", "可以吗", "怎么", "什么", "我觉得", "我希望", "帮我", "不用", "不要",
           "不需要", "直接", "先", "然后", "还是", "继续", "应该", "需要", "对齐", "规则", "落盘", "提交", "推送",
           "验证", "复现", "实际", "测试", "效果", "额度", "token", "成本", "时间", "方案", "推荐", "按推荐",
           "同意", "都可以", "都行", "随便", "确认", "问题", "感觉", "其实", "确实", "另外", "最后", "第一",
           "第二", "第三", "一个", "我们", "现在", "目前", "这个", "那个", "这样", "那样", "如果", "因为", "所以",
           "但是", "不过", "而且", "或者", "以及", "对于", "关于", "目前", "已经", "还没", "没有", "不是", "不用",
           "别", "麻烦", "谢谢", "辛苦", "快", "慢", "简化", "精简", "最少", "复用", "一致", "一模一样", "超越",
           "主线", "聚焦", "坚持", "半途而废", "复盘", "记录", "记忆", "存", "截图", "视频", "文档", "飞书",
           "工单", "trace", "代码", "日志", "mr", "pr", "review", "skill", "agent", "subagent", "模型", "上下文",
           "1m", "demo", "html", "图", "好看", "配色", "风格", "审美", "改", "重做", "再来", "重新", "暂停",
           "开工", "收官", "待定", "回头", "以后", "后面", "下次", "再说", "看看", "试试", "小样", "并行", "派",
           "会话", "总控", "复刻", "底座", "仓库", "干净", "删", "备份", "风险", "兜底", "黑名单", "白名单",
           "判断", "结论", "证据", "数据", "实测", "口径", "分母", "闭环", "收口", "收敛", "验收", "门禁", "e2e"]
phrase_df = {}
for p in PHRASES:
    phrase_df[p] = sum(1 for r in rows if p in r["text"].lower())

# n-gram 文档频率
def grams(text):
    s = set()
    for run in re.findall(r"[\u4e00-\u9fff]+", text):
        L = len(run)
        for n in (2, 3, 4, 5, 6):
            for i in range(L - n + 1):
                s.add(run[i:i + n])
    return s

ng = {n: Counter() for n in (2, 3, 4, 5, 6)}
for r in rows:
    g = grams(r["text"])
    for n in (2, 3, 4, 5, 6):
        for x in g:
            if len(x) == n:
                ng[n][x] += 1

STOP = set("的了是在我你他她它这那有和就不也都，要会能可以把被让给对于上下里个位次种些很更最还又再才只又呢吗吧啊哦嗯哈呀嘛哦唉诶"
           "一 二 三 四 五 六 七 八 九 十 百 千 万 零 个 之 其 此 该 各 每 某 该 你 我 他 她 它 们 这 那 哪 谁 什 么 怎 样"
           "如 若 因 所 但 而 且 或 与 及 并 则 却 就 才 又 也 还 再 更 最 很 太 更 已 正 在 将 要 会 能 可 以 得 地 的 了 着 过"
           "来 去 上 下 里 外 内 前 后 左 右 中 间 旁 边 时 候 年 月 日 天 周 星 期 小 大 多 少 长 短 高 低 新 旧 好 坏")
def keep(g):
    return not all(ch in STOP for ch in g)

ng_top = {n: [(g, c) for g, c in ng[n].most_common(400) if keep(g)][:70] for n in (2, 3, 4, 5, 6)}

# 项目分布
def project_of(cwd):
    c = cwd.lower()
    if "/code/mm/" in c: return "工作·产品仓"
    if "super-auto" in c: return "工作·需求与研究"
    if "dev-game" in c or "godot-remake" in c or "steam-game" in c: return "游戏"
    if "ai-shijie" in c or "ai-wiki" in c or "filmsmith" in c: return "IP 内容"
    if "shijie-hub" in c or "shijie-apple" in c or "my-agents" in c or ".agents" in c or "grok-bot" in c: return "底座/第二大脑"
    if "harness" in c: return "Agent 理论"
    if "mcode-awesome-demo" in c or "demo" in c: return "Demo"
    if "codex" in c and "documents" in c: return "Codex 默认目录"
    if ".minimax" in c or "mavis" in c: return "客户端/杂项"
    if not c: return "未知"
    return "其他"

proj = Counter(project_of(r["cwd"]) for r in rows)
proj_mcode = Counter(project_of(r["cwd"]) for r in rows if r["client"] == "mcode")

# 计划 vs 实测的两个窗口
def window_counts(pred, start, end, hour=None):
    out = {}
    d = start
    while d <= end:
        c = 0
        for r in rows:
            if r["ts"].date() == d and (hour is None or r["ts"].hour == hour) and pred(r):
                c += 1
        out[d.isoformat()] = c
        d += timedelta(days=1)
    return out

game = lambda r: project_of(r["cwd"]) == "游戏"
w47_15 = window_counts(lambda r: True, datetime(2026, 11, 16).date(), datetime(2026, 11, 20).date(), 15)
w49_15 = window_counts(lambda r: True, datetime(2026, 11, 23).date(), datetime(2026, 11, 27).date(), 15)
w49_21_game = window_counts(game, datetime(2026, 11, 23).date(), datetime(2026, 11, 27).date(), 21)
w49_21_all = window_counts(lambda r: True, datetime(2026, 11, 23).date(), datetime(2026, 11, 27).date(), 21)
last_of_day = {}
for r in rows:
    d = r["ts"].date()
    if datetime(2026, 11, 23).date() <= d <= datetime(2026, 11, 27).date():
        if d not in last_of_day or r["ts"] > last_of_day[d]:
            last_of_day[d] = r["ts"]
last_of_day = {k.isoformat(): v.strftime("%H:%M") for k, v in sorted(last_of_day.items())}

stats = {
    "n_messages": N,
    "first": first.isoformat(), "last": last.isoformat(),
    "span_days": days,
    "cjk_chars": cjk_chars, "ascii_words": ascii_words,
    "by_client": dict(by_client),
    "sessions": {k: len(v) for k, v in sessions.items()},
    "by_month": dict(sorted(by_month.items())),
    "active_days": len(by_date),
    "per_active_day": round(N / len(by_date), 1),
    "longest_streak": best, "streak_end": best_end.isoformat(),
    "busiest_day": [busiest_day[0].isoformat(), busiest_day[1]],
    "busiest_hour": [busiest_hour[0][0].isoformat(), busiest_hour[0][1], busiest_hour[1]],
    "by_hour": {str(h): by_hour.get(h, 0) for h in range(24)},
    "late_23": late_23, "late_0_5": late_0_5, "late_days": late_days,
    "weekend": weekend,
    "latest_local": latest["ts"].strftime("%Y-%m-%d %H:%M"),
    "question_msgs": len(q_msgs), "question_share": round(len(q_msgs) / N * 100, 1),
    "why": len(why), "necessity": len(nec), "yesno": len(can),
    "short_msgs": len(short), "short_top": short_top, "dup_top": dup_top, "hi_count": hi_count,
    "phrase_df": dict(sorted(phrase_df.items(), key=lambda kv: -kv[1])),
    "ngram_top": {str(k): v for k, v in ng_top.items()},
    "project": dict(proj.most_common()), "project_mcode": dict(proj_mcode.most_common()),
    "w47_15": w47_15, "w49_15": w49_15, "w49_21_game": w49_21_game, "w49_21_all": w49_21_all,
    "last_of_day_w49": last_of_day,
}
with open(os.path.join(OUT, "stats.json"), "w", encoding="utf-8") as fh:
    json.dump(stats, fh, ensure_ascii=False, indent=1)

brief = {k: v for k, v in stats.items() if k not in ("phrase_df", "ngram_top", "short_top", "dup_top")}
print(json.dumps(brief, ensure_ascii=False, indent=1))
print("=== phrase_df top 60 ===")
print(json.dumps(list(stats["phrase_df"].items())[:60], ensure_ascii=False))
print("=== short_top ===")
print(json.dumps(short_top, ensure_ascii=False))
print("=== dup_top ===")
print(json.dumps(dup_top, ensure_ascii=False))
for n in (2, 3, 4, 5, 6):
    print("=== ngram", n, "===")
    print(" ".join(f"{g}:{c}" for g, c in ng_top[n]))
