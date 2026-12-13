/* 各幅画共用的画法工具：颗粒、划痕、山脊线、镶嵌片、采样、通用笔触画鹈鹕。 */
'use strict';

// 批量小方块（透明度量化成 8 档，按颜色分组提交）
// 批量小方块：按颜色分组提交；q>0 时先把颜色量化到 q 的倍数，控制分组数量
function nBatch(items, q = 0) {
  const groups = new Map();
  for (const it of items) {
    const c0 = rgb(it.c);
    const c = q ? [Math.min(255, Math.round(c0[0] / q) * q), Math.min(255, Math.round(c0[1] / q) * q), Math.min(255, Math.round(c0[2] / q) * q)] : c0;
    const key = (c[0] << 16) | (c[1] << 8) | c[2];
    let g = groups.get(key); if (!g) groups.set(key, g = { c, list: [] });
    g.list.push(it);
  }
  noStroke();
  for (const { c, list } of groups.values()) {
    fill('rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')');
    beginShape(TRIANGLES);
    for (const it of list) {
      const hw = it.w / 2, hh = it.h / 2, cs = Math.cos(it.rot || 0), sn = Math.sin(it.rot || 0);
      const P = (dx, dy) => vertex(it.x + dx * cs - dy * sn, it.y + dx * sn + dy * cs);
      P(-hw, -hh); P(hw, -hh); P(hw, hh);
      P(-hw, -hh); P(hw, hh); P(-hw, hh);
    }
    endShape();
  }
}
// 在调色板里找最接近的颜色
function nearest(col, pal) {
  let b = 0, bd = 1e12;
  for (let i = 0; i < pal.length; i++) { const p = pal[i], d = (p[0] - col[0]) ** 2 + (p[1] - col[1]) ** 2 + (p[2] - col[2]) ** 2; if (d < bd) { bd = d; b = i; } }
  return pal[b];
}
function nSpecks(items) {
  const groups = new Map();
  for (const it of items) {
    const key = css(it.c, Math.round(clamp(it.a ?? 1) * 8) / 8);
    let g = groups.get(key); if (!g) groups.set(key, g = []);
    g.push(it);
  }
  noStroke();
  for (const [key, list] of groups) {
    fill(key);
    beginShape(TRIANGLES);
    for (const it of list) {
      const hw = it.w / 2, hh = it.h / 2, c = Math.cos(it.rot || 0), s = Math.sin(it.rot || 0);
      const P = (dx, dy) => vertex(it.x + dx * c - dy * s, it.y + dx * s + dy * c);
      P(-hw, -hh); P(hw, -hh); P(hw, hh);
      P(-hw, -hh); P(hw, hh); P(-hw, hh);
    }
    endShape();
  }
}
// 整幅颗粒
function grain(R, n, col, a, s0 = 1, s1 = 2.5, x0 = 0, y0 = 0, w = WW, h = H) {
  const items = [];
  for (let i = 0; i < n; i++) items.push({ x: x0 + R() * w, y: y0 + R() * h, w: rr(R, s0, s1), h: rr(R, s0, s1), rot: R() * 3.14, c: col, a: rr(R, a * 0.4, a) });
  nSpecks(items);
}
// 随机短划痕
function scratches(R, n, col, a, l0, l1, sw, x0 = 0, y0 = 0, w = WW, h = H) {
  stroke(css(col, a));
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * w, y = y0 + R() * h, an = R() * TAU, l = rr(R, l0, l1);
    strokeWeight(sw * rr(R, 0.5, 1.3));
    line(x, y, x + Math.cos(an) * l, y + Math.sin(an) * l);
  }
}
// 山脊线：x -> y
const ridge = (seed, base, amp, scale, oct = 4) => x => base - amp * fbm(x / scale, seed * 3.7, seed, oct);
const lineOf = (x0, x1, fn, step = 12) => { const pts = []; for (let x = x0; x <= x1; x += step) pts.push([x, fn(x)]); return pts; };
// 不规则团块
function blob(R, cx, cy, r, n = 14, wob = 0.25, squash = 0.8) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + (R() - 0.5) * 2 * wob; pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * squash]); }
  return catmull(pts, true, 4);
}
// 一种颜色的若干深浅变体
function variants(col, n, amt) { const out = []; for (let i = 0; i < n; i++) out.push(shade(col, (i / (n - 1) - 0.5) * 2 * amt)); return out; }
function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
// 镶嵌：把一块区域铺满小方片，mask(cx, cy) 为 true 才铺
function tiles(items, x0, y0, w, h, s, vs, R, mask) {
  let row = 0;
  for (let y = y0; y < y0 + h; y += s, row++) {
    const off = (row % 2) * s * 0.5;
    for (let x = x0 - off; x < x0 + w; x += s) {
      const cx = x + s / 2, cy = y + s / 2;
      if (mask && !mask(cx, cy)) continue;
      const k = 1 - 0.16 - R() * 0.1;
      items.push({ x: cx + (R() - 0.5) * 1.2, y: cy + (R() - 0.5) * 1.2, w: s * k, h: s * k, rot: (R() - 0.5) * 0.16, c: pick(R, vs) });
    }
  }
}
// 把平涂的鹈鹕按格子采样：返回每格的颜色编号（-1 为空）和颜色表
function sampleCells(parts, pal, cs) {
  const gw = Math.ceil(FW / cs), gh = Math.ceil(FH / cs), cols = new Int16Array(gw * gh).fill(-1), table = [], idx = new Map();
  sampleFlat(parts, pal, (x, y, r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    let k = idx.get(key); if (k === undefined) { k = table.length; table.push([r, g, b]); idx.set(key, k); }
    cols[Math.floor(y / cs) * gw + Math.floor(x / cs)] = k;
  });
  return { gw, gh, cs, cols, table, at(x, y) { return (x < 0 || y < 0 || x >= gw || y >= gh) ? -1 : cols[y * gw + x]; } };
}
// 通用笔触画鹈鹕：o.pal 配色，o.fill 要填色的角色，o.outline / o.line 给出笔刷、颜色、粗细
function paintPelican(parts, o) {
  const pal = o.pal || PELICAN_PAL, fs = o.fill || [], fo = o.fillOpt || {}, fop = o.fillOp ?? 255;
  const ol = o.outline || {}, ln = o.line || {};
  // 身体、颈、头、尾合成一个剪影：先把外轮廓一起描粗，再一起填色，轮廓线只留在外侧
  const sil = o.sil || ['tail', 'body', 'neck', 'head'];
  let silDone = false;
  const put = (pts, role) => { if (fs.includes(role) || fs.includes('*')) (o.wash ? bWash : bFill)(pts, pal[role], fop, fo); };
  // 垫底：先用背景色把鹈鹕盖住，免得身后的线条透过来
  const un = o.under, uo = un ? un[1] : 255;
  if (un) for (const p of parts) {
    if (p.t === 'poly') bWash(p.pts, un[0], uo);
    else if (p.t === 'line' || p.t === 'path') { brush.noFill(); brush.set('charcoal', css(un[0]), p.w / 8 * 2.6); brush.spline(p.pts, 0); }
    else if (p.t === 'ring') { brush.noFill(); brush.set('charcoal', css(un[0]), p.w / 8 * 2.6); brush.circle(p.c[0], p.c[1], p.r); }
  }
  for (const p of parts) {
    if (p.t === 'poly' && sil.includes(p.role)) {
      if (!silDone) {
        silDone = true;
        for (const q of parts) if (q.t === 'poly' && sil.includes(q.role)) { const l = ol[q.role] || ol.all; if (l) bStroke(q.pts, l[0], l[1], l[2] * (o.silK ?? 1.7), l[3] ?? 0.4, true); }
        for (const q of parts) if (q.t === 'poly' && sil.includes(q.role)) put(q.pts, q.role);
      }
      continue;
    }
    if (p.t === 'poly') {
      put(p.pts, p.role);
      const q = ol[p.role] || ol.all; if (q) bStroke(p.pts, q[0], q[1], q[2], q[3] ?? 0.4, true);
    } else if (p.t === 'line' || p.t === 'path') {
      const q = ln[p.role] || ln.all; if (q) bStroke(p.pts, q[0], q[1], q[2] * (p.w / 8), q[3] ?? 0);
    } else if (p.t === 'ring') {
      const q = ln[p.role] || ln.all;
      if (q) { brush.noFill(); brush.set(q[0], css(q[1]), q[2] * (p.w / 8)); brush.circle(p.c[0], p.c[1], p.r); }
    } else if (p.t === 'disc') {
      const pts = circlePts(p.c[0], p.c[1], p.r, 14);
      (o.wash ? bWash : bFill)(pts, pal[p.role], fop, fo);
      const q = ol[p.role] || ol.all; if (q) bStroke(pts, q[0], q[1], q[2], q[3] ?? 0.4, true);
    } else if (p.t === 'spokes') {
      const q = ln[p.role] || ln.all;
      if (q) for (let k = 0; k < p.n; k++) { const a = p.a + k * TAU / p.n; bStroke([p.c, [p.c[0] + p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a)]], q[0], q[1], q[2]); }
    }
  }
}
// 描边（原生）：给零件勾线，样式类画法用
function outlineParts(parts, col, sw, roles) {
  for (const p of parts) {
    if (roles && !roles.includes(p.role)) continue;
    if (p.t === 'poly') nPath(p.pts, col, sw, true);
    else if (p.t === 'line' || p.t === 'path') nPath(p.pts, col, sw + (p.w || 0));
    else if (p.t === 'ring') nRing(p.c[0], p.c[1], p.r, col, sw + p.w);
    else if (p.t === 'disc') nRing(p.c[0], p.c[1], p.r, col, sw);
    else if (p.t === 'spokes') for (let k = 0; k < p.n; k++) { const a = p.a + k * TAU / p.n; line(p.c[0], p.c[1], p.c[0] + p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a)); }
  }
}
