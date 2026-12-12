// =====================================================================
//  "Gördüklerime İnanmam Gerek" — İhanet (sinematik silüet hikaye)
//  1080x1920. STORY.render(canvas, t): t = klibin başından saniye.
//  Sözler (window.LY) sahnenin içine yazılır: duvar, defter, neon, cam...
// =====================================================================
(function () {
const W = 1080, H = 1920, GY = 1480, DUR = 55;
{ const P = CanvasRenderingContext2D.prototype, arc0 = P.arc, ell0 = P.ellipse;
  P.arc = function (x, y, r, a0, a1, cc) { return arc0.call(this, x, y, Math.abs(r), a0, a1, cc); };
  P.ellipse = function (x, y, rx, ry, ro, a0, a1, cc) { return ell0.call(this, x, y, Math.abs(rx), Math.abs(ry), ro, a0, a1, cc); }; }
const LY = window.LY || { lines: [], words: [] };
const WORDS = LY.words;

function mk(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eOut = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const eIn = x => { x = clamp(x); return x * x * x; };
const lerp = (a, b, k) => a + (b - a) * k;
const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k)));
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function rnd(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SANS = 'Inter, "DejaVu Sans", sans-serif';
const F = {
  spray: '"Sedgwick Ave Display", ' + SANS,
  hand: 'Caveat, ' + SANS,
  sten: '"Saira Stencil One", ' + SANS,
  serif: '"Playfair Display", serif',
  neon: '"Tilt Neon", ' + SANS,
  osw: 'Oswald, ' + SANS,
  type: '"Special Elite", monospace',
};
const TR = s => s.toLocaleUpperCase('tr-TR');

// --------------------------------------------------------------- söz yardımcıları
function lineWords(i) {
  return WORDS.filter(w => w.line === i && !/^\(.*\)$/.test(w.w))
    .map(w => ({ ...w, w: w.w.replace(/["“”]/g, '') }));
}
const LS = i => { const ws = lineWords(i); return ws.length ? ws[0].s : 0; };
// kelimeleri satırlara dizip her kelimeyi kendi çizicisiyle çizer
function words(ctx, lines, t, o, draw) {
  ctx.save(); ctx.font = o.font; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  let all = [];
  for (const i of lines) all = all.concat(lineWords(i).map(w => ({ ...w, w: o.upper ? TR(w.w) : w.w })));
  const rows = []; let cur = [], cw = 0; const sp = ctx.measureText(' ').width;
  for (const w of all) {
    const ww = ctx.measureText(w.w).width;
    const brk = o.breakAt && cur.length && o.breakAt.includes(w.line) && cur[cur.length - 1].line !== w.line;
    if ((cur.length && cw + sp + ww > o.maxW) || brk) { rows.push(cur); cur = []; cw = 0; }
    cw += (cur.length ? sp : 0) + ww; cur.push({ ...w, ww });
  }
  if (cur.length) rows.push(cur);
  let y = o.y; let idx = 0;
  for (const r of rows) {
    const rw = r.reduce((a, w) => a + w.ww, 0) + sp * (r.length - 1);
    let x = o.align === 'left' ? o.x : o.x - rw / 2;
    for (const w of r) {
      const k = clamp((t - w.s + (o.lead ?? 0.04)) / (o.rd ?? 0.22));
      draw(ctx, w.w, x, y, k, idx++, w, w.ww);
      x += w.ww + sp;
    }
    y += o.lh;
  }
  ctx.restore();
  return y;
}
function revealClip(ctx, x, y, w, size, k) { ctx.beginPath(); ctx.rect(x - size * 0.3, y - size * 1.3, (w + size * 0.6) * k, size * 2); ctx.clip(); }

// --------------------------------------------------------------- dokular
const NOISE = (() => { const c = mk(540, 960), x = c.getContext('2d'), d = x.createImageData(540, 960), r = rnd(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - 0.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  x.putImageData(d, 0, 0); return c; })();
const BRICK = (() => {
  const c = mk(), x = c.getContext('2d'), r = rnd(301);
  x.fillStyle = '#1d1a1c'; x.fillRect(0, 0, W, H);
  for (let y = 0, row = 0; y < H; y += 58, row++) for (let bx = (row % 2) * -60; bx < W; bx += 122) {
    const v = 30 + r() * 26; x.fillStyle = `rgb(${v + 8},${v - 2},${v - 4})`; x.fillRect(bx + 3, y + 3, 116, 52);
    if (r() < 0.25) { x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(bx + 3 + r() * 60, y + 3, 30 + r() * 50, 52); }
  }
  x.globalAlpha = 0.25; x.globalCompositeOperation = 'overlay'; x.drawImage(NOISE, 0, 0, W, H);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 26; i++) { const sx = r() * W, sy = r() * H; const g = x.createLinearGradient(sx, sy, sx, sy + 500); g.addColorStop(0, 'rgba(0,0,0,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(sx, sy, 20 + r() * 60, 500); }
  return c;
})();
const WOOD = (() => {
  const c = mk(), x = c.getContext('2d'), r = rnd(311);
  x.fillStyle = '#6a3f22'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(${60 + r() * 40},${30 + r() * 20},${14},0.5)`; x.fillRect(i * 124, 0, 120, H); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(i * 124 + 120, 0, 4, H); }
  for (let i = 0; i < 260; i++) { const lx = r() * W; x.strokeStyle = `rgba(30,14,6,${0.1 + r() * 0.25})`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(lx, 0); x.bezierCurveTo(lx + r() * 20 - 10, H * 0.3, lx + r() * 20 - 10, H * 0.7, lx + r() * 16 - 8, H); x.stroke(); }
  x.globalAlpha = 0.3; x.globalCompositeOperation = 'overlay'; x.drawImage(NOISE, 0, 0, W, H); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  return c;
})();
const FOG = (() => { const c = mk(2400, 900), x = c.getContext('2d'), r = rnd(17); x.filter = 'blur(38px)';
  for (let i = 0; i < 110; i++) { x.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.12})`; x.beginPath(); x.ellipse(r() * 2400, 160 + r() * 580, 140 + r() * 320, 50 + r() * 130, 0, 0, 7); x.fill(); }
  return c; })();
function fog(ctx, t, y, a, speed = 18, h = 900) {
  if (a <= 0.01) return;
  const off = ((t * speed) % 1200 + 1200) % 1200;
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(FOG, -off, y, 2400, h); ctx.drawImage(FOG, 2400 - off, y, 2400, h); ctx.restore();
}

// --------------------------------------------------------------- şehir katmanları (v1/v2'den)
function makeSkyline(seed, base, hmin, hmax, color, winColor, winProb, width, istanbul) {
  const c = mk(width, H), x = c.getContext('2d'), r = rnd(seed);
  if (istanbul) {
    for (const mx of [420, 1350, 2150]) {
      const cy = base - hmin * 0.55;
      x.fillStyle = rgba(color);
      x.beginPath(); x.ellipse(mx, cy, 160, 135, 0, Math.PI, 0); x.fill();
      x.fillRect(mx - 190, cy, 380, H);
      for (const s of [-1, 1]) {
        x.beginPath(); x.ellipse(mx + s * 160, cy + 45, 75, 60, 0, Math.PI, 0); x.fill();
        x.beginPath(); x.ellipse(mx + s * 245, cy + 80, 40, 34, 0, Math.PI, 0); x.fill();
        const m = mx + s * 300;
        x.fillRect(m - 10, cy - 360, 20, H);
        x.beginPath(); x.moveTo(m - 12, cy - 360); x.lineTo(m, cy - 470); x.lineTo(m + 12, cy - 360); x.fill();
        x.fillRect(m - 17, cy - 250, 34, 9); x.fillRect(m - 15, cy - 150, 30, 8);
      }
      x.fillRect(mx - 3, cy - 175, 6, 45);
    }
  }
  let px = -20;
  while (px < width) {
    const bw = 60 + r() * 150, bh = hmin + r() * (hmax - hmin), top = base - bh;
    if (istanbul && r() < 0.45) { px += bw; continue; }
    x.fillStyle = rgba(color);
    x.fillRect(px, top, bw, H - top);
    if (r() < 0.3) x.fillRect(px + bw * 0.2, top - 20 - r() * 40, bw * 0.14, 60);
    if (r() < 0.18) x.fillRect(px + bw * 0.6, top - 90, 4, 90);
    for (let wy = top + 16; wy < base - 14; wy += 30)
      for (let wx = px + 10; wx < px + bw - 16; wx += 24)
        if (r() < winProb) { x.fillStyle = r() < 0.78 ? rgba(winColor, 0.5 + r() * 0.5) : 'rgba(150,190,255,0.5)'; x.fillRect(wx, wy, 11, 16); }
    px += bw + (-8 + r() * 16);
  }
  return c;
}
function makeClouds(seed, color, width = 2600, h = 1000, n = 60) {
  const c = mk(width, h), x = c.getContext('2d'), r = rnd(seed);
  x.filter = 'blur(28px)';
  for (let i = 0; i < n; i++) {
    const cx = r() * width, cy = 120 + r() * (h - 300), rw = 120 + r() * 260, rh = 50 + r() * 90;
    x.fillStyle = rgba(mixc(color, [255, 255, 255], r() * 0.15), 0.25 + r() * 0.5);
    x.beginPath(); x.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); x.fill();
  }
  return c;
}
const FAR = makeSkyline(1, GY - 70, 260, 560, [24, 30, 52], [140, 160, 210], 0.07, 2600, true);
const MID = makeSkyline(2, GY - 25, 200, 700, [12, 15, 28], [255, 200, 130], 0.11, 2600, false);
const NEAR = makeSkyline(3, GY, 140, 460, [5, 6, 11], [255, 210, 140], 0.08, 2600, false);
const CLOUD_D = makeClouds(5, [40, 44, 60]);
const CLOUD_S = makeClouds(6, [70, 74, 90], 2600, 1100, 90);
const TMP = mk(), TX = TMP.getContext('2d');
const DROPS = (() => { const r = rnd(11), a = []; for (let i = 0; i < 1000; i++) a.push([r() * W * 1.6 - W * 0.3, r() * H, 0.5 + r() * 1.0]); return a; })();
const LENS = (() => { const r = rnd(12), a = []; for (let i = 0; i < 40; i++) a.push([r() * W, r() * H, 8 + r() * 26, r()]); return a; })();

function glow(ctx, x, y, r, c, a = 1) {
  if (a <= 0.001 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a)); g.addColorStop(0.25, rgba(c, a * 0.45)); g.addColorStop(1, rgba(c, 0));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
function skyGrad(ctx, top, bot, y0 = 0, y1 = H) {
  const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(top)); g.addColorStop(1, rgba(bot));
  ctx.fillStyle = g; ctx.fillRect(-200, y0, W + 400, y1 - y0);
}
function tile(ctx, img, pan, y = 0, alpha = 1) {
  const w = img.width; let x = -(((pan % w) + w) % w) - 200;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.drawImage(img, x, y); if (x + w < W + 200) ctx.drawImage(img, x + w, y);
  ctx.restore();
}
function stars(ctx, n, a) { const r = rnd(21); ctx.save(); for (let i = 0; i < n; i++) { ctx.fillStyle = `rgba(220,230,255,${a * (0.3 + r() * 0.7)})`; ctx.fillRect(r() * W, r() * 900, 2, 2); } ctx.restore(); }
function moon(ctx, x, y, a = 1) {
  glow(ctx, x, y, 320, [160, 175, 230], 0.5 * a);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#e6e9f5'; ctx.beginPath(); ctx.arc(x, y, 58, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(170,175,200,0.35)'; ctx.beginPath(); ctx.arc(x - 18, y - 10, 14, 0, 7); ctx.arc(x + 20, y + 16, 9, 0, 7); ctx.fill(); ctx.restore();
}
function city(ctx, t, o = {}) {
  const pan = o.pan || 0, storm = o.storm || 0, gy = o.gy || GY;
  const top = mixc([6, 8, 20], [16, 16, 24], storm), bot = mixc([30, 36, 62], [44, 46, 58], storm);
  skyGrad(ctx, o.top || top, o.bot || bot, -200, gy);
  if (!o.noStars) stars(ctx, 140, (1 - storm));
  if (o.moon !== false) moon(ctx, o.moonX || 800, o.moonY || 330, (1 - storm));
  tile(ctx, CLOUD_D, pan * 0.1 + t * 15, 0, 0.5 + storm * 0.5);
  if (storm > 0.01) tile(ctx, CLOUD_S, pan * 0.15 + t * 40, -80, storm);
  if (o.flash) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(190,200,255,${o.flash * 0.5})`; ctx.fillRect(-200, -200, W + 400, gy + 200); ctx.restore(); }
  ctx.save(); ctx.translate(0, gy - GY);
  tile(ctx, FAR, pan * 0.25, 0); tile(ctx, MID, pan * 0.55, 0);
  const fg = ctx.createLinearGradient(0, GY - 420, 0, GY);
  fg.addColorStop(0, rgba(bot, 0)); fg.addColorStop(1, rgba(bot, 0.6));
  ctx.fillStyle = fg; ctx.fillRect(-200, GY - 420, W + 400, 420);
  if (!o.noNear) tile(ctx, NEAR, pan, 0);
  ctx.restore();
  ctx.fillStyle = rgba(o.street || [12, 13, 20]); ctx.fillRect(-200, gy, W + 400, H - gy + 200);
}
function reflect(ctx, gy = GY, a = 0.4, blur = 3) {
  TX.setTransform(1, 0, 0, 1, 0, 0); TX.clearRect(0, 0, W, H); TX.drawImage(ctx.canvas, 0, 0);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(0, gy, W, H - gy); ctx.clip();
  ctx.globalAlpha = a; ctx.filter = `blur(${blur}px)`;
  ctx.translate(0, 2 * gy); ctx.scale(1, -1); ctx.drawImage(TMP, 0, 0);
  ctx.restore();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, gy, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
  ctx.fillStyle = g; ctx.fillRect(0, gy, W, H - gy); ctx.restore();
}
function rain(ctx, t, o = {}) {
  const n = o.n || 520, sl = o.slant ?? 0.15, sp = o.speed || 2500, a = o.alpha ?? 0.35, c = o.color || [185, 200, 235];
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const [x0, y0, z] = DROPS[i];
    const y = (y0 + t * sp * z) % (H + 300) - 150;
    const x = ((x0 + y * sl) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3;
    const len = 44 * z;
    ctx.strokeStyle = rgba(c, a * z); ctx.lineWidth = z > 1.3 ? 3 : z > 0.9 ? 2 : 1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sl * len, y + len); ctx.stroke();
  }
  if (o.splash !== false) {
    const gy = o.gy || GY;
    for (let i = 0; i < 60; i++) {
      const k = ((i * 0.137 + t * 2.3) % 1), sx = (i * 191.7 + Math.floor(t * 2.3 + i * 0.137) * 331) % W, sy = gy + 8 + (i * 53) % (H - gy - 40);
      const rr = 5 + 22 * k;
      ctx.strokeStyle = rgba(c, 0.5 * (1 - k)); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(sx, sy, rr, rr * 0.28, 0, 0, 7); ctx.stroke();
    }
  }
  ctx.restore();
}
function lensDrops(ctx, t, amt = 1) {
  ctx.save();
  for (const [x, y0, r, s] of LENS) {
    const y = (y0 + t * 40 * s * s) % H;
    ctx.globalAlpha = amt * 0.55;
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.6, 'rgba(160,180,220,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function lamp(ctx, x, t, on = 1, gy = GY, warm = [255, 190, 110], o = {}) {
  ctx.fillStyle = '#050508'; ctx.fillRect(x - 8, gy - 660, 16, 660);
  ctx.strokeStyle = '#050508'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(x, gy - 655); ctx.quadraticCurveTo(x + 20, gy - 700, x + 80, gy - 690); ctx.stroke();
  ctx.fillStyle = '#0b0b10'; ctx.beginPath(); ctx.moveTo(x + 50, gy - 695); ctx.lineTo(x + 112, gy - 695); ctx.lineTo(x + 100, gy - 668); ctx.lineTo(x + 62, gy - 668); ctx.fill();
  const f = on * (0.9 + 0.1 * Math.sin(t * 31) * Math.sin(t * 7.3));
  if (f <= 0.02) return;
  cone(ctx, x + 81, gy - 668, 30, 380, gy + 60, warm, 0.26 * f, t);
  glow(ctx, x + 81, gy - 668, 380, warm, 0.5 * f); glow(ctx, x + 81, gy - 668, 60, [255, 240, 210], 0.9 * f);
  glow(ctx, x + 81, gy + 40, 260, warm, 0.18 * f);
}
// hacimli ışık konisi + içinde süzülen toz/yağmur
function cone(ctx, x, y, w0, w1, y1, col, a, t, dust = 40) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createLinearGradient(0, y, 0, y1); cg.addColorStop(0, rgba(col, a)); cg.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = cg; ctx.filter = 'blur(14px)';
  ctx.beginPath(); ctx.moveTo(x - w0 / 2, y); ctx.lineTo(x + w0 / 2, y); ctx.lineTo(x + w1, y1); ctx.lineTo(x - w1, y1); ctx.fill();
  ctx.filter = 'none';
  const r = rnd(Math.floor(x + y));
  for (let i = 0; i < dust; i++) {
    const k = r(), yy = y + ((r() * (y1 - y) + t * (40 + 60 * r())) % (y1 - y)), half = lerp(w0 / 2, w1, (yy - y) / (y1 - y));
    const xx = x + (k * 2 - 1) * half * 0.9 + Math.sin(t * 0.7 + i) * 6;
    ctx.fillStyle = rgba(col, a * 2.2 * (1 - (yy - y) / (y1 - y)));
    ctx.fillRect(xx, yy, 2, 2);
  }
  ctx.restore();
}
function lightning(ctx, seed, a, x0 = 540) {
  if (a < 0.05) return;
  const r = rnd(seed); let x = x0 + (r() - 0.5) * 500, y = -20; const pts = [[x, y]];
  while (y < 1000) { x += (r() - 0.5) * 140; y += 50 + r() * 90; pts.push([x, y]); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round';
  for (const [lw, al, bl] of [[26, 0.25, 40], [10, 0.6, 14], [4, 1, 0]]) {
    ctx.strokeStyle = `rgba(215,225,255,${al * a})`; ctx.lineWidth = lw; ctx.shadowColor = 'rgba(160,180,255,1)'; ctx.shadowBlur = bl;
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke();
  }
  ctx.restore();
}
function bokeh(ctx, t, seed, n, cols, a = 0.4, rmin = 20, rmax = 90) {
  const r = rnd(seed);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = r() * W + Math.sin(t * 0.2 + i) * 20, y = r() * H, rr = rmin + r() * (rmax - rmin), c = cols[Math.floor(r() * cols.length)], al = a * (0.4 + r() * 0.6) * (0.8 + 0.2 * Math.sin(t * 1.3 + i));
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, rgba(c, al)); g.addColorStop(0.7, rgba(c, al * 0.7)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rr, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function sparkles(ctx, t, seed, n, col, a, area = [0, 0, W, H], drift = 12) {
  const r = rnd(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = area[0] + ((r() * area[2] + t * drift * (r() - 0.4)) % area[2] + area[2]) % area[2], y = area[1] + ((r() * area[3] - t * drift * r()) % area[3] + area[3]) % area[3];
    ctx.fillStyle = rgba(col, a * (0.3 + 0.7 * r()) * (0.6 + 0.4 * Math.sin(t * 3 + i))); ctx.beginPath(); ctx.arc(x, y, 1 + r() * 2.5, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// --------------------------------------------------------------- karakterler
const SKIN = [196, 146, 108];
function figure(ctx, o) {
  const s = o.h, f = o.facing || 1, type = o.type || 'A', col = o.color || '#05050a';
  const ph = o.phase || 0, gait = o.gait || 'stand';
  const amp = gait === 'walk' ? 0.42 : gait === 'run' ? 0.78 : 0;
  const lean = (o.lean || 0) + (gait === 'run' ? 0.14 : 0);
  const L1 = 0.25 * s, L2 = 0.25 * s, A1 = 0.17 * s, A2 = 0.16 * s, LT = 0.35 * s;
  const wide = type === 'B' ? 1.5 : 1;
  if (type === 'K') o = { ...o, coat: o.coat || '#2f5a9a' };
  const legs = [];
  for (const p of [ph, ph + Math.PI]) {
    let th, th2;
    if (gait === 'kneel') { th = p === ph ? 1.45 : -0.1; th2 = p === ph ? 0 : -1.55; }
    else if (gait === 'sit') { th = 1.45; th2 = 0.05; }
    else {
      th = amp * Math.sin(p);
      const kn = gait === 'stand' ? 0.04 : gait === 'run' ? 0.2 + 1.5 * Math.max(0, Math.sin(p - 1.2)) : 0.08 + 0.6 * Math.max(0, Math.sin(p - 1.4));
      th2 = th - kn;
    }
    if (o.legs) [th, th2] = o.legs[legs.length];
    const k = [Math.sin(th) * L1, Math.cos(th) * L1];
    const ft = [k[0] + Math.sin(th2) * L2, k[1] + Math.cos(th2) * L2];
    legs.push([k, ft]);
  }
  let low = 0; for (const [k, ft] of legs) low = Math.max(low, k[1], ft[1]);
  if (gait === 'sit') low = (o.seat || 0.27) * s + L1 * Math.cos(1.45);
  const bob = gait === 'run' ? Math.abs(Math.sin(ph)) * 0.04 * s : 0;
  const hip = [0, -low - bob];
  const P = (x, y) => [o.x + x * f, o.y + y];
  const neck = [hip[0] + Math.sin(lean) * LT, hip[1] - Math.cos(lean) * LT];
  const headR = (type === 'D' || type === 'K' ? 0.085 : 0.068) * s;
  const ht = o.headTilt || 0;
  const head = [neck[0] + Math.sin(lean + ht) * headR * 1.25, neck[1] - Math.cos(lean + ht) * headR * 1.25];
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (pts, w, c = col) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.stroke(); };
  const lw = (type === 'D' || type === 'K' ? 0.075 : 0.062) * s * (type === 'B' ? 1.3 : 1);
  legs.forEach(([k, ft]) => limb([hip, [hip[0] + k[0], hip[1] + k[1]], [hip[0] + ft[0], hip[1] + ft[1]]], lw, type === 'D' ? '#1a0d10' : col));
  legs.forEach(([k, ft]) => { const q = P(hip[0] + ft[0] + 0.03 * s, hip[1] + ft[1]); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(q[0], q[1] - lw * 0.2, lw * 1.0, lw * 0.5, 0, 0, 7); ctx.fill(); });
  const tw = 0.085 * s * wide, sw = Math.sin(ph) * amp * 0.06 * s;
  let bodyCol = col;
  if (type === 'D' || type === 'K') bodyCol = o.coat || '#b3202c';
  if (type === 'M') bodyCol = o.coat || col;
  ctx.fillStyle = bodyCol;
  const hemD = type === 'W' ? 0.24 : type === 'D' ? 0.17 : type === 'B' ? 0.2 : 0.21;
  const hemW = type === 'W' ? 1.75 : type === 'D' ? 1.6 : 1.4;
  const hemY = hip[1] + hemD * s * (gait === 'sit' || gait === 'kneel' ? 0.5 : 1);
  ctx.beginPath();
  ctx.moveTo(...P(neck[0] - tw, neck[1] + 0.01 * s)); ctx.lineTo(...P(neck[0] + tw, neck[1] + 0.01 * s));
  ctx.quadraticCurveTo(...P(hip[0] + tw * 1.25, hip[1] - 0.12 * s), ...P(hip[0] + tw * hemW + sw, hemY));
  ctx.lineTo(...P(hip[0] - tw * hemW - sw, hemY));
  ctx.quadraticCurveTo(...P(hip[0] - tw * 1.25, hip[1] - 0.12 * s), ...P(neck[0] - tw, neck[1] + 0.01 * s));
  ctx.fill();
  const sh = [neck[0], neck[1] + 0.04 * s];
  const arms = o.arms || [0, 1].map(i => {
    const sg = i ? -1 : 1;
    if (gait === 'run') { const a = -0.95 * Math.sin(ph) * sg; return [a, a + 1.7]; }
    const a = -amp * 0.85 * Math.sin(ph) * sg; return [a, a + 0.25];
  });
  const handsOut = [];
  arms.forEach(([a1, a2], i) => {
    const e = [sh[0] + Math.sin(a1) * A1, sh[1] + Math.cos(a1) * A1];
    const hnd = [e[0] + Math.sin(a2) * A2, e[1] + Math.cos(a2) * A2];
    limb([sh, e, hnd], lw * 0.85, bodyCol);
    const q = P(...hnd); ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(q[0], q[1], lw * 0.55, 0, 7); ctx.fill();
    handsOut.push(q);
  });
  const hc = P(...head);
  ctx.fillStyle = col;
  if (type === 'W') {
    ctx.beginPath(); ctx.moveTo(hc[0] - headR * 1.05 * f, hc[1]); ctx.quadraticCurveTo(hc[0] - headR * 1.6 * f, hc[1] + headR * 2.5, hc[0] - headR * 0.2 * f, hc[1] + headR * 3.1); ctx.lineTo(hc[0] + headR * 0.4 * f, hc[1]); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(hc[0], hc[1], headR, 0, 7); ctx.fill();
  // burun: profil hissi
  if (type !== 'D') { ctx.beginPath(); ctx.moveTo(hc[0] + f * headR * 0.85, hc[1] - headR * 0.2); ctx.lineTo(hc[0] + f * headR * 1.22, hc[1] + headR * 0.22); ctx.lineTo(hc[0] + f * headR * 0.8, hc[1] + headR * 0.35); ctx.fill(); }
  if (type === 'D') {
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(hc[0], hc[1] - headR * 0.1, headR * 1.12, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(hc[0], hc[1] + headR * 0.2); ctx.fill();
  }
  if (type === 'H' && o.hood !== false) {
    ctx.fillStyle = bodyCol; ctx.beginPath(); ctx.arc(hc[0] - f * headR * 0.18, hc[1] - headR * 0.08, headR * 1.32, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hc[0] - f * headR * 1.2, hc[1] + headR * 0.4); ctx.lineTo(hc[0] - f * headR * 0.2, hc[1] + headR * 1.9); ctx.lineTo(hc[0] + f * headR * 0.6, hc[1] + headR * 1.1); ctx.fill();
    ctx.strokeStyle = 'rgba(230,225,215,0.85)'; ctx.lineWidth = Math.max(2, s * 0.005);
    ctx.beginPath(); ctx.moveTo(hc[0] + f * headR * 0.5, hc[1] + headR * 1.0); ctx.lineTo(hc[0] + f * headR * 0.55, hc[1] + headR * 2.1); ctx.moveTo(hc[0] + f * headR * 0.2, hc[1] + headR * 1.1); ctx.lineTo(hc[0] + f * headR * 0.22, hc[1] + headR * 2.2); ctx.stroke();
  }
  if ((type === 'F' && o.hat !== false) || type === 'B') {
    ctx.fillStyle = col; const hw = headR * (type === 'B' ? 1.9 : 1.7);
    ctx.beginPath(); ctx.ellipse(hc[0], hc[1] - headR * 0.55, hw, headR * 0.22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hc[0] - headR * 0.95, hc[1] - headR * 0.5); ctx.lineTo(hc[0] - headR * 0.8, hc[1] - headR * 1.55);
    ctx.quadraticCurveTo(hc[0], hc[1] - headR * 1.35, hc[0] + headR * 0.8, hc[1] - headR * 1.55); ctx.lineTo(hc[0] + headR * 0.95, hc[1] - headR * 0.5); ctx.fill();
  }
  if (type === 'A') {
    if (o.cap !== false) { // kasket (külah)
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.ellipse(hc[0] - f * headR * 0.05, hc[1] - headR * 0.45, headR * 1.12, headR * 0.62, -f * 0.12, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hc[0] + f * headR * 0.95, hc[1] - headR * 0.42, headR * 0.62, headR * 0.15, f * 0.12, 0, 7); ctx.fill();
    }
    ctx.fillStyle = 'rgb(176,122,30)';
    const nk = P(neck[0], neck[1] + 0.01 * s); ctx.beginPath(); ctx.ellipse(nk[0], nk[1], tw * 1.05, 0.03 * s, 0, 0, 7); ctx.fill();
    const tt = o.t || 0, wv = Math.sin(tt * 9) * 0.03 * s, fl = (gait === 'run' ? 1.6 : gait === 'walk' ? 1 : 0.4) * (o.wind || 1);
    ctx.beginPath(); ctx.moveTo(nk[0] - f * tw * 0.4, nk[1]);
    ctx.quadraticCurveTo(nk[0] - f * 0.12 * s * fl, nk[1] + 0.03 * s + wv, nk[0] - f * 0.22 * s * fl, nk[1] + 0.1 * s - 0.04 * s * fl + wv);
    ctx.lineTo(nk[0] - f * 0.2 * s * fl, nk[1] + 0.14 * s - 0.04 * s * fl + wv); ctx.quadraticCurveTo(nk[0] - f * 0.08 * s, nk[1] + 0.08 * s, nk[0] + f * tw * 0.2, nk[1] + 0.03 * s); ctx.fill();
  }
  if (type === 'B') {
    const m = [hc[0] + f * headR * 0.9, hc[1] + headR * 0.4];
    ctx.strokeStyle = '#3a2416'; ctx.lineWidth = Math.max(3, s * 0.012); ctx.beginPath(); ctx.moveTo(...m); ctx.lineTo(m[0] + f * s * 0.06, m[1] - s * 0.008); ctx.stroke();
    if (o.cigar !== false) glow(ctx, m[0] + f * s * 0.064, m[1] - s * 0.008, s * 0.07, [255, 110, 40], 0.9 * (0.7 + 0.3 * Math.sin((o.t || 0) * 5)));
  }
  ctx.restore();
  return { head: hc, hands: handsOut, headR };
}
// figürü ayrı tuvalde çizip kenar ışığı, yer gölgesi ve derinlik bulanıklığı ekler
const FC = mk(), FX = FC.getContext('2d'), RC = mk(), RX = RC.getContext('2d');
function actor(ctx, o, fx = {}) {
  FX.setTransform(1, 0, 0, 1, 0, 0); FX.clearRect(0, 0, W, H);
  if (fx.pre) fx.pre(FX);
  const info = figure(FX, o);
  if (fx.post) fx.post(FX, info);
  FX.setTransform(1, 0, 0, 1, 0, 0);
  if (fx.shadow) {
    const s = fx.shadow, gy = s.gy ?? o.y, k = s.skew ?? -0.9, sy = s.sy ?? -0.3;
    ctx.save(); ctx.globalAlpha = s.a ?? 0.5; ctx.filter = `brightness(0) blur(${s.blur ?? 8}px)`;
    ctx.transform(1, 0, k, sy, -k * gy, gy - sy * gy); ctx.drawImage(FC, 0, 0); ctx.restore();
  }
  ctx.save(); if (fx.blur) ctx.filter = `blur(${fx.blur}px)`; if (fx.alpha != null) ctx.globalAlpha = fx.alpha; ctx.drawImage(FC, 0, 0); ctx.restore();
  if (fx.rim) {
    const [lx, ly] = fx.light || [1, -0.3], w = fx.rimW || 5;
    RX.globalCompositeOperation = 'source-over'; RX.clearRect(0, 0, W, H); RX.drawImage(FC, 0, 0);
    RX.globalCompositeOperation = 'source-in'; RX.fillStyle = rgba(fx.rim, 1); RX.fillRect(0, 0, W, H);
    RX.globalCompositeOperation = 'destination-out'; RX.drawImage(FC, -lx * w, -ly * w); RX.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (fx.rimA ?? 1) * (fx.alpha ?? 1);
    ctx.filter = `blur(${1 + (fx.blur || 0)}px)`; ctx.drawImage(RC, 0, 0);
    ctx.globalAlpha *= 0.6; ctx.filter = 'blur(12px)'; ctx.drawImage(RC, 0, 0); ctx.restore();
  }
  return info;
}
function hand(ctx, x, y, sc, ang, sleeve, skin, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sc, sc);
  ctx.fillStyle = sleeve; ctx.beginPath(); ctx.roundRect(-900, -105, 740, 210, 30); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(-900, -105, 740, 40);
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(-185, -108, 26, 216);
  const dark = mixc(skin, [60, 30, 20], 0.35), lite = mixc(skin, [255, 230, 200], 0.25);
  const pg = ctx.createRadialGradient(-10, -30, 10, 0, 0, 170); pg.addColorStop(0, rgba(lite)); pg.addColorStop(1, rgba(dark));
  ctx.fillStyle = pg; ctx.strokeStyle = 'rgba(40,20,10,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-190, -70, 120, 140, 40); ctx.fill();
  const curl = o.curl || 0, fl = [118, 138, 130, 100];
  for (let i = 0; i < 4; i++) {
    const fy = -72 + i * 49, L = fl[i] * (1 - curl * 0.6);
    ctx.save(); ctx.translate(100, fy); ctx.rotate((i - 1.5) * 0.06 + curl * 0.5);
    const fg = ctx.createLinearGradient(0, -22, 0, 22); fg.addColorStop(0, rgba(lite)); fg.addColorStop(1, rgba(dark));
    ctx.fillStyle = fg; ctx.beginPath(); ctx.roundRect(0, -22, L + 20, 44, 22); ctx.fill(); ctx.stroke();
    if (o.old) { ctx.strokeStyle = 'rgba(60,30,20,0.35)'; ctx.lineWidth = 2; for (const kx of [0.3, 0.6]) { ctx.beginPath(); ctx.moveTo(L * kx, -14); ctx.quadraticCurveTo(L * kx + 6, 0, L * kx, 14); ctx.stroke(); } }
    ctx.restore();
  }
  ctx.fillStyle = pg; ctx.strokeStyle = 'rgba(40,20,10,0.35)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(10, 0, 140, 112, 0, 0, 7); ctx.fill(); ctx.stroke();
  if (o.old) { ctx.strokeStyle = 'rgba(70,40,30,0.3)'; ctx.lineWidth = 3; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 30, -60); ctx.bezierCurveTo(-40 + i * 30, -10, -70 + i * 30, 20, -40 + i * 30, 70); ctx.stroke(); } }
  ctx.save(); ctx.translate(20, o.palmUp ? 95 : -95); ctx.rotate(o.palmUp ? 0.55 : -0.55);
  ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(0, -24, 125, 48, 24); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
}
function flyBird(ctx, x, y, s, flap, col) {
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = s * 0.14; ctx.lineCap = 'round';
  const wy = Math.sin(flap) * s * 0.8;
  ctx.beginPath(); ctx.moveTo(-s * 1.2, -wy); ctx.quadraticCurveTo(-s * 0.5, -wy * 0.3 - s * 0.3, 0, 0); ctx.quadraticCurveTo(s * 0.5, -wy * 0.3 - s * 0.3, s * 1.2, -wy); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, s * 0.05, s * 0.32, s * 0.18, 0, 0, 7); ctx.fill();
  ctx.restore();
}
function train(ctx, x, gy, t, o = {}) {
  const ch = 330, top = gy - ch - 40;
  for (let c = 0; c < 5; c++) {
    const cx = x - c * 760 - 740;
    if (cx > W + 100 || cx + 740 < -100) continue;
    ctx.fillStyle = '#1b1f2a'; ctx.beginPath(); ctx.roundRect(cx, top, 740, ch, c === 0 ? [10, 90, 10, 10] : 10); ctx.fill();
    ctx.fillStyle = '#0d1016'; ctx.fillRect(cx, top + ch - 50, 740, 50);
    ctx.fillStyle = '#8a1e22'; ctx.fillRect(cx, top + 30, 740, 12);
    for (let wdw = 0; wdw < 5; wdw++) {
      const wx = cx + 40 + wdw * 130;
      ctx.fillStyle = o.lit === false ? '#202533' : 'rgb(255,214,150)';
      ctx.beginPath(); ctx.roundRect(wx, top + 70, 100, 120, 12); ctx.fill();
      if (o.lit !== false) glow(ctx, wx + 50, top + 130, 120, [255, 190, 110], 0.18);
    }
    if (o.door !== undefined && c === 1) {
      const dx = cx + 320; ctx.fillStyle = rgba(mixc([30, 34, 46], [255, 220, 160], o.door)); ctx.fillRect(dx, top + 60, 110, ch - 60);
      if (o.door > 0) glow(ctx, dx + 55, top + 200, 300, [255, 200, 130], 0.6 * o.door);
    }
    for (const wx of [80, 200, 540, 660]) { ctx.fillStyle = '#07080b'; ctx.beginPath(); ctx.arc(cx + wx, gy - 20, 34, 0, 7); ctx.fill(); }
  }
  if (o.head !== false) { glow(ctx, x - 30, top + 220, 520, [255, 240, 210], 0.75); glow(ctx, x - 30, top + 220, 70, [255, 255, 255], 1); }
}

// --------------------------------------------------------------- yazı stilleri
function drips(ctx, x, y, w, size, seed, grow, col, n = 3) {
  const r = rnd(seed); ctx.save(); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const dx = x + r() * w, L = clamp(grow) * (size * (0.4 + r() * 1.1)), dw = 2 + r() * size * 0.05;
    ctx.fillRect(dx, y - size * 0.1, dw, L); ctx.beginPath(); ctx.arc(dx + dw / 2, y - size * 0.1 + L, dw * 0.9, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function sprayWord(ctx, s, x, y, k, w, size, col, seed, t, ws) {
  if (k <= 0) return;
  ctx.save(); revealClip(ctx, x, y, w, size, eOut(k));
  ctx.fillStyle = col; ctx.shadowColor = col; ctx.shadowBlur = size * 0.25; ctx.globalAlpha = 0.95;
  ctx.fillText(s, x, y); ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.fillText(s, x, y);
  ctx.restore();
  drips(ctx, x, y, w, size, seed, (t - ws - 0.15) * 1.6, col, 2 + (seed % 3));
}
function neonWord(ctx, s, x, y, k, w, size, col, t, idx) {
  ctx.save();
  ctx.fillStyle = 'rgba(40,40,50,0.55)'; ctx.fillText(s, x, y); // sönük tüp
  let on = k <= 0 ? 0 : k < 1 ? (Math.sin(t * 90 + idx * 7) > -0.2 ? 1 : 0.15) : 1;
  on *= 0.93 + 0.07 * Math.sin(t * 50 + idx);
  if (on > 0.02) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.shadowColor = rgba(col, 1); ctx.shadowBlur = size * 0.6; ctx.fillStyle = rgba(col, 0.75 * on); ctx.fillText(s, x, y);
    ctx.shadowBlur = size * 0.2; ctx.fillStyle = rgba(mixc(col, [255, 255, 255], 0.7), on); ctx.fillText(s, x, y);
  }
  ctx.restore();
  if (on > 0.02) glow(ctx, x + w / 2, y - size * 0.35, w * 0.8, col, 0.12 * on);
}

const T = i => LS(i);
let SCENES = [];
// =============================================================== SAHNELER — Maskeli Balo
// Sahte dostlar: tiyatro sahnesi, kırmızı kadife, altın, maskeler.
const GOLD = [236, 186, 90], SPOT = [255, 226, 180], VEL = [150, 14, 34];
function curtains(ctx, t, open = 1, top = -100) {
  // arka plan kadife
  for (const side of [-1, 1]) {
    const w = lerp(560, 260, open);
    for (let i = 0; i < 7; i++) {
      const x0 = side < 0 ? i * w / 7 : W - (i + 1) * w / 7, fw = w / 7, sway = Math.sin(t * 0.8 + i) * 4;
      const g = ctx.createLinearGradient(x0, 0, x0 + fw, 0);
      g.addColorStop(0, 'rgb(70,4,14)'); g.addColorStop(0.5, rgba(VEL)); g.addColorStop(1, 'rgb(60,4,12)');
      ctx.fillStyle = g; ctx.fillRect(x0 + sway, top, fw + 2, H - top);
    }
  }
  // üst saçak
  ctx.fillStyle = 'rgb(110,8,24)'; ctx.fillRect(-200, top, W + 400, 300 - top);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = 'rgb(130,10,28)'; ctx.beginPath(); ctx.ellipse(i * 100 + 40, 300, 60, 60, 0, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = rgba(GOLD, 0.9); ctx.fillRect(-200, 290, W + 400, 8);
}
function stageFloor(ctx, y = GY) {
  const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#3a2016'); g.addColorStop(1, '#120806');
  ctx.fillStyle = g; ctx.fillRect(-200, y, W + 400, H - y + 200);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.moveTo(540 + (i - 7) * 60, y); ctx.lineTo(540 + (i - 7) * 220, H + 200); ctx.stroke(); }
}
function spot(ctx, x, y1, w1, t, a = 1, col = SPOT) { cone(ctx, x, -60, 60, w1, y1, col, 0.28 * a, t, 50); glow(ctx, x, y1 - 40, w1 * 1.1, col, 0.22 * a); }
// Venedik maskesi
function mask(ctx, x, y, s, ang = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s * (o.flip || 1), s);
  if (o.feather) { for (let i = 0; i < 5; i++) { ctx.save(); ctx.rotate(-0.9 + i * 0.22); ctx.fillStyle = o.feather; ctx.beginPath(); ctx.ellipse(0, -95, 12, 60, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  const g = ctx.createLinearGradient(0, -40, 0, 40); g.addColorStop(0, o.col || '#f6f1e8'); g.addColorStop(1, o.col2 || '#cfc4b0');
  ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-80, -10);
  ctx.bezierCurveTo(-80, -50, -20, -48, 0, -30); ctx.bezierCurveTo(20, -48, 80, -50, 80, -10);
  ctx.bezierCurveTo(78, 25, 30, 38, 12, 18); ctx.lineTo(0, 30); ctx.lineTo(-12, 18); ctx.bezierCurveTo(-30, 38, -78, 25, -80, -10); ctx.fill();
  ctx.strokeStyle = rgba(GOLD); ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = o.eye ? rgba(o.eye) : '#050304';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 36, -8, 20, 11, sx * 0.25, 0, 7); ctx.fill(); }
  if (o.eye) { glow(ctx, -36, -8, 40, o.eye, 0.8); glow(ctx, 36, -8, 40, o.eye, 0.8); }
  ctx.strokeStyle = rgba(GOLD, 0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-60, -30); ctx.quadraticCurveTo(-40, -42, -22, -30); ctx.moveTo(60, -30); ctx.quadraticCurveTo(40, -42, 22, -30); ctx.stroke();
  ctx.restore();
}
const maskOn = (o = {}) => (X, info) => { const [hx, hy] = info.head, r = info.headR; mask(X, hx + (o.f || 1) * r * 0.35, hy - r * 0.05, r / 62, 0, { flip: o.f || 1, ...o }); };
function marquee(ctx, t, x, y, w, h) {
  ctx.fillStyle = '#140608'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = rgba(GOLD); ctx.lineWidth = 6; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
  const n = Math.floor((w + h) * 2 / 46);
  for (let i = 0; i < n; i++) {
    const p = i / n * (2 * w + 2 * h); let bx, by;
    if (p < w) { bx = x + p; by = y; } else if (p < w + h) { bx = x + w; by = y + p - w; } else if (p < 2 * w + h) { bx = x + w - (p - w - h); by = y + h; } else { bx = x; by = y + h - (p - 2 * w - h); }
    const on = (i + Math.floor(t * 8)) % 3 !== 0;
    ctx.fillStyle = on ? '#fff2c8' : '#6a5030'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, 7); ctx.fill();
    if (on) glow(ctx, bx, by, 24, [255, 210, 130], 0.5);
  }
}
const goldText = (sz) => (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.translate(0, (1 - ease(k)) * 14);
  const g = c.createLinearGradient(0, y - sz * 0.8, 0, y + sz * 0.1); g.addColorStop(0, '#fff0bf'); g.addColorStop(0.5, '#e3b45a'); g.addColorStop(1, '#a8701e');
  c.fillStyle = g; c.shadowColor = 'rgba(255,180,80,0.6)'; c.shadowBlur = 18; c.fillText(s, x, y); c.restore(); };
const whiteText = (col = '#fbf4ea', glowc = 'rgba(0,0,0,0.85)') => (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = col; c.shadowColor = glowc; c.shadowBlur = 18; c.fillText(s, x, y); c.restore(); };

// 0 — "Adı anıldığında işte dostum, dedim / Adım anıldığında tanımam, dedi": sahnede el uzatır, dost döner
function m_stage(ctx, t, lt, len) {
  ctx.fillStyle = '#0c0406'; ctx.fillRect(0, 0, W, H);
  curtains(ctx, t, 1);
  marquee(ctx, t, 120, 340, 840, 380);
  const ny = words(ctx, [0], t, { font: `400 62px ${F.neon}`, x: 540, y: 440, maxW: 760, lh: 70, lead: 0.05, rd: 0.12 }, (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 70, [255, 220, 150], t, i));
  words(ctx, [1], t, { font: `400 62px ${F.neon}`, x: 540, y: ny + 14, maxW: 760, lh: 70, lead: 0.05, rd: 0.12 }, (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 62, [255, 90, 90], t, i + 6));
  stageFloor(ctx);
  spot(ctx, 540, GY + 80, 520, t);
  const L1 = LS(1), turn = t > L1 + 0.3;
  actor(ctx, { type: 'F', x: 380, y: GY + 40, h: 520, facing: 1, hat: false, t, arms: [[lerp(0.2, 1.45, ease(lt / 0.6)), 1.55], [0.1, 0.2]] }, { rim: SPOT, light: [0, -1], rimW: 6, shadow: { skew: -0.3, sy: -0.2, a: 0.5 } });
  actor(ctx, { type: 'F', x: 700, y: GY + 40, h: 540, facing: turn ? 1 : -1, t, gait: turn && t > L1 + 0.9 ? 'walk' : 'stand', phase: t * 5, arms: [[0.1, 0.2], [0.05, 0.1]] }, { rim: SPOT, light: [0, -1], rimW: 6, shadow: { skew: 0.3, sy: -0.2, a: 0.5 } });
}
// 1 — "Taktı maskesini yüzünü çevirdi": yakın plan, maske yüze iner
function m_mask(ctx, t, lt, len) {
  ctx.fillStyle = '#0a0305'; ctx.fillRect(0, 0, W, H);
  curtains(ctx, t, 0.6);
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, W, H);
  spot(ctx, 600, 1700, 700, t, 0.8);
  words(ctx, [2], t, { font: `700 90px ${F.serif}`, x: 540, y: 440, maxW: 780, lh: 100, lead: 0.05, rd: 0.2 }, goldText(90));
  const put = ease(lt / 1.0), tn = ease((lt - 1.1) / 0.4);
  actor(ctx, { type: 'F', x: 600, y: 2380, h: 1700, facing: tn > 0.5 ? 1 : -1, t, arms: [[0, 0], [0, 0]] },
    { post: (X, info) => { const [hx, hy] = info.head, r = info.headR, f = tn > 0.5 ? 1 : -1; mask(X, lerp(hx - 260, hx + f * r * 0.35, put), lerp(hy + 260, hy - r * 0.05, put), r / 62, lerp(-0.6, 0, put), { flip: f }); }, rim: SPOT, light: [0.3, -1], rimW: 9 });
}
// 2 — "Ve sildi kalıcı tüm izleri": sahne tozunda yazılar ve ayak izleri silinir
function m_erase(ctx, t, lt, len) {
  ctx.fillStyle = '#0a0305'; ctx.fillRect(0, 0, W, H);
  // yukarıdan bakış: sahne tahtası
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.05);
  ctx.fillStyle = '#3a2216'; ctx.fillRect(-700, -1100, 1400, 2200);
  for (let i = -8; i < 8; i++) { ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.18)' : 'rgba(255,200,150,0.04)'; ctx.fillRect(i * 90, -1100, 88, 2200); }
  // ayak izleri tozda
  const L3 = LS(3);
  for (let i = 0; i < 8; i++) { const px = (i % 2 ? 50 : -50), py = 900 - i * 170, gone = clamp((t - L3 - 0.2 - (7 - i) * 0.08) / 0.2); ctx.fillStyle = `rgba(230,210,180,${0.35 * (1 - gone)})`; ctx.beginPath(); ctx.ellipse(px, py, 24, 50, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  spot(ctx, 540, 1700, 600, t, 0.9);
  // tebeşir yazı yazılır ve sağdan sola silinir
  const end = LS(3) + clamp(1) * 0 + (lineWords(3).slice(-1)[0] || { e: 0 }).e;
  const wipe = clamp((t - end + 0.1) / 0.5);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W * (1 - wipe), H); ctx.clip();
  words(ctx, [3], t, { font: `600 112px ${F.hand}`, x: 540, y: 760, maxW: 780, lh: 120, lead: 0.05, rd: 0.25 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 112, k); c.fillStyle = '#f6efe2'; c.globalAlpha = 0.92; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  if (wipe > 0 && wipe < 1) { const bx = W * (1 - wipe); fog(ctx, t * 4, 520, 0.5, 40, 500); glow(ctx, bx, 760, 240, [240, 220, 190], 0.3); }
}
// 3 — "Geri getiremediği zaman eskide kalan anı defterimi / Her sayfada düştü maskesi": anı defteri
function photo(ctx, x, y, rot, maskDown, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = '#f3ecdd'; ctx.fillRect(-120, -140, 240, 270);
  ctx.save(); ctx.beginPath(); ctx.rect(-104, -124, 208, 200); ctx.clip();
  const g = ctx.createLinearGradient(0, -124, 0, 76); g.addColorStop(0, '#d9a874'); g.addColorStop(1, '#7a4a2a'); ctx.fillStyle = g; ctx.fillRect(-104, -124, 208, 200);
  figure(ctx, { type: 'F', x: -30, y: 76, h: 160, color: '#2a160c', hat: false, arms: [[0.3, 1.2], [0.1, 0.1]] });
  const info = figure(ctx, { type: 'F', x: 40, y: 76, h: 165, facing: -1, color: '#2a160c', arms: [[0.3, 1.2], [0.1, 0.1]] });
  const [hx, hy] = info.head; mask(ctx, hx - 4 - maskDown * 10, hy + maskDown * 80, info.headR / 62, maskDown * 1.2, { flip: -1 });
  ctx.restore(); ctx.restore();
}
function m_album(ctx, t, lt, len) {
  ctx.drawImage(WOOD, 0, 0); ctx.fillStyle = 'rgba(30,6,8,0.55)'; ctx.fillRect(0, 0, W, H);
  glow(ctx, 900, 200, 800, [255, 190, 120], 0.3);
  // açık defter
  ctx.save(); ctx.translate(540, 980); ctx.rotate(-0.03);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50; ctx.fillStyle = '#e8dcc2'; ctx.fillRect(-470, -560, 940, 1120); ctx.shadowColor = 'transparent';
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(-8, -560, 16, 1120);
  const L5 = LS(5);
  photo(ctx, -230, -190, -0.06, ease((t - L5) / 0.5), t); photo(ctx, 230, -170, 0.05, ease((t - L5 - 0.35) / 0.5), t);
  ctx.restore();
  // sayfa çevrilir (yarım)
  const fl = ease((lt - 0.2) / 0.7);
  if (fl < 1) { ctx.save(); ctx.translate(540, 980); ctx.rotate(-0.03); ctx.scale(1 - 2 * fl, 1); ctx.fillStyle = '#efe5cd'; ctx.fillRect(0, -560, 470, 1120); ctx.restore(); }
  words(ctx, [4], t, { font: `600 84px ${F.hand}`, x: 540, y: 300, maxW: 800, lh: 92, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 84, k); c.fillStyle = '#fbf4e6'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 16; c.fillText(s, x, y); c.restore(); });
  words(ctx, [5], t, { font: `700 82px ${F.serif}`, x: 540, y: 1180, maxW: 800, lh: 92, lead: 0.05, rd: 0.2 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#5a1a14'; c.fillText(s, x, y); c.restore(); });
  sparkles(ctx, t, 3301, 60, [255, 220, 170], 0.5);
}
// 4 — "Şimdilerde gözümün içine bakan herkes çıkar peşinde / Takma ifadeler ardına gizlenmiş tüm fesatlar": balo
function chandelier(ctx, x, y, t) {
  ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, -50); ctx.lineTo(x, y); ctx.stroke();
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + t * 0.2, bx = x + Math.cos(a) * 150, by = y + 60 + Math.sin(a) * 30;
    ctx.strokeStyle = rgba(GOLD, 0.7); ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(bx, y + 120, bx, by); ctx.stroke(); glow(ctx, bx, by - 14, 70, [255, 210, 140], 0.6); ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(bx, by - 14, 6, 0, 7); ctx.fill(); }
  glow(ctx, x, y + 60, 400, [255, 200, 130], 0.25);
}
function m_ball(ctx, t, lt, len) {
  skyGrad(ctx, [40, 8, 14], [14, 4, 6]);
  // salon sütunları ve ayna duvar
  for (let i = 0; i < 5; i++) { const px = 40 + i * 250; ctx.fillStyle = 'rgba(60,20,20,0.6)'; ctx.fillRect(px, 300, 70, 1300); ctx.fillStyle = rgba(GOLD, 0.25); ctx.fillRect(px, 300, 70, 10); }
  chandelier(ctx, 540, 200, t);
  // kadife pankart
  ctx.fillStyle = 'rgb(110,8,24)'; ctx.fillRect(110, 330, 860, 360); ctx.strokeStyle = rgba(GOLD); ctx.lineWidth = 5; ctx.strokeRect(126, 346, 828, 328);
  words(ctx, [6], t, { font: `700 74px ${F.serif}`, x: 540, y: 450, maxW: 780, lh: 86, lead: 0.05, rd: 0.18 }, goldText(74));
  stageFloor(ctx, 1380);
  // dans eden maskeli çiftler
  const r = rnd(3401), turnAll = ease((t - LS(7) - 0.2) / 0.4);
  for (let i = 0; i < 7; i++) {
    const cx = 80 + i * 150 + Math.sin(t * 1.2 + i) * 30, f = turnAll > 0.5 ? (cx < 540 ? 1 : -1) : (i % 2 ? 1 : -1), h = 400 + r() * 60, y = 1560 + (i % 2) * 60;
    actor(ctx, { type: i % 3 === 0 ? 'W' : 'F', x: cx, y, h, facing: f, hat: false, t, gait: turnAll > 0.5 ? 'stand' : 'walk', phase: t * 3 + i, arms: [[1.2, 1.9], [0.3, 0.4]] },
      { post: maskOn({ f, feather: i % 3 === 0 ? '#8a1020' : null, eye: turnAll > 0.6 ? [255, 60, 60] : null }), rim: [255, 200, 140], light: [0, -1], rimW: 4 });
  }
  // alt yazı: altın korkuluk üzerinde
  ctx.fillStyle = 'rgba(10,2,4,0.7)'; ctx.fillRect(80, 1000, 920, 250); ctx.fillStyle = rgba(GOLD, 0.8); ctx.fillRect(80, 1000, 920, 6); ctx.fillRect(80, 1244, 920, 6);
  words(ctx, [7], t, { font: `italic 600 74px ${F.serif}`, x: 540, y: 1100, maxW: 820, lh: 84, lead: 0.05, rd: 0.2 }, whiteText('#f8e9d4', 'rgba(255,80,60,0.6)'));
}
// 5 — "Hesaplar egoist sevgilerinde saklı / Rüyalarının sayılarını maskelerinde gizlenmiş tüm yüz hatları": kulis
function m_backstage(ctx, t, lt, len) {
  ctx.fillStyle = '#1a0d0a'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(70,30,20,0.4)'; for (let i = 0; i < 16; i++) ctx.fillRect(i * 70, 0, 34, H);
  // duvarda asılı maskeler, sırayla bakarlar
  const r = rnd(3501), L9 = LS(9);
  for (let i = 0; i < 12; i++) { const mx = 150 + (i % 4) * 260, my = 1000 + Math.floor(i / 4) * 190, look = clamp((t - L9 - i * 0.12) / 0.2);
    ctx.strokeStyle = '#0a0504'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, my - 80); ctx.lineTo(mx, my - 40); ctx.stroke();
    mask(ctx, mx, my, 0.95, (r() - 0.5) * 0.3, { col: ['#f6f1e8', '#e8c060', '#c8202c', '#202020'][i % 4], col2: ['#cfc4b0', '#a8701e', '#801018', '#000'][i % 4], eye: look > 0.5 ? [255, 70, 50] : null, feather: i % 5 === 0 ? '#1a0a10' : null }); }
  // makyaj aynası, ampuller
  const mx0 = 160, my0 = 300, mw = 760, mh = 560;
  ctx.fillStyle = '#2a1810'; ctx.fillRect(mx0 - 40, my0 - 40, mw + 80, mh + 80);
  for (let i = 0; i < 9; i++) for (const yy of [my0 - 20, my0 + mh + 20]) { ctx.fillStyle = '#fff2cc'; ctx.beginPath(); ctx.arc(mx0 + i * mw / 8, yy, 12, 0, 7); ctx.fill(); glow(ctx, mx0 + i * mw / 8, yy, 50, [255, 220, 150], 0.5); }
  const g = ctx.createLinearGradient(0, my0, 0, my0 + mh); g.addColorStop(0, '#b8b4ae'); g.addColorStop(1, '#7a7570'); ctx.fillStyle = g; ctx.fillRect(mx0, my0, mw, mh);
  // ruj ile aynaya
  words(ctx, [8], t, { font: `600 86px ${F.hand}`, x: 540, y: 420, maxW: 700, lh: 92, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 86, k); c.fillStyle = '#d0202e'; c.shadowColor = 'rgba(208,32,46,0.5)'; c.shadowBlur = 8; c.fillText(s, x, y); c.restore(); });
  words(ctx, [9], t, { font: `600 70px ${F.hand}`, x: 540, y: 620, maxW: 700, lh: 76, lead: 0.05, rd: 0.25 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 62, k); c.fillStyle = '#1a1010'; c.fillText(s, x, y); c.restore(); });
  ctx.fillStyle = '#120806'; ctx.fillRect(0, 1660, W, 400);
}
// 6 — "Bir zaman selamladı bu adamı / Ve bu adam unutmadı": sessiz film; geçmişte selam
function m_film(ctx, t, lt, len) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  const fx = 60, fy = 640, fw = 960, fh = 720, jit = Math.sin(t * 50) * 3;
  ctx.save(); ctx.beginPath(); ctx.rect(fx, fy + jit, fw, fh); ctx.clip(); ctx.translate(0, jit);
  const g = ctx.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, '#d8c8a8'); g.addColorStop(1, '#8a7a60'); ctx.fillStyle = g; ctx.fillRect(fx, fy, fw, fh);
  ctx.fillStyle = '#5a4a38'; ctx.fillRect(fx, fy + fh - 110, fw, 110);
  ctx.fillStyle = '#6a5a46'; ctx.fillRect(fx + 600, fy + 140, 300, 470);
  const tip = ease((lt - 0.4) / 0.4) * (1 - ease((lt - 1.4) / 0.4));
  const fr = figure(ctx, { type: 'F', x: 380, y: fy + fh - 110, h: 520, facing: 1, color: '#2a2018', arms: [[0.2, 0.3], [lerp(0.1, 2.9, tip), lerp(0.2, 3.3, tip)]] });
  figure(ctx, { type: 'F', x: 660, y: fy + fh - 110, h: 510, facing: -1, hat: false, color: '#2a2018', arms: [[0.1, 0.2], [0.1, 0.2]] });
  // çizik ve toz
  const r = rnd(Math.floor(t * 12)); ctx.strokeStyle = 'rgba(30,24,16,0.4)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = fx + r() * fw; ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x + 6, fy + fh); ctx.stroke(); }
  for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(20,16,10,${r() * 0.5})`; ctx.fillRect(fx + r() * fw, fy + r() * fh, 3, 3); }
  ctx.restore();
  ctx.fillStyle = `rgba(255,250,230,${0.06 + 0.05 * Math.sin(t * 37)})`; ctx.fillRect(fx, fy, fw, fh);
  // ara yazı kartı (intertitle)
  ctx.strokeStyle = '#d8c8a8'; ctx.lineWidth = 3; ctx.strokeRect(110, 330, 860, 260); ctx.strokeRect(124, 344, 832, 232);
  words(ctx, [10], t, { font: `italic 600 66px ${F.serif}`, x: 540, y: 440, maxW: 780, lh: 76, lead: 0.05, rd: 0.2 }, whiteText('#efe4cc', 'rgba(0,0,0,0)'));
  words(ctx, [11], t, { font: `700 64px ${F.serif}`, x: 540, y: 530, maxW: 780, lh: 72, lead: 0.05, rd: 0.2 }, whiteText('#e3b45a', 'rgba(255,180,80,0.5)'));
}
// 7 — Nakarat: "Yanıma aldım kendimi / Ve yürüdüm ince çizgisinde yolumun": ışıktan ince çizgide yürür
function m_line(ctx, t, lt, len) {
  ctx.fillStyle = '#060204'; ctx.fillRect(0, 0, W, H);
  curtains(ctx, t, 0.8); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, W, H);
  const y12 = words(ctx, [12], t, { font: `700 96px ${F.serif}`, x: 540, y: 440, maxW: 800, lh: 104, lead: 0.05, rd: 0.2 }, goldText(96));
  // ince ışık çizgisi
  const ly = 1330, grow = ease((lt - 0.2) / 1.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,230,180,0.95)'; ctx.lineWidth = 4; ctx.shadowColor = 'rgba(255,200,120,1)'; ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.moveTo(-50, ly); ctx.lineTo(-50 + 1200 * grow, ly); ctx.stroke(); ctx.restore();
  words(ctx, [13], t, { font: `italic 600 72px ${F.serif}`, x: 540, y: y12 + 10, maxW: 800, lh: 80, lead: 0.05, rd: 0.25 }, whiteText('#fff3e0', 'rgba(255,170,80,0.7)'));
  const wx = lerp(160, 620, ease(lt / len)), bal = Math.sin(t * 3) * 0.08;
  actor(ctx, { type: 'F', x: wx, y: ly, h: 520, facing: 1, hat: false, t, gait: 'walk', phase: t * 4, arms: [[1.5 + bal, 1.6], [-1.5 + bal, -1.6]] },
    { post: (X, info) => { const [hx, hy] = info.hands[1]; mask(X, hx, hy + 10, 0.7, 0.4, {}); }, rim: SPOT, light: [0, -1], rimW: 6 });
  spot(ctx, wx, ly + 40, 300, t, 0.8);
  fog(ctx, t, ly - 100, 0.25, 15, 500);
}
// 8 — "Ortalıkta görünen herkesin adı yabancı / Herkes kendi maskesiyle dolaşır oldu yanıbaşımda": maskeli kalabalık
function m_crowd(ctx, t, lt, len) {
  skyGrad(ctx, [30, 6, 10], [8, 2, 4]); chandelier(ctx, 540, 140, t);
  ctx.fillStyle = 'rgb(110,8,24)'; ctx.fillRect(110, 300, 860, 470); ctx.strokeStyle = rgba(GOLD); ctx.lineWidth = 5; ctx.strokeRect(126, 316, 828, 438);
  const ny = words(ctx, [14], t, { font: `700 74px ${F.serif}`, x: 540, y: 410, maxW: 780, lh: 84, lead: 0.05, rd: 0.18 }, goldText(74));
  words(ctx, [15], t, { font: `italic 600 66px ${F.serif}`, x: 540, y: ny + 10, maxW: 780, lh: 76, lead: 0.05, rd: 0.18 }, whiteText('#f8e9d4', 'rgba(0,0,0,0.6)'));
  stageFloor(ctx, 1380);
  const r = rnd(3801), wx = 540, pan = lt * 120;
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
    const cx = ((i * 220 + row * 110 - pan * (row ? 1.4 : 1)) % 1320 + 1320) % 1320 - 120; if (Math.abs(cx - wx) < 140) continue;
    const f = cx < wx ? 1 : -1, h = row ? 560 : 470, y = row ? 1760 : 1560;
    actor(ctx, { type: (i + row) % 3 === 0 ? 'W' : 'F', x: cx, y, h, facing: f, hat: false, t, arms: [[0.2, 0.3], [0.1, 0.2]] },
      { post: maskOn({ f, eye: [255, 70, 50], feather: i % 3 === 0 ? '#8a1020' : null }), rim: [255, 190, 130], light: [0, -1], rimW: 4, blur: row ? 3 : 0 });
  }
  actor(ctx, { type: 'F', x: wx, y: 1600, h: 520, facing: 1, hat: false, t, gait: 'walk', phase: t * 4, headTilt: 0.3 }, { rim: SPOT, light: [0, -1], rimW: 7 });
  spot(ctx, wx, 1640, 260, t, 0.9);
}
// 9 — "Tanımaz oldum yüzleri… / Düşlerimde gördüğüm yüzüm benim mi?": aynada kendi yüzü maske
function m_mirror(ctx, t, lt, len) {
  ctx.fillStyle = '#100608'; ctx.fillRect(0, 0, W, H);
  const mx = 150, my = 620, mw = 780, mh = 1000;
  ctx.fillStyle = rgba(GOLD, 0.85); ctx.beginPath(); ctx.ellipse(540, my + mh / 2, mw / 2 + 40, mh / 2 + 40, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(540, my + mh / 2, mw / 2, mh / 2, 0, 0, 7); ctx.clip();
  skyGrad(ctx, [60, 40, 40], [20, 10, 12], my, my + mh);
  const L17 = LS(17), becomes = ease((t - L17 - 0.4) / 0.5);
  actor(ctx, { type: 'F', x: 540, y: 2350, h: 1650, facing: -1, hat: false, t, arms: [[0, 0], [0, 0]] },
    { post: (X, info) => { if (becomes > 0) { const [hx, hy] = info.head, r = info.headR; X.save(); X.globalAlpha = becomes; mask(X, hx - r * 0.35, hy - r * 0.05, r / 62, 0, { flip: -1, eye: [255, 60, 60] }); X.restore(); } }, rim: SPOT, light: [0.5, -1], rimW: 9 });
  ctx.restore();
  // ayna yüzeyi
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(150, 620, 930, 1620); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.05)'); ctx.fillStyle = g; ctx.fillRect(150, 620, 780, 1000); ctx.restore();
  words(ctx, [16], t, { font: `italic 600 70px ${F.serif}`, x: 540, y: 330, maxW: 800, lh: 80, lead: 0.05, rd: 0.2 }, whiteText('#f8ecd8', 'rgba(0,0,0,0.8)'));
  words(ctx, [17], t, { font: `600 82px ${F.hand}`, x: 540, y: 880, maxW: 640, lh: 90, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 82, k); c.fillStyle = '#d0202e'; c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 8; c.fillText(s, x, y); c.restore(); });
  glow(ctx, 540, 300, 600, [255, 200, 140], 0.15);
}
// 10 — "Onca maske gözümün içine bakıyor sorgularcasına / Ve burası hep yabancı, hep yalancı doldu": karanlıkta maskeler
const FLOAT = (() => { const r = rnd(3901), a = []; for (let i = 0; i < 26; i++) a.push([r() * 7, 260 + r() * 520, 0.5 + r() * 0.9, r() * 0.6 - 0.3, r()]); return a; })();
function m_masks(ctx, t, lt, len) {
  ctx.fillStyle = '#040102'; ctx.fillRect(0, 0, W, H);
  glow(ctx, 540, 1100, 900, [120, 10, 30], 0.35);
  const L18 = LS(18), close = ease((t - L18) / 3);
  const sorted = FLOAT.map(m => { const a = m[0] + t * 0.15 * (m[4] > 0.5 ? 1 : -1), rr = m[1] * lerp(1.15, 0.85, close); return [Math.cos(a) * rr, Math.sin(a) * rr * 1.3, m[2] * lerp(0.9, 1.25, close), m[3], m[4]]; }).sort((a, b) => a[2] - b[2]);
  for (const [dx, dy, sc, ang, k] of sorted) mask(ctx, 540 + dx, 1300 + dy * 0.8, sc, ang, { col: k > 0.7 ? '#e8c060' : k > 0.4 ? '#f6f1e8' : '#c8202c', col2: k > 0.7 ? '#a8701e' : k > 0.4 ? '#cfc4b0' : '#801018', eye: [255, 80 + k * 80, 60], feather: k > 0.85 ? '#1a0a10' : null });
  actor(ctx, { type: 'F', x: 540, y: 1700, h: 640, facing: 1, hat: false, t, headTilt: -0.1, arms: [[0.3, 0.6], [0.2, 0.5]] }, { rim: [255, 120, 100], light: [0, -1], rimW: 7 });
  { const bg = ctx.createLinearGradient(0, 240, 0, 900); bg.addColorStop(0, 'rgba(4,1,2,0)'); bg.addColorStop(0.15, 'rgba(4,1,2,0.88)'); bg.addColorStop(0.85, 'rgba(4,1,2,0.88)'); bg.addColorStop(1, 'rgba(4,1,2,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 240, W, 660); }
  const y18 = words(ctx, [18], t, { font: `700 76px ${F.serif}`, x: 540, y: 400, maxW: 800, lh: 86, lead: 0.05, rd: 0.2 }, whiteText('#fbf0e0', 'rgba(255,60,60,0.7)'));
  words(ctx, [19], t, { font: `italic 600 68px ${F.serif}`, x: 540, y: y18 + 10, maxW: 800, lh: 80, lead: 0.05, rd: 0.2 }, goldText(70));
}
// 11 — "Çıkmak istiyorum artık dışarı / Bırakın, gideyim kendimi alıp": ÇIKIŞ kapısından aydınlığa
function m_exit(ctx, t, lt, len) {
  const L21 = LS(21), open = ease((t - LS(20) - 0.6) / 1.0), out = ease((t - L21) / 2.2);
  ctx.fillStyle = '#080304'; ctx.fillRect(0, 0, W, H);
  curtains(ctx, t, 0.4); ctx.fillStyle = `rgba(0,0,0,${0.55 + 0.3 * open})`; ctx.fillRect(0, 0, W, H);
  // kapı
  const dx = 340, dy = 760, dw = 400, dh = 720;
  ctx.fillStyle = '#1e1414'; ctx.fillRect(dx - 30, dy - 30, dw + 60, dh + 30);
  ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip();
  const g = ctx.createLinearGradient(0, dy, 0, dy + dh); g.addColorStop(0, '#ffe8c4'); g.addColorStop(1, '#ffd29a'); ctx.fillStyle = g; ctx.fillRect(dx, dy, dw, dh);
  ctx.fillStyle = '#3a2418'; ctx.fillRect(dx, dy, dw * (1 - open), dh);
  ctx.restore();
  if (open > 0) { glow(ctx, 540, dy + dh / 2, 900 * open, [255, 230, 190], 0.6 * open); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const cg = ctx.createLinearGradient(0, dy + dh, 0, H); cg.addColorStop(0, `rgba(255,225,180,${0.45 * open})`); cg.addColorStop(1, 'rgba(255,225,180,0)'); ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(dx, dy + dh); ctx.lineTo(dx + dw, dy + dh); ctx.lineTo(dx + dw + 400, H); ctx.lineTo(dx - 400, H); ctx.fill(); ctx.restore(); }
  // ÇIKIŞ tabelası
  ctx.fillStyle = '#0a3a1a'; ctx.fillRect(440, 640, 200, 70); ctx.fillStyle = '#8affb0'; ctx.font = `700 46px ${F.osw}`; ctx.textAlign = 'center'; ctx.fillText('ÇIKIŞ', 540, 693); glow(ctx, 540, 675, 160, [80, 255, 140], 0.35);
  const y20 = words(ctx, [20], t, { font: `700 84px ${F.serif}`, x: 540, y: 340, maxW: 800, lh: 92, lead: 0.05, rd: 0.2 }, whiteText('#fff4e4', 'rgba(0,0,0,0.8)'));
  words(ctx, [21], t, { font: `italic 600 74px ${F.serif}`, x: 540, y: y20 + 10, maxW: 800, lh: 84, lead: 0.05, rd: 0.2 }, goldText(74));
  stageFloor(ctx); ctx.fillStyle = `rgba(255,220,170,${0.15 * open})`; ctx.fillRect(0, GY, W, H - GY);
  // maskeyi yere bırakır ve ışığa yürür
  const wx = lerp(700, 540, out), sc = lerp(1, 0.72, out), wy = lerp(GY + 60, dy + dh, out);
  if (out < 0.98) actor(ctx, { type: 'F', x: wx, y: wy, h: 540 * sc, facing: -1, hat: false, t, gait: out > 0 ? 'walk' : 'stand', phase: t * 4 }, { rim: [255, 230, 190], light: [-0.6, -1], rimW: 6, alpha: 1 - ease((out - 0.85) / 0.15) });
  mask(ctx, 780, GY + 90, 0.9, 0.2, {});
}
function bakeMem() {}
function buildTimeline() {
  SCENES = [
    [0, T(2), m_stage, [1.0, 1.06, 540, 1000]],
    [T(2), T(3), m_mask, [1.0, 1.05, 540, 900]],
    [T(3), T(4), m_erase, [1.05, 1.0, 540, 900]],
    [T(4), T(6), m_album, [1.0, 1.06, 540, 900]],
    [T(6), T(8), m_ball, [1.06, 1.0, 540, 1000]],
    [T(8), T(10), m_backstage, [1.0, 1.05, 540, 800]],
    [T(10), T(12), m_film, [1.0, 1.04, 540, 900]],
    [T(12), T(14), m_line, [1.0, 1.04, 540, 1100]],
    [T(14), T(16), m_crowd, [1.0, 1.05, 540, 1100]],
    [T(16), T(18), m_mirror, [1.0, 1.06, 540, 1100]],
    [T(18), T(20), m_masks, [1.0, 1.08, 540, 1000]],
    [T(20), DUR + 1, m_exit, [1.0, 1.06, 540, 1100]],
  ];
}
let HITS = [];
const GRADE = { m_album: [255, 170, 110, 0.08], m_film: [255, 220, 170, 0.1], m_masks: [180, 20, 40, 0.06] };
function hitsInit() { HITS = [[T(1) + 0.3, 0.4, 0.1, 0.5], [T(12), 0.5, 0.4, 0.6], [T(18), 0.5, 0.2, 0.8], [T(17) + 0.4, 0.3, 0, 0.5]]; }

const A_ = mk(), AX = A_.getContext('2d'), B_ = mk(), BX = B_.getContext('2d');
const CA = [mk(), mk(), mk()], TMP2 = mk(), TX2 = TMP2.getContext('2d');
const SMALL = mk(W / 4, H / 4), SX = SMALL.getContext('2d');
const XF = 0.28;
function drawScene(ctx, i, t) {
  const [t0, t1, fn, cam] = SCENES[i];
  const lt = t - t0, len = t1 - t0, k = ease(lt / len);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (cam) { const z = lerp(cam[0], cam[1], k); ctx.translate(cam[2], cam[3]); ctx.scale(z, z); ctx.translate(-cam[2], -cam[3]); }
  fn(ctx, t, lt, len);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const gr = GRADE[fn.name]; if (gr) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = rgba(gr, gr[3] * 4); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
function hitAmt(t, idx) { let v = 0; for (const h of HITS) { const d = t - h[0]; if (d >= 0 && d < 1.5) v = Math.max(v, h[idx] * Math.exp(-d * 5)); } return v; }
let inited = false;
function init() {
  if (inited) return; inited = true;
  buildTimeline(); bakeMem(); hitsInit();
}
function render(cv, t) {
  init();
  const G = cv.getContext('2d');
  let i = SCENES.findIndex(s => t >= s[0] && t < s[1]); if (i < 0) i = SCENES.length - 1;
  drawScene(AX, i, t);
  if (i + 1 < SCENES.length && t > SCENES[i][1] - XF) {
    drawScene(BX, i + 1, t);
    AX.save(); AX.globalAlpha = ease((t - (SCENES[i][1] - XF)) / XF); AX.drawImage(B_, 0, 0); AX.restore();
  }
  const sh = hitAmt(t, 1);
  const sx = Math.sin(t * 91) * 26 * sh, sy = Math.cos(t * 77) * 26 * sh, rot = Math.sin(t * 53) * 0.01 * sh;
  const drift = 1 + 0.004 * Math.sin(t * 0.7);
  G.setTransform(1, 0, 0, 1, 0, 0); G.fillStyle = '#000'; G.fillRect(0, 0, W, H);
  G.save(); G.translate(W / 2 + sx, H / 2 + sy); G.rotate(rot); G.scale(drift * (1 + sh * 0.04), drift * (1 + sh * 0.04)); G.translate(-W / 2, -H / 2);
  G.drawImage(A_, 0, 0); G.restore();
  const ca = hitAmt(t, 3) * 12;
  if (ca > 0.5) {
    TX2.clearRect(0, 0, W, H); TX2.drawImage(cv, 0, 0);
    const cols = ['#f00', '#0f0', '#00f'];
    CA.forEach((c, k) => { const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.drawImage(TMP2, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = cols[k]; x.fillRect(0, 0, W, H); });
    G.save(); G.fillStyle = '#000'; G.fillRect(0, 0, W, H); G.globalCompositeOperation = 'lighter';
    G.drawImage(CA[0], -ca, 0); G.drawImage(CA[1], 0, 0); G.drawImage(CA[2], ca, 0); G.restore();
  }
  // bloom
  SX.clearRect(0, 0, W / 4, H / 4); SX.filter = 'brightness(0.8) contrast(2.2) blur(6px)'; SX.drawImage(cv, 0, 0, W / 4, H / 4); SX.filter = 'none';
  G.save(); G.globalCompositeOperation = 'screen'; G.globalAlpha = 0.4; G.drawImage(SMALL, 0, 0, W, H); G.restore();
  const fl = hitAmt(t, 2); if (fl > 0.01) { G.fillStyle = `rgba(235,240,255,${fl * 0.7})`; G.fillRect(0, 0, W, H); }
  const vg = G.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.74);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.72)'); G.fillStyle = vg; G.fillRect(0, 0, W, H);
  G.save(); G.globalCompositeOperation = 'overlay'; G.globalAlpha = 0.14; const f = Math.floor(t * 24);
  G.translate((f * 137) % 200 - 100, (f * 71) % 200 - 100); G.drawImage(NOISE, -100, -100, W + 200, H + 200); G.restore();
  const fade = Math.min(ease(t / 0.35), 1);
  if (fade < 1) { G.fillStyle = `rgba(0,0,0,${1 - fade})`; G.fillRect(0, 0, W, H); }
}
window.STORY = { render, DUR, LS };
})();
