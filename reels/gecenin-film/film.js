// "Gecenin Bir Vakti" — the whole film on one timeline. window.render(t), t in film seconds.
// Song time = film time + 46.59. Silhouettes go into three 2D layers (F figures, R reflections, X water light),
// composited over the sky by sky.js. Everything depends on t only.
(function () {
const W = innerWidth, H = innerHeight, K = H / 1920;
const DUR = 54.0, PI = Math.PI, TAU = PI * 2;
window.DUR = DUR;
const G = document.getElementById('g'); G.width = W; G.height = H;
const O = document.getElementById('o'); O.width = W; O.height = H;
const octx = O.getContext('2d');
function layer() { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
const LF = layer(), LR = layer(), LX = layer(), TMP = layer();
const fctx = LF.getContext('2d'), rctx = LR.getContext('2d'), xctx = LX.getContext('2d'), tctx = TMP.getContext('2d');
const draw = SKY.make(G);
const P_ = PEOPLE;

// ------------------------------------------------------------------ maths
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, u) => a + (b - a) * u;
const ss = x => { x = cl(x); return x * x * (3 - 2 * x); };
const eio = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => 1 - Math.pow(1 - cl(x), 3);
const eback = x => { x = cl(x); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const env = (t, a, b) => cl((t - a) / (b - a));
function keys(t, k) { // [[t, v, ease?], …]
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) { const [a, va, e] = k[i], [b, vb] = k[i + 1]; if (t <= b) return lerp(va, vb, (e || eio)((t - a) / (b - a))); }
  return k[k.length - 1][1];
}
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

// ------------------------------------------------------------------ the beat (detected from the song, film seconds)
const SONG0 = 46.59;
const BT = [45.83, 46.59, 47.36, 48.1, 48.85, 49.59, 50.33, 51.08, 51.84, 52.61, 53.33, 54.07, 54.84, 55.63, 56.32, 57.14, 57.83, 58.6, 59.34, 60.09, 60.85, 61.66, 62.36, 63.1, 63.85, 64.59, 65.33, 66.08, 66.84, 67.61, 68.35, 69.19, 69.98, 70.77, 71.46, 72.16, 72.86, 73.6, 74.34, 75.11, 75.85, 76.59, 77.34, 78.17, 78.85, 79.61, 80.36, 81.17, 81.84, 82.61, 83.35, 84.09, 84.84, 85.6, 86.35, 87.09, 87.86, 88.6, 89.34, 90.18, 90.85, 91.62, 92.36, 93.17, 93.85, 94.59, 95.36, 96.15, 96.89, 97.59, 98.33, 99.08, 99.83, 100.58]
  .map(s => +(s - SONG0).toFixed(3));
const BEAT = .750;
const bb = t => { let best = BT[0]; for (const b of BT) if (Math.abs(b - t) < Math.abs(best - t)) best = b; return best; };
function pulseAt(t) { let p = 0; for (const b of BT) if (t >= b && t - b < .5) p = Math.max(p, Math.exp(-(t - b) * 9)); return p; }

// ------------------------------------------------------------------ camera
function project(cam, x, y, z) {
  const zz = Math.max(.05, z - (cam.cz || 0)), fpx = cam.f * H;
  return [W / 2 + ((x - cam.cx) / zz - cam.yaw) * fpx, cam.hor * H + ((cam.ch - y) / zz) * fpx, fpx / zz];
}
function place(ctx, cam, x, y, z, face, refl) {
  const p = project(cam, x, refl ? -y : y, z), sc = p[2];
  ctx.setTransform(sc * face, 0, 0, refl ? sc : -sc, p[0], p[1]);
}
// a shape in local metres (y up) at world x, base y, z → silhouette layer, and mirrored into the reflection layer
function both(cam, x, y, z, face, fn, mode) { // mode: undefined both, 'F' figure only, 'R' reflection only
  const wl = project(cam, x, 0, z)[1];
  let out = null;
  for (const [ctx, refl] of [[fctx, false], [rctx, true]]) {
    if (mode === 'F' && refl) continue;
    if (mode === 'R' && !refl) continue;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath();
    if (refl) ctx.rect(-10, wl, W + 20, H - wl + 20); else ctx.rect(-10, -10, W + 20, wl + 10);
    ctx.clip(); place(ctx, cam, x, y, z, face, refl); const r = fn(ctx); if (!refl) out = r; ctx.restore();
  }
  return out;
}
// a person; returns world positions of the hands
function person(cam, x, base, z, face, P, mode) {
  both(cam, x, base, z, face, ctx => P_.draw(ctx, P), mode);
  const J = P_.joints(P);
  return J.arms.map(a => [x + face * a.hand[0], base + a.hand[1]]);
}
// world → person-local target for an IK reach
const toLocal = (x, base, face, w) => [(w[0] - x) * face, w[1] - base];

// ------------------------------------------------------------------ world pieces
function poly(ctx, cam, pts, refl) {
  ctx.beginPath();
  pts.forEach((p, i) => { const q = project(cam, p[0], refl ? -p[1] : p[1], p[2]); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
  ctx.closePath(); ctx.fill();
}
function pier(cam, x0, x1, z, y, opts) {
  opts = opts || {};
  const d = opts.depth || 1.6, zf = z - d / 2, zb = z + d / 2;
  for (const [ctx, refl] of [[fctx, false], [rctx, true]]) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000';
    poly(ctx, cam, [[x0, y, zf], [x1, y, zf], [x1, y, zb], [x0, y, zb]], refl);
    poly(ctx, cam, [[x0, y, zf], [x1, y, zf], [x1, y - .16, zf], [x0, y - .16, zf]], refl);
    const step = 1.5, s0 = Math.ceil(x0 / step) * step;
    for (let x = s0; x <= x1 + 1e-6; x += step) {
      const xx = Math.min(x, x1 - .08);
      poly(ctx, cam, [[xx - .07, y, zf + .05], [xx + .07, y, zf + .05], [xx + .07, 0, zf + .05], [xx - .07, 0, zf + .05]], refl);
      poly(ctx, cam, [[xx - .07, y, zb - .05], [xx + .07, y, zb - .05], [xx + .07, 0, zb - .05], [xx - .07, 0, zb - .05]], refl);
    }
    if (opts.bollards) for (const bx of opts.bollards) {
      poly(ctx, cam, [[bx - .09, y, zf + .15], [bx + .09, y, zf + .15], [bx + .07, y + .32, zf + .15], [bx - .07, y + .32, zf + .15]], refl);
    }
  }
}
// the büfe: a kiosk with an awning, a sign cut out of the light, a window with the keeper in it
function kiosk(cam, x, base, z, keeperT) {
  both(cam, x, base, z, 1, ctx => {
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.rect(-.78, 0, 1.56, 2.15);                 // box
    ctx.rect(-.6, 1.05, 1.2, .78);                  // window (hole, evenodd)
    ctx.fill('evenodd');
    ctx.beginPath(); ctx.moveTo(-.95, 2.15); ctx.lineTo(1.05, 2.15); ctx.lineTo(1.25, 1.88); ctx.lineTo(-1.1, 1.88); ctx.closePath(); ctx.fill(); // awning
    ctx.beginPath(); ctx.rect(-.75, 2.15, 1.5, .5); ctx.fill();               // sign board
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    ctx.translate(0, 2.27); ctx.scale(1, -1); ctx.font = '700 0.36px Barlow'; ctx.textAlign = 'center'; ctx.fillText('BÜFE', 0, 0);
    ctx.restore();
    ctx.beginPath(); ctx.rect(-.62, .98, 1.24, .1); ctx.fill();               // counter
    for (let i = 0; i < 3; i++) P_.glassShape(ctx, -.4 + i * .16, 1.08, .07);  // glasses on the counter
    ctx.beginPath(); ctx.rect(.48, 1.08, .06, .3); ctx.rect(.44, 1.38, .14, .05); ctx.fill(); // the samovar tap
    // the keeper inside the window
    const kp = { H: 1.7, kid: 0, ...P_.POSES.stand, sh: [.4, .5], el: [1.2, 1.0], lean: .05, head: .1 + .08 * Math.sin((keeperT || 0) * 1.3) };
    ctx.save(); ctx.beginPath(); ctx.rect(-.6, 1.0, 1.2, .9); ctx.clip();
    ctx.translate(.12, -.02); P_.draw(ctx, kp); ctx.restore();
    // hanging lamp
    ctx.beginPath(); ctx.rect(.97, 1.62, .015, .26); ctx.fill();
    ctx.beginPath(); ctx.moveTo(.9, 1.62); ctx.lineTo(1.07, 1.62); ctx.lineTo(1.03, 1.55); ctx.lineTo(.94, 1.55); ctx.closePath(); ctx.fill();
  });
  return project(cam, x + 1.0, base + 1.55, z);
}
function stool(cam, x, base, z) {
  both(cam, x, base, z, 1, ctx => {
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.rect(-.17, .5, .34, .06);
    ctx.moveTo(-.14, .5); ctx.lineTo(-.18, 0); ctx.lineTo(-.14, 0); ctx.lineTo(-.1, .5);
    ctx.moveTo(.14, .5); ctx.lineTo(.18, 0); ctx.lineTo(.14, 0); ctx.lineTo(.1, .5); ctx.fill();
  });
}
// a distant hill city on the horizon: domes, minarets, a tower (generic, invented)
function skyline(cam, z, seed, x0, x1) {
  for (const [ctx, refl] of [[fctx, false], [rctx, true]]) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000';
    const pts = [[x0, 0, z]];
    for (let x = x0; x <= x1; x += 6) pts.push([x, 6 + 9 * (.5 + .5 * Math.sin(x * .012 + seed)) + 4 * hash(Math.floor(x / 6) + seed), z]);
    pts.push([x1, 0, z]);
    poly(ctx, cam, pts, refl);
    for (let i = 0; i < 9; i++) {
      const bx = x0 + (x1 - x0) * (.06 + .11 * i + .03 * hash(i + seed)), h0 = 14 + 6 * hash(i * 3 + seed);
      const kind = Math.floor(hash(i * 7 + seed) * 3);
      const q = (dx, dy) => project(cam, bx + dx, refl ? -(h0 + dy) : h0 + dy, z);
      ctx.beginPath();
      if (kind === 0) { // dome on a drum
        let a = q(-9, -6); ctx.moveTo(a[0], a[1]); a = q(-9, 0); ctx.lineTo(a[0], a[1]);
        for (let k = 0; k <= 12; k++) { const an = PI - PI * k / 12; a = q(9 * Math.cos(an), 9 * Math.sin(an) * .9); ctx.lineTo(a[0], a[1]); }
        a = q(9, -6); ctx.lineTo(a[0], a[1]); ctx.fill();
        ctx.beginPath(); a = q(-.4, 8); ctx.moveTo(a[0], a[1]); a = q(.4, 8); ctx.lineTo(a[0], a[1]); a = q(0, 12); ctx.lineTo(a[0], a[1]); ctx.fill();
      } else if (kind === 1) { // a slim minaret
        let a = q(-1.2, -6); ctx.moveTo(a[0], a[1]); a = q(-1.2, 26); ctx.lineTo(a[0], a[1]); a = q(-1.8, 27); ctx.lineTo(a[0], a[1]);
        a = q(-1.8, 28); ctx.lineTo(a[0], a[1]); a = q(-1, 29); ctx.lineTo(a[0], a[1]); a = q(0, 38); ctx.lineTo(a[0], a[1]);
        a = q(1, 29); ctx.lineTo(a[0], a[1]); a = q(1.8, 28); ctx.lineTo(a[0], a[1]); a = q(1.8, 27); ctx.lineTo(a[0], a[1]);
        a = q(1.2, 26); ctx.lineTo(a[0], a[1]); a = q(1.2, -6); ctx.lineTo(a[0], a[1]); ctx.fill();
      } else { // block of houses
        let a = q(-7, -6); ctx.moveTo(a[0], a[1]); a = q(-7, 3); ctx.lineTo(a[0], a[1]); a = q(-2, 7); ctx.lineTo(a[0], a[1]);
        a = q(3, 3); ctx.lineTo(a[0], a[1]); a = q(7, 3); ctx.lineTo(a[0], a[1]); a = q(7, -6); ctx.lineTo(a[0], a[1]); ctx.fill();
      }
    }
  }
}
function gull(cam, x, y, z, t, seed) {
  const ph = Math.sin(TAU * (t / (BEAT * 1) + hash(seed)));
  both(cam, x, y, z, 1, ctx => {
    const up = .18 + .32 * ph;
    ctx.fillStyle = '#000'; ctx.beginPath();
    ctx.moveTo(-.65, up); ctx.quadraticCurveTo(-.3, up * .2 + .12, 0, 0); ctx.quadraticCurveTo(.3, up * .2 + .12, .65, up);
    ctx.quadraticCurveTo(.3, up * .2 + .02, 0, -.06); ctx.quadraticCurveTo(-.3, up * .2 + .02, -.65, up); ctx.fill();
  }, 'F');
}
// water light: a ring on the surface, drops
function ring(cam, x, z, r, a, w) {
  if (a <= .003 || r <= 0) return;
  xctx.setTransform(1, 0, 0, 1, 0, 0); xctx.strokeStyle = `rgba(255,255,255,${cl(a)})`;
  xctx.lineWidth = (w || 2.2) * K * project(cam, x, 0, z)[2] / 300 + 1.2 * K; xctx.beginPath();
  for (let i = 0; i <= 40; i++) { const an = TAU * i / 40, p = project(cam, x + r * Math.cos(an), 0, z + r * Math.sin(an)); i ? xctx.lineTo(p[0], p[1]) : xctx.moveTo(p[0], p[1]); }
  xctx.stroke();
}
function ripple(cam, x, z, t0, t, big) { // an expanding ring pair after an impact at t0
  const u = t - t0; if (u < 0 || u > 3) return;
  const s = big || 1;
  ring(cam, x, z, .08 + .55 * s * Math.sqrt(u), .75 * Math.exp(-u * 1.3), 2.6);
  if (u > .18) ring(cam, x, z, .05 + .38 * s * Math.sqrt(u - .18), .5 * Math.exp(-u * 1.6), 1.8);
}
function drops(cam, x, y0, z, t0, t, n, seed, spread, up) { // analytic splash droplets
  const u = t - t0; if (u < 0 || u > 1.2) return;
  xctx.setTransform(1, 0, 0, 1, 0, 0); xctx.fillStyle = 'rgba(255,240,215,.95)';
  for (let i = 0; i < n; i++) {
    const vx = (hash(seed + i) - .5) * (spread || 1.6), vy = (up || 2.2) * (.5 + hash(seed + i * 3.1)), vz = (hash(seed + i * 7.3) - .5) * .6;
    const y = y0 + vy * u - 4.9 * u * u; if (y < 0) continue;
    const p = project(cam, x + vx * u, y, z + vz * u);
    xctx.beginPath(); xctx.arc(p[0], p[1], Math.max(1.2 * K, p[2] * .012), 0, TAU); xctx.fill();
  }
}
function steam(cam, x, y, z, t, a) { // tea steam: thin wisps of light
  xctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 3; i++) {
    xctx.strokeStyle = `rgba(255,235,210,${.22 * (a == null ? 1 : a)})`; xctx.lineWidth = 2.2 * K; xctx.beginPath();
    for (let k = 0; k <= 14; k++) {
      const h = k / 14 * .32, ph = t * 1.4 + i * 2.1;
      const p = project(cam, x + (i - 1) * .02 + .035 * Math.sin(h * 18 - ph) * (h * 3), y + h, z);
      k ? xctx.lineTo(p[0], p[1]) : xctx.moveTo(p[0], p[1]);
    }
    xctx.stroke();
  }
}
// the cap (thrown in the ending)
function capShape(ctx) {
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.moveTo(-.1, 0); ctx.bezierCurveTo(-.1, .12, .08, .13, .1, .02); ctx.lineTo(.2, .01); ctx.lineTo(.2, -.01); ctx.closePath(); ctx.fill();
}

// ------------------------------------------------------------------ type
const CREAM = '#FFF0D6';
const TEXTS_NOW = [];
function words(list, x, y, size, font, t, tOut, id) { // [[word, t], …] lands word by word, one ripple per word
  if (t < list[0][1] || t > tOut + .35) return;
  octx.setTransform(1, 0, 0, 1, 0, 0);
  octx.font = `${size * K}px ${font}`; octx.textBaseline = 'alphabetic'; octx.textAlign = 'left';
  const sp = octx.measureText(' ').width;
  let cx = x * K, line = 0, xs = [];
  const maxW = W - 150 * K;
  for (const [w] of list) { const ww = octx.measureText(w).width; if (cx + ww > maxW && cx > x * K) { line++; cx = x * K; } xs.push([cx, line, ww]); cx += ww + sp; }
  const fadeOut = 1 - env(t, tOut, tOut + .35);
  let x1 = 0;
  list.forEach(([w, tw], i) => {
    const [wx, ln, ww] = xs[i];
    const u = t - tw; if (u < 0) return;
    const a = eout(u / .16) * fadeOut, dy = (1 - eback(u / .2)) * 26 * K;
    octx.globalAlpha = a; octx.fillStyle = CREAM;
    octx.fillText(w, wx, y * K + ln * size * 1.05 * K + dy);
    x1 = Math.max(x1, wx + ww);
    if (u < 1.2) { // the word's ripple on the water
      xctx.setTransform(1, 0, 0, 1, 0, 0);
      const r = (20 + 160 * Math.sqrt(u)) * K;
      xctx.strokeStyle = `rgba(255,255,255,${.5 * Math.exp(-u * 2.5) * fadeOut})`; xctx.lineWidth = 2 * K;
      xctx.beginPath(); xctx.ellipse(wx + ww / 2, y * K + ln * size * 1.05 * K + 18 * K, r, r * .16, 0, 0, TAU); xctx.stroke();
    }
  });
  octx.globalAlpha = 1;
  let full = 0; xs.forEach(([wx, ln, ww]) => full = Math.max(full, wx + ww));
  const lines = xs[xs.length - 1][1] + 1;
  if (fadeOut > .99) TEXTS_NOW.push({ id, text: list.map(l => l[0]).join(' '), x0: x * K, y0: y * K - size * K, x1: full, y1: y * K + (lines - 1) * size * 1.05 * K + size * .25 * K });
}

// ------------------------------------------------------------------ sky phase: the clock of the evening
function phase(t) { return keys(t, [[0, .02], [8, .12], [25.3, .36], [25.31, .66], [33, .78], [38.25, .88], [54, 1.0]]); }
function skyP(cam, t, o) {
  return Object.assign({ T: t, hor: cam.hor * H, fpx: cam.f * H, yaw: cam.yaw, cx: cam.cx, ch: cam.ch, sun: [0, .05], sunR: .05,
    ph: phase(t), pulse: pulseAt(t) * .5, flash: 0, rays: 1, vs: Math.max(1, cam.f * .55) }, o || {});
}

// ------------------------------------------------------------------ EVENTS (sound cues for the mixer)
const EV = [];
const ev = (t, type, o) => EV.push(Object.assign({ t: +t.toFixed(3), type }, o || {}));

// ================================================================== SHOTS
const SH = [];
const shot = (t0, t1, fn) => SH.push({ t0, t1, fn });
const T_S2 = 4.49, T_S3 = 8.25, T_S4 = 13.5, T_S5 = 17.39, T_S6 = 25.31, T_S7 = 31.0, T_S8 = 33.02, T_S9 = 38.25, T_S10 = 45.03;

// boy (child) base pose parameters
const KID = { H: 1.22, kid: 1, acc: { hair: 1 } };
const NEWKID = { H: 1.12, kid: 1, acc: { hair: 1 } };
const LEAD = { H: 1.8, kid: 0, acc: { cap: 1 } };
const G2 = { H: 1.72, kid: .15, acc: { hoodUp: 1 } };
const G3 = { H: 1.76, kid: .1, acc: { hood: 1 } };
const MAN = { H: 1.8, kid: 0, acc: { cap: 1, hood: 1 } };
const T1 = { H: 1.66, kid: .2, acc: { hoodUp: 1 } };
const T2 = { H: 1.7, kid: .15, acc: { cap: 1 } };
const pose = (base, p, extra) => Object.assign({}, base, p, extra || {});
const swingSit = (t, a) => { const p = Object.assign({}, P_.POSES.sitEdge); p.kn = [p.kn[0] + a * Math.sin(PI * t / BEAT), p.kn[1] - a * Math.sin(PI * t / BEAT)]; return p; };

// ---- S1 0–4.49: the boy alone at the pier's end, telephoto against a huge sun
shot(0, T_S2, t => {
  const cam = { f: keys(t, [[0, 2.9], [4.5, 3.15]]), hor: .62, ch: 1.0, cx: .1, cz: 0, yaw: 0 };
  pier(cam, -40, .55, 11, .6);
  const P = pose(KID, swingSit(t, .22), { hipY: .06 });
  person(cam, .2, .6, 11, 1, P);
  gull(cam, -3 + t * 1.6, 9.5, 60, t, 1); gull(cam, -5 + t * 1.5, 8.2, 70, t, 2);
  return skyP(cam, t, { sun: [0, .048], sunR: .06 });
});
// ---- S2 4.49–8.25: the gang crosses the disc; the leader offers his hand; the boy takes it
const S2steps = [4.49, 5.25, 6.02, 6.74];
S2steps.forEach((b, i) => ev(b, 'plank', { gain: i === 0 ? .7 : .55, pan: -.2 + i * .1 }));
ev(6.74, 'cloth', { gain: .5 }); ev(7.48, 'hand', { gain: .6 });
ev(7.86, 'whoosh', { gain: .45, dur: .5 });
function walkX(t, x0, stride, steps) { // linear progress through a list of footfalls
  let x = x0;
  for (let i = 0; i < steps.length; i++) {
    const a = steps[i], b = i + 1 < steps.length ? steps[i + 1] : a + BEAT;
    if (t <= a) break;
    x += stride * cl((t - a) / (b - a));
  }
  return x;
}
function walker(t, steps, amp) { // walk pose that stops after the last footfall
  const last = steps[steps.length - 1] + BEAT * .5;
  const w = P_.walk(Math.min(t, last), steps[0], BEAT, amp);
  const u = ss((t - last) / .3);
  return u > 0 ? P_.mix(w, P_.POSES.stand, u) : w;
}
shot(T_S2, T_S3, t => {
  const cam = { f: 1.45, hor: .62, ch: 1.25, cx: keys(t, [[T_S2, -.2], [T_S3, .35]]), cz: 0, yaw: 0 };
  skyline(cam, 900, 1.3, -260, 260);
  pier(cam, -40, 2.25, 14, .6);
  gull(cam, -6 + (t - 4) * 1.4, 11, 70, t, 3);
  const steps = S2steps;
  const xL = walkX(t, -2.6, .82, steps.slice(0, 3)) ;
  let PL = walker(t, steps.slice(0, 3));
  const offerU = eback((t - 6.74) / .25);
  if (t > 6.74) PL = P_.mix(PL, P_.POSES.offer, cl(offerU));
  const handsL = person(cam, xL, .6, 14, 1, pose(LEAD, PL));
  person(cam, walkX(t, -3.5, .82, steps.slice(0, 3)), .6, 14.8, 1, pose(G2, walker(t, steps.slice(0, 3))));
  person(cam, walkX(t, -4.3, .82, steps.slice(0, 3)), .6, 13.3, 1, pose(G3, walker(t, steps.slice(0, 3))));
  // the boy: sitting facing the sun, turns at 6.74, stands and takes the hand at 7.48
  const bx = lerp(1.95, 1.55, ss((t - 7.48) / .4));
  let face = t < 6.74 ? 1 : -1;
  let PB = swingSit(t, t < 6.74 ? .22 : .05); PB.hipY = .06;
  if (t >= 6.74) PB = Object.assign(P_.mix(PB, P_.POSES.sitEdgeUp, eback((t - 6.74) / .2)), { hipY: .06 });
  if (t >= 7.48) {
    const u = eio((t - 7.48) / .4);
    const st = Object.assign({}, P_.POSES.stand);
    PB = P_.mix(Object.assign({}, PB, { hipY: .06 }), Object.assign(st, { hipY: P_.joints(Object.assign({}, KID, st)).hip[1] }), u);
    PB.reach = [null, toLocal(bx, .6, face, handsL[1])];
    if (u < .5) PB.reach = null;
  }
  person(cam, bx, .6, 14, face, pose(KID, PB));
  // the black wipe: G3 walks across the lens
  if (t > 7.85) {
    const u = (t - 7.85) / .4;
    const wx = cam.cx + lerp(-.42, -.03, eio(u));
    person(cam, wx, 0, .62, 1, pose(G3, P_.walk(t, 7.9, .3, 1.2), { bulk: 1.9 }), 'F');
  }
  return skyP(cam, t, { sun: [.02, .042], sunR: .055 });
});
// ---- S3 8.25–13.5: running in the shallows, low track; the boy off the gang's beat, then in step
const RUN0 = T_S3, VRUN = 3.0, HALF = BEAT / 2;
const runners = [
  { base: LEAD, x: 0, z: 9.2, t0: RUN0 },
  { base: G2, x: -1.0, z: 10.2, t0: RUN0 },
  { base: G3, x: -1.9, z: 8.4, t0: RUN0 },
];
for (let k = 0; k < 14; k++) { const tf = RUN0 + k * HALF; if (tf < T_S4) ev(tf, 'splash', { gain: .35, pan: .1 }); }
for (let k = 0; k < 15; k++) { const tf = RUN0 + .19 + k * HALF * (k < 7 ? 1 : 1); if (tf < T_S4 && tf < 11.24) ev(tf, 'splash', { gain: .25, pan: -.3, small: 1 }); }
shot(T_S3, T_S4, t => {
  const lx = VRUN * (t - RUN0);
  const cam = { f: 1.25, hor: .6, ch: .55, cx: lx - .9 + (t - RUN0) * .12, cz: 0, yaw: 0 };
  skyline(cam, 900, 4.1, -300, 300);
  const boyT0 = t < 11.24 ? RUN0 + .19 : RUN0; // in step from 11.24
  const all = runners.concat([{ base: KID, x: lerp(-3.0, -2.6, ss((t - RUN0) / 4)), z: 9.0, t0: boyT0, kid: 1 }]);
  for (const r of all) {
    const x = lx + r.x;
    const R = P_.run(t, r.t0, HALF, r.kid ? .9 : 1);
    person(cam, x, 0, r.z, 1, pose(r.base, R));
    // footfalls: splash rings and drops
    for (let k = -3; k <= 0; k++) {
      const n = Math.floor((t - r.t0) / HALF) + k; if (n < 0) continue;
      const tf = r.t0 + n * HALF, fx = lx + r.x - VRUN * (t - tf) + .35;
      ripple(cam, fx, r.z, tf, t, .8);
      drops(cam, fx, .05, r.z, tf, t, 9, n * 13 + r.z * 7, 2.2, 1.8);
    }
  }
  return skyP(cam, t, { sun: [-.02, .03], sunR: .045 });
});
// ---- S4 13.5–17.39: the lesson. The bag is snatched, tossed to the boy; a whistle; they bolt
const S4man = [13.5, 14.26, 15.04, 15.78];
S4man.forEach(b => ev(b, 'plank', { gain: .35, pan: .2 }));
ev(15.04, 'snatch', { gain: .7 }); ev(15.78, 'toss', { gain: .45 }); ev(16.2, 'catch', { gain: .55 });
ev(16.6, 'whistle', { gain: .55 }); ev(17.12, 'whoosh', { gain: .6, dur: .45 });
shot(T_S4, T_S5, t => {
  const whip = env(t, 17.12, T_S5);
  const cam = { f: 1.5, hor: .6, ch: 1.4, cx: 0, cz: 0, yaw: eio(whip) * .25 };
  skyline(cam, 900, 2.2, -300, 300);
  pier(cam, -40, 40, 10, .6, { bollards: [-1.2, 1.6] });
  // the passer-by walks left with a briefcase
  const mx = walkX(t, 2.3, -.72, S4man.concat([16.55]));
  let PM = P_.walk(Math.min(t, 16.4), 13.5, BEAT, .9);
  const hasBag = t < 15.04;
  let mface = -1;
  if (t > 16.4) { mface = 1; PM = P_.mix(PM, P_.POSES.halt, eback((t - 16.4) / .25)); }
  person(cam, mx, .6, 10.4, mface, pose({ H: 1.8, kid: 0, acc: { coat: 1, hold: [null, hasBag ? 'bag' : null] } }, PM));
  // the leader: hands in pockets, then the snatch
  let PL = Object.assign({}, P_.POSES.hands);
  if (t > 14.8) PL = P_.mix(PL, P_.POSES.snatch, eback((t - 14.8) / .24));
  if (t > 15.5) PL = P_.mix(PL, P_.POSES.throw1, eback((t - 15.5) / .28));
  let lface = 1;
  if (t > 16.6) { lface = -1; PL = P_.mix(PL, P_.POSES.look, eback((t - 16.6) / .15)); }
  if (t > 17.0) PL = P_.run(t, 17.0, HALF);
  const lx = -.35 + (t > 17.0 ? VRUN * (t - 17.0) : 0);
  const lHas = t >= 15.04 && t < 15.78;
  const lh = person(cam, lx, .6, 10, t > 17 ? 1 : lface, pose(LEAD, PL, { acc: { cap: 1, hold: [null, lHas ? 'bag' : null] } }));
  // the boy
  let PB = Object.assign({}, P_.POSES.stand);
  if (t > 15.78) PB = P_.mix(PB, P_.POSES.catch, eback((t - 15.78) / .3));
  if (t > 16.6) PB = P_.mix(PB, P_.POSES.look, eback((t - 16.6) / .15));
  if (t > 17.0) PB = P_.run(t, 17.05, HALF, .9);
  const bxx = -1.15 + (t > 17.0 ? VRUN * (t - 17.0) : 0);
  const bHas = t >= 16.2;
  person(cam, bxx, .6, 9.6, t > 16.6 && t < 17.0 ? -1 : 1, pose(KID, PB, { acc: { hair: 1, hold: [bHas ? 'bag' : null, null] } }));
  // the bag in the air
  if (t >= 15.78 && t < 16.2) {
    const u = (t - 15.78) / .42, x = lerp(lx + .5, bxx + .3, u), y = .6 + 1.3 + Math.sin(PI * u) * .7;
    both(cam, x, y, 9.8, 1, ctx => { ctx.rotate(u * 5); ctx.fillStyle = '#000'; ctx.fillRect(-.18, -.13, .36, .26); });
  }
  person(cam, -1.85, .6, 11.6, 1, pose(G2, t > 16.6 ? P_.mix(P_.POSES.stand, P_.POSES.look, eback((t - 16.6) / .15)) : P_.POSES.stand), null);
  // police
  if (t > 16.45) {
    const px = lerp(-3.4, -2.0, eout((t - 16.45) / .5)) + (t > 17 ? 2.4 * (t - 17) : 0);
    person(cam, px, .6, 9.8, 1, pose({ H: 1.82, kid: 0, acc: { police: 1, baton: 1 } }, t < 16.95 ? P_.POSES.point : P_.run(t, 17.0, HALF)));
  }
  return skyP(cam, t, { sun: [.03, .025], sunR: .045 });
});
// ---- S5 17.39–25.31: the run across the sun; he grows up one beat at a time
const GROW = [22.61, 23.37, 24.18];
GROW.forEach((b, i) => ev(b, 'grow', { gain: .6 + i * .1, i }));
for (let k = 0; k < 40; k++) { const tf = T_S5 + k * HALF; if (tf < 24.5) ev(tf, 'step', { gain: .22 }); }
ev(T_S5, 'whoosh', { gain: .35, dur: .4 });
const STAGES = [
  { H: 1.22, kid: 1, acc: { hair: 1 } }, { H: 1.45, kid: .62, acc: { hair: 1, hood: 1 } },
  { H: 1.63, kid: .3, acc: { hood: 1 } }, { H: 1.8, kid: 0, acc: { cap: 1, hood: 1 } },
];
function runnerX(t) { // integrate the speed: full run, then slow to a stop after the last growth
  const a = T_S5, d0 = 24.18, d1 = 25.0, v = 3.3;
  if (t <= d0) return v * (t - a);
  const u = cl((t - d0) / (d1 - d0));
  return v * (d0 - a) + v * (d1 - d0) * (u - u * u * u / 3 + 0) * 1 - v * (d1 - d0) * 0;
}
shot(T_S5, T_S6, t => {
  const bx = runnerX(t);
  const whipIn = 1 - env(t, T_S5, T_S5 + .22);
  const cam = { f: 2.0, hor: .62, ch: 1.3, cx: bx + .25, cz: 0, yaw: -eio(whipIn) * .2 };
  skyline(cam, 900, 5.5, -400, 400);
  pier(cam, bx - 40, bx + 40, 11.5, .6);
  // stage of growth
  let st = 0; for (const g of GROW) if (t >= g) st++;
  const S = STAGES[st];
  let Hh = S.H, kd = S.kid;
  if (st > 0) { const u = eback((t - GROW[st - 1]) / .14), Sp = STAGES[st - 1]; Hh = lerp(Sp.H, S.H, u); kd = lerp(Sp.kid, S.kid, cl(u)); }
  let R = P_.run(t, T_S5, HALF, st ? 1 : .92);
  let lift = R.lift || 0;
  if (st > 0) { const u = (t - GROW[st - 1]) / .5; if (u < 1) lift += .28 * Math.sin(PI * u); }
  if (t > 24.18) { const u = ss((t - 24.18) / .8); R = P_.mix(R, P_.POSES.look, u); lift *= 1 - u; }
  R.lift = lift;
  person(cam, bx, .6, 11.5, 1, Object.assign({ H: Hh, kid: kd, acc: Object.assign({}, S.acc, { hold: [st === 0 ? 'bag' : null, null] }) }, R));
  // the policeman falls behind
  const px = bx - 1.7 - .55 * Math.pow(t - T_S5, 1.4);
  if (t < 21.5) person(cam, px, .6, 12.2, 1, pose({ H: 1.82, kid: 0, acc: { police: 1, baton: 1 } }, P_.run(t, T_S5 + .1, HALF)));
  gull(cam, bx + 4 - (t - T_S5) * .5, 10, 60, t, 7);
  const sunV = keys(t, [[T_S5, .026], [T_S6, .004]]);
  return skyP(cam, t, { sun: [0, sunV], sunR: .05, pulse: pulseAt(t) * .5 + (st ? Math.exp(-(t - GROW[st - 1]) * 6) * .9 : 0) });
});
// ---- S6 25.31–31.0: night at the büfe. Tea, the new boy at the pier's end, the nod
const KX = -2.05, ZROW = 12, SEAT = -.3, NB = 2.25;
ev(T_S6, 'swell', { gain: .5 }); ev(28.52, 'cloth', { gain: .35 });
[29.26, 30.0, 30.75].forEach(b => ev(b, 'plank', { gain: .4, pan: .3 }));
function nightSet(cam, t, frozen) {
  skyline(cam, 900, 2.9, -300, 300);
  pier(cam, -40, NB + .3, ZROW, .6, { bollards: [.9] });
  const lamp = kiosk(cam, KX, .6, ZROW + .2, frozen != null ? frozen : t);
  stool(cam, SEAT, .6, ZROW - .1);
  return lamp;
}
function lampGlow(p, a) {
  octx.setTransform(1, 0, 0, 1, 0, 0);
  const r = p[2] * 1.1;
  const g = octx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
  g.addColorStop(0, `rgba(255,214,150,${.85 * a})`); g.addColorStop(.06, `rgba(255,190,120,${.5 * a})`); g.addColorStop(1, 'rgba(255,150,80,0)');
  octx.fillStyle = g; octx.beginPath(); octx.arc(p[0], p[1], r, 0, TAU); octx.fill();
}
shot(T_S6, T_S7, t => {
  const cam = { f: keys(t, [[T_S6, 1.1], [T_S7, 1.2]]), hor: .62, ch: 1.3, cx: .1, cz: 0, yaw: 0 };
  const lamp = nightSet(cam, t);
  // the man on the stool, tea in hand, facing the counter; turns at 28.52 and points with the glass at 28.9
  let face = -1, PMn = Object.assign({}, P_.POSES.sitStoolTea, { hipY: .6 });
  PMn.sh = [PMn.sh[0], PMn.sh[1] + .15 * Math.sin(t * .8)];
  if (t > 28.52) { face = 1; PMn = Object.assign(P_.mix(PMn, P_.POSES.sitStool, eback((t - 28.52) / .2)), { hipY: .6 }); }
  if (t > 28.9) { const u = eback((t - 28.9) / .25); PMn.sh = [PMn.sh[0], lerp(PMn.sh[1], 1.45, u)]; PMn.el = [PMn.el[0], lerp(PMn.el[1], .15, u)]; PMn.head = lerp(PMn.head, -.05, u); }
  const mh = person(cam, SEAT + .05, .6, ZROW - .1, face, pose(MAN, PMn, { acc: { cap: 1, hood: 1, hold: [null, 'glass'] } }));
  steam(cam, mh[1][0], mh[1][1] + .1, ZROW - .2, t);
  // two of his boys; they turn on 29.26 and walk toward the new kid
  const st = [29.26, 30.0, 30.75];
  const tf = t > 29.26 ? 1 : -1;
  person(cam, walkX(t, .5, .3, st), .6, ZROW + .35, tf, pose(T1, t > 29.26 ? walker(t, st, .8) : P_.POSES.hands));
  person(cam, walkX(t, .95, .28, st), .6, ZROW - .45, tf, pose(T2, t > 29.26 ? walker(t, st, .8) : P_.POSES.stand));
  // the new kid at the end of the pier: the opening, again
  person(cam, NB, .6, ZROW, 1, pose(NEWKID, swingSit(t, .2), { hipY: .06 }));
  lampGlow(lamp, 1);
  words([['Gecenin', 26.99], ["bi'", 27.51], ['vakti', 27.87]], 80, 1390, 96, 'Barlow', t, 30.6, 'gece');
  return skyP(cam, t, { sun: [.0, -.012], sunR: .05 });
});
function glowPool(cam, x, z, t) { // a patch of bright water so the reflection reads
  const p = project(cam, x, 0, z + 1.2);
  xctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = xctx.createRadialGradient(p[0], p[1] + 380 * K, 0, p[0], p[1] + 380 * K, 520 * K);
  g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.6, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  xctx.save(); xctx.translate(p[0], p[1] + 380 * K); xctx.scale(1, .55); xctx.translate(-p[0], -(p[1] + 380 * K));
  xctx.fillStyle = g; xctx.fillRect(0, 0, W, H); xctx.restore();
}
// ---- S7 31.0–33.02: the reflection: in the water he is the child he was
ev(31.0, 'drip', { gain: .35 }); ev(31.92, 'drip', { gain: .5 });
ev(32.3, 'dip', {});
shot(T_S7, T_S8, t => {
  const cam = { f: 1.75, hor: keys(t, [[T_S7, .33], [T_S8, .26]]), ch: 1.2, cx: 0, cz: 0, yaw: 0 };
  skyline(cam, 900, 2.9, -300, 300);
  pier(cam, -40, 40, 9.6, .6);
  const PL = Object.assign({}, P_.POSES.lean);
  const mh = person(cam, -.1, .6, 9.0, 1, pose(MAN, PL, { acc: { cap: 1, hood: 1, hold: [null, 'glass'] } }), 'F');
  glowPool(cam, 0, 9.0, t);
  // the reflection: the boy, looking up; drawn into a temp layer and warped by the drop's ripple
  tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, W, H);
  const wl = project(cam, 0, 0, 9.0)[1];
  tctx.save(); place(tctx, cam, -.02, .6, 9.0, 1, true);
  P_.draw(tctx, pose(KID, P_.POSES.look, { head: -.55, sh: [.1, .35], el: [.2, .5] })); tctx.restore();
  const u = t - 31.92, amp = u > 0 ? 26 * K * Math.exp(-u * 1.6) : 0;
  rctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = Math.floor(wl); y < H; y += 4) {
    const dx = amp * Math.sin(y * .045 - u * 14) * cl((y - wl) / (60 * K));
    rctx.drawImage(TMP, 0, y, W, 4, dx, y, W, 4);
  }
  // a drop from the glass
  const g = mh[1];
  if (t < 31.92) {
    const tt = cl((t - 31.45) / .47);
    const y = lerp(g[1] - .05, 0, tt * tt);
    if (t > 31.3) both(cam, g[0], y, 9.0, 1, ctx => { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, .022, 0, TAU); ctx.fill(); }, 'F');
  }
  ripple(cam, g[0], 9.0, 31.92, t, .9);
  return skyP(cam, t, { sun: [-.005, -.006], sunR: .042, rays: .8 });
});
// ---- S8 33.02–38.25: FREEZE. Only the sky keeps moving.
ev(T_S8, 'impact', { gain: .9 });
const FZ = T_S8;
function frozenScene(cam, t, freezeT) {
  const lamp = nightSet(cam, t, freezeT);
  const PR = Object.assign({}, P_.POSES.rise); PR.sh = [.5, 1.1]; PR.el = [.9, .5];
  const mh = person(cam, SEAT + .2, .6, ZROW - .1, 1, pose(MAN, PR, { acc: { cap: 1, hood: 1, hold: [null, 'glass'] } }));
  steam(cam, mh[1][0], mh[1][1] + .08, ZROW - .2, freezeT, .8);
  // a drop hanging in the air from the tilted glass
  both(cam, mh[1][0] + .06, mh[1][1] - .22, ZROW - .2, 1, ctx => { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(0, 0, .018, .026, 0, 0, TAU); ctx.fill(); }, 'F');
  // T1 reaching for the kid's shoulder, T2 behind; the kid looking up at them
  const kidShoulder = [NB - .02, .6 + .78];
  person(cam, NB - 1.0, .6, ZROW + .35, 1, pose(T1, P_.walk(freezeT, 30.75 - BEAT * .6, BEAT, .7), { reach: [null, toLocal(NB - 1.0, .6, 1, kidShoulder)] }));
  person(cam, NB - .5, .6, ZROW - .45, 1, pose(T2, P_.walk(freezeT, 30.75, BEAT, .8)));
  person(cam, NB, .6, ZROW, -1, pose(NEWKID, P_.POSES.sitEdgeUp, { hipY: .06 }));
  return lamp;
}
shot(T_S8, T_S9, t => {
  const u = (t - T_S8) / (T_S9 - T_S8);
  const cam = { f: lerp(1.3, 1.42, eio(u)), hor: .6, ch: 1.35, cx: lerp(.45, 1.3, eio(u)), cz: 0, yaw: lerp(-.035, .035, eio(u)) };
  const lamp = nightSet(cam, t, FZ);
  frozenScene(cam, t, FZ);
  lampGlow(lamp, 1);
  words([['Artık', 33.02], ['yeter.', 33.76]], 80, 1580, 150, 'Anton', t, 37.85, 'yeter');
  const sunV = keys(t, [[T_S8, -.014], [T_S9, -.024]]);
  return skyP(cam, t, { T: FZ, sun: [.0, sunV], sunR: .05, flash: Math.exp(-(t - T_S8) * 5), pulse: 0 });
});
// ---- S9 38.25–45.03: he stands, sets the glass down, walks over, holds out his hand; the boys back off
ev(38.75, 'clink', { gain: .7 });
const S9w = [39.01, 39.76, 40.5, 41.27];
S9w.forEach(b => ev(b, 'plank', { gain: .5, pan: .1 }));
ev(42.03, 'cloth', { gain: .4 }); ev(42.75, 'hand', { gain: .6 }); ev(43.59, 'plank', { gain: .35, pan: .35 }); ev(44.26, 'plank', { gain: .3, pan: -.2 });
shot(T_S9, T_S10, t => {
  const cam = { f: 1.42, hor: .6, ch: 1.35, cx: keys(t, [[T_S9, .9], [40, .7], [43, 1.25], [T_S10, 1.35]]), cz: 0, yaw: .045 * (1 - ss((t - T_S9) / 1.2)) };
  const lamp = nightSet(cam, t);
  // the glass: in his hand until 38.75, then on the stool
  const stoolTop = [SEAT, .6 + .58];
  if (t >= 38.75) both(cam, stoolTop[0], stoolTop[1], ZROW - .1, 1, ctx => { ctx.fillStyle = '#000'; P_.glassShape(ctx, 0, 0, .07); });
  // the man
  const mx0 = SEAT + .2;
  let PMn, mx = walkX(t, mx0, .45, S9w);
  if (t < 39.01) {
    const st = Object.assign({}, P_.POSES.stand);
    PMn = P_.mix(Object.assign({}, P_.POSES.rise, { sh: [.5, 1.1], el: [.9, .5] }), st, eio((t - T_S9) / .3));
    if (t > 38.4) PMn.reach = [null, toLocal(mx, .6, -1, stoolTop)];
    if (t > 38.9) PMn.reach = null;
  } else PMn = walker(t, S9w, .95);
  let mface = (t > 38.4 && t < 38.9) ? -1 : 1;
  const OFF = 42.03;
  if (t > OFF) PMn = P_.mix(PMn, Object.assign({}, P_.POSES.offer, { head: .3 }), eback((t - OFF) / .25));
  const mh = person(cam, mx, .6, ZROW - .1, mface, pose(MAN, PMn, { acc: { cap: 1, hood: 1, hold: [null, t < 38.75 ? 'glass' : null] } }));
  // the boys: turn at 39.76, back off at 43.59, leave left at 44.26
  const tTurn = 39.76;
  const back = [43.59], leave = [44.26, 45.01, 45.76];
  const a1 = ss((t - 39.76) / 1.5), a2 = ss((t - 39.9) / 1.5);
  let x1 = lerp(NB - 1.0, .3, a1), x2 = lerp(NB - .5, .85, a2);
  let f1 = t > tTurn ? -1 : 1, P1 = t > tTurn ? P_.POSES.standL : P_.walk(FZ, 30.75 - BEAT * .6, BEAT, .7), P2 = t > tTurn ? P_.POSES.standL : P_.POSES.stand;
  if (t > tTurn && t < 41.3) { P1 = P_.walk(t, tTurn, BEAT, .8); P2 = P_.walk(t, tTurn + .14, BEAT, .8); }
  if (t > 41.3 && t < 44.26) { f1 = 1; }
  if (t > 44.26) { x1 += walkX(t, 0, -.7, leave) * 1; x2 += walkX(t, 0, -.7, leave); P1 = P_.walk(t, 44.26, BEAT); P2 = P_.walk(t, 44.26 + .06, BEAT); f1 = -1; }
  // keep the boys clear of the man while he walks past (they step aside, back towards the far rail)
  person(cam, x1, .6, ZROW + .7, f1, pose(T1, P1));
  person(cam, x2, .6, ZROW - .6, (t > tTurn && t < 41.3) || t > 44.26 ? -1 : 1, pose(T2, P2));
  // the kid: looks up; stands on 42.75 and takes the hand
  let PB = Object.assign({}, P_.POSES.sitEdgeUp, { hipY: .06 });
  let kx = NB, kface = -1;
  if (t > 42.75) {
    const u = eio((t - 42.75) / .45);
    const st = Object.assign({}, P_.POSES.stand);
    PB = P_.mix(PB, Object.assign(st, { hipY: P_.joints(Object.assign({}, NEWKID, st)).hip[1] }), u);
    kx = lerp(NB, NB - .28, u);
    if (u > .4) PB.reach = [toLocal(kx, .6, kface, mh[1]), null];
  }
  person(cam, kx, .6, ZROW, kface, pose(NEWKID, PB));
  lampGlow(lamp, 1);
  return skyP(cam, t, { sun: [.0, -.026], sunR: .05 });
});
// ---- S10 45.03–54: the cap goes into the water; the two walk into the last of the sun; the end card
ev(45.03, 'throw', { gain: .5 }); ev(45.76, 'plop', { gain: .75 });
const S10w = []; for (let b of BT) if (b >= 46.5 && b < 54) S10w.push(b);
S10w.forEach(b => ev(b, 'wade', { gain: .28 }));
shot(T_S10, DUR + 1, t => {
  const u = (t - T_S10) / (DUR - T_S10);
  const cam = { f: lerp(1.55, 1.08, eout(u)), hor: .52, ch: lerp(2.6, 3.4, eout(u)), cx: lerp(.4, 1.6, u), cz: 0, yaw: 0 };
  skyline(cam, 900, 2.9, -300, 300);
  // the pier and the büfe, left behind; the two boys small at the kiosk
  pier(cam, -40, -.4, 13, .6);
  const lamp = kiosk(cam, -2.3, .6, 13.2, t);
  person(cam, -1.25, .6, 13.3, -1, pose(T1, P_.POSES.hands));
  person(cam, -.95, .6, 12.7, 1, pose(T2, P_.POSES.standL));
  lampGlow(lamp, .8);
  // the man and the boy wade along the shallows to the right
  const mx = walkX(t, .9, .34, S10w), z = 11.6;
  let PMn = t < 46.5 ? Object.assign({}, P_.POSES.stand) : walker(t, S10w, .8);
  let capOn = t < 45.03;
  if (t < 45.6) { // the throw
    const a = eback((t - T_S10 + .35) / .3), b = eback((t - 45.03) / .2);
    PMn = P_.mix(P_.mix(PMn, P_.POSES.throw0, cl(a)), P_.POSES.throw1, cl(b));
    if (t > 45.4) PMn = P_.mix(PMn, P_.POSES.stand, ss((t - 45.4) / .3));
  }
  const kx = mx + .62;
  const mPose = pose(MAN, PMn, { acc: { cap: capOn, hood: 1 } });
  // hand in hand from 46.2: both reach to a point between them
  const meet = [mx + .33, .74];
  if (t > 46.2) mPose.reach = [mPose.reach ? mPose.reach[0] : null, toLocal(mx, 0, 1, meet)];
  person(cam, mx, 0, z, 1, mPose);
  let PB = t < 46.5 ? Object.assign({}, P_.POSES.stand) : walker(t, S10w.map(b => b + .02), .8);
  if (t > 46.2) PB.reach = [toLocal(kx, 0, -1, meet), null];
  person(cam, kx, 0, z + .3, t > 46.2 ? 1 : 1, pose(NEWKID, PB, t > 46.2 ? { reach: [null, toLocal(kx, 0, 1, meet)] } : {}));
  // the cap in flight → the plop
  if (t >= 45.03 && t < 45.76) {
    const v = (t - 45.03) / .73, x = lerp(mx + .3, mx + 2.6, v), y = 1.9 + 2.4 * v - 4.0 * v * v;
    both(cam, x, Math.max(y, .02), z - .5, 1, ctx => { ctx.rotate(v * 9); ctx.scale(2.2, 2.2); capShape(ctx); }, 'F');
  }
  ripple(cam, mx + 2.6, z - .5, 45.76, t, 1.3);
  drops(cam, mx + 2.6, .03, z - .5, 45.76, t, 14, 77, 1.4, 2.6);
  for (const b of S10w) if (t > b) { ripple(cam, walkX(b, .9, .34, S10w) + .2, z, b, t, .5); ripple(cam, walkX(b, .9, .34, S10w) + .82, z + .3, b + .02, t, .4); }
  const sunV = keys(t, [[T_S10, -.026], [49.5, -.06], [DUR, -.07]]);
  // the end card
  words([['Gecenin', 49.56], ['Bir', 50.3], ['Vakti', 51.0]], 80, 1420, 150, 'Anton', t, DUR + 1, 'title');
  const out = 1 - env(t, DUR - .5, DUR);
  return skyP(cam, t, { sun: [.06, sunV], sunR: .05, fade: out });
});

window.EV = EV.sort((a, b) => a.t - b.t);

// ------------------------------------------------------------------ render
function clearAll() {
  for (const c of [fctx, rctx, xctx]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); }
  octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, W, H); octx.globalAlpha = 1;
}
let lastTexts = [];
window.render = function (t) {
  t = cl(t, 0, DUR - 1e-3);
  TEXTS_NOW.length = 0;
  clearAll();
  const S = SH.find(s => t >= s.t0 && t < s.t1) || SH[SH.length - 1];
  for (const c of [fctx, rctx]) { c.fillStyle = '#000'; c.strokeStyle = '#000'; }
  // text is drawn into the overlay before the sky: keep a copy and composite after
  const P = S.fn(t);
  draw(P, [LF, LR, LX]);
  // whip pan: true directional blur sampled at full resolution
  const whip = Math.max(env(t, 17.12, T_S5) , 1 - env(t, T_S5, T_S5 + .22)) * (t > 17.12 && t < T_S5 + .22 ? 1 : 0);
  if (whip > .02) {
    const L = 420 * K * Math.sin(PI * cl((t - 17.12) / .49)), n = 14;
    tctx.setTransform(1, 0, 0, 1, 0, 0); tctx.clearRect(0, 0, W, H); tctx.globalAlpha = 1 / n * 1.0;
    tctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) tctx.drawImage(G, (i / (n - 1) - .5) * L, 0);
    tctx.globalCompositeOperation = 'source-over'; tctx.globalAlpha = 1;
    octx.save(); octx.globalCompositeOperation = 'destination-over'; octx.drawImage(TMP, 0, 0); octx.restore();
  }
  if (P.fade != null && P.fade < 1) { octx.save(); octx.globalCompositeOperation = 'source-over'; octx.fillStyle = `rgba(0,0,0,${1 - P.fade})`; octx.fillRect(0, 0, W, H); octx.restore(); }
  lastTexts = TEXTS_NOW.slice();
};
window.TEXTS = function (t) { window.render(t); return lastTexts; };

// the hook text sits on top of shots 1–2; drawn from its own pass so it spans the cut
const shotFn0 = SH[0].fn, shotFn1 = SH[1].fn;
const hook = t => words([['Sokak', 1.51], ['seni', 2.26], ['mi', 3.01], ['büyüttü?', 3.74]], 80, 1400, 104, 'Barlow', t, 7.25, 'hook');
SH[0].fn = t => { const p = shotFn0(t); hook(t); return p; };
SH[1].fn = t => { const p = shotFn1(t); hook(t); return p; };

document.fonts.load(`40px Anton`).then(() => document.fonts.load(`40px Barlow`)).then(() => document.fonts.ready).then(() => { window.READY = true; });
})();
