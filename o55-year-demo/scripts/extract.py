#!/usr/bin/env python3
"""从本机 MiniMax Code 运行时数据中抽取「用户亲手输入」的消息。

只读访问 ~/.minimax/v2：
- sqlite/runtime-state.sqlite 的 local_runtime_sessions 提供会话元数据（标题、工作区、父会话）
- sessions/YYYY/MM/DD/<dir>/messages.jsonl 提供消息正文

只保留根会话（parent_session_id 为空、session_kind=conversation），
剥掉 <system-reminder> 等运行时注入块，输出到 data/user_msgs.jsonl（不入库）。
"""
import json, re, sqlite3, os, sys
from pathlib import Path
from datetime import datetime, timezone, timedelta

HOME = Path.home()
V2 = HOME / ".minimax/v2"
DB = V2 / "sqlite/runtime-state.sqlite"
OUT = Path(__file__).resolve().parent.parent / "data"
OUT.mkdir(exist_ok=True)
TZ = timezone(timedelta(hours=8))

TAG_BLOCK = re.compile(
    r"<(system-reminder|agent-context|async-audit|memory-v2-summary|mcode-tools-master-reminder|"
    r"local-attachments|attachments?|user-attachments|environment_context|skill[-_a-z]*|command-[a-z-]+|"
    r"plan-mode[-a-z]*|goal[-a-z]*|context[-a-z]*|reference[-a-z]*)\b[^>]*>.*?</\1>",
    re.S,
)
PTC_PREFIX = re.compile(r"^PTC is enabled for this turn\..*?(?:\n\n|$)", re.S)

conn = sqlite3.connect(f"file:{DB}?mode=ro", uri=True)
rows = conn.execute(
    """select session_id, history_relative_dir, title, created_at_ms, project_workspace_dir,
              session_kind, agent_name, origin_cron_id
       from local_runtime_sessions
       where parent_session_id is null"""
).fetchall()

sessions = []
n_msgs = 0
with open(OUT / "user_msgs.jsonl", "w") as fo:
    for sid, rel, title, created, ws, kind, agent, cron in rows:
        if kind != "conversation" or not rel:
            continue
        mp = V2 / "sessions" / rel / "messages.jsonl"
        if not mp.exists():
            continue
        turns = 0
        firsts = []
        try:
            lines = mp.open(encoding="utf-8", errors="replace")
        except OSError:
            continue
        for line in lines:
            try:
                d = json.loads(line)
            except Exception:
                continue
            m = d.get("message") or {}
            if m.get("role") != "user":
                continue
            content = m.get("content")
            if isinstance(content, str):
                texts = [content]
            else:
                texts = [c.get("text", "") for c in content or [] if isinstance(c, dict) and c.get("type") == "text"]
            raw = "\n".join(texts)
            txt = PTC_PREFIX.sub("", raw)
            for _ in range(3):
                txt = TAG_BLOCK.sub("", txt)
            txt = txt.strip()
            if not txt:
                continue
            # 运行时自动注入的续跑/子任务结果，不算用户亲手输入
            if txt.startswith(("[Task", "<task", "Task result", "[Background", "<background", "[Subagent", "<subagent", "<tool-result", "[Async")):
                continue
            turns += 1
            n_msgs += 1
            fo.write(json.dumps({
                "sid": sid, "title": title, "ws": ws, "ts": d.get("timestamp") or created,
                "created": created, "text": txt[:6000], "len": len(txt),
            }, ensure_ascii=False) + "\n")
        sessions.append({"sid": sid, "title": title, "ws": ws, "created": created,
                         "date": datetime.fromtimestamp((created or 0) / 1000, TZ).strftime("%Y-%m-%d %H:%M"),
                         "user_turns": turns, "cron": bool(cron)})

with open(OUT / "sessions.json", "w") as f:
    json.dump(sorted(sessions, key=lambda s: s["created"] or 0), f, ensure_ascii=False, indent=1)
print(f"root conversations: {len(sessions)}, user messages: {n_msgs}")
