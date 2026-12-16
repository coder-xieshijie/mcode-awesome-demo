#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""内容校正：首条消息时间、跑步次数、去重词频、自述版标题。"""
import os
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "body.html")
s = open(p, encoding="utf-8").read()

def rep(a, b, count=1):
    global s
    assert s.count(a) >= 1, "not found: " + a
    s = s.replace(a, b) if count == 0 else s.replace(a, b, count)

rep("2026-07-13 12:25 你发出第一条“hi”，到今天 12-15", "2026-07-13 12:25 你发出第一条消息，到今天 12-15")
rep('data-note="整条消息只有这两个字母。第一条发于 07-13 12:25。从那天起，155 天。" data-ex="“hi”" data-src="07-13 12:25 · 第一条"',
    'data-note="整条消息只有这两个字母。你发过 81 次，第一条在 07-13 19:14。" data-ex="“hi”" data-src="07-13 19:14 · 第一条"')
rep("2025 年记下 27 次带里程的跑步，最长 20 公里。", "2025 年记下 23 次带里程的跑步，最长 20 公里。")
rep("“看下”共 1,101 条", "“看下”共 997 条", 0)
rep("关键处按推荐，无关处很严厉。", "关键处按推荐，细节处很严厉。")
rep("<th>备注</th>", '<th class="r">备注</th>')

B = {
    "B-01": ("知道，代替了做到", "自省意识强，认知清晰", "自省意识强，认知清晰，对自身问题有清醒认识。", "对自身问题有清醒认识，并能主动记录。"),
    "B-02": ("你不是没做事，是没结案", "多线并进，产出丰富", "多线并进，产出丰富，精力充沛。", "精力充沛，善于同时推进多项工作。"),
    "B-03": ("“裁判”是弃权的体面说法", "充分授权，信任协作", "充分授权，信任团队协作。", "善于划定边界，把执行交给团队。"),
    "B-04": ("同一个坑，每次都像第一次", "持续改进，规则完善", "持续改进，规则体系不断完善。", "每次遇到问题都会复盘，并沉淀成规则。"),
    "B-05": ("“主线”是个动词", "灵活调整，不拘一格", "灵活调整，不拘泥于既定路径。", "能根据实际情况及时调整方向。"),
    "B-06": ("时间表是写给日记看的", "时间管理意识强", "时间管理意识强，作息规律。", "作息规律，计划执行到位。"),
    "B-07": ("用“100 倍”跳过中间段", "追求效率，持续优化", "追求效率，持续优化流程。", "对流程性能有很高要求。"),
}
for code, (tm, ts_, old_pr, new_pr) in B.items():
    a = '<span class="code">' + code + '</span><h3>' + tm + "</h3>"
    assert a in s, a
    s = s.replace(a, '<span class="code">' + code + '</span><h3><span class="t-m">' + tm + '</span><span class="t-s">' + ts_ + "</span></h3>")
    b = '<p class="pr">' + old_pr + "</p>"
    assert b in s, b
    s = s.replace(b, '<p class="pr">' + new_pr + "</p>")

open(p, "w", encoding="utf-8").write(s)
print("ok")
