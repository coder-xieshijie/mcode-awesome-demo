#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""对 src/body.html 做结构化整理：标记包一层、备注并入口头禅单元格、印章文字位置。"""
import re, os

p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "body.html")
s = open(p, encoding="utf-8").read()
orig = s

# 1. 检验项目：标记统一包进 .flags
pat = re.compile(r'(</h3>)(<span class="urg">[^<]*</span>)?(<span class="flag [^"]*">.*?</span>)(</header>)')
def wrap(m):
    return m.group(1) + '<span class="flags">' + (m.group(2) or "") + m.group(3) + "</span>" + m.group(4)
s, n1 = pat.subn(wrap, s)

# 2. 口头禅表：备注在手机端并入第一格
pat2 = re.compile(r'<td class="p">(.*?)</td><td class="c">(\d+)</td><td class="b"><i style="width:([\d.]+%)"></i></td><td class="r">(.*?)</td></tr>')
def merge(m):
    phrase, count, w, note = m.group(1), m.group(2), m.group(3), m.group(4)
    return ('<td class="p">' + phrase + '<small class="mnote">' + note + '</small></td>'
            '<td class="c">' + count + '</td><td class="b"><i style="width:' + w + '"></i></td>'
            '<td class="r">' + note + '</td></tr>')
s, n2 = pat2.subn(merge, s)

# 3. 一般检查表：结果格里加一行小字上下文
m = re.search(r"<tbody>\s*<tr><td>会话总数</td>.*?</tbody>", s, re.S)
assert m, "exam tbody not found"
new_tbody = """<tbody>
        <tr><td>会话总数</td><td class="num">2,908 场<span class="sub">三端合计</span></td><td class="rng">—</td><td class="sig">—</td></tr>
        <tr><td>日均消息</td><td class="num">85 条</td><td class="rng">20–60</td><td class="sig up">↑</td></tr>
        <tr><td>活跃天数</td><td class="num">151 / 154</td><td class="rng">≥ 120</td><td class="sig norm">正常</td></tr>
        <tr><td>最长连续在线</td><td class="num">83 天<span class="sub">截至 10-03</span></td><td class="rng">—</td><td class="sig">—</td></tr>
        <tr><td>单日峰值</td><td class="num">291 条<span class="sub">11-18</span></td><td class="rng">≤ 150</td><td class="sig up">↑</td></tr>
        <tr><td>单小时峰值</td><td class="num">108 条<span class="sub">08-01 14 时</span></td><td class="rng">≤ 30</td><td class="sig up">↑</td></tr>
        <tr><td>23 点后消息</td><td class="num">271 条<span class="sub">分布在 65 天</span></td><td class="rng">0</td><td class="sig up">↑</td></tr>
        <tr><td>最晚一条</td><td class="num">04:29<span class="sub">08-04</span></td><td class="rng">23:00</td><td class="sig up">↑</td></tr>
        <tr><td>周末消息占比</td><td class="num">19.2%</td><td class="rng">≤ 10%</td><td class="sig up">↑</td></tr>
        <tr><td>疑问句占比</td><td class="num">41.6%</td><td class="rng">10–25%</td><td class="sig up">↑</td></tr>
        <tr><td>“我错了”</td><td class="num">0 次</td><td class="rng">≥ 1</td><td class="sig down">↓</td></tr>
        <tr><td>“我说错了”</td><td class="num">7 次</td><td class="rng">—</td><td class="sig">—</td></tr>
        <tr><td>“谢谢”</td><td class="num">0 次</td><td class="rng">—</td><td class="sig">—</td></tr>
      </tbody>"""
s = s.replace(m.group(0), new_tbody)

# 4. 章节副标题收短
pairs = [
    ("155 天里，你亲手交给 AI 的东西。", "你亲手交给 AI 的东西。"),
    ("七项在参考区间内。每项附呈堂证供。", "七项在参考区间内，附呈堂证供。"),
    ("七项超出参考区间。三项建议干预。", "七项超出参考区间，三项需干预。"),
    ("左栏是你说的，右栏是数据。切到“本人自述”看公关稿。", "左栏是你说的，右栏是数据。"),
    ("按去重后的消息计。点表格任意一行，或点“再采一管”。", "按去重后的消息计。点任意一行切换。"),
]
for a, b in pairs:
    assert a in s, a
    s = s.replace(a, b)

# 5. 驳回章与鉴定章的文字位置
reps = [
    ('<text x="60" y="31" text-anchor="middle" font-size="10" letter-spacing="2"', '<text x="60" y="32" text-anchor="middle" font-size="9" letter-spacing="1.5"'),
    ('<text x="60" y="74" text-anchor="middle" font-size="34" font-weight="900"', '<text x="60" y="72" text-anchor="middle" font-size="32" font-weight="900"'),
    ('<text x="60" y="97" text-anchor="middle" font-size="9" letter-spacing="1.5"', '<text x="60" y="91" text-anchor="middle" font-size="7.5" letter-spacing=".5"'),
    ('<text x="70" y="45" text-anchor="middle" font-size="15" font-weight="900" letter-spacing="3"', '<text x="70" y="45" text-anchor="middle" font-size="13.5" font-weight="900" letter-spacing="2"'),
    ('<text x="70" y="80" text-anchor="middle" font-size="25" font-weight="900" letter-spacing="3"', '<text x="70" y="75" text-anchor="middle" font-size="24" font-weight="900" letter-spacing="3"'),
    ('<text x="70" y="102" text-anchor="middle" font-size="14" font-weight="900" letter-spacing="3"', '<text x="70" y="95" text-anchor="middle" font-size="13" font-weight="900" letter-spacing="3"'),
    ('<text x="70" y="119" text-anchor="middle" font-size="8.5" letter-spacing="1.2"', '<text x="70" y="110" text-anchor="middle" font-size="8" letter-spacing=".5"'),
]
for a, b in reps:
    assert a in s, a
    s = s.replace(a, b)

open(p, "w", encoding="utf-8").write(s)
print("flags wrapped:", n1, "phrase rows:", n2, "changed:", s != orig)
