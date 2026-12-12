// =====================================================================
//  "Gördüklerime İnanmam Gerek" — İhanet (sinematik silüet hikaye)
//  1080x1920. STORY.render(canvas, t): t = klibin başından saniye.
//  Sözler (window.LY) sahnenin içine yazılır: duvar, defter, neon, cam...
// =====================================================================
(function () {
const W = 1080, H = 1920, GY = 1480, DUR = 51.5;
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

const T = i => LS(i);
let SCENES = [];
// =============================================================== SAHNELER — Gecenin Bir Vakti
// Sokakta büyüyen çocuk. Sodyum turuncu gece; kapüşonlu genç (H), çocukluğu (K).
const SOD = [255, 150, 60], SODL = [255, 190, 120];
function sodiumSky(ctx, k = 1) { skyGrad(ctx, mixc([8, 10, 22], [26, 12, 8], k), mixc([30, 36, 62], [120, 58, 22], k), -200, GY); }
function sodiumCity(ctx, t, o = {}) { city(ctx, t, { top: [22, 10, 8], bot: [110, 52, 20], moon: false, noStars: true, street: [18, 10, 6], ...o }); }
function apartment(ctx, x0, x1, top, seed, lit = 0.15) {
  const r = rnd(seed); ctx.fillStyle = '#120b08'; ctx.fillRect(x0, top, x1 - x0, H);
  for (let y = top + 60; y < GY - 160; y += 170) for (let x = x0 + 50; x < x1 - 120; x += 190) {
    const on = r() < lit; ctx.fillStyle = on ? 'rgba(255,190,110,0.85)' : '#1d130e'; ctx.fillRect(x, y, 110, 120);
    if (on) glow(ctx, x + 55, y + 60, 140, [255, 170, 90], 0.2);
    ctx.fillStyle = '#0c0705'; ctx.fillRect(x - 10, y + 120, 130, 10);
  }
}
function sodLamp(ctx, x, y, t, a = 1) {
  cone(ctx, x, y, 40, 460, GY + 80, SOD, 0.22 * a, t, 60);
  glow(ctx, x, y, 460, SOD, 0.45 * a); glow(ctx, x, y, 60, [255, 225, 170], 0.95 * a);
}
// 0 — "Eksik olmaz kapından hırsızım, uğursuzum": apartman kapısı, kapüşonlu genç geçer
function k_door(ctx, t, lt, len) {
  ctx.drawImage(BRICK, 0, 0); ctx.fillStyle = 'rgba(40,16,4,0.5)'; ctx.fillRect(0, 0, W, H);
  // demir kapı
  ctx.fillStyle = '#1b1c20'; ctx.fillRect(560, 760, 380, 720); ctx.strokeStyle = '#0a0a0c'; ctx.lineWidth = 10; ctx.strokeRect(560, 760, 380, 720);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 3; for (let y = 800; y < 1460; y += 80) { ctx.beginPath(); ctx.moveTo(580, y); ctx.lineTo(920, y); ctx.stroke(); }
  ctx.fillStyle = '#b08a3a'; ctx.fillRect(600, 1110, 16, 50); // kol
  // kapı gözünden süzülen ışık
  const peep = clamp((lt - 1.2) / 0.3) * (1 - clamp((lt - 2.8) / 0.3));
  ctx.fillStyle = `rgba(255,220,160,${0.2 + 0.8 * peep})`; ctx.beginPath(); ctx.arc(750, 980, 9, 0, 7); ctx.fill(); glow(ctx, 750, 980, 60, [255, 200, 130], 0.6 * peep);
  ctx.fillStyle = '#d2c7a8'; ctx.fillRect(700, 880, 100, 34); ctx.fillStyle = '#3a2a18'; ctx.font = `400 22px ${F.type}`; ctx.textAlign = 'center'; ctx.fillText('D: 4', 750, 905);
  // duvarda sprey yazı
  ctx.save(); ctx.translate(500, 470); ctx.rotate(-0.04);
  words(ctx, [0], t, { font: `400 98px ${F.spray}`, x: 0, y: 0, maxW: 760, lh: 112, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => sprayWord(c, s, x, y, k, ww, 98, i >= 3 ? '#ff8a2a' : '#efe9dc', 2000 + i, t, w.s));
  ctx.restore();
  sodLamp(ctx, 180, 330, t);
  ctx.fillStyle = '#0b0806'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.3);
  const x = lerp(-120, 420, ease(lt / len));
  actor(ctx, { type: 'H', x, y: GY + 30, h: 520, facing: 1, gait: 'walk', phase: t * 5.5, t, arms: [[0.15, 0.6], [0.1, 0.55]] },
    { rim: SODL, light: [-1, -0.5], rimW: 6, shadow: { skew: 1.0, sy: -0.25, a: 0.5 } });
  fog(ctx, t, GY - 320, 0.25, 20, 600);
}
// 1 — "Mal gibi yaşıyo'sun, düşününce suçlusun": çocukluk; mahallede top, yerde tebeşir
function k_child(ctx, t, lt, len) {
  skyGrad(ctx, [255, 170, 110], [255, 214, 160], -200, 1300);
  glow(ctx, 760, 700, 900, [255, 220, 170], 0.6);
  apartment(ctx, -80, 380, 520, 2101, 0.3); apartment(ctx, 720, 1200, 440, 2102, 0.3);
  ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(380, 640); ctx.quadraticCurveTo(550, 720, 720, 620); ctx.stroke();
  for (let i = 0; i < 6; i++) { ctx.fillStyle = ['#e24a3a', '#f2c230', '#3a8ad2'][i % 3]; const px = 420 + i * 50; ctx.fillRect(px, 650 + Math.sin(i) * 10 + (i - 3) ** 2 * 4, 30, 40); }
  ctx.fillStyle = '#6a4a38'; ctx.fillRect(-200, 1250, W + 400, 900);
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 14; i++) ctx.fillRect(-200, 1250 + i * 50, W + 400, 2);
  // yerde tebeşir yazı (perspektifli)
  ctx.save(); ctx.translate(540, 1480); ctx.transform(1, 0, 0, 0.62, 0, 0);
  words(ctx, [1], t, { font: `600 112px ${F.hand}`, x: 0, y: -130, maxW: 820, lh: 126, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 112, k); c.fillStyle = i >= 3 ? '#ffd2d8' : '#fbf8ef'; c.globalAlpha = 0.9; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  // top ve çocuk
  const bounce = Math.abs(Math.sin(t * 5)) * 120, bx = 690 + Math.sin(t * 1.3) * 40;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(bx, 1330, 40, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#f4efe4'; ctx.beginPath(); ctx.arc(bx, 1300 - bounce, 34, 0, 7); ctx.fill(); ctx.strokeStyle = '#222'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, 1300 - bounce, 34, 0, 7); ctx.stroke();
  actor(ctx, { type: 'K', x: 440, y: 1340, h: 300, facing: 1, gait: 'run', phase: t * 10, t, coat: '#2f5a9a' }, { rim: [255, 235, 200], light: [1, -0.6], rimW: 4, shadow: { skew: -0.8, sy: -0.2, a: 0.35 } });
  sparkles(ctx, t, 2111, 60, [255, 230, 180], 0.6);
}
// 2 — "Kimseden korkmuyorum, kolluyorum postumu": dar sokak, omzunun üstünden bakar, siren
function k_alley(ctx, t, lt, len) {
  sodiumSky(ctx);
  apartment(ctx, -100, 330, 260, 2201, 0.12); apartment(ctx, 750, 1200, 200, 2202, 0.12);
  ctx.fillStyle = '#140c08'; ctx.fillRect(330, 900, 420, 600);
  sodLamp(ctx, 760, 520, t);
  // duvara şablon yazı
  ctx.save(); ctx.translate(540, 360);
  words(ctx, [2], t, { font: `400 86px ${F.sten}`, x: 0, y: 0, maxW: 760, lh: 98, upper: true, lead: 0.05, rd: 0.2 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#f2ead8'; c.shadowColor = 'rgba(255,170,90,0.5)'; c.shadowBlur = 14; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  ctx.fillStyle = '#0d0805'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.35);
  const look = ease((lt - 1.0) / 0.4);
  actor(ctx, { type: 'H', x: lerp(380, 520, lt / len), y: GY + 30, h: 540, facing: look > 0.5 ? -1 : 1, gait: 'walk', phase: t * 5, t, headTilt: look > 0.5 ? -0.1 : 0.1, arms: [[0.15, 0.6], [0.1, 0.55]] },
    { rim: SODL, light: [1, -0.6], rimW: 6, shadow: { skew: -1.0, sy: -0.25, a: 0.5 } });
  // siren ışığı
  const sir = clamp((lt - 1.6) / 0.3);
  if (sir > 0) { const ph = Math.sin(t * 14) > 0; glow(ctx, ph ? -100 : 1180, 1000, 1100, ph ? [255, 40, 50] : [40, 90, 255], 0.35 * sir); }
  rain(ctx, t, { n: 160, alpha: 0.15, color: [255, 200, 150], splash: false });
}
// 3 — "Abartıcak bi' şey yok, takılmıyorum toz bulut": motor geçer, tozdan yazı
function k_dust(ctx, t, lt, len) {
  sodiumCity(ctx, t, { pan: 600 + lt * 40 });
  sodLamp(ctx, 880, 560, t);
  // motor tozu ve tozdan doğan yazı
  const mx = lerp(-300, 1500, clamp(lt / 1.4));
  fog(ctx, t * 3, GY - 520, 0.35 + 0.35 * clamp(lt / 1.2), 80, 700);
  ctx.save(); ctx.translate(540, 680);
  words(ctx, [3], t, { font: `italic 600 92px ${F.serif}`, x: 0, y: 0, maxW: 780, lh: 104, lead: 0.0, rd: 0.45 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.filter = `blur(${(1 - ease(k)) * 12}px)`; c.fillStyle = '#ffe2c2'; c.shadowColor = 'rgba(255,160,80,0.9)'; c.shadowBlur = 24; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  // motor
  if (lt < 1.6) {
    ctx.save(); ctx.translate(mx, GY - 10); ctx.fillStyle = '#050403';
    for (const wx of [-110, 120]) { ctx.beginPath(); ctx.arc(wx, -40, 52, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-150, -70); ctx.lineTo(160, -80); ctx.lineTo(120, -150); ctx.lineTo(-90, -140); ctx.fill();
    figure(ctx, { type: 'H', x: -20, y: -60, h: 420, gait: 'sit', facing: 1, color: '#050403', arms: [[1.3, 1.5], [1.2, 1.4]], lean: 0.3 });
    glow(ctx, 180, -120, 260, [255, 240, 200], 0.8); glow(ctx, -160, -100, 80, [255, 40, 40], 0.6);
    ctx.restore();
  }
  ctx.fillStyle = '#0d0805'; ctx.fillRect(-200, GY, W + 400, 800);
  // kaldırımda duran genç, toz içinde
  actor(ctx, { type: 'H', x: 300, y: GY + 60, h: 500, facing: 1, t, arms: [[0.15, 0.6], [0.1, 0.55]] }, { rim: SODL, light: [1, -0.4], rimW: 6, alpha: 0.95 });
  fog(ctx, t * 2, GY - 300, 0.5 * clamp(lt / 0.8), 60, 700);
}
// 4 — "Alkolik öğretmen öğren benden, dadan'dan": merdivende şişeli adam öğüt verir; meyhane kara tahtası
function k_teacher(ctx, t, lt, len) {
  ctx.drawImage(BRICK, 0, 0); ctx.fillStyle = 'rgba(40,16,4,0.55)'; ctx.fillRect(0, 0, W, H);
  // meyhane penceresi ve kara tahta
  ctx.fillStyle = 'rgba(255,180,100,0.8)'; ctx.fillRect(640, 820, 360, 300); glow(ctx, 820, 970, 400, SOD, 0.35);
  ctx.save(); ctx.translate(540, 330); ctx.rotate(0.01);
  ctx.fillStyle = '#2a1a10'; ctx.fillRect(-410, -70, 820, 430); ctx.fillStyle = '#1a2420'; ctx.fillRect(-385, -45, 770, 380);
  ctx.fillStyle = 'rgba(240,235,220,0.6)'; ctx.font = `400 40px ${F.type}`; ctx.textAlign = 'center'; ctx.fillText('— GÜNÜN DERSİ —', 0, 10);
  words(ctx, [4], t, { font: `600 96px ${F.hand}`, x: 0, y: 120, maxW: 720, lh: 104, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 96, k); c.fillStyle = '#f1efe6'; c.globalAlpha = 0.92; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  // merdiven
  ctx.fillStyle = '#0b0705'; for (let i = 0; i < 6; i++) ctx.fillRect(-200 + i * 20, GY - 60 * i, 640 - i * 40, 60);
  ctx.fillStyle = '#080504'; ctx.fillRect(-200, GY, W + 400, 800);
  sodLamp(ctx, 940, 560, t, 0.8 + 0.2 * (Math.sin(t * 23) > 0.7 ? 0 : 1));
  // şişeli adam oturur, sallanarak işaret eder
  const sway = Math.sin(t * 2.2) * 0.08;
  actor(ctx, { type: 'F', x: 250, y: GY - 120, h: 480, gait: 'sit', seat: 0.24, facing: 1, t, lean: 0.15 + sway, arms: [[1.6 + sway, 1.9], [0.6, 0.2]] },
    { post: (X, info) => { const [hx, hy] = info.hands[1]; X.save(); X.translate(hx, hy); X.rotate(-0.3 + sway); X.fillStyle = '#1e3a1a'; X.fillRect(-12, -70, 24, 70); X.fillRect(-6, -95, 12, 30); X.restore(); },
      rim: SODL, light: [1, -0.4], rimW: 5 });
  actor(ctx, { type: 'H', x: 700, y: GY + 40, h: 520, facing: -1, t, headTilt: 0.15, arms: [[0.15, 0.6], [0.1, 0.55]] }, { rim: SODL, light: [1, -0.5], rimW: 6, shadow: { skew: -0.9, sy: -0.25, a: 0.5 } });
}
// 5 — "Ben diğer mallar gibi kapına dadanmam": sevdiği kızın balkonu; kapıyı çalmadan geçer
function k_balcony(ctx, t, lt, len) {
  sodiumSky(ctx);
  ctx.fillStyle = '#140c08'; ctx.fillRect(-200, 300, W + 400, H);
  // balkon ve perde gölgesi
  ctx.fillStyle = 'rgba(255,200,140,0.9)'; ctx.fillRect(560, 420, 380, 420); glow(ctx, 750, 630, 420, [255, 180, 110], 0.35);
  ctx.fillStyle = 'rgba(120,50,30,0.25)'; for (let i = 0; i < 8; i++) ctx.fillRect(560 + i * 48, 420, 24, 420);
  figure(ctx, { type: 'W', x: 760, y: 830, h: 330, facing: -1, color: 'rgba(60,24,14,0.7)', t });
  ctx.strokeStyle = '#0a0605'; ctx.lineWidth = 8; ctx.strokeRect(540, 840, 420, 6); for (let x = 550; x < 960; x += 34) { ctx.beginPath(); ctx.moveTo(x, 846); ctx.lineTo(x, 980); ctx.stroke(); } ctx.strokeRect(540, 980, 420, 6);
  // ışıklı tabela: kapı üstünde
  ctx.fillStyle = '#0c0806'; ctx.fillRect(110, 1040, 860, 240);
  words(ctx, [5], t, { font: `400 88px ${F.neon}`, x: 540, y: 1140, maxW: 800, lh: 100, lead: 0.05, rd: 0.12 },
    (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 88, [255, 160, 70], t, i));
  ctx.fillStyle = '#0a0605'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.3);
  const x = lerp(120, 940, ease(lt / len));
  actor(ctx, { type: 'H', x, y: GY + 30, h: 500, facing: 1, gait: 'walk', phase: t * 5, t, headTilt: lt > 1 && lt < 2 ? -0.35 : 0.1, arms: [[0.15, 0.6], [0.1, 0.55]] },
    { rim: SODL, light: [0, -1], rimW: 6, shadow: { skew: 0.3, sy: -0.25, a: 0.5 } });
  sodLamp(ctx, 120, 1260, t, 0.6);
}
// 6 — "Yüzüme bakar tavanlar, geceler aynı taverna": küçük oda, yatakta tavana bakar
function k_ceiling(ctx, t, lt, len) {
  ctx.fillStyle = '#120c0a'; ctx.fillRect(0, 0, W, H);
  // tavan: jaluziden sızan sokak ışığı
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) { const y = 300 + i * 80 + Math.sin(t * 0.4) * 6; ctx.fillStyle = 'rgba(255,150,60,0.13)'; ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(1020, y - 50); ctx.lineTo(1020, y - 10); ctx.lineTo(60, y + 34); ctx.fill(); }
  ctx.restore();
  // tavandaki yazı (su lekesi gibi)
  words(ctx, [6], t, { font: `600 98px ${F.hand}`, x: 540, y: 430, maxW: 780, lh: 108, lead: 0.05, rd: 0.35 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k) * 0.92; c.filter = `blur(${(1 - ease(k)) * 6}px)`; c.fillStyle = '#ffd7a8'; c.shadowColor = 'rgba(255,150,60,0.8)'; c.shadowBlur = 20; c.fillText(s, x, y); c.restore(); });
  // ampulsüz tavan kablosu
  ctx.strokeStyle = '#050403'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(540, 0); ctx.lineTo(545, 200); ctx.stroke();
  // yatak
  ctx.fillStyle = '#2a1c16'; ctx.fillRect(100, 1320, 880, 120); ctx.fillStyle = '#3a2a22'; ctx.fillRect(100, 1290, 880, 40); ctx.fillStyle = '#1a100c'; ctx.fillRect(90, 1200, 30, 420); ctx.fillRect(960, 1240, 30, 380);
  ctx.fillStyle = '#c9b8a0'; ctx.beginPath(); ctx.ellipse(220, 1290, 100, 34, 0, 0, 7); ctx.fill();
  const br = Math.sin(t * 2) * 3;
  actor(ctx, { type: 'H', x: 0, y: 0, h: 600, facing: 1, t, hood: false, legs: [[0.0, 0.0], [0.15, -0.3]], arms: [[2.6, 2.4], [0.2, 0.1]], headTilt: 0.15 },
    { pre: X => { X.translate(860, 1300 + br); X.rotate(-Math.PI / 2); }, rim: SODL, light: [0.6, -1], rimW: 4 });
  // pencere ışığı süpürmesi (geçen araba)
  const sw = ((lt * 0.7) % 1); glow(ctx, lerp(-200, 1300, sw), 400, 500, SOD, 0.2);
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 1440, W, 600);
}
// 7 — "Bi' sokak çocuğu eğitimini tamamlar": sokak lambası altında elde 'diploma'
function k_diploma(ctx, t, lt, len) {
  sodiumCity(ctx, t, { pan: 800 });
  sodLamp(ctx, 540, 380, t);
  ctx.fillStyle = '#0d0805'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.35);
  actor(ctx, { type: 'H', x: 540, y: GY + 40, h: 540, facing: 1, t, headTilt: 0.3, arms: [[1.0, 1.9], [-1.0, -1.9]] },
    { rim: SODL, light: [0, -1], rimW: 7, shadow: { skew: 0, sy: -0.25, a: 0.55 } });
  // diploma kağıdı
  const z = lerp(0.9, 1.0, ease(lt / len));
  ctx.save(); ctx.translate(540, 760); ctx.rotate(-0.03); ctx.scale(z, z);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 30; ctx.fillStyle = '#efe4c8'; ctx.fillRect(-380, -330, 760, 520); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#8a6a30'; ctx.lineWidth = 6; ctx.strokeRect(-350, -300, 700, 460); ctx.lineWidth = 2; ctx.strokeRect(-336, -286, 672, 432);
  ctx.fillStyle = '#5a3a16'; ctx.font = `700 64px ${F.serif}`; ctx.textAlign = 'center'; ctx.fillText('DİPLOMA', 0, -200);
  ctx.font = `400 26px ${F.type}`; ctx.fillText('SOKAK MEKTEBİ', 0, -158);
  words(ctx, [7], t, { font: `italic 600 78px ${F.serif}`, x: 0, y: -50, maxW: 620, lh: 88, lead: 0.05, rd: 0.25 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#2a1a0a'; c.fillText(s, x, y); c.restore(); });
  ctx.fillStyle = '#b0242a'; ctx.beginPath(); ctx.arc(250, 110, 42, 0, 7); ctx.fill(); ctx.fillStyle = '#d84040'; ctx.beginPath(); ctx.arc(250, 110, 28, 0, 7); ctx.fill();
  ctx.restore();
  rain(ctx, t, { n: 120, alpha: 0.12, color: [255, 200, 150], splash: false });
}
// 8 — Nakarat 1a: "Sokağın biri, gecenin bi' vakti, / ben en yakın büfede çayımı içerken"
function kiosk(ctx, t, x, y) {
  ctx.fillStyle = '#1a120c'; ctx.fillRect(x - 330, y - 520, 660, 560);
  ctx.fillStyle = 'rgba(255,214,150,0.95)'; ctx.fillRect(x - 290, y - 360, 580, 260); glow(ctx, x, y - 230, 560, [255, 190, 110], 0.5);
  for (let i = 0; i < 10; i++) { ctx.fillStyle = ['#c0242e', '#2a6ab0', '#e0a020', '#2a9a50'][i % 4]; ctx.fillRect(x - 270 + i * 56, y - 340, 40, 60); }
  ctx.fillStyle = '#3a2a1e'; ctx.fillRect(x - 290, y - 270, 580, 10);
  ctx.fillStyle = '#0f0a07'; ctx.fillRect(x - 340, y - 100, 680, 26);
  ctx.fillStyle = '#d23a2a'; ctx.fillRect(x - 330, y - 520, 660, 120); ctx.fillStyle = '#fff3dc'; ctx.font = `700 84px ${F.osw}`; ctx.textAlign = 'center'; ctx.fillText('BÜFE', x, y - 430);
  glow(ctx, x, y - 460, 420, [255, 80, 60], 0.25);
}
function k_kiosk(ctx, t, lt, len) {
  sodiumSky(ctx); apartment(ctx, -100, 1200, 520, 2801, 0.1);
  // mavi sokak tabelası
  ctx.save(); ctx.translate(540, 360); ctx.rotate(-0.015);
  ctx.fillStyle = '#123a8a'; ctx.beginPath(); ctx.roundRect(-400, -90, 800, 220, 16); ctx.fill(); ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(-385, -75, 770, 190, 12); ctx.stroke();
  words(ctx, [8], t, { font: `700 74px ${F.osw}`, x: 0, y: 10, maxW: 720, lh: 84, upper: true, lead: 0.05, rd: 0.15 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#f7f7f2'; c.fillText(s, x, y); c.restore(); });
  ctx.restore();
  kiosk(ctx, t, 540, 1320);
  // büfenin ışıklı şeridinde ikinci dize
  words(ctx, [9], t, { font: `600 80px ${F.hand}`, x: 540, y: 630, maxW: 760, lh: 88, lead: 0.05, rd: 0.25 },
    (c, s, x, y, k, i, w, ww) => { if (k <= 0) return; c.save(); revealClip(c, x, y, ww, 78, k); c.fillStyle = '#fff6e4'; c.shadowColor = 'rgba(0,0,0,0.9)'; c.shadowBlur = 14; c.fillText(s, x, y); c.restore(); });
  ctx.fillStyle = '#0d0805'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.35);
  // çay içen genç: ince belli bardak, buhar
  const sip = Math.max(0, Math.sin((lt - 1.5) * 2.5)) * (lt > 1.5 ? 1 : 0);
  const info = actor(ctx, { type: 'H', x: 300, y: GY + 40, h: 540, facing: 1, t, arms: [[lerp(0.9, 2.2, sip), lerp(2.6, 3.3, sip)], [0.15, 0.55]] },
    { rim: [255, 210, 150], light: [1, -0.4], rimW: 6, shadow: { skew: -0.8, sy: -0.25, a: 0.5 } });
  const [hx, hy] = info.hands[0];
  ctx.fillStyle = 'rgba(190,60,30,0.95)'; ctx.beginPath(); ctx.moveTo(hx - 12, hy - 44); ctx.quadraticCurveTo(hx - 4, hy - 22, hx - 10, hy); ctx.lineTo(hx + 10, hy); ctx.quadraticCurveTo(hx + 4, hy - 22, hx + 12, hy - 44); ctx.fill();
  glow(ctx, hx, hy - 20, 60, [255, 140, 60], 0.5);
  const r = rnd(2811); for (let i = 0; i < 8; i++) { const q = (t * 0.5 + r()) % 1; ctx.fillStyle = `rgba(255,240,220,${0.18 * (1 - q)})`; ctx.beginPath(); ctx.arc(hx + Math.sin(q * 6 + i) * 14, hy - 50 - q * 160, 10 + q * 26, 0, 7); ctx.fill(); }
  rain(ctx, t, { n: 140, alpha: 0.13, color: [255, 200, 150], splash: false });
}
// 9 — "Bi' ses dedi içerden: / Artık yeter, artık yeter işkenceler": camdaki yansımada çocukluğu
function k_voice(ctx, t, lt, len) {
  ctx.fillStyle = '#0a0705'; ctx.fillRect(0, 0, W, H);
  // büfe camı (yakın plan): içerisi sıcak, camda yansıma
  ctx.fillStyle = 'rgba(255,200,130,0.55)'; ctx.fillRect(60, 260, 960, 1300); glow(ctx, 540, 900, 800, [255, 180, 100], 0.35);
  for (let i = 0; i < 14; i++) { ctx.fillStyle = ['#8a2a22', '#2a4a7a', '#8a6a20', '#2a6a40'][i % 4]; ctx.fillRect(110 + (i % 7) * 130, 300 + Math.floor(i / 7) * 220, 90, 140); }
  ctx.fillStyle = 'rgba(20,10,6,0.55)'; ctx.fillRect(60, 260, 960, 1300);
  // yansıma: genç (yakın) ve camda beliren küçük çocuk
  const kid = ease((lt - 0.6) / 1.0);
  actor(ctx, { type: 'H', x: 330, y: 2150, h: 1500, facing: 1, t, arms: [[0.1, 0.2], [0.1, 0.2]], headTilt: 0.1 }, { rim: [255, 200, 140], light: [1, -0.6], rimW: 8, alpha: 0.95 });
  actor(ctx, { type: 'K', x: 760, y: 1520, h: 430, facing: -1, t, coat: '#2f5a9a', arms: [[0.4, 1.4], [0.1, 0.2]] }, { rim: [180, 210, 255], light: [-1, -0.5], rimW: 5, alpha: 0.7 * kid });
  if (kid > 0) glow(ctx, 760, 1300, 300, [150, 190, 255], 0.15 * kid);
  // buğuda: "Bi' ses dedi içerden:"
  words(ctx, [10], t, { font: `italic 600 72px ${F.serif}`, x: 540, y: 420, maxW: 800, lh: 84, lead: 0.05, rd: 0.25 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k) * 0.9; c.fillStyle = '#f2e6d4'; c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 12; c.fillText(s, x, y); c.restore(); });
  // camı çatlatan haykırış
  const L11 = LS(11);
  words(ctx, [11], t, { font: `700 112px ${F.serif}`, x: 540, y: 600, maxW: 820, lh: 124, upper: true, lead: 0.05, rd: 0.15 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.translate(0, (1 - ease(k)) * 20); c.fillStyle = '#fff4e6'; c.shadowColor = 'rgba(255,120,60,0.95)'; c.shadowBlur = 30; c.fillText(s, x, y); c.restore(); });
  if (t > L11) {
    const r = rnd(2911), cr = ease((t - L11) / 0.25); ctx.strokeStyle = `rgba(255,240,220,${0.6 * cr})`; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) { let x = 540, y = 1050, a = r() * 7; ctx.beginPath(); ctx.moveTo(x, y); for (let s = 0; s < 7 * cr; s++) { a += (r() - 0.5) * 0.7; x += Math.cos(a) * 80; y += Math.sin(a) * 80; ctx.lineTo(x, y); } ctx.stroke(); }
  }
  ctx.strokeStyle = '#0a0705'; ctx.lineWidth = 40; ctx.strokeRect(60, 260, 960, 1300);
}
// 10 — Nakarat 2a: eve yürüyüş; kelimeler yol boyunca duvar ilanlarında
function k_walk(ctx, t, lt, len) {
  const pan = 3000 + lt * 300;
  sodiumCity(ctx, t, { pan });
  for (let i = 0; i < 3; i++) sodLamp(ctx, ((i * 620 - lt * 300) % 1860 + 1860) % 1860 - 300, 820, t, 0.8);
  const ws = [...lineWords(12), ...lineWords(13)];
  ws.forEach((w, i) => {
    const sx = 540 + (w.s + 0.3 - t) * 300; if (sx < -500 || sx > 1600) return;
    const y = 470 + (i % 3) * 150, rot = ((i * 37) % 7 - 3) * 0.02;
    ctx.save(); ctx.translate(sx, y); ctx.rotate(rot); ctx.font = `700 82px ${F.osw}`; const tw = ctx.measureText(w.w).width;
    ctx.fillStyle = i % 2 ? '#e9dcc0' : '#f2c84a'; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 16; ctx.fillRect(-tw / 2 - 30, -80, tw + 60, 116); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#1a120a'; ctx.textAlign = 'center'; ctx.fillText(TR(w.w), 0, 10); ctx.restore();
  });
  ctx.fillStyle = '#0d0805'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.4);
  actor(ctx, { type: 'H', x: 520, y: GY + 40, h: 540, facing: 1, gait: 'walk', phase: t * 5.2, t, headTilt: 0.3, arms: [[0.15, 0.6], [0.1, 0.55]] }, { rim: SODL, light: [-1, -0.6], rimW: 6 });
  rain(ctx, t, { n: 300, alpha: 0.2, color: [255, 200, 150] });
}
// 11 — Nakarat 2b: şafakta eve dönüş; pencerede bekleyen anne, kapıda sarılma
function k_home(ctx, t, lt, len) {
  const dawn = ease((lt - 1.5) / 3.5);
  skyGrad(ctx, mixc([26, 12, 8], [90, 110, 170], dawn), mixc([120, 58, 22], [255, 190, 140], dawn), -200, GY);
  glow(ctx, 540, 1200, 1100, [255, 200, 150], 0.4 * dawn);
  ctx.fillStyle = '#120b08'; ctx.fillRect(200, 820, 680, 700);
  ctx.fillStyle = '#0d0806'; ctx.beginPath(); ctx.moveTo(170, 830); ctx.lineTo(540, 640); ctx.lineTo(910, 830); ctx.fill();
  // pencere: bekleyen anne
  ctx.fillStyle = 'rgba(255,200,130,0.95)'; ctx.fillRect(600, 900, 200, 230); glow(ctx, 700, 1010, 300, [255, 180, 100], 0.4);
  figure(ctx, { type: 'W', x: 700, y: 1130, h: 260, facing: -1, color: '#2a140c' });
  ctx.strokeStyle = '#120b08'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(700, 900); ctx.lineTo(700, 1130); ctx.moveTo(600, 1010); ctx.lineTo(800, 1010); ctx.stroke();
  // kapı açılır
  const L15 = LS(15), open = ease((t - L15 + 0.3) / 0.6);
  ctx.fillStyle = rgba(mixc([30, 20, 14], [255, 210, 150], open)); ctx.fillRect(300, 1180, 200, 300);
  if (open > 0) glow(ctx, 400, 1330, 400, [255, 200, 130], 0.5 * open);
  // kapının buzlu camında: "Bi' ses dedi içerden:"
  words(ctx, [14], t, { font: `italic 600 70px ${F.serif}`, x: 540, y: 380, maxW: 800, lh: 80, lead: 0.05, rd: 0.25 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#fff1de'; c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 14; c.fillText(s, x, y); c.restore(); });
  words(ctx, [15], t, { font: `700 92px ${F.serif}`, x: 540, y: 500, maxW: 820, lh: 102, lead: 0.05, rd: 0.3 },
    (c, s, x, y, k) => { if (k <= 0) return; c.save(); c.globalAlpha = ease(k); c.fillStyle = '#fff8ec'; c.shadowColor = 'rgba(255,170,90,0.9)'; c.shadowBlur = 26; c.fillText(s, x, y); c.restore(); });
  ctx.fillStyle = '#0d0805'; ctx.fillRect(-200, GY, W + 400, 800);
  reflect(ctx, GY, 0.3);
  // genç yürür gelir; anne kapıda belirir, sarılma
  const walkK = ease(lt / 2.2), hug = open > 0.6;
  const rim = mixc(SODL, [255, 220, 180], dawn);
  if (open > 0.2) actor(ctx, { type: 'W', x: 420, y: GY + 10, h: 470, facing: 1, t, arms: hug ? [[2.1, 2.3], [1.9, 2.0]] : undefined }, { rim, light: [1, -0.6], rimW: 5, alpha: clamp((open - 0.2) * 3) });
  actor(ctx, { type: 'H', x: lerp(1000, hug ? 500 : 620, walkK), y: GY + 20, h: 520, facing: -1, gait: walkK < 1 && !hug ? 'walk' : 'stand', phase: t * 5, t, hood: !hug, headTilt: hug ? 0.35 : 0.2, arms: hug ? [[1.9, 2.2], [1.7, 2.0]] : [[0.15, 0.6], [0.1, 0.55]] },
    { rim, light: [1, -0.6], rimW: 6 });
  if (hug) glow(ctx, 470, GY - 300, 380, [255, 210, 160], 0.4 * ease((open - 0.6) / 0.4));
  // sabah kuşları
  if (dawn > 0.3) { const r = rnd(3111); for (let i = 0; i < 10; i++) { const q = lt - 2; flyBird(ctx, 200 + r() * 700 + q * 120 * r(), 300 + r() * 200 - q * 60, 14 + r() * 12, t * 12 + i, 'rgba(20,14,10,0.8)'); } }
}
function bakeMem() {}
function buildTimeline() {
  SCENES = [
    [0, T(1), k_door, [1.0, 1.07, 540, 900]],
    [T(1), T(2), k_child, [1.08, 1.0, 540, 1100]],
    [T(2), T(3), k_alley, [1.0, 1.06, 540, 1000]],
    [T(3), T(4), k_dust, [1.05, 1.0, 540, 1000]],
    [T(4), T(5), k_teacher, [1.0, 1.06, 540, 900]],
    [T(5), T(6), k_balcony, [1.04, 1.0, 540, 1000]],
    [T(6), T(7), k_ceiling, [1.0, 1.08, 540, 800]],
    [T(7), T(8), k_diploma, [1.0, 1.04, 540, 900]],
    [T(8), T(10), k_kiosk, [1.0, 1.06, 540, 1000]],
    [T(10), T(12) - 0.3, k_voice, [1.0, 1.08, 540, 900]],
    [T(12) - 0.3, T(14), k_walk, [1.0, 1.0, 540, 960]],
    [T(14), DUR + 1, k_home, [1.04, 1.0, 540, 1000]],
  ];
}
let HITS = [];
const GRADE = { k_child: [255, 170, 110, 0.1], k_voice: [255, 150, 80, 0.06], k_home: [255, 190, 140, 0.05] };
function hitsInit() { HITS = [[T(11), 1.0, 0.6, 1.0], [T(15) + 0.2, 0.3, 0.2, 0.3], [T(2) + 1.6, 0.2, 0, 0.3]]; }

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
