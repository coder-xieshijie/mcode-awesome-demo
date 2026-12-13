/* ---------- 影片引擎：一条连续时间线穿过 20 个画框 ---------- */
const PANEL = 1920;            // 每个时代一张 1920×1080 的画
const SPEED = 640;             // 镜头速度 px/s
const DURATION = 3 * ERAS.length;
const ENDX = (ERAS.length - 1) * PANEL;
const GROUND = 862;            // 自行车接地的屏幕 y
const BIRD_SCALE = 1.12;

function cameraAt(t) {
  const b = ENDX / SPEED, a = b - 3.2;
  if (t <= a) return SPEED * t;
  if (t >= b) return ENDX;
  return SPEED * a + (ENDX - SPEED * a) * easeInOut((t - a) / (b - a));
}
function birdScreenX(t) {
  const a = DURATION - 4.6, b = DURATION - 1.8;
  if (t < a) return 720;
  if (t > b) return 1080;
  return 720 + 360 * easeInOut((t - a) / (b - a));
}
function birdWorldX(t) { return cameraAt(t) + birdScreenX(t); }

const FILM = {
  t: 0, playing: false, hud: true, muted: false,
  panels: [], switches: [], ready: false,
  startedAt: 0,

  async bake(onProgress) {
    const total = ERAS.length;
    for (let i = 0; i < total; i++) {
      const era = ERAS[i];
      if (onProgress) onProgress(i, total, era);
      let brushLayer = null;
      if (era.brush) {
        brushLayer = await BrushLab.paint(era.brush, { scale: era.brushScale ?? 3.4 });
      }
      const c = document.createElement('canvas');
      c.width = PANEL; c.height = H;
      const g = c.getContext('2d');
      g.textBaseline = 'alphabetic';
      era.paint(g, PANEL, H, brushLayer);
      const img = await createImageBitmap(c);
      this.panels.push({ era, img });
    }
    // 计算每次跨框的时刻（与画面使用同一套坐标）
    this.switches = [0];
    let prev = 0;
    for (let t = 0; t <= DURATION; t += 1 / 240) {
      const p = Math.floor(birdWorldX(t) / PANEL);
      if (p !== prev) { this.switches.push(t); prev = p; }
    }
    this.ready = true;
  },

  panelIndexAt(t) { return clamp(Math.floor(birdWorldX(t) / PANEL), 0, ERAS.length - 1); },


  render(ctx, t) {
    this.t = t;
    const cam = cameraAt(t);
    const bx = birdScreenX(t);
    const worldX = cam + bx;
    const cur = clamp(Math.floor(worldX / PANEL), 0, ERAS.length - 1);
    const seam = cur * PANEL;                 // 当前时代左边界
    const nextSeam = (cur + 1) * PANEL;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#08080a';
    ctx.fillRect(0, 0, W, H);

    // 画面板：当前块以及左右相邻块（相机可能同时看到两块）
    for (let i = Math.max(0, cur - 1); i <= Math.min(ERAS.length - 1, cur + 1); i++) {
      const x = i * PANEL - cam;
      if (x > W || x + PANEL < 0) continue;
      const p = this.panels[i];
      if (p) ctx.drawImage(p.img, Math.round(x), 0);
    }

    // 鹈鹕：跨框时按缝切两半，两半各用各自时代的画法
    const half = 520 * BIRD_SCALE;
    const birdL = bx - half, birdR = bx + half;
    const seamScreen = seam - cam, nextScreen = nextSeam - cam;
    const eraNow = ERAS[cur];
    const R = rigFrame(t, { spin: t > DURATION - 2.6 ? Math.max(0, 1 - (t - (DURATION - 2.6)) / .9) : 1, open: eraNow.open ?? 0 });
    const env = { t, cur, R, bx, cam, worldX };

    const drawBird = (era, clipL, clipR) => {
      ctx.save();
      ctx.beginPath(); ctx.rect(clipL, 0, Math.max(0, clipR - clipL), H); ctx.clip();
      ctx.translate(bx - 500 * BIRD_SCALE, GROUND - 660 * BIRD_SCALE);
      ctx.scale(BIRD_SCALE, BIRD_SCALE);
      era.bird(ctx, R, { ...env, era });
      ctx.restore();
    };

    if (birdL < seamScreen && cur > 0) {
      // 后半身在上一幅画里
      drawBird(ERAS[cur - 1], -H, seamScreen);
      drawBird(ERAS[cur], seamScreen, W + H);
    } else if (birdR > nextScreen && cur < ERAS.length - 1) {
      // 前半身已经探进下一幅画
      drawBird(ERAS[cur], -H, nextScreen);
      drawBird(ERAS[cur + 1], nextScreen, W + H);
    } else {
      drawBird(ERAS[cur], -H, W + H);
    }

    // 时代自带的动态效果
    const era = ERAS[cur];
    if (era.live) {
      ctx.save();
      const x0 = cur * PANEL - cam;
      ctx.beginPath(); ctx.rect(x0, 0, PANEL, H); ctx.clip();
      era.live(ctx, t, { cur, era, bx, cam });
      ctx.restore();
    }

    // 全片统一的胶片颗粒与暗角
    const g = era.grain ?? .05;
    if (g > 0) grain(ctx, W, H, g, era.grainColor ?? '#000', .5);
    vignette(ctx, W, H, era.vig ?? .18);

    if (this.hud) this.drawHud(ctx, t, cur, era);
    ctx.restore();
  },

  drawHud(ctx, t, cur, era) {
    const tc = cur === 0 ? -1 : (this.switches[cur] ?? 0);
    const k = clamp((t - tc) / .55, 0, 1);
    const alpha = easeOut(k) * (t > 57.6 ? clamp(1 - (t - 57.6) / .6, 0, 1) : 1);
    if (alpha <= .01) return;
    const fg = era.hud ?? '#f2ece0';
    const x = 64, y = H - 54;

    ctx.save();
    ctx.globalAlpha = alpha;
    const grad = ctx.createLinearGradient(0, H - 190, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(0,0,0,.42)');
    ctx.fillStyle = grad; ctx.fillRect(0, H - 190, W, 190);

    const n = String(cur + 1).padStart(2, '0');
    label(ctx, n + ' / ' + ERAS.length, x, y - 42, { size: 20, font: FONT.mono, color: fg, alpha: .72, letterSpacing: 2 });
    label(ctx, era.title, x, y, { size: 40, font: FONT.serif, color: fg, weight: 600 });
    const tw = measure(ctx, era.title, { size: 40, font: FONT.serif, weight: 600 });
    label(ctx, era.sub, x + tw + 22, y - 4, { size: 19, font: FONT.latin, color: fg, alpha: .66, letterSpacing: .6 });

    // 时间轴
    const tx = 64, tw2 = W - 128, ty = H - 26;
    ctx.fillStyle = fg; ctx.globalAlpha = alpha * .22;
    ctx.fillRect(tx, ty, tw2, 1);
    ctx.globalAlpha = alpha * .85;
    ctx.fillRect(tx, ty - 1, tw2 * clamp(t / DURATION, 0, 1), 2);
    for (let i = 0; i < ERAS.length; i++) {
      const px = tx + tw2 * (i / ERAS.length);
      ctx.globalAlpha = alpha * (i <= cur ? .8 : .3);
      ctx.fillRect(px, ty - 4, 1, 8);
    }
    ctx.restore();
  },
};
