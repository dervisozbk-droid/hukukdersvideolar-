// =====================================================================
//  "Gördüklerime İnanmam Gerek" — İhanet (sinematik silüet hikaye)
//  1080x1920. STORY.render(canvas, t): t = klibin başından saniye.
//  Sözler (window.LY) sahnenin içine yazılır: duvar, defter, neon, cam...
// =====================================================================
(function () {
const W = 1080, H = 1920, GY = 1480, DUR = 53.5;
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
  const headR = (type === 'D' ? 0.085 : 0.068) * s;
  const ht = o.headTilt || 0;
  const head = [neck[0] + Math.sin(lean + ht) * headR * 1.25, neck[1] - Math.cos(lean + ht) * headR * 1.25];
  ctx.save();
  if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const limb = (pts, w, c = col) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach((p, i) => { const q = P(...p); i ? ctx.lineTo(...q) : ctx.moveTo(...q); }); ctx.stroke(); };
  const lw = (type === 'D' ? 0.075 : 0.062) * s * (type === 'B' ? 1.3 : 1);
  legs.forEach(([k, ft]) => limb([hip, [hip[0] + k[0], hip[1] + k[1]], [hip[0] + ft[0], hip[1] + ft[1]]], lw, type === 'D' ? '#1a0d10' : col));
  legs.forEach(([k, ft]) => { const q = P(hip[0] + ft[0] + 0.03 * s, hip[1] + ft[1]); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(q[0], q[1] - lw * 0.2, lw * 1.0, lw * 0.5, 0, 0, 7); ctx.fill(); });
  const tw = 0.085 * s * wide, sw = Math.sin(ph) * amp * 0.06 * s;
  let bodyCol = col;
  if (type === 'D') bodyCol = o.coat || '#b3202c';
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
  if (type === 'F' || type === 'B') {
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

// =============================================================== SAHNELER
// 0 — "hayat eli sopalı bir öğretmen": haczedilmiş dükkanın önü, duvarda sprey yazı
function shutterFront(ctx, x0, x1, top, bot, lift = 0, o = {}) {
  ctx.fillStyle = '#0d0c10'; ctx.fillRect(x0 - 30, top - 40, x1 - x0 + 60, bot - top + 40);
  const y1 = bot - lift;
  const g = ctx.createLinearGradient(0, top, 0, y1); g.addColorStop(0, '#3a3e48'); g.addColorStop(1, '#262a33');
  ctx.fillStyle = g; ctx.fillRect(x0, top, x1 - x0, y1 - top);
  ctx.strokeStyle = 'rgba(10,12,16,0.8)'; ctx.lineWidth = 4;
  for (let y = top + 20; y < y1; y += 24) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2;
  for (let y = top + 24; y < y1; y += 24) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.fillStyle = '#16181e'; ctx.fillRect(x0, y1 - 18, x1 - x0, 18);
  ctx.fillStyle = '#5a5e68'; ctx.fillRect((x0 + x1) / 2 - 40, y1 - 14, 80, 10);
  if (lift > 0) { ctx.fillStyle = 'rgba(255,190,120,0.25)'; ctx.fillRect(x0, y1, x1 - x0, lift); glow(ctx, (x0 + x1) / 2, bot, 300, [255, 170, 100], 0.25 * clamp(lift / 80)); }
  // rust stains
  const r = rnd(401);
  for (let i = 0; i < 10; i++) { const sx = x0 + r() * (x1 - x0); const gg = ctx.createLinearGradient(0, top, 0, top + 300); gg.addColorStop(0, 'rgba(120,60,30,0.25)'); gg.addColorStop(1, 'rgba(120,60,30,0)'); ctx.fillStyle = gg; ctx.fillRect(sx, top, 8 + r() * 20, Math.min(300, y1 - top)); }
}
function deadSign(ctx, x, y, t, on = 0) {
  ctx.save(); ctx.fillStyle = '#100b0e'; ctx.fillRect(x - 250, y - 60, 500, 120); ctx.strokeStyle = '#2a2026'; ctx.lineWidth = 6; ctx.strokeRect(x - 250, y - 60, 500, 120);
  ctx.font = `600 78px ${F.neon}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const s = 'İKİ DOST'; const w = ctx.measureText(s).width;
  neonWord(ctx, s, x - w / 2, y + 28, on, w, 78, [255, 70, 120], t, 3);
  ctx.restore();
}
function s_open(ctx, t, lt, len) {
  ctx.drawImage(BRICK, 0, 0);
  ctx.fillStyle = 'rgba(6,10,22,0.45)'; ctx.fillRect(0, 0, W, H);
  shutterFront(ctx, 250, 830, 980, GY);
  deadSign(ctx, 540, 880, t, (Math.sin(t * 13) > 0.85) ? 0.4 : 0);
  // yazı: duvarda sprey
  ctx.save(); ctx.translate(540, 560); ctx.rotate(-0.035);
  words(ctx, [0], t, { font: `400 104px ${F.spray}`, x: 0, y: 0, maxW: 760, lh: 118, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => sprayWord(c, s, x, y, k, ww, 104, i === 2 ? '#e2382f' : '#f1ede4', 500 + i, t, w.s));
  ctx.restore();
  // sokak lambası soldan
  cone(ctx, 120, 300, 40, 520, GY + 100, [255, 180, 110], 0.22, t, 60);
  glow(ctx, 120, 300, 520, [255, 170, 100], 0.4); glow(ctx, 120, 300, 70, [255, 235, 200], 0.9);
  ctx.fillStyle = '#08090c'; ctx.fillRect(-200, GY, W + 400, H - GY + 200);
  reflect(ctx, GY, 0.35);
  actor(ctx, { type: 'A', x: 760, y: GY + 20, h: 520, facing: -1, t, headTilt: -0.25, arms: [[0.1, 0.15], [-0.05, 0.1]] },
    { rim: [255, 190, 130], light: [-1, -0.4], rimW: 6, shadow: { skew: 1.1, sy: -0.25, a: 0.5 } });
  fog(ctx, t, GY - 300, 0.32, 25, 600);
  rain(ctx, t, { n: 420, alpha: 0.28, slant: 0.12 });
}
// 1 — "Siyah saç ak defterle geldin": geçmiş, beyaz defter, mürekkep
function polaroid(ctx, x, y, rot, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = o.cold ? '#c9c8c2' : '#f1ebdc'; ctx.fillRect(-150, -170, 300, 350); ctx.shadowColor = 'transparent';
  ctx.save(); ctx.beginPath(); ctx.rect(-130, -150, 260, 260); ctx.clip();
  const g = ctx.createLinearGradient(0, -150, 0, 110); g.addColorStop(0, o.cold ? '#6c7380' : '#f3b27a'); g.addColorStop(1, o.cold ? '#3a3f48' : '#b0603a');
  ctx.fillStyle = g; ctx.fillRect(-130, -150, 260, 260);
  ctx.fillStyle = o.cold ? '#262a30' : '#4a2618'; ctx.fillRect(-130, 60, 260, 50); ctx.fillRect(-110, -60, 220, 120);
  ctx.fillStyle = o.cold ? '#8a8a80' : '#ffd99a'; ctx.fillRect(-90, -30, 180, 90);
  figure(ctx, { type: 'A', x: -40, y: 100, h: 150, color: o.cold ? '#15171b' : '#2a140c', arms: [[0.3, 1.4], [0, 0.1]] });
  if (!o.torn) figure(ctx, { type: 'F', x: 45, y: 100, h: 155, facing: -1, color: o.cold ? '#15171b' : '#2a140c', arms: [[0.3, 1.4], [0, 0.1]] });
  ctx.restore();
  ctx.fillStyle = o.cold ? 'rgba(40,40,40,0.7)' : 'rgba(60,40,30,0.85)'; ctx.font = `600 34px ${F.hand}`; ctx.textAlign = 'center';
  ctx.fillText(o.torn ? 'İKİ' : 'İKİ DOST • 1998', o.torn ? -40 : 0, 155);
  ctx.restore();
  if (o.torn) { // yırtık kenar
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = o.bg || '#000'; ctx.beginPath(); ctx.moveTo(10, -175);
    for (let i = 0; i <= 14; i++) ctx.lineTo(10 + (i % 2 ? 14 : -10), -175 + i * 26);
    ctx.lineTo(170, 190); ctx.lineTo(170, -180); ctx.fill(); ctx.restore();
  }
}
function ledgerPage(ctx, x0, y0, w, h, col, line) {
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20;
  ctx.fillStyle = col; ctx.fillRect(x0, y0, w, h); ctx.restore();
  if (line) { ctx.strokeStyle = line; ctx.lineWidth = 2; for (let y = y0 + 150; y < y0 + h - 30; y += 92) { ctx.beginPath(); ctx.moveTo(x0 + 40, y); ctx.lineTo(x0 + w - 40, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(200,60,60,0.45)'; ctx.beginPath(); ctx.moveTo(x0 + 90, y0); ctx.lineTo(x0 + 90, y0 + h); ctx.stroke(); }
}
function s_ledgerPast(ctx, t, lt, len) {
  ctx.drawImage(WOOD, 0, 0);
  ctx.fillStyle = 'rgba(60,30,10,0.25)'; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.035); ctx.translate(-540, -900);
  ledgerPage(ctx, 170, 420, 740, 980, '#f4eedf', 'rgba(80,120,180,0.28)');
  ctx.fillStyle = 'rgba(90,60,40,0.8)'; ctx.font = `400 38px ${F.type}`; ctx.textAlign = 'left'; ctx.fillText('İKİ DOST — Kasa Defteri', 280, 520);
  ctx.fillStyle = 'rgba(90,60,40,0.55)'; ctx.font = `400 30px ${F.type}`; ctx.fillText('Sayfa 1', 280, 560);
  let last = [300, 700];
  words(ctx, [1], t, { font: `600 104px ${F.hand}`, x: 280, y: 700, maxW: 560, lh: 120, align: 'left', lead: 0.0, rd: 0.38 },
    (c, s, x, y, k, i, w, ww) => {
      if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 104, k); c.fillStyle = '#1b2440'; c.fillText(s, x, y); c.restore();
      if (k > 0 && k < 1.01) last = [x + ww * k, y];
    });
  ctx.restore();
  // dolma kalem
  const [px, py] = last, bob = Math.sin(t * 22) * 4;
  ctx.save(); ctx.translate(px + 10, py - 10 + bob); ctx.rotate(-0.75);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 25; ctx.shadowOffsetX = 18; ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#121212'; ctx.beginPath(); ctx.roundRect(0, -16, 420, 32, 14); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#c9a24a'; ctx.fillRect(140, -16, 14, 32); ctx.fillRect(60, -18, 120, 5);
  ctx.fillStyle = '#d8b25a'; ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-46, 0); ctx.lineTo(0, 12); ctx.fill();
  ctx.restore();
  polaroid(ctx, 250, 330, -0.14, t);
  // sıcak ışık + toz
  glow(ctx, 900, 200, 900, [255, 180, 100], 0.35);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const g = ctx.createLinearGradient(1080, 0, 200, 1600); g.addColorStop(0, 'rgba(255,200,130,0.12)'); g.addColorStop(1, 'rgba(255,200,130,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(1080, -100 + i * 200); ctx.lineTo(1080, -30 + i * 200); ctx.lineTo(-200, 1500 + i * 140); ctx.lineTo(-200, 1380 + i * 140); ctx.fill(); }
  ctx.restore();
  sparkles(ctx, t, 31, 80, [255, 220, 170], 0.7);
}
// 2 — "Ak saç siyah defterle gidiyorsun": aynı masa, yıllar sonra
function s_ledgerNow(ctx, t, lt, len) {
  ctx.drawImage(WOOD, 0, 0);
  ctx.fillStyle = 'rgba(8,14,30,0.78)'; ctx.fillRect(0, 0, W, H);
  // jaluziden ay ışığı
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(110,140,210,0.07)'; ctx.beginPath(); const y = 100 + i * 190; ctx.moveTo(-100, y); ctx.lineTo(1200, y - 380); ctx.lineTo(1200, y - 300); ctx.lineTo(-100, y + 80); ctx.fill(); }
  ctx.restore();
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.035); ctx.translate(-540, -900);
  ledgerPage(ctx, 170, 420, 740, 980, '#0d0d10', null);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3; ctx.strokeRect(195, 445, 690, 930);
  ctx.fillStyle = 'rgba(200,200,210,0.25)'; ctx.font = `400 34px ${F.type}`; ctx.textAlign = 'left'; ctx.fillText('BORÇ DEFTERİ', 280, 530);
  words(ctx, [2], t, { font: `600 100px ${F.hand}`, x: 280, y: 700, maxW: 560, lh: 118, align: 'left', lead: 0.0, rd: 0.35 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 100, k); c.fillStyle = '#eceae4'; c.shadowColor = 'rgba(255,255,255,0.4)'; c.shadowBlur = 8; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  polaroid(ctx, 250, 330, -0.14, t, { cold: true, torn: true, bg: 'rgba(0,0,0,0)' });
  // yaşlı el, titrer
  const tr = Math.sin(t * 37) * 2;
  hand(ctx, 980 + tr, 1560, 0.72, -2.2, '#1a1c22', [150, 128, 118], { curl: 0.35, old: true });
  sparkles(ctx, t, 32, 50, [170, 190, 230], 0.45);
}
// 3 — "Sen uyurken Gülistan'da": hain dostun gül bahçeli villası
function s_villa(ctx, t, lt, len) {
  skyGrad(ctx, [18, 8, 30], [120, 50, 80], -200, 1400);
  stars(ctx, 120, 0.8); moon(ctx, 230, 330, 0.9);
  // villa
  ctx.fillStyle = '#0d0710'; ctx.fillRect(330, 960, 760, 600); ctx.fillRect(500, 800, 560, 170);
  ctx.beginPath(); ctx.moveTo(300, 965); ctx.lineTo(1100, 965); ctx.lineTo(1100, 940); ctx.lineTo(300, 940); ctx.fill();
  const win = (x, y, w, h, a = 1) => { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, `rgba(255,200,150,${a})`); g.addColorStop(1, `rgba(255,140,120,${a})`); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); glow(ctx, x + w / 2, y + h / 2, w, [255, 160, 130], 0.25 * a); };
  win(380, 1040, 120, 180, 0.7); win(540, 1040, 120, 180, 0.8); win(940, 1040, 100, 180, 0.6);
  // üst pencere: uyuyan dost
  win(600, 830, 300, 110, 0.9);
  ctx.save(); ctx.beginPath(); ctx.rect(600, 830, 300, 110); ctx.clip();
  ctx.fillStyle = '#2a1218'; ctx.fillRect(620, 880, 260, 60); ctx.beginPath(); ctx.ellipse(760, 885, 120, 26, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(650, 872, 18, 0, 7); ctx.fill();
  ctx.restore();
  // havuz yansıması
  ctx.fillStyle = 'rgba(60,140,170,0.25)'; ctx.fillRect(360, 1300, 700, 70);
  ctx.fillStyle = '#05030a'; ctx.fillRect(-200, 1560, W + 400, 600);
  // neon: Gülistan
  ctx.save(); ctx.translate(540, 520); ctx.rotate(-0.02);
  ctx.strokeStyle = '#1a0f16'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-300, 170); ctx.lineTo(-300, 400); ctx.moveTo(300, 170); ctx.lineTo(300, 400); ctx.stroke();
  words(ctx, [3], t, { font: `400 112px ${F.neon}`, x: 0, y: 0, maxW: 760, lh: 132, lead: 0.05, rd: 0.12 },
    (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 112, [255, 105, 170], t, i));
  ctx.restore();
  // ön planda güller
  const r = rnd(611);
  for (let i = 0; i < 26; i++) {
    const bx = r() * W, by = 1500 + r() * 380, sway = Math.sin(t * 1.4 + i) * 8, sz = 26 + r() * 30;
    ctx.save();
    ctx.strokeStyle = '#0b1408'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, H + 20); ctx.quadraticCurveTo(bx + sway, by + 120, bx + sway, by); ctx.stroke();
    ctx.fillStyle = '#0e1a0a'; ctx.beginPath(); ctx.ellipse(bx + sway - 20, by + 80, 26, 10, -0.6, 0, 7); ctx.fill();
    for (let p = 0; p < 5; p++) { ctx.fillStyle = `rgb(${150 + p * 18},${20 + p * 6},${40 + p * 6})`; ctx.beginPath(); ctx.arc(bx + sway + Math.cos(p * 1.3) * sz * 0.35, by + Math.sin(p * 1.3) * sz * 0.3, sz * (0.75 - p * 0.1), 0, 7); ctx.fill(); }
    ctx.restore();
  }
  sparkles(ctx, t, 612, 40, [255, 220, 150], 0.9, [0, 1100, W, 700], 20);
}
// 4 — "ben diken üstüne yatmış acıyorum, of!": soğuk bank, üstünde gazete, dikenler
function thorns(ctx, t, seed, x, y, sc, rot, blur) {
  const r = rnd(seed); ctx.save(); ctx.translate(x, y); ctx.rotate(rot + Math.sin(t * 0.8 + seed) * 0.02); ctx.scale(sc, sc);
  ctx.strokeStyle = '#030305'; ctx.fillStyle = '#030305'; ctx.lineCap = 'round';
  for (let b = 0; b < 5; b++) {
    let px = 0, py = 0, a = -1.2 + r() * 1.4; ctx.lineWidth = 14 - b * 2; ctx.beginPath(); ctx.moveTo(px, py);
    const pts = [];
    for (let s = 0; s < 9; s++) { a += (r() - 0.5) * 0.6; px += Math.cos(a) * 60; py += Math.sin(a) * 60; ctx.lineTo(px, py); pts.push([px, py, a]); }
    ctx.stroke();
    for (const [qx, qy, qa] of pts) for (const sd of [-1, 1]) { const ta = qa + sd * 1.1; ctx.beginPath(); ctx.moveTo(qx + Math.cos(qa) * 8, qy + Math.sin(qa) * 8); ctx.lineTo(qx + Math.cos(ta) * 26, qy + Math.sin(ta) * 26); ctx.lineTo(qx - Math.cos(qa) * 8, qy - Math.sin(qa) * 8); ctx.fill(); }
  }
  ctx.restore();
}
function s_thorns(ctx, t, lt, len) {
  skyGrad(ctx, [6, 9, 18], [16, 22, 38], -200, H + 200);
  bokeh(ctx, t, 701, 22, [[90, 130, 200], [255, 180, 110]], 0.25, 30, 110);
  ctx.fillStyle = '#0a0c12'; ctx.fillRect(-200, 1260, W + 400, 900);
  // lamba ışığı yukarıdan
  cone(ctx, 560, -40, 80, 560, 1400, [200, 215, 255], 0.2, t, 70);
  // bank
  ctx.fillStyle = '#17120f'; for (let i = 0; i < 3; i++) ctx.fillRect(140, 960 + i * 52, 800, 34);
  ctx.fillStyle = '#120e0c'; ctx.fillRect(130, 1150, 820, 40); ctx.fillRect(170, 1190, 26, 160); ctx.fillRect(880, 1190, 26, 160);
  ctx.fillStyle = 'rgba(200,215,255,0.08)'; ctx.fillRect(140, 960, 800, 6);
  // yatan adam (dikey figürü döndürerek)
  const breathe = Math.sin(t * 2.2) * 3;
  actor(ctx, { type: 'A', x: 0, y: 0, h: 560, facing: 1, t, legs: [[1.1, 0.0], [1.0, -0.15]], arms: [[1.6, 2.6], [1.4, 2.5]], headTilt: 0.2 },
    { pre: X => { X.translate(860, 1150 + breathe); X.rotate(-Math.PI / 2); }, rim: [170, 195, 255], light: [0, -1], rimW: 4 });
  // gazete
  ctx.save(); ctx.translate(560, 1060 + breathe); ctx.rotate(-0.06);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20; ctx.fillStyle = '#d9d4c6'; ctx.beginPath(); ctx.moveTo(-300, -150); ctx.lineTo(300, -165); ctx.lineTo(310, 120); ctx.quadraticCurveTo(0, 150, -310, 125); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#222'; ctx.font = `700 40px ${F.serif}`; ctx.textAlign = 'center'; ctx.fillText('SON DAKİKA', 0, -112);
  ctx.fillRect(-270, -100, 540, 3);
  words(ctx, [4], t, { font: `700 58px ${F.serif}`, x: 0, y: -40, maxW: 560, lh: 66, lead: 0.05, rd: 0.18 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); c.globalAlpha = k; c.fillStyle = '#141414'; c.fillText(s, x, y); c.restore(); });
  ctx.fillStyle = 'rgba(40,40,40,0.35)'; for (let i = 0; i < 4; i++) ctx.fillRect(-270, 70 + i * 12, 240, 5);
  ctx.restore();
  // dikenler ön planda
  TX.setTransform(1, 0, 0, 1, 0, 0); TX.clearRect(0, 0, W, H);
  thorns(TX, t, 711, -40, 1500, 1.6, -0.5); thorns(TX, t, 712, 1120, 1560, 1.7, -2.6);
  thorns(TX, t, 713, -80, 140, 1.1, -0.15); thorns(TX, t, 714, 1160, 100, 1.0, 3.3);
  ctx.save(); ctx.filter = 'blur(3px)'; ctx.drawImage(TMP, 0, 0); ctx.restore();
  rain(ctx, t, { n: 220, alpha: 0.18, splash: false });
}
// 5 — "Derdim kadar olsaydı kuvvetim, / benimle baş edemezdi kasvetim"
function s_shutterLift(ctx, t, lt, len) {
  const slamT = LS(6) - 0.15, sl = t - slamT;
  let lift = sl < 0 ? Math.max(0, ease((lt - 0.3) / 1.6) * 90 + Math.sin(t * 40) * 3 * clamp(lt - 0.3)) : Math.max(0, 90 * (1 - sl / 0.12));
  ctx.drawImage(BRICK, 0, 0); ctx.fillStyle = 'rgba(6,10,22,0.5)'; ctx.fillRect(0, 0, W, H);
  shutterFront(ctx, 110, 970, 560, GY, lift);
  deadSign(ctx, 540, 470, t, 0);
  // şablonla sprey: kepenk üstüne
  words(ctx, [5], t, { font: `400 92px ${F.sten}`, x: 540, y: 760, maxW: 740, lh: 104, upper: true, lead: 0.05, rd: 0.22 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); c.globalAlpha = 0.9 * ease(k); c.fillStyle = '#c8262a'; c.shadowColor = 'rgba(200,38,42,0.6)'; c.shadowBlur = 10; c.fillText(s, x, y); c.restore(); drips(c, x, y, ww, 92, 520 + i, (t - w.s - 0.2) * 1.4, 'rgba(200,38,42,0.85)', 2); });
  cone(ctx, 900, 240, 40, 500, GY + 60, [255, 185, 120], 0.2, t, 50);
  glow(ctx, 900, 240, 420, [255, 170, 100], 0.35);
  ctx.fillStyle = '#08090c'; ctx.fillRect(-200, GY, W + 400, H);
  reflect(ctx, GY, 0.3);
  // adam kepengi kaldırmaya uğraşır; çarpınca diz çöker
  const down = sl > 0.1;
  const strain = Math.sin(t * 30) * 0.03;
  actor(ctx, down
    ? { type: 'A', x: 470, y: GY + 120, h: 480, gait: 'kneel', facing: 1, t, arms: [[0.4, 0.3], [0.2, 0.2]], headTilt: 0.6, lean: 0.25 }
    : { type: 'A', x: 420, y: GY + 20, h: 500, facing: 1, t, lean: 0.75 + strain, legs: [[0.5, -0.2], [-0.3, -0.35]], arms: [[0.55 + strain, 0.45], [0.45, 0.35]], headTilt: -0.5 },
    { rim: [255, 190, 130], light: [1, -0.3], rimW: 6, shadow: { skew: -1.0, sy: -0.25, a: 0.5 } });
  // kasvet sisi ve sisin içinden doğan yazı
  const fg = clamp(sl * 0.6);
  fog(ctx, t, 820, 0.35 + 0.6 * fg, 30, 1000);
  ctx.save(); ctx.globalAlpha = 1;
  words(ctx, [6], t, { font: `italic 600 86px ${F.serif}`, x: 540, y: 1130, maxW: 760, lh: 100, lead: 0.0, rd: 0.5 },
    (c, s, x, y, k, i) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k) * 0.95; c.filter = `blur(${(1 - ease(k)) * 10}px)`; c.fillStyle = '#e8ecf5'; c.shadowColor = 'rgba(200,210,240,0.8)'; c.shadowBlur = 24; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  rain(ctx, t, { n: 380, alpha: 0.25 });
}
// 6 — "Kendini iyi bilen kötülere / ne yarar ki benim iyiliğim?": buğulu camdan ihanet
const IN = mk(), IX = IN.getContext('2d'), MK = mk(), MX = MK.getContext('2d');
function dealRoom(x, t, lt, still) {
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  skyGrad(x, [80, 46, 26], [28, 14, 8], 300, 1300);
  glow(x, 540, 470, 560, [255, 190, 110], 0.65);
  x.strokeStyle = '#1a0e08'; x.lineWidth = 4; x.beginPath(); x.moveTo(540, 300); x.lineTo(540, 440); x.stroke();
  x.fillStyle = '#ffd690'; x.beginPath(); x.ellipse(540, 458, 80, 32, 0, Math.PI, 0); x.fill();
  x.fillStyle = '#140b07'; x.fillRect(110, 1080, 860, 90);
  const sh = still ? 1 : ease((lt - 0.6) / 0.6);
  figure(x, { type: 'F', x: 380, y: 1250, h: 560, facing: 1, color: '#120a08', t, arms: [[lerp(0.2, 1.4, sh), lerp(0.3, 1.5, sh)], [0.1, 0.2]] });
  figure(x, { type: 'B', x: 720, y: 1250, h: 600, facing: -1, color: '#120a08', t, arms: [[lerp(0.2, 1.4, sh), lerp(0.3, 1.5, sh)], [0.6, 2.0]] });
  const ex = lerp(720, 560, still ? 1 : ease((lt - 1.4) / 0.8));
  x.save(); x.translate(ex - 50, 960); x.rotate(-0.15); x.fillStyle = '#efe6cf'; x.fillRect(0, 0, 110, 66); x.strokeStyle = '#a89878'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(55, 36); x.lineTo(110, 0); x.stroke(); x.restore();
  x.fillStyle = 'rgba(255,255,240,0.85)'; x.fillRect(470, 1060, 150, 22);
}
function s_window(ctx, t, lt, len) {
  dealRoom(IX, t, lt);
  ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
  const wx = 110, wy = 300, ww = 860, wh = 1000;
  ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
  ctx.filter = 'blur(7px)'; ctx.drawImage(IN, 0, 0); ctx.filter = 'none';
  ctx.fillStyle = 'rgba(165,178,200,0.42)'; ctx.fillRect(wx, wy, ww, wh);
  // parmakla yazılan yazı: buğu silinen yerden net görüntü
  MX.setTransform(1, 0, 0, 1, 0, 0); MX.globalCompositeOperation = 'source-over'; MX.clearRect(0, 0, W, H);
  MX.save(); MX.translate(0, 0);
  words(MX, [7, 8], t, { font: `600 108px ${F.hand}`, x: 540, y: 470, maxW: 760, lh: 118, breakAt: [8], lead: 0.0, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 108, k); c.fillStyle = '#fff'; c.fillText(s, x, y); c.restore(); if (i % 2 === 0) drips(c, x, y + 6, ww, 70, 640 + i, (t - w.s - 0.3) * 0.9, '#fff', 1); });
  MX.restore(); MX.save();
  TX.setTransform(1, 0, 0, 1, 0, 0); TX.clearRect(0, 0, W, H); TX.drawImage(MK, 0, 0);
  MX.restore();
  MX.globalCompositeOperation = 'source-in'; MX.drawImage(IN, 0, 0); MX.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.save(); ctx.globalAlpha = 0.55; ctx.filter = 'blur(2px) brightness(0)'; ctx.drawImage(TMP, 3, 4); ctx.restore();
  ctx.save(); ctx.filter = 'brightness(1.5) contrast(1.1)'; ctx.drawImage(MK, 0, 0); ctx.restore();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.filter = 'blur(2px)'; ctx.drawImage(TMP, -2, -2); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  // cam damlaları
  const r = rnd(661);
  for (let i = 0; i < 70; i++) { const sx = wx + r() * ww, sy = wy + r() * wh, rr = 3 + r() * 7; const g = ctx.createRadialGradient(sx - rr * 0.3, sy - rr * 0.3, 1, sx, sy, rr); g.addColorStop(0, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(30,40,60,0.3)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, rr, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = '#090a0e'; ctx.lineWidth = 34; ctx.strokeRect(wx, wy, ww, wh);
  ctx.fillStyle = '#0c0d12'; ctx.fillRect(wx - 40, wy + wh + 10, ww + 80, 40);
  // ön planda adamın omzu (odak dışı)
  ctx.save(); ctx.filter = 'blur(7px)';
  const ox = lerp(170, 210, lt / len);
  ctx.fillStyle = '#020204'; ctx.beginPath(); ctx.ellipse(ox + 40, 2060, 560, 440, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.roundRect(ox - 60, 1500, 190, 260, 60); ctx.fill();
  ctx.beginPath(); ctx.arc(ox + 30, 1420, 200, 0, 7); ctx.fill();
    ctx.restore();
  glow(ctx, 540, 800, 700, [255, 170, 90], 0.12);
  rain(ctx, t, { n: 160, alpha: 0.15, splash: false });
}
// 7 — "Kurudu iliğim / Uzak değil ki malum sırrım / feryadımın menzilinden": çatıda haykırış
function billboardText(ctx, line, t, x, y, w, h) {
  const ws = lineWords(line); if (!ws.length) return;
  ctx.save(); ctx.font = `700 74px ${F.osw}`; ctx.fillStyle = '#16161c'; ctx.textAlign = 'center';
  const txt = TR(ws.map(w => w.w).join(' '));
  const parts = []; let cur = '';
  for (const wd of txt.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > w - 40 && cur) { parts.push(cur); cur = wd; } else cur = tt; }
  parts.push(cur);
  parts.forEach((p, i) => ctx.fillText(p, x + w / 2, y + h / 2 + 26 + (i - (parts.length - 1) / 2) * 84));
  ctx.restore();
}
function s_roof(ctx, t, lt, len) {
  const pan = 300 + lt * 25;
  city(ctx, t, { pan, moon: true, moonX: 220, moonY: 300, gy: 1720 });
  // reklam panosu (üçgen döner panel)
  const bx = 430, by = 420, bw = 520, bh = 330;
  ctx.fillStyle = '#0b0b10'; ctx.fillRect(bx + 60, by + bh, 18, 700); ctx.fillRect(bx + bw - 78, by + bh, 18, 700); ctx.fillRect(bx - 14, by - 14, bw + 28, bh + 28);
  const L = [9, 10, 11].map(LS); let cur = 0; for (let i = 0; i < 3; i++) if (t >= L[i] - 0.05) cur = i;
  const flipK = clamp((t - (L[cur] - 0.05)) / 0.35);
  const slats = 12, sw = bw / slats;
  for (let s = 0; s < slats; s++) {
    const k = clamp(flipK * 1.6 - s * 0.05), sc = Math.abs(Math.cos(k * Math.PI));
    const show = k < 0.5 && cur > 0 ? cur - 1 : cur;
    ctx.save(); ctx.beginPath(); ctx.rect(bx + s * sw + sw * (1 - sc) / 2, by, sw * sc, bh); ctx.clip();
    const g = ctx.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, '#f4f1e8'); g.addColorStop(1, '#cfcbc0'); ctx.fillStyle = g; ctx.fillRect(bx, by, bw, bh);
    billboardText(ctx, 9 + show, t, bx, by, bw, bh);
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(bx + s * sw, by, 2, bh);
  }
  for (let i = 0; i < 4; i++) glow(ctx, bx + 60 + i * 133, by - 30, 120, [255, 240, 210], 0.4);
  glow(ctx, bx + bw / 2, by + bh / 2, 500, [255, 240, 220], 0.12);
  // çatı
  ctx.fillStyle = '#050508'; ctx.fillRect(-200, 1560, W + 400, 600);
  ctx.fillRect(760, 1380, 160, 180); ctx.fillRect(780, 1350, 120, 30); // su deposu
  for (const ax of [60, 120]) ctx.fillRect(ax, 1260, 6, 300);
  ctx.strokeStyle = '#050508'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(40, 1300); ctx.lineTo(140, 1300); ctx.stroke();
  // haykıran adam
  const L11 = LS(11), cry = ease((t - L11 + 0.2) / 0.4);
  const info = actor(ctx, { type: 'A', x: 340, y: 1565, h: 520, facing: 1, t, wind: 1.6, headTilt: lerp(0.1, -0.55, cry), arms: [[lerp(0.15, 2.3, cry), lerp(0.2, 2.5, cry)], [lerp(-0.1, -2.2, cry), lerp(0, -2.4, cry)]] },
    { rim: [180, 200, 255], light: [1, -0.6], rimW: 6 });
  // feryat dalgaları
  if (cry > 0) for (let i = 0; i < 5; i++) {
    const q = ((t - L11) * 0.9 + i * 0.2) % 1; ctx.strokeStyle = `rgba(200,215,255,${0.35 * (1 - q) * cry})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(info.head[0] + 20, info.head[1], 60 + q * 700, -1.4, 0.4); ctx.stroke();
  }
  fog(ctx, t, 1250, 0.3, 30, 600);
  rain(ctx, t, { n: 200, alpha: 0.18, splash: false, slant: 0.3 });
}
// 8 — "Ne olur iyi bir haber gönder / en tezinden": telefonda okunmayan mesajlar
function bubble(ctx, x, y, w, h, col, right) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, w, h, 28); ctx.fill();
  ctx.beginPath(); if (right) { ctx.moveTo(x + w - 20, y + h - 4); ctx.lineTo(x + w + 14, y + h + 6); ctx.lineTo(x + w - 4, y + h - 28); } ctx.fill();
}
function s_phone(ctx, t, lt, len) {
  skyGrad(ctx, [6, 8, 16], [14, 18, 30]);
  bokeh(ctx, t, 801, 30, [[255, 180, 110], [120, 160, 230], [255, 90, 90]], 0.3, 40, 140);
  const r0 = -0.05 + Math.sin(t * 1.1) * 0.01;
  ctx.save(); ctx.translate(540, 940); ctx.rotate(r0); ctx.translate(-540, -940);
  ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 60; ctx.fillStyle = '#08080a'; ctx.beginPath(); ctx.roundRect(230, 250, 620, 1340, 70); ctx.fill(); ctx.shadowColor = 'transparent';
  const sx = 255, sy = 280, sw = 570, sh = 1280;
  ctx.save(); ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 52); ctx.clip();
  ctx.fillStyle = '#0f1419'; ctx.fillRect(sx, sy, sw, sh);
  ctx.fillStyle = '#1b232b'; ctx.fillRect(sx, sy, sw, 150);
  ctx.fillStyle = '#4a5a6a'; ctx.beginPath(); ctx.arc(sx + 80, sy + 90, 36, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9edf1'; ctx.font = `600 40px ${SANS}`; ctx.textAlign = 'left'; ctx.fillText('Ailem', sx + 135, sy + 85);
  ctx.fillStyle = '#8a98a6'; ctx.font = `400 26px ${SANS}`; ctx.fillText('son görülme dün 23:47', sx + 135, sy + 120);
  ctx.fillStyle = '#7d8a96'; ctx.font = `500 24px ${SANS}`; ctx.textAlign = 'center'; ctx.fillText('BUGÜN', sx + sw / 2, sy + 205);
  const blue = '#1f5f8b';
  // eski mesajlar
  ctx.textAlign = 'left';
  const old = [['Neredesiniz?', 250], ['Telefonu açın lütfen', 340]];
  for (const [m, yy] of old) { ctx.font = `400 36px ${SANS}`; const mw = ctx.measureText(m).width + 50; bubble(ctx, sx + sw - 30 - mw, sy + yy, mw, 70, blue, true); ctx.fillStyle = '#eef4f8'; ctx.fillText(m, sx + sw - 30 - mw + 25, sy + yy + 47); ctx.fillStyle = '#9fb3c4'; ctx.font = `400 22px ${SANS}`; ctx.fillText('✓', sx + sw - 60, sy + yy + 92); }
  // yeni mesajlar: kelime kelime yazılır
  const L12 = LS(12), L13 = LS(13);
  let y = sy + 470;
  for (const [ln, st] of [[12, L12], [13, L13]]) {
    if (t < st - 0.1) continue;
    ctx.font = `500 44px ${SANS}`;
    const ws = lineWords(ln); const vis = ws.filter(w => t >= w.s - 0.05).map(w => w.w);
    const full = ws.map(w => w.w).join(' ');
    const rows = []; let cur = ''; for (const wd of full.split(' ')) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > sw - 150 && cur) { rows.push(cur); cur = wd; } else cur = tt; } rows.push(cur);
    const bw = Math.max(...rows.map(rr => ctx.measureText(rr).width)) + 56, bh = rows.length * 56 + 34;
    const pop = eOut((t - st + 0.1) / 0.25);
    ctx.save(); ctx.globalAlpha = pop; ctx.translate(0, (1 - pop) * 30);
    bubble(ctx, sx + sw - 30 - bw, y, bw, bh, blue, true);
    ctx.fillStyle = '#f2f7fa'; let n = 0, shown = vis.join(' ');
    rows.forEach((rr, i) => { const part = shown.slice(n, n + rr.length); n += rr.length + 1; ctx.fillText(part, sx + sw - 30 - bw + 28, y + 62 + i * 56); });
    ctx.fillStyle = '#9fb3c4'; ctx.font = `400 22px ${SANS}`; ctx.fillText('✓', sx + sw - 60, y + bh + 22);
    ctx.restore();
    y += bh + 50;
  }
  ctx.fillStyle = '#7d8a96'; ctx.font = `italic 400 26px ${SANS}`; ctx.textAlign = 'right'; ctx.fillText('Görülmedi', sx + sw - 40, y + 10);
  ctx.fillStyle = '#1b232b'; ctx.fillRect(sx, sy + sh - 120, sw, 120); ctx.fillStyle = '#28323c'; ctx.beginPath(); ctx.roundRect(sx + 30, sy + sh - 95, sw - 140, 70, 35); ctx.fill();
  // ekrandaki yağmur damlaları
  const r = rnd(811);
  for (let i = 0; i < 26; i++) { const dx = sx + r() * sw, dy = sy + r() * sh, rr = 6 + r() * 16; const g = ctx.createRadialGradient(dx - rr * 0.3, dy - rr * 0.3, 1, dx, dy, rr); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(0.7, 'rgba(160,190,220,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, rr, 0, 7); ctx.fill(); }
  ctx.restore();
  ctx.restore();
  glow(ctx, 540, 900, 700, [120, 170, 230], 0.12);
  // başparmak
  ctx.save(); ctx.filter = 'blur(2px)'; ctx.fillStyle = '#120d0b'; ctx.beginPath(); ctx.ellipse(880, 1500, 120, 60, -0.8, 0, 7); ctx.fill(); ctx.fillRect(820, 1520, 400, 500); ctx.restore();
  rain(ctx, t, { n: 260, alpha: 0.2, splash: false });
  lensDrops(ctx, t, 0.6);
}
// 9 — "Kulaklarım dilimin müşterisi ezelden": çatlak aynada kendisiyle konuşma
function s_mirror(ctx, t, lt, len) {
  ctx.fillStyle = '#0b0d10'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 3; for (let y = 0; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  const bx = 540 + Math.sin(lt * 2.0) * 70, by = 210;
  ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(540, -10); ctx.lineTo(bx, by); ctx.stroke();
  // ayna
  const mx = 160, my = 330, mw = 760, mh = 940;
  ctx.fillStyle = '#1c1e22'; ctx.fillRect(mx - 24, my - 24, mw + 48, mh + 48);
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, mw, mh); ctx.clip();
  skyGrad(ctx, [26, 30, 38], [10, 12, 16], my, my + mh);
  glow(ctx, 1080 - bx, my + 40, 500, [255, 220, 170], 0.25);
  // yansıma: adam kameraya dönük, omuz plan
  actor(ctx, { type: 'A', x: 560, y: 2250, h: 1500, facing: -1, t, arms: [[0, 0], [0, 0]], headTilt: 0.05 }, { rim: [255, 215, 170], light: [(540 - bx) / 70 * 0.6, -1], rimW: 7 });
  ctx.restore();
  // çatlaklar
  const r = rnd(901); ctx.strokeStyle = 'rgba(220,230,255,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { let x = 760, y = 980, a = r() * 7; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 6; s++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 70; y += Math.sin(a) * 70; ctx.lineTo(x, y); } ctx.stroke(); }
  // aynaya yazılan söz (beyaz kalem)
  ctx.save(); ctx.translate(540, 520); ctx.rotate(-0.03);
  words(ctx, [14], t, { font: `600 104px ${F.hand}`, x: 0, y: 0, maxW: 680, lh: 116, lead: 0.0, rd: 0.3 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); revealClip(c, x, y, c.measureText(s).width, 104, k); c.fillStyle = '#f3f1ea'; c.shadowColor = 'rgba(255,255,255,0.35)'; c.shadowBlur = 10; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  ctx.fillStyle = 'rgba(200,220,255,0.05)'; ctx.fillRect(mx, my, mw, mh);
  // ampul
  ctx.fillStyle = '#fff2d6'; ctx.beginPath(); ctx.arc(bx, by + 28, 26, 0, 7); ctx.fill();
  glow(ctx, bx, by + 28, 520, [255, 210, 150], 0.45); glow(ctx, bx, by + 28, 90, [255, 250, 230], 0.9);
  ctx.fillStyle = '#5a5e66'; ctx.fillRect(250, 1330, 580, 90); ctx.fillStyle = '#0b0c0f'; ctx.fillRect(250, 1420, 580, 600);
}
// 10 — "Dediler Yunus'a / 'Bal dudaktan acı kelamlar etme'": şemsiyeli kalabalık, afiş
function s_crowd(ctx, t, lt, len) {
  ctx.drawImage(BRICK, 0, 0); ctx.fillStyle = 'rgba(8,10,20,0.55)'; ctx.fillRect(0, 0, W, H);
  // afiş
  ctx.save(); ctx.translate(540, 680); ctx.rotate(0.015);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#d7c79e'; ctx.fillRect(-370, -360, 740, 700); ctx.shadowColor = 'transparent';
  ctx.globalAlpha = 0.18; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(NOISE, -370, -360, 740, 700); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 6; ctx.strokeRect(-345, -335, 690, 650);
  words(ctx, [15], t, { font: `400 54px ${F.type}`, x: 0, y: -250, maxW: 640, lh: 60, upper: true, lead: 0.05, rd: 0.15 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = k; c.fillStyle = '#3a2a1a'; c.fillText(s, x, y); c.restore(); });
  ctx.fillStyle = '#3a2a1a'; ctx.fillRect(-220, -215, 440, 4);
  words(ctx, [16], t, { font: `700 96px ${F.serif}`, x: 0, y: -100, maxW: 640, lh: 108, lead: 0.05, rd: 0.2 },
    (c, s, x, y, k, i, w, ww) => {
      if (k <= 0) return; c.save(); c.globalAlpha = ease(k);
      const g = c.createLinearGradient(0, y - 80, 0, y + 10); g.addColorStop(0, '#f4b43a'); g.addColorStop(1, '#a85e10'); c.fillStyle = g; c.fillText(s, x, y); c.restore();
      drips(c, x + 6, y + 4, ww - 12, 96, 1010 + i, (t - w.s - 0.1) * 0.7, 'rgba(214,138,30,0.92)', 3);
    });
  ctx.restore();
  // ıslak afiş parlaması
  glow(ctx, 760, 420, 360, [255, 220, 170], 0.12);
  ctx.fillStyle = '#07080b'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.25);
  // kalabalık: şemsiyeler, ortada başı önde adam
  const r = rnd(1001);
  const crowd = [[60, 1], [200, 1], [880, -1], [1010, -1], [330, 1], [760, -1]];
  for (const [cx, f] of crowd) {
    const h = 520 + r() * 80, y = GY + 120 + r() * 120;
    actor(ctx, { type: r() < 0.3 ? 'W' : 'F', x: cx, y, h, facing: f, t, arms: [[0.8, 2.6], r() < 0.5 ? [f > 0 ? -1.5 : -1.5, -1.6] : [0.1, 0.2]] },
      { post: (X, info) => { const [hx, hy] = info.head; const ux = hx + f * 10, uy = hy - h * 0.12; X.fillStyle = '#040406'; X.beginPath(); X.ellipse(ux, uy, h * 0.3, h * 0.17, f * -0.08, Math.PI, 0); X.fill(); X.fillRect(ux - 3, uy, 6, h * 0.25); X.strokeStyle = '#040406'; X.lineWidth = 3; X.beginPath(); for (let k = -3; k <= 3; k++) { X.moveTo(ux, uy - h * 0.17); X.lineTo(ux + k * h * 0.1, uy); } X.stroke(); },
        rim: [150, 175, 230], light: [0, -1], rimW: 4, rimA: 0.7 });
  }
  actor(ctx, { type: 'A', x: 545, y: GY + 60, h: 470, facing: 1, t, headTilt: 0.55, arms: [[0.05, 0.1], [0, 0.05]] },
    { rim: [255, 200, 150], light: [0, -1], rimW: 5, shadow: { skew: 0.2, sy: -0.2, a: 0.4 } });
  glow(ctx, 545, GY - 300, 300, [255, 190, 120], 0.12);
  rain(ctx, t, { n: 420, alpha: 0.28 });
}
// 11 — "Demesi hayli kolay / yaşamayanın bu dertle": lüks araba su sıçratır
function car(ctx, x, y, t) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#050608';
  ctx.beginPath(); ctx.moveTo(-430, 0); ctx.lineTo(-440, -120); ctx.quadraticCurveTo(-420, -150, -330, -155); ctx.lineTo(-200, -250); ctx.quadraticCurveTo(-40, -275, 140, -250); ctx.lineTo(280, -160); ctx.quadraticCurveTo(430, -150, 450, -95); ctx.lineTo(455, 0); ctx.fill();
  ctx.fillStyle = 'rgba(70,80,100,0.7)'; ctx.beginPath(); ctx.moveTo(-180, -235); ctx.quadraticCurveTo(-40, -258, 40, -240); ctx.lineTo(40, -165); ctx.lineTo(-290, -165); ctx.fill();
  ctx.beginPath(); ctx.moveTo(60, -240); ctx.quadraticCurveTo(130, -238, 250, -165); ctx.lineTo(60, -165); ctx.fill();
  // arka camda puro
  ctx.fillStyle = '#0a0a0e'; ctx.beginPath(); ctx.arc(-170, -200, 32, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(-170, -228, 52, 9, 0, 0, 7); ctx.fill(); ctx.fillRect(-196, -262, 52, 34);
  glow(ctx, -122, -192, 40, [255, 110, 40], 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(-420, -110, 860, 5);
  for (const wx of [-280, 290]) { ctx.fillStyle = '#020203'; ctx.beginPath(); ctx.arc(wx, 0, 76, 0, 7); ctx.fill(); ctx.fillStyle = '#2a2c32'; ctx.beginPath(); ctx.arc(wx, 0, 36, 0, 7); ctx.fill(); }
  glow(ctx, 450, -90, 420, [255, 245, 220], 0.6); glow(ctx, 450, -90, 70, [255, 255, 255], 1);
  glow(ctx, -440, -100, 160, [255, 40, 40], 0.7);
  ctx.restore();
}
function s_splash(ctx, t, lt, len) {
  city(ctx, t, { pan: 900, moon: false, storm: 0.4, gy: 1350 });
  ctx.fillStyle = '#0d0c12'; ctx.fillRect(100, 280, 880, 560);
  // iki sıra neon
  ctx.save();
  const ny = words(ctx, [17], t, { font: `400 104px ${F.neon}`, x: 540, y: 420, maxW: 800, lh: 116, lead: 0.05, rd: 0.12 },
    (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 104, [255, 150, 70], t, i));
  words(ctx, [18], t, { font: `400 96px ${F.neon}`, x: 540, y: ny + 20, maxW: 820, lh: 108, lead: 0.05, rd: 0.12 },
    (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 96, [255, 90, 150], t, i + 5));
  ctx.restore();
  // kaldırım
  ctx.fillStyle = '#121218'; ctx.fillRect(-200, 1560, W + 400, 30);
  ctx.fillStyle = '#08080c'; ctx.fillRect(-200, 1590, W + 400, 600);
  reflect(ctx, 1350, 0.45, 4);
  // araba geçer
  const cT = LS(17) + 0.8, cx = lerp(-700, 1900, clamp((t - cT) / 1.0));
  car(ctx, cx, 1500, t);
  // adam kaldırımda; su sıçrayınca kolunu kaldırır
  const hit = clamp((cx - 300) / 300), cover = ease(hit * 2);
  actor(ctx, { type: 'A', x: 760, y: 1565, h: 500, facing: -1, t, lean: -0.1 * cover, headTilt: 0.3, arms: [[lerp(0, 2.2, cover), lerp(0.1, 3.0, cover)], [0.05, 0.1]] },
    { rim: [255, 170, 120], light: [-0.6, -1], rimW: 5 });
  // sıçrayan su
  if (hit > 0 && hit < 1.6) {
    const r = rnd(1101), q = clamp((t - cT - 0.35) / 0.9);
    for (let i = 0; i < 160; i++) {
      const a = -Math.PI * (0.15 + r() * 0.6), sp = 300 + r() * 900, tt = q * 1.0;
      const px = 450 + r() * 300 + Math.cos(a) * sp * tt * -0.6 + tt * 400, py = 1520 + Math.sin(a) * sp * tt + 1400 * tt * tt;
      if (py > 1600) continue;
      ctx.fillStyle = `rgba(200,215,240,${0.7 * (1 - q)})`; ctx.beginPath(); ctx.ellipse(px, py, 3 + r() * 5, 6 + r() * 8, a, 0, 7); ctx.fill();
    }
  }
  rain(ctx, t, { n: 380, alpha: 0.26, gy: 1590 });
}
// 12 — "Yunus çıkan fırtınada / beli kırılan çiçek": kızın çiçeği kırılır
function s_flower(ctx, t, lt, len) {
  const L19 = LS(19), L20 = LS(20);
  const fl = Math.max(0, Math.exp(-(t - L19) * 6) * (t >= L19 ? 1 : 0), Math.exp(-(t - L20) * 5) * (t >= L20 ? 1 : 0), t > L19 + 0.22 ? Math.exp(-(t - L19 - 0.22) * 9) * 0.6 : 0);
  ctx.drawImage(BRICK, 0, 0);
  ctx.fillStyle = `rgba(6,10,22,${0.72 - 0.55 * fl})`; ctx.fillRect(0, 0, W, H);
  // tebeşir yazı (şimşekle aydınlanır)
  const vis = 0.45 + 0.55 * fl;
  ctx.save(); ctx.translate(540, 470); ctx.rotate(-0.02);
  words(ctx, [19, 20], t, { font: `600 108px ${F.hand}`, x: 0, y: 0, maxW: 720, lh: 120, breakAt: [20], lead: 0.05, rd: 0.25 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 108, k); c.globalAlpha = vis; c.fillStyle = w.line === 20 ? '#ff5a52' : '#f0efe8'; c.shadowColor = 'rgba(255,255,255,0.3)'; c.shadowBlur = 6 + 20 * fl; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  ctx.fillStyle = '#07080b'; ctx.fillRect(-200, 1480, W + 400, 600);
  // saksı ve etiket
  ctx.fillStyle = '#7a3a22'; ctx.beginPath(); ctx.moveTo(400, 1280); ctx.lineTo(680, 1280); ctx.lineTo(640, 1500); ctx.lineTo(440, 1500); ctx.fill();
  ctx.fillStyle = '#8a4530'; ctx.fillRect(385, 1260, 310, 44);
  ctx.save(); ctx.translate(690, 1380); ctx.rotate(0.12 + Math.sin(t * 6) * 0.05);
  ctx.fillStyle = '#f3efe2'; ctx.fillRect(0, 0, 150, 110);
  ctx.strokeStyle = '#2a4aa0'; ctx.lineWidth = 3;
  for (const [fx, fh] of [[35, 60], [75, 66], [112, 36]]) { ctx.beginPath(); ctx.arc(fx, 96 - fh, 8, 0, 7); ctx.moveTo(fx, 104 - fh); ctx.lineTo(fx, 96 - fh * 0.3); ctx.lineTo(fx - 10, 100); ctx.moveTo(fx, 96 - fh * 0.3); ctx.lineTo(fx + 10, 100); ctx.moveTo(fx - 12, 100 - fh * 0.7); ctx.lineTo(fx + 12, 100 - fh * 0.7); ctx.stroke(); }
  ctx.fillStyle = '#d02a2a'; ctx.beginPath(); ctx.arc(52, 18, 7, 0, 7); ctx.arc(62, 18, 7, 0, 7); ctx.moveTo(45, 21); ctx.lineTo(57, 34); ctx.lineTo(69, 21); ctx.fill();
  ctx.restore();
  // çiçek: rüzgarda eğilir, sonra kırılır
  const snapT = L20 + 0.35, broke = t > snapT;
  const bend = 0.25 + 0.2 * Math.sin(t * 5) + 0.15 * Math.sin(t * 13) + (t > L19 ? 0.25 : 0);
  const base = [540, 1270];
  const mid = [base[0] + Math.sin(bend * 0.5) * 180, base[1] - Math.cos(bend * 0.5) * 180];
  ctx.strokeStyle = '#1e4a16'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(...base); ctx.lineTo(...mid); ctx.stroke();
  const ang = broke ? bend + 1.9 * eOut((t - snapT) / 0.35) : bend;
  const top = [mid[0] + Math.sin(ang) * 220, mid[1] - Math.cos(ang) * 220];
  ctx.beginPath(); ctx.moveTo(...mid); ctx.lineTo(...top); ctx.stroke();
  ctx.fillStyle = '#2a6a1e'; ctx.beginPath(); ctx.ellipse(mid[0] - 40, mid[1] + 30, 50, 18, 0.6, 0, 7); ctx.fill();
  const pet = broke ? 1 - clamp((t - snapT) / 0.8) * 0.4 : 1;
  for (let p = 0; p < 7; p++) { const a = p / 7 * Math.PI * 2 + ang; ctx.fillStyle = `rgb(${200 + p * 6},${30 + p * 4},${40})`; ctx.beginPath(); ctx.ellipse(top[0] + Math.cos(a) * 40 * pet, top[1] + Math.sin(a) * 40 * pet, 44, 24, a, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.arc(top[0], top[1], 20, 0, 7); ctx.fill();
  glow(ctx, top[0], top[1], 220, [255, 60, 60], 0.18);
  // uçuşan yapraklar
  if (broke) { const r = rnd(1201); for (let i = 0; i < 14; i++) { const q = (t - snapT) * (0.6 + r() * 0.8); const px = top[0] + q * (300 + r() * 500), py = top[1] - 200 * q + 500 * q * q * r(); ctx.save(); ctx.translate(px, py); ctx.rotate(q * 8 + i); ctx.fillStyle = '#d42a30'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  if (fl > 0.02) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(190,205,255,${0.35 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  rain(ctx, t, { n: 800, alpha: 0.38, slant: 0.45, speed: 2900, gy: 1480 });
}
// 13 — "Gördüklerime inanmam gerek / ama nasıl olacak": vitrin kırılır, parçalarda anılar
const SHARDS = (() => {
  const r = rnd(1301), cx = 540, cy = 980, n = 14, out = [];
  const angs = []; for (let i = 0; i < n; i++) angs.push(i / n * Math.PI * 2 + (r() - 0.5) * 0.3);
  for (let i = 0; i < n; i++) {
    const a0 = angs[i], a1 = angs[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0);
    const r1 = 260 + r() * 140, r2 = 1600;
    out.push({ pts: [[cx + Math.cos(a0) * 26, cy + Math.sin(a0) * 26], [cx + Math.cos(a1) * 26, cy + Math.sin(a1) * 26], [cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1], [cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1]], mem: i % 4, spin: (r() - 0.5) * 1.0, v: 0.5 + r() * 0.7, a: (a0 + a1) / 2 });
    out.push({ pts: [[cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1], [cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1], [cx + Math.cos(a1) * r2, cy + Math.sin(a1) * r2], [cx + Math.cos(a0) * r2, cy + Math.sin(a0) * r2]], mem: (i + 2) % 4, spin: (r() - 0.5) * 0.6, v: 0.25 + r() * 0.4, a: (a0 + a1) / 2 });
  }
  return out;
})();
const MEM = {};
function s_shatter(ctx, t, lt, len) {
  ctx.fillStyle = '#020206'; ctx.fillRect(0, 0, W, H);
  glow(ctx, 540, 980, 1000, [90, 110, 200], 0.35);
  const q = lt * 0.55;  // yavaş çekim
  const mems = [MEM.past, MEM.daughter, MEM.train, MEM.deal];
  for (const s of SHARDS) {
    const cxp = s.pts.reduce((a, p) => a + p[0], 0) / 4, cyp = s.pts.reduce((a, p) => a + p[1], 0) / 4;
    const d = q * s.v * 170, z = 1 + q * s.v * 0.1;
    ctx.save();
    ctx.translate(cxp + Math.cos(s.a) * d, cyp + Math.sin(s.a) * d + q * q * 30); ctx.rotate(s.spin * q * 0.4); ctx.scale(z, z); ctx.translate(-cxp, -cyp);
    ctx.beginPath(); s.pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
    ctx.save(); ctx.clip();
    ctx.globalAlpha = 0.92; ctx.drawImage(mems[s.mem], 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(70,100,190,0.2)'; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    ctx.strokeStyle = 'rgba(220,235,255,0.9)'; ctx.lineWidth = 3; ctx.shadowColor = 'rgba(170,200,255,1)'; ctx.shadowBlur = 14; ctx.stroke();
    ctx.restore();
  }
  const r = rnd(1311);
  for (let i = 0; i < 150; i++) { const a = r() * 7, sp = 200 + r() * 900; const x = 540 + Math.cos(a) * sp * q * 0.8, y = 980 + Math.sin(a) * sp * q * 0.8 + q * q * 60; ctx.fillStyle = `rgba(220,235,255,${0.85 * Math.max(0, 1 - q / 2)})`; ctx.fillRect(x, y, 3, 3); }
  // kazınmış (camdan) yazı
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 380, W, 560);
  words(ctx, [21], t, { font: `700 104px ${F.serif}`, x: 540, y: 560, maxW: 780, lh: 116, lead: 0.05, rd: 0.18 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.translate(0, (1 - ease(k)) * 16); c.fillStyle = '#f4f6ff'; c.shadowColor = 'rgba(160,190,255,0.95)'; c.shadowBlur = 26; c.fillText(s, x, y); c.restore(); });
  words(ctx, [22], t, { font: `italic 600 80px ${F.serif}`, x: 540, y: 840, maxW: 780, lh: 90, lead: 0.05, rd: 0.2 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#b9c8f0'; c.shadowColor = 'rgba(160,190,255,0.8)'; c.shadowBlur = 16; c.fillText(s, x, y); c.restore(); });
}
// 14 — "bana biri bunu anlatsın / Külahıma anlatsın": ara sokakta yüzleşme, kasket yere
function s_alley(ctx, t, lt, len) {
  const L24 = LS(24), throwT = L24 + 0.1;
  ctx.drawImage(BRICK, 0, 0); ctx.fillStyle = 'rgba(6,8,18,0.6)'; ctx.fillRect(0, 0, W, H);
  // kapı ve neon
  ctx.fillStyle = '#0a0a0e'; ctx.fillRect(140, 640, 260, 840);
  ctx.fillStyle = 'rgba(30,26,22,0.9)'; ctx.fillRect(160, 660, 220, 820);
  // lamba sağda; F'nin gölgesi duvarda patron
  cone(ctx, 900, 560, 40, 420, GY + 60, [255, 190, 120], 0.22, t, 40);
  glow(ctx, 900, 560, 380, [255, 170, 100], 0.45); glow(ctx, 900, 560, 60, [255, 235, 200], 0.9);
  ctx.save(); ctx.globalAlpha = 0.72 * ease(lt / 0.8); ctx.filter = 'blur(6px)';
  figure(ctx, { type: 'B', x: 470, y: GY, h: 1100, color: '#000', facing: 1, t, cigar: false, arms: [[0.3, 0.5], [0.5, 1.8]] });
  ctx.restore();
  glow(ctx, 470 + 1100 * 0.068 * 0.9 + 66, GY - 1100 * 0.8, 70, [255, 90, 30], 0.5 * ease(lt / 0.8) * (0.7 + 0.3 * Math.sin(t * 5)));
  ctx.save();
  words(ctx, [23], t, { font: `400 104px ${F.neon}`, x: 540, y: 400, maxW: 780, lh: 118, lead: 0.05, rd: 0.12 },
    (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 104, [110, 220, 255], t, i));
  ctx.restore();
  // graffiti: külahıma anlatsın
  ctx.save(); ctx.translate(560, 690); ctx.rotate(-0.05);
  words(ctx, [24], t, { font: `400 110px ${F.spray}`, x: 0, y: 0, maxW: 760, lh: 120, lead: 0.05, rd: 0.35 },
    (c, s, x, y, k, i, w, ww) => sprayWord(c, s, x, y, k, ww, 110, '#f2d23c', 1400 + i, t, w.s));
  ctx.restore();
  ctx.fillStyle = '#07080b'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.35);
  actor(ctx, { type: 'F', x: 760, y: GY + 30, h: 500, facing: -1, t, arms: [[0.1, 0.2], [0.05, 0.1]] }, { rim: [255, 190, 130], light: [1, -0.5], rimW: 6, shadow: { skew: -1.2, sy: -0.3, a: 0.55 } });
  // A: önce karşısında durur, sonra kasketi fırlatır ve döner gider
  const thr = ease((t - throwT) / 0.3), walk = Math.max(0, t - throwT - 0.8);
  const turned = walk > 0;
  const info = actor(ctx, {
    type: 'A', x: 360 - walk * 150, y: GY + 50, h: 510, facing: turned ? -1 : 1, gait: turned ? 'walk' : 'stand', phase: walk * 6, t, cap: t < throwT + 0.15,
    arms: turned ? undefined : [[lerp(0.1, 2.6, thr) - (t > throwT + 0.15 ? lerp(0, 2.4, ease((t - throwT - 0.15) / 0.25)) : 0), lerp(0.2, 2.8, thr) - (t > throwT + 0.15 ? 2.4 * ease((t - throwT - 0.15) / 0.25) : 0)], [0.05, 0.1]]
  }, { rim: [150, 175, 255], light: [-1, -0.4], rimW: 5, shadow: { skew: -1.2, sy: -0.3, a: 0.5 } });
  // kasket uçar, su birikintisine düşer
  if (t > throwT + 0.15) {
    const k = clamp((t - throwT - 0.15) / 0.7), cx = lerp(info.head[0] + 30, 560, k), cy = lerp(info.head[1] - 40, GY + 90, k) - Math.sin(k * Math.PI) * 220;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(k * 5);
    ctx.fillStyle = '#050508'; ctx.beginPath(); ctx.ellipse(0, 0, 40, 20, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.ellipse(36, 0, 28, 7, 0, 0, 7); ctx.fill();
    ctx.restore();
    if (k >= 1) { const q = (t - throwT - 0.85); for (let i = 0; i < 3; i++) { const rr = 30 + ((q * 120 + i * 50) % 160); ctx.strokeStyle = `rgba(200,215,255,${0.5 * (1 - rr / 190)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(560, GY + 92, rr, rr * 0.25, 0, 0, 7); ctx.stroke(); } }
  }
  rain(ctx, t, { n: 560, alpha: 0.32, slant: -0.18, speed: 2800 });
}
// 15 — "Sevdiklerime kavuşmam gerek / ama nasıl olacak": koşu, kelimeler tabelalarda
const SIGNSTY = [[[255, 90, 150], 'neon'], [[255, 200, 120], 'box'], [[110, 210, 255], 'neon'], [[255, 160, 70], 'box'], [[200, 120, 255], 'neon'], [[255, 230, 160], 'box']];
function s_run(ctx, t, lt, len) {
  const pan = 2000 + lt * 1400;
  city(ctx, t, { storm: 0.5, pan, moon: false });
  for (let i = 0; i < 3; i++) lamp(ctx, ((i * 520 - lt * 1400) % 1560 + 1560) % 1560 - 300, t, 1);
  // kelime tabelaları: her kelime kendi zamanında merkeze gelir
  const ws = [...lineWords(25), ...lineWords(26)];
  ws.forEach((w, i) => {
    const sx = 540 + (w.s + 0.25 - t) * 820; if (sx < -600 || sx > 1700) return;
    const [col, sty] = SIGNSTY[i % SIGNSTY.length], y = 520 + (i % 2) * 180;
    ctx.save(); ctx.font = `${sty === 'neon' ? '400' : '700'} 96px ${sty === 'neon' ? F.neon : F.osw}`; const tw = ctx.measureText(w.w).width;
    ctx.fillStyle = '#0a0a0e'; ctx.fillRect(sx - 4, y - 300, 8, 200);
    if (sty === 'box') { ctx.fillStyle = rgba(col, 0.95); ctx.fillRect(sx - tw / 2 - 40, y - 110, tw + 80, 150); glow(ctx, sx, y - 35, tw, col, 0.3); ctx.fillStyle = '#1a1210'; ctx.fillText(w.w, sx - tw / 2, y + 2); }
    else { ctx.fillStyle = '#0c0b10'; ctx.fillRect(sx - tw / 2 - 40, y - 110, tw + 80, 150); neonWord(ctx, w.w, sx - tw / 2, y, 1, tw, 96, col, t, i); }
    ctx.restore();
  });
  reflect(ctx, GY, 0.4);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const r = rnd(1501);
  for (let i = 0; i < 40; i++) { const y = r() * H, x = ((r() * W * 2 - lt * 3000 * (0.5 + r())) % (W * 2) + W * 2) % (W * 2) - W * 0.5; ctx.fillStyle = `rgba(200,215,255,${0.06 + r() * 0.1})`; ctx.fillRect(x, y, 200 + r() * 300, 2); }
  ctx.restore();
  const fx = 470 + Math.sin(lt * 1.3) * 30;
  actor(ctx, { type: 'A', x: fx, y: GY + 60, h: 540, gait: 'run', phase: t * 12, facing: 1, t, cap: false }, { rim: [255, 200, 140], light: [-1, -0.5], rimW: 6 });
  rain(ctx, t, { n: 600, alpha: 0.36, slant: -0.6, speed: 3000 });
  lensDrops(ctx, t, 0.7);
}
// 16 — "bana biri bunu anlatsın / Külahıma anlatsın": gar, kalkış tabelası, kavuşma
function flapRow(ctx, txt, x, y, cw, chh, t, st, seed) {
  const r = rnd(seed); const A = 'ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ';
  ctx.font = `700 ${chh * 0.72}px ${F.osw}`; ctx.textAlign = 'center';
  for (let i = 0; i < txt.length; i++) {
    const cx = x + i * cw, settle = st + i * 0.035 + 0.25 + r() * 0.15;
    ctx.fillStyle = '#121316'; ctx.fillRect(cx + 2, y, cw - 4, chh);
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(cx + 2, y + chh / 2 - 1, cw - 4, 2);
    let ch = ' ';
    if (t >= st) ch = t >= settle ? txt[i] : A[Math.floor((t * 30 + i * 7)) % A.length];
    const flip = t >= st && t < settle;
    ctx.fillStyle = flip ? '#d9d2bc' : '#f3e9c8'; ctx.fillText(ch, cx + cw / 2, y + chh * 0.78);
  }
}
function station(ctx, t, o = {}) {
  skyGrad(ctx, o.top || [10, 12, 22], o.bot || [34, 38, 56], -200, GY);
  tile(ctx, FAR, 300, -120, 0.7);
  ctx.fillStyle = '#08090e'; ctx.fillRect(-200, -200, W + 400, 280);
  for (let i = 0; i < 4; i++) { const px = 80 + i * 320; ctx.fillStyle = '#0a0b10'; ctx.fillRect(px, 60, 40, GY); }
  ctx.fillStyle = '#0f1118'; ctx.fillRect(-200, GY + 60, W + 400, H);
  ctx.fillStyle = '#c9a040'; ctx.fillRect(-200, GY + 60, W + 400, 10);
  for (const lx of [300, 940]) { glow(ctx, lx, 90, 360, [255, 220, 170], 0.4); }
}
function s_station(ctx, t, lt, len) {
  const dawn = ease((lt - 2.6) / 1.8);
  station(ctx, t, { top: mixc([10, 12, 22], [255, 160, 110], dawn), bot: mixc([34, 38, 56], [255, 214, 160], dawn) });
  if (dawn > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const g = ctx.createLinearGradient(1080, 200, 300, 1700); g.addColorStop(0, `rgba(255,210,150,${0.18 * dawn})`); g.addColorStop(1, 'rgba(255,210,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(1100, 150 + i * 90); ctx.lineTo(1100, 190 + i * 90); ctx.lineTo(-300, 1500 + i * 160); ctx.lineTo(-300, 1380 + i * 160); ctx.fill(); }
    ctx.restore();
  }
  // kalkış tabelası
  const bx = 120, by = 300, bw = 840;
  ctx.fillStyle = '#060709'; ctx.fillRect(bx - 20, by - 20, bw + 40, 430);
  ctx.strokeStyle = '#0a0b0e'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(bx + 120, 60); ctx.lineTo(bx + 120, by - 20); ctx.moveTo(bx + bw - 120, 60); ctx.lineTo(bx + bw - 120, by - 20); ctx.stroke();
  ctx.fillStyle = '#e0b74a'; ctx.font = `500 34px ${F.osw}`; ctx.textAlign = 'left'; ctx.fillText('KALKIŞ  •  VARIŞ', bx + 10, by + 30);
  ctx.textAlign = 'right'; ctx.fillText('06:12', bx + bw - 10, by + 30);
  const l27 = TR(lineWords(27).map(w => w.w).join(' ')), l28 = TR(lineWords(28).map(w => w.w).join(' '));
  const cw = bw / 23;
  flapRow(ctx, l27.padEnd(23).slice(0, 23), bx, by + 60, cw, 70, t, LS(27), 1601);
  flapRow(ctx, ''.padEnd(23), bx, by + 145, cw, 70, t, 99, 1602);
  flapRow(ctx, l28.padEnd(23).slice(0, 23), bx, by + 230, cw, 70, t, LS(28), 1603);
  flapRow(ctx, ''.padEnd(23), bx, by + 315, cw, 70, t, 99, 1604);
  glow(ctx, 540, by + 200, 600, [255, 220, 150], 0.08);
  // tren gelir
  const tx = lerp(-300, 1650, eOut(lt / 1.9));
  train(ctx, tx, GY + 60, t, { door: ease((lt - 1.9) / 0.4), head: lt < 2.2 });
  const r = rnd(1611);
  for (let i = 0; i < 26; i++) { const sx = 100 + r() * 900, age = (lt * 0.6 + r()) % 1; const sy = GY + 40 - age * 400; ctx.fillStyle = `rgba(230,230,240,${0.12 * (1 - age) * clamp((lt - 1.2) * 2)})`; ctx.beginPath(); ctx.arc(sx, sy, 60 + age * 160, 0, 7); ctx.fill(); }
  const door = tx - 760 - 740 + 320 + 55;
  const run = ease((lt - 2.2) / 1.1), ax = 840, hug = lt > 3.3;
  const rim = mixc([255, 200, 150], [255, 230, 190], dawn);
  if (lt > 2.0) {
    actor(ctx, { type: 'W', x: lerp(door, 690, ease((lt - 2.9) / 1.2)), y: GY + 130, h: 450, facing: 1, gait: lt > 2.9 && lt < 4.1 ? 'walk' : 'stand', phase: t * 6, t }, { rim, light: [1, -0.6], rimW: 5, alpha: clamp((lt - 2.0) * 3) });
    actor(ctx, { type: 'D', x: hug ? ax - 80 : lerp(door, ax - 80, run), y: GY + 140, h: 270, facing: 1, gait: hug ? 'stand' : 'run', phase: t * 13, t, arms: hug ? [[2.2, 2.0], [2.0, 1.8]] : undefined }, { rim, light: [1, -0.6], rimW: 4, alpha: clamp((lt - 2.0) * 3) });
  }
  actor(ctx, { type: 'A', x: ax, y: GY + 140, h: 500, facing: -1, gait: lt > 2.6 ? 'kneel' : 'stand', t, cap: false, arms: lt > 2.6 ? [[1.3, 2.3], [1.1, 2.1]] : undefined }, { rim, light: [1, -0.6], rimW: 6 });
  if (hug) glow(ctx, ax - 40, GY - 60, 380, [255, 220, 170], 0.45 * ease((lt - 3.3) / 0.6));
  if (lt > 2.9) { const q = lt - 2.9, r2 = rnd(1621); for (let i = 0; i < 16; i++) { const bx2 = 300 + r2() * 600 + q * (r2() - 0.3) * 500, by2 = GY + 40 - q * (300 + r2() * 500) - q * q * 120; flyBird(ctx, bx2, by2, 26 + r2() * 26 + q * 12, t * 16 + i, 'rgba(250,248,240,0.95)'); } }
  rain(ctx, t, { n: Math.floor(320 * (1 - dawn)), alpha: 0.25, splash: false });
}

// --------------------------------------------------------------- anı kareleri (kırık camda)
function memPast(x) {
  skyGrad(x, [255, 170, 110], [150, 70, 40]);
  glow(x, 700, 700, 900, [255, 200, 130], 0.6);
  x.fillStyle = '#3a2018'; x.fillRect(200, 780, 680, 700);
  x.fillStyle = 'rgb(255,200,130)'; x.fillRect(260, 960, 560, 520);
  x.fillStyle = '#1e0e0a'; x.fillRect(260, 820, 560, 100); x.fillStyle = '#ff8aa8'; x.font = `600 76px ${F.neon}`; x.textAlign = 'center'; x.fillText('İKİ DOST', 540, 895);
  x.fillStyle = '#20100a'; x.fillRect(0, 1480, W, 440);
  figure(x, { type: 'A', x: 380, y: 1500, h: 520, color: '#1d0d08', arms: [[1.45, 1.55], [0, 0.1]] });
  figure(x, { type: 'F', x: 700, y: 1500, h: 530, facing: -1, color: '#1d0d08', arms: [[1.45, 1.55], [0.1, 0.2]] });
}
function memDaughter(x) {
  skyGrad(x, [255, 214, 160], [200, 120, 80]);
  glow(x, 300, 500, 800, [255, 240, 200], 0.6);
  x.fillStyle = '#4a2a1c'; x.fillRect(0, 1350, W, 600);
  x.fillStyle = '#7a3a22'; x.beginPath(); x.moveTo(560, 1180); x.lineTo(780, 1180); x.lineTo(750, 1360); x.lineTo(590, 1360); x.fill();
  x.strokeStyle = '#2a6a1e'; x.lineWidth = 10; x.beginPath(); x.moveTo(670, 1180); x.lineTo(680, 950); x.stroke();
  for (let p = 0; p < 7; p++) { const a = p / 7 * 7; x.fillStyle = '#d42a30'; x.beginPath(); x.ellipse(680 + Math.cos(a) * 34, 950 + Math.sin(a) * 34, 38, 20, a, 0, 7); x.fill(); }
  figure(x, { type: 'D', x: 420, y: 1380, h: 420, facing: 1, color: '#3a1a14', coat: '#c0242e', arms: [[1.2, 1.6], [0.2, 0.3]] });
}
function memTrain(x) {
  station(x, 0, {}); train(x, 1300, GY + 60, 0, { head: false });
  figure(x, { type: 'D', x: 610, y: GY - 120, h: 210, color: '#2a1414', coat: '#b3202c', arms: [[2.6, 2.9], [0.1, 0.2]] });
  figure(x, { type: 'W', x: 470, y: GY - 60, h: 270, color: '#2a1414' });
}
function bakeMem() {
  const b = fn => { const c = mk(), x = c.getContext('2d'); fn(x); return c; };
  MEM.past = b(memPast); MEM.daughter = b(memDaughter); MEM.train = b(memTrain);
  MEM.deal = b(x => dealRoom(x, 0, 3, true));
}

// --------------------------------------------------------------- zaman çizelgesi
const T = i => LS(i);
let SCENES = [];
function buildTimeline() {
  SCENES = [
    [0, T(1), s_open, [1.0, 1.08, 540, 760]],
    [T(1), T(2), s_ledgerPast, [1.06, 1.0, 540, 900]],
    [T(2), T(3), s_ledgerNow, [1.0, 1.06, 540, 900]],
    [T(3), T(4), s_villa, [1.1, 1.04, 600, 900]],
    [T(4), T(5) - 0.1, s_thorns, [1.18, 1.26, 560, 1060]],
    [T(5) - 0.1, T(7), s_shutterLift, [1.0, 1.06, 540, 1000]],
    [T(7), T(9) - 0.1, s_window, [1.0, 1.05, 540, 800]],
    [T(9) - 0.1, T(12), s_roof, [1.18, 1.0, 400, 1200]],
    [T(12), T(14), s_phone, [1.0, 1.06, 540, 800]],
    [T(14), T(15), s_mirror, [1.06, 1.0, 540, 800]],
    [T(15), T(17), s_crowd, [1.0, 1.05, 540, 800]],
    [T(17), T(19), s_splash, [1.05, 1.0, 540, 900]],
    [T(19), T(21), s_flower, [1.0, 1.1, 540, 1000]],
    [T(21), T(23), s_shatter, [1.0, 1.04, 540, 900]],
    [T(23), T(25), s_alley, [1.04, 1.0, 540, 900]],
    [T(25), T(27), s_run, [1.0, 1.0, 540, 960]],
    [T(27), DUR + 1, s_station, [1.0, 1.04, 540, 1000]],
  ];
}
// vuruşlar: [zaman, sarsıntı, flaş, renk kayması]
let HITS = [];
const GRADE = { s_ledgerPast: [255, 170, 110, 0.12], s_villa: [255, 120, 170, 0.08], s_window: [255, 160, 90, 0.06], s_shatter: [80, 110, 210, 0.12], s_alley: [80, 110, 210, 0.08], s_station: [255, 190, 140, 0.05], s_thorns: [90, 110, 200, 0.1], s_phone: [80, 120, 200, 0.06] };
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
  buildTimeline(); bakeMem();
  HITS = [[T(6) - 0.03, 0.8, 0.15, 0.6], [T(21), 1.1, 0.9, 1.2], [T(20) + 0.35, 0.25, 0, 0.4], [T(24) + 0.25, 0.25, 0, 0.3]];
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
