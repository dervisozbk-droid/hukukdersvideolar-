// Profile human silhouettes for "Gecenin Bir Vakti". Local metres, y up, facing +x, origin at the ground under the hips.
// One rig for everyone: height H, a "kid" factor (0 adult … 1 child) that enlarges the head and shortens the legs,
// joint angles measured from "straight down", positive = forward.
window.PEOPLE = (function () {
  const PI = Math.PI;
  const lerp = (a, b, u) => a + (b - a) * u;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  function dims(P) {
    const H = P.H, k = P.kid || 0;
    const r = H * lerp(.064, .092, k);
    const leg = H * lerp(.50, .44, k);
    const thigh = leg * .48, shin = leg * .44, foot = leg * .08;
    const neck = H * .032;
    const torso = H - leg - neck - 2 * r;
    const ua = H * lerp(.175, .16, k), fa = H * lerp(.16, .15, k);
    return { H, k, r, thigh, shin, foot, neck, torso, ua, fa };
  }
  const pt = (o, L, a) => [o[0] + L * Math.sin(a), o[1] - L * Math.cos(a)];

  // two-bone IK. Returns [root angle, bend]; sign +1 = joint bends forward of the line (knee), -1 = behind (elbow)
  function ik2(a, b, dx, dy, sign) {
    let d = Math.hypot(dx, dy);
    d = cl(d, Math.abs(a - b) + 1e-4, a + b - 1e-4);
    const phi = Math.atan2(dx, -dy);
    const al = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    const be = PI - Math.acos(cl((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    return [phi + sign * al, be];
  }

  // joints of a pose. P: {H, kid, lean, head, th:[l,r], kn:[l,r], sh:[l,r], el:[l,r], hipY?, hipX?, reach:[null|[x,y]]}
  function joints(P) {
    const D = dims(P);
    const th = P.th || [0, 0], kn = P.kn || [0, 0];
    let hipY = P.hipY;
    if (hipY == null) {
      hipY = 0;
      for (let i = 0; i < 2; i++) hipY = Math.max(hipY, D.thigh * Math.cos(th[i]) + D.shin * Math.cos(th[i] - kn[i]) + D.foot * .6);
      hipY += P.lift || 0;
    }
    const hip = [P.hipX || 0, hipY];
    const lean = P.lean || 0;
    const sho = [hip[0] + D.torso * Math.sin(lean), hip[1] + D.torso * Math.cos(lean)];
    const ha = lean + (P.head || 0);
    const headC = [sho[0] + (D.neck + D.r * .9) * Math.sin(lean + (P.head || 0) * .4) + D.r * .12 * Math.cos(lean),
                   sho[1] + (D.neck + D.r * .9) * Math.cos(lean + (P.head || 0) * .4)];
    const legs = [0, 1].map(i => {
      const knee = pt(hip, D.thigh, th[i]);
      const ank = pt(knee, D.shin, th[i] - kn[i]);
      return { knee, ank, sa: th[i] - kn[i] };
    });
    const arms = [0, 1].map(i => {
      let s = (P.sh || [0, 0])[i], e = (P.el || [0, 0])[i];
      const sp = [sho[0] - D.r * .15 * Math.cos(lean), sho[1] - D.H * .02];
      const R = P.reach && P.reach[i];
      if (R) { const q = ik2(D.ua, D.fa, R[0] - sp[0], R[1] - sp[1], -1); s = q[0]; e = q[1]; }
      const elb = pt(sp, D.ua, s);
      const hand = pt(elb, D.fa, s + e);
      return { sp, elb, hand, fa: s + e };
    });
    return { D, hip, sho, headC, ha, legs, arms, lean };
  }

  function seg(ctx, a, b, w) { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
  function circ(ctx, c, r) { ctx.moveTo(c[0] + r, c[1]); ctx.arc(c[0], c[1], r, 0, PI * 2); }

  function draw(ctx, P) {
    const J = joints(P), D = J.D, H = D.H, A = P.acc || {};
    ctx.fillStyle = '#000'; ctx.strokeStyle = '#000'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bulk = P.bulk || 1;
    // legs
    for (const L of J.legs) {
      seg(ctx, J.hip, L.knee, H * .078 * bulk);
      seg(ctx, L.knee, L.ank, H * .056 * bulk);
      // shoe: points forward, flat-ish, follows the shin a little
      const fa = PI / 2 + cl(L.sa, -.5, .9) * .5;
      const toe = [L.ank[0] + D.foot * 1.55 * Math.sin(fa), L.ank[1] - D.foot * 1.55 * Math.cos(fa) - D.foot * .2];
      seg(ctx, [L.ank[0] - D.foot * .35, L.ank[1] - D.foot * .2], toe, H * .045);
    }
    // torso (profile): back curve and chest, hips
    const s = Math.sin(J.lean), c = Math.cos(J.lean);
    const along = (u, off) => [J.hip[0] + D.torso * u * s + off * c, J.hip[1] + D.torso * u * c - off * s];
    const wB = H * (A.coat ? .07 : .058) * bulk, wF = H * (A.coat ? .066 : .055) * bulk;
    ctx.beginPath();
    let p = along(-.08, -wB); ctx.moveTo(p[0], p[1]);
    p = along(-.08, wF * .9); ctx.lineTo(p[0], p[1]);
    let q1 = along(.45, wF * 1.05), q2 = along(.78, wF * (1.05 + (A.chest || 0)));
    ctx.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]);
    p = along(1.0, wF * .55); ctx.quadraticCurveTo(along(.95, wF)[0], along(.95, wF)[1], p[0], p[1]);
    p = along(1.04, -wB * .5); ctx.lineTo(p[0], p[1]);
    q1 = along(.85, -wB * 1.25); q2 = along(.45, -wB * 1.0);
    ctx.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]);
    p = along(-.08, -wB); ctx.quadraticCurveTo(along(.1, -wB * 1.08)[0], along(.1, -wB * 1.08)[1], p[0], p[1]);
    ctx.fill();
    if (A.coat) { // a coat hem below the hips
      ctx.beginPath(); p = along(-.08, -wB); ctx.moveTo(p[0], p[1]);
      p = along(-.42, -wB * 1.1); ctx.lineTo(p[0], p[1]); p = along(-.42, wF * 1.05); ctx.lineTo(p[0], p[1]);
      p = along(-.08, wF); ctx.lineTo(p[0], p[1]); ctx.fill();
    }
    // neck + head
    ctx.beginPath(); seg(ctx, along(.98, 0), [J.headC[0] - D.r * .1, J.headC[1] - D.r * .4], D.r * .9);
    ctx.beginPath(); circ(ctx, J.headC, D.r); ctx.fill();
    const hc = J.headC, ha = J.ha, hs = Math.sin(ha), hcs = Math.cos(ha);
    const loc = (fx, fy) => [hc[0] + fx * D.r * hcs + fy * D.r * hs, hc[1] - fx * D.r * hs + fy * D.r * hcs];
    // nose and chin (profile cues)
    ctx.beginPath(); p = loc(.82, .2); ctx.moveTo(p[0], p[1]); p = loc(1.18, -.12); ctx.lineTo(p[0], p[1]); p = loc(.85, -.3); ctx.lineTo(p[0], p[1]); ctx.fill();
    ctx.beginPath(); p = loc(.4, -.75); ctx.moveTo(p[0], p[1]); p = loc(.8, -.72); ctx.lineTo(p[0], p[1]); p = loc(.9, -.3); ctx.lineTo(p[0], p[1]); p = loc(.2, -.2); ctx.lineTo(p[0], p[1]); ctx.fill();
    if (A.cap) { // a flat-brimmed cap, brim forward
      ctx.beginPath(); p = loc(-1.02, .1); ctx.moveTo(p[0], p[1]);
      const t1 = loc(-.9, 1.25), t2 = loc(.6, 1.3); p = loc(.95, .45);
      ctx.bezierCurveTo(t1[0], t1[1], t2[0], t2[1], p[0], p[1]);
      p = loc(1.75, .38); ctx.lineTo(p[0], p[1]); p = loc(1.75, .28); ctx.lineTo(p[0], p[1]); p = loc(.4, .25); ctx.lineTo(p[0], p[1]); ctx.fill();
    }
    if (A.police) { // peaked cap with a flat wide top
      ctx.beginPath(); p = loc(-1.1, .35); ctx.moveTo(p[0], p[1]); p = loc(-1.25, 1.25); ctx.lineTo(p[0], p[1]);
      p = loc(1.05, 1.45); ctx.lineTo(p[0], p[1]); p = loc(.95, .6); ctx.lineTo(p[0], p[1]);
      p = loc(1.65, .35); ctx.lineTo(p[0], p[1]); p = loc(.9, .3); ctx.lineTo(p[0], p[1]); ctx.fill();
    }
    if (A.hood) { // hood folded at the back of the neck
      ctx.beginPath(); p = loc(-.5, -.9); ctx.moveTo(p[0], p[1]);
      const a1 = loc(-1.7, -.9), a2 = loc(-1.5, .6); p = loc(-.6, .7);
      ctx.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], p[0], p[1]); p = loc(0, -.6); ctx.lineTo(p[0], p[1]); ctx.fill();
    }
    if (A.hoodUp) { // hood over the head
      ctx.beginPath(); p = loc(.55, -.85); ctx.moveTo(p[0], p[1]);
      const a1 = loc(.9, 1.6), a2 = loc(-1.6, 1.7); p = loc(-1.35, -.4);
      ctx.bezierCurveTo(a1[0], a1[1], a2[0], a2[1], p[0], p[1]); p = loc(-.6, -1.4); ctx.lineTo(p[0], p[1]); ctx.fill();
    }
    if (A.bun) { ctx.beginPath(); circ(ctx, loc(-.95, .75), D.r * .45); ctx.fill(); }
    if (A.hair) { // messy kid hair: a few tufts
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = -.6 + i * .55; const b = loc(Math.sin(a) * 1.0 - .1, Math.cos(a) * 1.0); circ(ctx, b, D.r * .32); }
      ctx.fill();
    }
    // arms
    for (let i = 0; i < 2; i++) {
      const Ar = J.arms[i];
      seg(ctx, Ar.sp, Ar.elb, H * .05 * bulk);
      seg(ctx, Ar.elb, Ar.hand, H * .042 * bulk);
      ctx.beginPath(); circ(ctx, Ar.hand, H * .026); ctx.fill();
      const prop = (A.hold || [])[i];
      if (prop) PROPS[prop](ctx, Ar.hand, H, Ar.fa, P);
    }
    if (A.baton) { // police baton at the hip
      const p0 = along(-.05, wF * .4); seg(ctx, p0, [p0[0] + H * .03, p0[1] - H * .2], H * .018);
    }
    return J;
  }

  const PROPS = {
    bag(ctx, h, H) { // a briefcase hanging from the hand
      seg(ctx, h, [h[0], h[1] - H * .04], H * .012);
      ctx.beginPath(); ctx.rect(h[0] - H * .1, h[1] - H * .2, H * .2, H * .15); ctx.fill();
    },
    purse(ctx, h, H) {
      ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] - H * .05, h[1] - H * .08); ctx.lineTo(h[0] + H * .07, h[1] - H * .08); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.rect(h[0] - H * .06, h[1] - H * .16, H * .14, H * .09); ctx.fill();
    },
    glass(ctx, h, H) { glassShape(ctx, h[0] + H * .015, h[1] - H * .03, H * .055); },
    torch(ctx, h, H, fa) { seg(ctx, h, [h[0] + Math.sin(fa) * H * .07, h[1] - Math.cos(fa) * H * .07], H * .025); },
  };
  // the Turkish tea glass: a narrow-waisted tulip on a saucer
  function glassShape(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x - s * .38, y + s * 1.0);
    ctx.quadraticCurveTo(x - s * .12, y + s * .55, x - s * .3, y + s * .1);
    ctx.lineTo(x + s * .3, y + s * .1);
    ctx.quadraticCurveTo(x + s * .12, y + s * .55, x + s * .38, y + s * 1.0);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y + s * .06, s * .55, s * .08, 0, 0, PI * 2); ctx.fill();
  }

  // ------------------------------------------------------------------ poses
  const POSES = {
    stand:  { th: [.04, -.04], kn: [.04, .04], sh: [.06, -.08], el: [.18, .14], lean: .02, head: 0 },
    standL: { th: [.04, -.04], kn: [.04, .04], sh: [.06, -.08], el: [.18, .14], lean: .02, head: .25 },
    look:   { th: [.04, -.04], kn: [.04, .04], sh: [.0, -.1], el: [.1, .1], lean: -.04, head: -.35 },
    hands:  { th: [.06, -.05], kn: [.06, .06], sh: [.2, .15], el: [1.3, 1.25], lean: .06, head: .1 },  // hands in pockets / front
    offer:  { th: [.12, -.1], kn: [.08, .05], sh: [.1, 1.15], el: [.2, .12], lean: .1, head: .2 },
    reachDown: { th: [.2, -.12], kn: [.25, .1], sh: [.1, .9], el: [.2, .3], lean: .35, head: .35 },
    sitEdge:{ th: [1.5, 1.42], kn: [1.45, 1.5], sh: [.25, .35], el: [.5, .5], lean: -.06, head: .05 },
    sitEdgeUp: { th: [1.45, 1.38], kn: [1.35, 1.45], sh: [.2, .3], el: [.5, .5], lean: -.12, head: -.3 },
    sitStool:{ th: [1.35, 1.25], kn: [1.4, 1.25], sh: [.55, .3], el: [1.5, .9], lean: .12, head: .1 },
    sitStoolTea:{ th: [1.35, 1.25], kn: [1.4, 1.25], sh: [.55, .7], el: [1.5, 1.3], lean: .12, head: .05 },
    rise:   { th: [.9, .75], kn: [1.2, .9], sh: [.5, .9], el: [.9, .7], lean: .45, head: .1 },
    lean:   { th: [.08, -.06], kn: [.06, .06], sh: [.3, .25], el: [.8, .9], lean: .45, head: .9 },   // leaning over the edge, looking down
    throw0: { th: [.25, -.25], kn: [.1, .2], sh: [.2, -2.3], el: [.2, -.4], lean: -.15, head: -.15 },
    throw1: { th: [.3, -.2], kn: [.1, .25], sh: [.3, 1.9], el: [.2, .1], lean: .25, head: -.1 },
    snatch: { th: [.3, -.25], kn: [.15, .2], sh: [.2, 1.3], el: [.3, .2], lean: .2, head: .1 },
    catch:  { th: [.1, -.1], kn: [.1, .1], sh: [1.6, 1.4], el: [.3, .3], lean: -.05, head: -.25 },
    point:  { th: [.04, -.04], kn: [.04, .04], sh: [.06, 1.5], el: [.18, .05], lean: 0, head: 0 },
    halt:   { th: [.15, -.1], kn: [.1, .05], sh: [.06, 2.2], el: [.18, .3], lean: -.05, head: -.1 },
    shrug:  { th: [.04, -.04], kn: [.04, .04], sh: [.4, .5], el: [1.1, 1.2], lean: -.05, head: -.1 },
  };
  function mix(a, b, u) {
    const o = {};
    for (const k of ['th', 'kn', 'sh', 'el']) o[k] = [lerp(a[k][0], b[k][0], u), lerp(a[k][1], b[k][1], u)];
    for (const k of ['lean', 'head']) o[k] = lerp(a[k] || 0, b[k] || 0, u);
    if (a.hipY != null || b.hipY != null) o.hipY = lerp(a.hipY != null ? a.hipY : b.hipY, b.hipY != null ? b.hipY : a.hipY, u);
    return o;
  }
  // walking: one footfall per `beat`, first footfall at t0 (left leg). Returns a pose.
  function walk(t, t0, beat, amp) {
    amp = amp == null ? 1 : amp;
    const q = PI * (t - t0) / beat + PI / 2;
    const o = { th: [], kn: [], sh: [], el: [], lean: .05 * amp, head: .02 };
    for (let i = 0; i < 2; i++) {
      const qq = q + i * PI;
      o.th[i] = .36 * amp * Math.sin(qq);
      o.kn[i] = .06 + .9 * amp * Math.pow(Math.max(0, Math.cos(qq)), 2);
      o.sh[i] = -.32 * amp * Math.sin(qq);
      o.el[i] = .22 + .25 * Math.max(0, o.sh[i]);
    }
    return o;
  }
  function run(t, t0, step, amp) {
    amp = amp == null ? 1 : amp;
    const q = PI * (t - t0) / step + PI / 2;
    const o = { th: [], kn: [], sh: [], el: [], lean: .22 * amp, head: -.12 };
    for (let i = 0; i < 2; i++) {
      const qq = q + i * PI;
      o.th[i] = (.62 * Math.sin(qq) + .12) * amp;
      o.kn[i] = .25 + 1.55 * amp * Math.pow(Math.max(0, Math.cos(qq - .35)), 1.4);
      o.sh[i] = -.75 * amp * Math.sin(qq);
      o.el[i] = 1.45;
    }
    o.lift = .07 * amp * Math.max(0, Math.sin(2 * q));
    return o;
  }
  return { draw, joints, dims, POSES, mix, walk, run, glassShape, ik2 };
})();
