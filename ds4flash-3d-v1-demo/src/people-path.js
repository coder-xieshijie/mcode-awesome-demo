// Analytic multi-segment path sampler with holds, yaw blending and timing marks.
export function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
export function sm(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
export function mod(a, n) { return ((a % n) + n) % n; }
export function angLerp(a, b, k) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}

export function makePath(pts) {
  const segs = []; let cur = { x: pts[0].x, y: pts[0].y, z: pts[0].z }; let t = 0; const marks = {};
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (p.hold !== undefined) {
      const seg = { type: 'hold', t0: t, t1: t + p.hold, x: cur.x, y: cur.y, z: cur.z, yaw: p.yaw, explicitYaw: p.yaw !== undefined, label: p.label, mode: 'hold' };
      segs.push(seg); if (p.label) marks[p.label] = { t0: t, t1: t + p.hold }; t += p.hold;
    } else {
      const nx = p.x !== undefined ? p.x : cur.x, ny = p.y !== undefined ? p.y : cur.y, nz = p.z !== undefined ? p.z : cur.z;
      const dx = nx - cur.x, dy = ny - cur.y, dz = nz - cur.z, dist = Math.hypot(dx, dy, dz);
      if (dist < 1e-4) continue;
      const dur = p.dur !== undefined ? p.dur : dist / (p.speed || 1.45);
      const seg = { type: 'move', t0: t, t1: t + dur, dur, x0: cur.x, y0: cur.y, z0: cur.z, x1: nx, y1: ny, z1: nz, mode: p.mode || 'walk', yaw: Math.atan2(dx, dz), label: p.label, speed: dist / dur };
      segs.push(seg); if (p.label) marks[p.label] = { t0: t, t1: t + dur }; t += dur; cur = { x: nx, y: ny, z: nz };
    }
  }
  // Resolve hold yaws
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    if (s.explicitYaw) continue;
    let yw = null;
    for (let j = i + 1; j < segs.length && yw === null; j++) if (segs[j].yaw !== undefined) yw = segs[j].yaw;
    for (let j = i - 1; j >= 0 && yw === null; j--) if (segs[j].yaw !== undefined) yw = segs[j].yaw;
    s.yaw = yw === null ? 0 : yw;
  }
  function raw(u) {
    if (u <= 0) { const s = segs[0]; return s.type === 'move' ? { x: s.x0, y: s.y0, z: s.z0 } : { x: s.x, y: s.y, z: s.z }; }
    const last = segs[segs.length - 1];
    if (u >= t) { return last.type === 'move' ? { x: last.x1, y: last.y1, z: last.z1 } : { x: last.x, y: last.y, z: last.z }; }
    let lo = 0, hi = segs.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (segs[mid].t1 < u) lo = mid + 1; else hi = mid; }
    const s = segs[lo];
    if (s.type === 'hold') return { x: s.x, y: s.y, z: s.z };
    const f = (u - s.t0) / s.dur;
    return { x: s.x0 + (s.x1 - s.x0) * f, y: s.y0 + (s.y1 - s.y0) * f, z: s.z0 + (s.z1 - s.z0) * f };
  }
  function sample(u) {
    const uu = clamp(u, 0, t);
    let lo = 0, hi = segs.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (segs[mid].t1 < uu) lo = mid + 1; else hi = mid; }
    const s = segs[lo], i = lo;
    if (s.type === 'hold') {
      return { x: s.x, y: s.y, z: s.z, yaw: s.yaw, moving: false, mode: 'hold' };
    }
    const f = clamp((uu - s.t0) / s.dur, 0, 1);
    let yaw = s.yaw;
    const prev = segs[i - 1], next = segs[i + 1];
    if (prev) { const k = sm(clamp((uu - s.t0) / .16, 0, 1)); yaw = angLerp(prev.yaw, yaw, k); }
    if (next) { const k = 1 - clamp((s.t1 - uu) / .16, 0, 1); yaw = angLerp(yaw, next.yaw, .9 * sm(k)); }
    return { x: s.x0 + (s.x1 - s.x0) * f, y: s.y0 + (s.y1 - s.y0) * f, z: s.z0 + (s.z1 - s.z0) * f, yaw, moving: s.mode !== 'esc', mode: s.mode };
  }
  return { duration: t, segs, sample, raw, marks };
}

// Build a 48 s back-and-forth stroll with holds at both ends.
export function strollPath({ x0, x1, z, y = .14, speed = 1.42, holdA = 3, holdB = 5, yawA, yawB }) {
  const dist = Math.abs(x1 - x0), dur = dist / speed;
  const extra = 48 - dur * 2; // total hold time to fill 48 s
  const hA = Math.max(.4, extra * (holdA / (holdA + holdB))), hB = Math.max(.4, extra - hA);
  const dir = x1 > x0 ? 1 : -1;
  const yawMove = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  return makePath([
    { x: x0, y, z },
    { hold: hA, yaw: yawA !== undefined ? yawA : yawMove },
    { x: x1, y, z, speed, yaw: yawMove },
    { hold: hB, yaw: yawB !== undefined ? yawB : -yawMove },
    { x: x0, y, z, speed, yaw: -yawMove },
    { hold: .0001, yaw: yawMove },
  ]);
}
