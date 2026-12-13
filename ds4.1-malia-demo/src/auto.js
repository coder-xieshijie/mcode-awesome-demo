/* =====================================================================
   AUTOPILOT — runs the course for the demo capture (also ?auto=1)
   ===================================================================== */
const ROUTE = [
  { x: 1.6, z: 0, run: false, pause: 2.8, lookYaw: 0.32, lookPitch: 0.1 },
  { x: 4.6, z: 0, run: false },
  { x: 6.85, z: 0, stop: true },
  { x: 11.35, z: 0, stop: true },
  { x: 12.35, z: 0, stop: true },
  { x: 16.0, z: 0, run: false },
  { x: 19.4, z: 0, run: true },
  { x: 26.6, z: 0, run: false },
  { x: 31.5, z: 0, run: false, pause: 1.5, lookYaw: -0.3, lookPitch: 0.2 },
  { x: 36.0, z: 0, run: false },
  { x: 39.0, z: 0, run: false },
  { x: 44.0, z: 0, run: true },
  { x: 50.2, z: 0, run: false, act: 'stomp' },
  { x: 57.0, z: 0, run: false, pause: 0.8, lookYaw: 0.1, lookPitch: 0.18 },
  { x: 63.0, z: 0, run: false },
  { x: 69.0, z: 0, run: true },
  { x: 79.0, z: 0, run: false },
  { x: 86.0, z: 0, run: false, pause: 1.2, lookYaw: 0.15, lookPitch: 0.3 },
  { x: 99.0, z: 0, run: false, pause: 1.4, lookYaw: 0.05, lookPitch: 0.5 },
];

function wrapAngle(a) {
  return ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
}

function supportAt(x, z, minY, maxY) {
  let best = null;
  for (const c of colliders) {
    if (x > c.min.x && x < c.max.x && z > c.min.z && z < c.max.z && c.max.y >= minY && c.max.y <= maxY) {
      if (best === null || c.max.y > best) best = c.max.y;
    }
  }
  return best;
}

function probeBox(cx, cz, minY, maxY, half = 0.32) {
  for (const c of colliders) {
    if (
      cx + half > c.min.x && cx - half < c.max.x &&
      cz + half > c.min.z && cz - half < c.max.z &&
      maxY > c.min.y && minY < c.max.y
    ) return c;
  }
  return null;
}

const auto = {
  active: AUTO_MODE,
  ctl: { fwd: 0, side: 0, jump: false, run: false },
  idx: 0,
  mode: 'goto',
  timer: 0,
  jumpHold: 0,
  jumpCd: 0,
  blockedT: 0,
  bumpFired: false,
  stompTarget: null,
  stompJumped: false,
  events: [],

  reset() {
    this.idx = 0;
    this.mode = 'goto';
    this.timer = 0;
    this.jumpHold = 0;
    this.jumpCd = 0;
    this.blockedT = 0;
    this.bumpFired = false;
    this.stompTarget = null;
    this.stompJumped = false;
    this.events.length = 0;
    this.ctl.fwd = 0; this.ctl.side = 0; this.ctl.jump = false; this.ctl.run = false;
  },

  jump(reason = '') {
    if (this.jumpCd > 0) return;
    this.jumpHold = 0.42;
    this.jumpCd = 0.55;
    this.events.push({ t: +game.playTime.toFixed(2), act: 'jump', why: reason, x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2), z: +player.pos.z.toFixed(2) });
  },

  face(x, z, dt, speed = 5.5) {
    const desired = Math.atan2(-(x - player.pos.x), -(z - player.pos.z));
    player.yaw += clamp(wrapAngle(desired - player.yaw), -dt * speed, dt * speed);
  },

  update(dt) {
    if (!this.active) return;
    const c = this.ctl;
    this.jumpCd = Math.max(0, this.jumpCd - dt);
    c.jump = this.jumpHold > 0;
    this.jumpHold = Math.max(0, this.jumpHold - dt);

    if (this.mode === 'bump') {
      this.timer += dt;
      c.fwd = 0; c.side = 0; c.run = false;
      player.yaw += clamp(wrapAngle(-Math.PI / 2 - player.yaw), -dt * 6, dt * 6);
      player.pitch = damp(player.pitch, 0.26, 5, dt);
      if (this.timer > 0.3 && !this.bumpFired && Math.hypot(player.vel.x, player.vel.z) < 1.0) {
        this.bumpFired = true;
        player.vel.x = 0;
        player.vel.z = 0;
        this.jump('bump');
      }
      if (this.timer > 1.25) {
        this.mode = 'goto';
        this.idx++;
        this.bumpFired = false;
      }
      return;
    }

    if (this.mode === 'pause') {
      this.timer += dt;
      c.fwd = 0; c.side = 0; c.run = false;
      const wp = ROUTE[this.idx] || {};
      const base = -Math.PI / 2 + (wp.lookYaw || 0);
      player.yaw = damp(player.yaw, base + Math.sin(this.timer * 0.9) * 0.16, 2.2, dt);
      player.pitch = damp(player.pitch, wp.lookPitch || 0.04, 2.6, dt);
      if (this.timer > (wp.pause || 1)) {
        this.mode = 'goto';
        this.idx++;
      }
      return;
    }

    if (this.mode === 'stomp') {
      this.timer += dt;
      c.fwd = 0; c.side = 0; c.run = false;
      const e = this.stompTarget;
      if (e && e.alive) {
        this.face(e.x, e.z, dt, 7);
        player.pitch = damp(player.pitch, -0.36, 4, dt);
        const dx = e.x - player.pos.x;
        const dz = e.z - player.pos.z;
        const approaching = dx * e.dir < 0;
        if (player.onGround && !this.stompJumped && Math.abs(dx) < 0.9 && Math.abs(dz) < 1.2 && dx > -0.2 && approaching) {
          this.stompJumped = true;
          player.vel.x = 0;
          player.vel.z = 0;
          this.jump('stomp');
        }

      } else if (this.timer > 0.4) {
        this.mode = 'goto';
        this.idx++;
        return;
      }
      if (this.timer > 2.8) {
        this.mode = 'goto';
        this.idx++;
      }
      return;
    }

    const wp = ROUTE[this.idx];
    if (!wp) {
      c.fwd = 1; c.side = 0; c.run = false;
      player.yaw += clamp(wrapAngle(-Math.PI / 2 - player.yaw), -dt * 3, dt * 3);
      player.pitch = damp(player.pitch, 0.14, 2, dt);
      return;
    }

    const dx = wp.x - player.pos.x;
    const dz = wp.z - player.pos.z;
    const dist = Math.hypot(dx, dz);

    const arrived = wp.stop ? dist < 0.45 : (dist < 1.0 || player.pos.x > wp.x + 1.2);
    if (arrived) {
      if (wp.stop) {
        this.mode = 'bump';
        this.timer = 0;
        this.bumpFired = false;
        player.vel.x = 0;
        player.vel.z = 0;
        c.fwd = 0;
        return;
      }
      if (wp.act === 'stomp') {
        this.stompTarget = null;
        let best = 1e9;
        for (const e of enemies) {
          if (!e.alive) continue;
          const d = Math.abs(e.x - player.pos.x) + Math.abs(e.z - player.pos.z);
          if (e.x > player.pos.x - 2 && e.x < player.pos.x + 6 && d < best) { best = d; this.stompTarget = e; }
        }
        this.mode = 'stomp';
        this.timer = 0;
        this.stompJumped = false;
        c.fwd = 0;
        return;
      }
      if (wp.pause) {
        this.mode = 'pause';
        this.timer = 0;
        c.fwd = 0;
        return;
      }
      this.idx++;
      return;
    }

    const desired = Math.atan2(-dx, -dz);
    const diff = wrapAngle(desired - player.yaw);
    player.yaw += clamp(diff, -dt * 5.5, dt * 5.5);
    player.pitch = damp(player.pitch, dist < 3 ? 0.06 : 0.02, 3, dt);

    c.fwd = 1;
    c.side = 0;
    c.run = !!wp.run && Math.abs(diff) < 0.7;

    if (player.onGround) {
      const feet = player.pos.y;
      const z = player.pos.z;
      const pit = supportAt(player.pos.x + 1.05, z, feet - 5, feet + 0.62) === null;
      const wall = probeBox(player.pos.x + 1.85, z, feet + 0.05, feet + 1.25, 0.28);
      const ceiling = probeBox(player.pos.x, z, feet + 1.78, feet + 3.6, 0.3);
      if (pit) this.jump('pit');
      else if (wall && !ceiling) this.jump('wall');

      const speed = Math.hypot(player.vel.x, player.vel.z);
      if (speed < 1.1 && c.fwd > 0.6 && Math.abs(dx) > 2.4) this.blockedT += dt;
      else this.blockedT = 0;
      if (this.blockedT > 0.2) {
        this.jump('blocked');
        this.blockedT = -0.5;
      }

      const nextWp = ROUTE[this.idx];
      const nearStomp = nextWp && nextWp.act === 'stomp' && Math.abs(nextWp.x - player.pos.x) < 6;
      for (const e of enemies) {
        if (!e.alive || nearStomp) continue;
        const ex = e.x - player.pos.x;
        if (ex > 2.3 && ex < 4.4 && Math.abs(e.z - player.pos.z) < 0.95 && this.jumpCd <= 0.12) {
          this.jump('enemy');
          this.events.push({ t: +game.playTime.toFixed(2), act: 'jumpEnemy', ex: +ex.toFixed(2) });
          break;
        }
      }
    }
  },
};
