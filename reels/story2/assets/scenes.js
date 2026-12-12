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
