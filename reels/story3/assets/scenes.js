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
  marquee(ctx, t, 120, 560, 840, 380);
  const ny = words(ctx, [0], t, { font: `400 62px ${F.neon}`, x: 540, y: 660, maxW: 760, lh: 70, lead: 0.05, rd: 0.12 }, (c, s, x, y, k, i, w, ww) => neonWord(c, s, x, y, k, ww, 70, [255, 220, 150], t, i));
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
