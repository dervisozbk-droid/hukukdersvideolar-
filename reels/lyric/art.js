// Neon çizgi animasyon kütüphanesi.
// Her motif: (A, p, k) -> A: çizim yardımcıları, p: çizilme ilerlemesi (0..1), k: motifin başlamasından beri geçen sn.
// Koordinatlar -300..300 kutusunda, (0,0) merkez.
(function () {
  const TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  // --- geometri: noktalar dizisi üret
  function bez(p0, p1, p2, p3, n = 40) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
                u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return out;
  }
  function arc(cx, cy, r, a0, a1, n = 60, ry = r) { const out = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]); } return out; }
  function line(a, b) { return [a, b]; }
  function chain(...parts) { const out = []; parts.forEach((p, i) => out.push(...(i ? p.slice(1) : p))); return out; }
  function rrect(x, y, w, h, r) {
    return chain(line([x + r, y], [x + w - r, y]), arc(x + w - r, y + r, r, -Math.PI / 2, 0, 10), line([x + w, y + r], [x + w, y + h - r]),
      arc(x + w - r, y + h - r, r, 0, Math.PI / 2, 10), line([x + w - r, y + h], [x + r, y + h]), arc(x + r, y + h - r, r, Math.PI / 2, Math.PI, 10),
      line([x, y + h - r], [x, y + r]), arc(x + r, y + r, r, Math.PI, Math.PI * 1.5, 10));
  }
  function heart(cx, cy, s, n = 90) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n * TAU; out.push([cx + 16 * Math.pow(Math.sin(t), 3) * s, cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s]); } return out; }
  function xf(pts, dx = 0, dy = 0, rot = 0, sc = 1, ox = 0, oy = 0) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return pts.map(([x, y]) => { x = (x - ox) * sc; y = (y - oy) * sc; return [x * c - y * s + ox + dx, x * s + y * c + oy + dy]; });
  }
  function plen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }

  // --- çizim: kısmi neon çizgi
  function makeA(ctx, col, alpha) {
    const A = {
      col, alpha,
      neon(pts, prog = 1, c = col, w = 7) {
        prog = clamp(prog); if (prog <= 0 || pts.length < 2) return;
        const L = plen(pts) * prog; let acc = 0;
        const path = new Path2D(); path.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) {
          const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          if (acc + d >= L) { const f = (L - acc) / d; path.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f); break; }
          path.lineTo(pts[i][0], pts[i][1]); acc += d;
        }
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.globalAlpha = alpha * 0.35; ctx.strokeStyle = `rgb(${c})`; ctx.lineWidth = w * 3.2; ctx.shadowColor = `rgb(${c})`; ctx.shadowBlur = 50; ctx.stroke(path);
        ctx.globalAlpha = alpha; ctx.lineWidth = w; ctx.shadowBlur = 22; ctx.stroke(path);
        ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = w * 0.38; ctx.stroke(path);
        // çizen uç: parlak nokta
        if (prog < 1) { const e = A._end(pts, prog); ctx.fillStyle = '#fff'; ctx.shadowColor = `rgb(${c})`; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(e[0], e[1], w * 0.9, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      _end(pts, prog) { const L = plen(pts) * prog; let acc = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc + d >= L) { const f = (L - acc) / d; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]; } acc += d; } return pts[pts.length - 1]; },
      dot(x, y, r, c = col, a = 1) { ctx.save(); ctx.globalAlpha = alpha * a; ctx.fillStyle = `rgb(${c})`; ctx.shadowColor = `rgb(${c})`; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); },
      // sıralı çizim: parçaları p'ye göre art arda çizer
      seq(parts, p, c = col, w = 7) {
        const lens = parts.map(plen), T = lens.reduce((a, b) => a + b, 0); let acc = 0;
        parts.forEach((pt, i) => { const a0 = acc / T, a1 = (acc + lens[i]) / T; A.neon(pt, (p - a0) / (a1 - a0 || 1), c, w); acc += lens[i]; });
      }
    };
    return A;
  }

  const CY = [90, 220, 255], MG = [255, 70, 170], GD = [255, 196, 64], WH = [235, 240, 255];

  const M = {
    ear(A, p, k) {
      const outer = chain(bez([30, -230], [230, -260], [250, 70], [90, 120]), bez([90, 120], [40, 140], [60, 230], [-30, 230]));
      const inner = bez([40, -140], [160, -150], [150, 30], [70, 40]);
      A.seq([outer, inner], p * 1.2);
      for (let i = 0; i < 3; i++) { const r = 70 + i * 55 + ((k * 60) % 55); A.neon(arc(-60, -20, r, Math.PI * 0.78, Math.PI * 1.22, 20), (p - 0.5) * 2, MG, 5); }
    },
    bubbles(A, p, k) {
      const b1 = chain(rrect(-250, -230, 300, 170, 50), []), t1 = [[-170, -60], [-200, 0], [-120, -60]];
      const b2 = rrect(-40, 10, 290, 160, 50), t2 = [[160, 170], [200, 230], [110, 170]];
      A.seq([b1, t1], p * 1.6, CY); A.seq([b2, t2], (p - 0.35) * 1.6, MG);
      for (let i = 0; i < 3; i++) A.dot(-160 + i * 50, -145 + Math.sin(k * 8 + i) * 6, 9, CY, clamp(p * 2 - 1));
    },
    lips(A, p, k) {
      const up = chain(bez([-220, 0], [-120, -80], [-40, -60], [0, -35]), bez([0, -35], [40, -60], [120, -80], [220, 0]));
      const lo = bez([-220, 0], [-90, 110], [90, 110], [220, 0]);
      const mid = bez([-220, 0], [-70, 18], [70, 18], [220, 0]);
      A.seq([up, lo, mid], p * 1.25, MG);
      const dl = clamp((k - 0.6) * 0.9) * 170;
      if (dl > 0) { A.neon([[40, 85], [40, 85 + dl]], 1, GD, 9); A.dot(40, 95 + dl, 14 + 3 * Math.sin(k * 6), GD); }
    },
    scale(A, p, k) {
      const tilt = Math.sin(k * 2) * 0.12 + 0.18 * ease(k - 0.4);
      const post = [[0, 230], [0, -170]], base = [[-120, 230], [120, 230]];
      const beam = xf([[-220, -160], [220, -160]], 0, 0, tilt, 1, 0, -160);
      const L = beam[0], R = beam[1];
      const pan = (x, y) => chain([[x, y], [x - 70, y + 140]], bez([x - 70, y + 140], [x - 40, y + 190], [x + 40, y + 190], [x + 70, y + 140]), [[x + 70, y + 140], [x, y]]);
      A.seq([base, post, beam, pan(...L), pan(...R)], p * 1.2);
      A.dot(R[0], R[1] + 155, 26, MG, clamp(p * 2 - 1));
    },
    heartCrack(A, p, k) {
      const sp = ease((k - 0.7) * 1.5) * 26;
      const h = heart(0, 0, 13);
      const left = h.filter(([x]) => x <= 0.5), right = h.filter(([x]) => x >= -0.5);
      const crack = [[0, -110], [-25, -60], [20, -20], [-20, 30], [15, 80], [0, 150]];
      A.neon(xf(left, -sp), p * 1.3, MG); A.neon(xf(right, sp), p * 1.3, MG);
      A.neon(crack, (p - 0.55) * 2.5, WH, 5);
    },
    storm(A, p, k) {
      const cloud = chain(arc(-140, -90, 80, Math.PI * 0.6, Math.PI * 1.55, 24), arc(-30, -150, 110, Math.PI * 1.1, Math.PI * 1.95, 30), arc(120, -90, 90, Math.PI * 1.45, Math.PI * 2.4, 26), [[150, -10], [-170, -10]]);
      A.neon(cloud, p * 1.4, WH);
      const fl = (Math.floor(k * 2.2) % 2 === 0) ? 1 : 0.15;
      if (p > 0.6) A.neon([[10, -10], [-40, 80], [20, 80], [-30, 200]], (p - 0.6) * 4, [255, 230, 120], 8 * fl);
      for (let i = 0; i < 9; i++) { const x = -150 + i * 38, y = ((k * 420 + i * 61) % 220); A.neon([[x, y], [x - 10, y + 34]], clamp(p * 2 - 1), CY, 4); }
    },
    flower(A, p, k) {
      const br = ease((k - 0.9) * 2.2);
      const stemLow = bez([0, 260], [10, 180], [-10, 100], [0, 40]);
      const top = xf(chain(bez([0, 40], [10, 0], [-6, -40], [0, -80])), 0, 0, br * 1.9, 1, 0, 40);
      const head = top[top.length - 1];
      const petals = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + br; petals.push(arc(head[0] + Math.cos(a) * 42, head[1] + Math.sin(a) * 42, 34, 0, TAU, 30)); }
      const leaf = bez([0, 150], [-90, 120], [-110, 70], [-30, 110]);
      A.seq([stemLow, leaf], p * 1.4, [120, 255, 160]); A.neon(top, (p - 0.3) * 2, [120, 255, 160]);
      petals.forEach((pt, i) => A.neon(pt, (p - 0.55) * 3 - i * 0.1, MG, 5));
      if (br > 0) { const fx = head[0] + 60 + br * 80, fy = head[1] + br * 260 + Math.sin(k * 5) * 12; A.neon(arc(fx, fy, 26, 0, TAU, 24), 1, MG, 5); }
    },
    eye(A, p, k) {
      const blink = (k % 3.2 > 2.95) ? 0.15 : 1, op = ease(p * 1.4) * blink;
      const up = bez([-270, 0], [-120, -170 * op], [120, -170 * op], [270, 0]);
      const lo = bez([-270, 0], [-120, 130 * op], [120, 130 * op], [270, 0]);
      A.neon(up, p * 1.6, GD); A.neon(lo, p * 1.6, GD);
      if (op > 0.4) {
        const lx = Math.sin(k * 1.4) * 40;
        A.neon(arc(lx, 0, 92 * Math.min(1, op), 0, TAU, 60), (p - 0.4) * 2.5, MG);
        A.dot(lx, 0, 38 * Math.min(1, op), [20, 20, 30]); A.dot(lx - 26, -26, 11, WH, 0.9);
      }
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.18 + i * 0.11), b = up[Math.round(5 + i * 5)]; if (b) A.neon([b, [b[0] + Math.cos(a) * 34, b[1] + Math.sin(a) * 34 * op]], (p - 0.6) * 3, GD, 4); }
      if (k > 1.2) { const ty = 120 + ((k - 1.2) * 150) % 200; A.neon(chain(arc(70, ty, 14, 0, Math.PI, 12), [[56, ty], [70, ty - 34], [84, ty]]), 1, CY, 4); }
    },
    question(A, p, k) {
      const q = chain(arc(0, -100, 110, Math.PI * 1.05, Math.PI * 2.25, 50), bez([65, -10], [20, 20], [0, 40], [0, 110]));
      A.neon(q, p * 1.3, GD, 11);
      A.dot(0, 190, 18 + 5 * Math.sin(k * 8), GD, clamp(p * 3 - 2));
      for (let i = 0; i < 2; i++) { const r = 170 + i * 50 + Math.sin(k * 3 + i) * 10; A.neon(arc(0, 0, r, -Math.PI * 0.2 + k * 0.5 * (i ? -1 : 1), Math.PI * 0.4 + k * 0.5 * (i ? -1 : 1), 30), (p - 0.5) * 2, MG, 4); }
    },
    talk(A, p, k) {
      const b = rrect(-230, -160, 460, 280, 80), tail = [[-90, 120], [-150, 220], [-10, 120]];
      A.seq([b, tail], p * 1.3, CY);
      for (let i = 0; i < 3; i++) A.dot(-90 + i * 90, -20 - Math.max(0, Math.sin(k * 7 - i * 0.9)) * 22, 18, MG, clamp(p * 2 - 1));
    },
    hat(A, p, k) {
      const tilt = Math.sin(k * 2.2) * 0.08 - 0.1, toss = ease((k - 1.0) * 1.2);
      const T = pts => xf(pts, 0, -toss * 40, tilt + toss * 0.3, 1, 0, 60);
      const brim = T(bez([-250, 70], [-120, 120], [120, 120], [250, 70]));
      const crown = T(chain(bez([-150, 75], [-170, -40], [-130, -120], [-90, -130]), bez([-90, -130], [-40, -90], [40, -90], [90, -130]), bez([90, -130], [130, -120], [170, -40], [150, 75])));
      const band = T(bez([-155, 30], [-60, 52], [60, 52], [155, 30]));
      A.seq([brim, crown], p * 1.25, WH); A.neon(band, (p - 0.6) * 3, MG, 9);
    },
    heartsJoin(A, p, k) {
      const j = ease(k / 1.6), dx = 190 * (1 - j);
      A.neon(heart(-dx, 0, 7 + 2 * j), p * 1.5, MG); A.neon(heart(dx, 0, 7 + 2 * j), p * 1.5, GD);
      if (j > 0.98) A.dot(0, 0, 60 + 20 * Math.sin(k * 6), [255, 150, 120], 0.25);
      A.neon(bez([-dx, 140], [-dx / 2, 240], [dx / 2, 240], [dx, 140]), (p - 0.3) * 2, CY, 3);
    },
    crossroad(A, p, k) {
      const post = [[0, 260], [0, -200]];
      const s1 = chain([[0, -170], [190, -170], [240, -130], [190, -90], [0, -90]]), s2 = chain([[0, -50], [-190, -50], [-240, -10], [-190, 30], [0, 30]]);
      const road = [bez([-260, 260], [-100, 200], [-40, 150], [0, 120]), bez([260, 260], [100, 200], [40, 150], [0, 120])];
      A.seq([post, s1, s2], p * 1.3, WH); A.seq(road, (p - 0.4) * 1.8, CY, 5);
      A.dot(120 + Math.sin(k * 3) * 6, -130, 10, GD, clamp(p * 2 - 1)); A.dot(-120 - Math.sin(k * 3) * 6, -10, 10, MG, clamp(p * 2 - 1));
    },
    plane(A, p, k) {
      const t = k * 0.6, x = Math.sin(t * 2) * 170, y = Math.sin(t * 4) * 70 - 20, a = Math.atan2(Math.cos(t * 4) * 280, Math.cos(t * 2) * 340);
      const body = xf([[60, 0], [-60, -40], [-30, 0], [-60, 40], [60, 0], [-30, 0]], x, y, a);
      A.neon(body, p * 1.4, WH, 6);
      const trail = []; for (let i = 0; i <= 40; i++) { const tt = t - i * 0.03; trail.push([Math.sin(tt * 2) * 170 - 40, Math.sin(tt * 4) * 70 - 20]); }
      A.neon(trail, clamp(p * 2 - 0.6), CY, 3);
    },
    mask(A, p, k) {
      const m = chain(bez([-240, -60], [-180, -150], [-60, -120], [0, -80]), bez([0, -80], [60, -120], [180, -150], [240, -60]), bez([240, -60], [230, 60], [80, 80], [0, 30]), bez([0, 30], [-80, 80], [-230, 60], [-240, -60]));
      const e1 = arc(-110, -40, 50, 0, TAU, 30, 28), e2 = arc(110, -40, 50, 0, TAU, 30, 28);
      const stick = bez([240, -50], [280, 60], [300, 180], [290, 260]);
      A.seq([m, e1, e2], p * 1.25, MG); A.neon(stick, (p - 0.6) * 3, GD, 6);
    },
    moon(A, p, k) {
      A.neon(chain(arc(0, -60, 150, Math.PI * 0.35, Math.PI * 1.65, 60), arc(60, -60, 120, Math.PI * 1.45, Math.PI * 0.55, 50)), p * 1.3, GD);
      for (let i = 0; i < 6; i++) { const sx = -230 + i * 95, sy = 140 + (i % 2) * 60; const tw = 0.5 + 0.5 * Math.sin(k * 4 + i); A.dot(sx, sy, 5 + 3 * tw, WH, clamp(p * 2 - 1) * tw); }
    },
  };

  window.ART = {
    M,
    draw(ctx, name, p, k, cx, cy, scale, alpha, color) {
      if (!M[name]) return;
      ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
      M[name](makeA(ctx, color || CY, alpha), p, k);
      ctx.restore();
    }
  };
})();
