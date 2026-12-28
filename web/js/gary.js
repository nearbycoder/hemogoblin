// Gary: a soft-bodied heart with a face, two noodle arms and a lot to say about it.
// The outline is a ring of springs, so a poke really dents him and the wobble travels round.
const K = '#1d0b12', N = 48, TAU = Math.PI * 2;
const RING = [[0, -.80], [.34, -.93], [.72, -.80], [.96, -.44], [.99, 0], [.85, .4], [.58, .74], [.22, 1], [-.08, 1.08], [-.4, .93], [-.72, .62], [-.93, .22], [-1, -.2], [-.91, -.6], [-.62, -.87], [-.25, -.92]];
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const base = (() => {
  const out = [], n = RING.length;
  for (let i = 0; i < N; i++) {
    const t = i / N * n, k = Math.floor(t), f = t - k, p = j => RING[(k + j + n) % n];
    const cr = c => { const a = p(-1)[c], b = p(0)[c], d = p(1)[c], e = p(2)[c]; return b + .5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a))); };
    out.push([cr(0), cr(1)]);
  }
  return out;
})();
const angle = base.map(([x, y]) => Math.atan2(y, x));

export class Gary {
  constructor() {
    this.off = new Float32Array(N); this.vel = new Float32Array(N);
    this.sx = 0; this.vx = 0; this.tilt = 0; this.vt = 0; this.hurt = 0; this.eyeHit = 0; this.mouth = 0; this.talk = 0;
    this.blink = 0; this.nextBlink = 2; this.phase = 0; this.beat = 0; this.look = [0, 0]; this.lookTo = [0, 0]; this.flail = 0;
    this.bandaid = 0; this.gone = 0; this.hue = null; this.t = 0; this.mood = 'ok'; this.dents = []; this.leechWob = new Float32Array(8);
  }
  /** Poke at a point in body units (about -1..1). */
  poke(x, y, power = 1) {
    this.dents.unshift({ x, y, a: Math.min(1, .55 * power), t: 0 }); if (this.dents.length > 6) this.dents.pop();
    const a = Math.atan2(y, x);
    for (let i = 0; i < N; i++) {
      const [bx, by] = base[i]; let d = Math.atan2(by, bx) - a; d = Math.atan2(Math.sin(d), Math.cos(d));
      this.vel[i] += (-3.4 * Math.exp(-d * d * 5) + 1.1 * Math.exp(-6 * (Math.abs(d) - 1.1) ** 2)) * power;
    }
    this.vx = Math.min(4.2, this.vx + 2.6 * power); this.vt = clamp(this.vt + clamp(-x, -1, 1) * 1.6 * power, -4, 4);
    this.hurt = Math.min(1, this.hurt + .35 * power + .2); this.flail = Math.min(1, this.flail + .3 * power);
    if (this.inEye(x, y)) this.eyeHit = 1;
  }
  inEye(x, y) { return Math.hypot(x + .33, y + .2) < .28 || Math.hypot(x - .3, y + .22) < .23; }
  hit(x, y) { return Math.hypot(x, y - .02) < 1.12; }
  step(dt, bpm) {
    this.t += dt; this.phase += dt * bpm / 60; for (const d of this.dents) d.t += dt; this.dents = this.dents.filter(d => d.t < 1.2);
    const p = this.phase % 1;
    this.beat = Math.exp(-((p - .08) ** 2) / .003) + .55 * Math.exp(-((p - .28) ** 2) / .004);
    const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
    for (let s = 0; s < n; s++) {
      for (let i = 0; i < N; i++) {
        const l = this.off[(i + N - 1) % N], r = this.off[(i + 1) % N];
        this.vel[i] += ((l + r - 2 * this.off[i]) * 420 - this.off[i] * 190 - this.vel[i] * 7) * h;
      }
      for (let i = 0; i < N; i++) this.off[i] = clamp(this.off[i] + this.vel[i] * h, -.4, .4);
      this.vx += (-this.sx * 260 - this.vx * 11) * h; this.sx = clamp(this.sx + this.vx * h, -.3, .36);
      this.vt += (-this.tilt * 90 - this.vt * 6) * h; this.tilt += this.vt * h;
    }
    this.hurt = Math.max(0, this.hurt - dt * 1.5); this.eyeHit = Math.max(0, this.eyeHit - dt * .7); this.flail = Math.max(0, this.flail - dt * .9);
    this.nextBlink -= dt; if (this.nextBlink < 0) { this.blink = 1; this.nextBlink = 1.5 + Math.random() * 4; }
    this.blink = Math.max(0, this.blink - dt * 7);
    const k = 1 - Math.exp(-dt * 12); this.look[0] = lerp(this.look[0], this.lookTo[0], k); this.look[1] = lerp(this.look[1], this.lookTo[1], k);
    this.mouth = lerp(this.mouth, Math.max(this.talk, this.hurt * .75, this.mood === 'fever' ? .8 : 0), 1 - Math.exp(-dt * 22));
  }
  /** Spring offset in the direction `a`. */
  offAt(a) { let i = 0, best = 9; for (let k = 0; k < N; k += 1) { const d = Math.abs(((angle[k] - a) % TAU + TAU * 1.5) % TAU - Math.PI); if (d < best) { best = d; i = k; } } return (this.off[(i + N - 1) % N] + this.off[i] * 2 + this.off[(i + 1) % N]) / 4; }
  /** Outline point i in body units, including spring offset and heartbeat. */
  pt(i) {
    const [x, y] = base[(i + N) % N], m = 1 + this.off[(i + N) % N] + this.beat * .035;
    return [x * m, y * m];
  }
  path(c, grow = 0) {
    c.beginPath();
    let [ax, ay] = this.pt(0), [bx, by] = this.pt(1); const g = 1 + grow;
    c.moveTo((ax + bx) / 2 * g, (ay + by) / 2 * g);
    for (let i = 1; i <= N; i++) { const [x, y] = this.pt(i), [u, v] = this.pt(i + 1); c.quadraticCurveTo(x * g, y * g, (x + u) / 2 * g, (y + v) / 2 * g); }
    c.closePath();
  }
  /** Where a leech or zit sits, in body units. */
  static leechAt(i) { const a = [.35, 2.75, 1.15, 2.05, -.35, 3.6, .75, 2.4][i]; return [Math.cos(a) * 1.0, Math.sin(a) * .95, a]; }
  static zitAt = [.60, .22];

  draw(c, X, Y, R, s = {}) {
    if (this.gone >= 1) return;
    const t = this.t, dirt = s.wear ?? 0, ow = this.hurt, lw = .045;
    c.save(); c.translate(X, Y); c.scale(R, R); c.lineJoin = c.lineCap = 'round';
    const fever = this.mood === 'fever';
    if (fever) c.translate((Math.random() - .5) * .04, (Math.random() - .5) * .04);
    c.rotate(this.tilt * .14 + Math.sin(t * 1.1) * .02);
    const sq = this.sx * .5; c.scale(1 + sq, 1 - sq);
    const body = this.hue ?? (fever ? '#f0283f' : '#dc3a4e'), dark = fever ? '#b00f2c' : '#a11d3c', light = '#ff8087';
    const tube = (pts, w, col) => { c.beginPath(); c.moveTo(pts[0], pts[1]); c.bezierCurveTo(...pts.slice(2)); c.lineWidth = w + lw * 2; c.strokeStyle = K; c.stroke(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    const b = this.beat * .03;

    // arms behind
    this.arm(c, -1, t); this.arm(c, 1, t);
    // plumbing
    tube([-.1, -.7, -.18, -1.35 - b, .42, -1.62 - b, .62, -1.18], .3 + b, '#e8505b');
    tube([.3, -.7, .28, -1.05, -.2, -1.3, -.5, -1.22], .24 + b, '#6b73c9');
    tube([-.52, -.6, -.62, -1, -.6, -1.15, -.66, -1.42 - b], .22, '#4f57a8');
    tube([.6, -1.18, .66, -1.1, .68, -1.02, .7, -.96], .3 + b, '#e8505b');
    for (const [x, y, r, a, col] of [[-.52, -1.215, .12, -1.4, '#30366e'], [-.665, -1.45 - b, .11, 0, '#262b5c'], [.7, -.93, .15, 2.9, '#7d0a20']]) { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, r + .03, r * .5, 0, 0, TAU); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.strokeStyle = K; c.stroke(); c.restore(); }
    for (const [x, y] of [[-.02, -1.12], [.17, -1.38]]) { c.beginPath(); c.moveTo(x - .1, y + .02); c.lineTo(x + .12, y - .06); c.lineWidth = .025; c.strokeStyle = '#a11d3c'; c.stroke(); }

    // body
    this.path(c); c.fillStyle = body; c.fill(); c.save(); c.clip();
    c.fillStyle = dark; c.fillRect(-1.6, -1.6, 3.2, 3.2); c.beginPath(); c.ellipse(-.16, -.14, 1.0, 1.1, -.25, 0, TAU); c.fillStyle = body; c.fill();
    c.beginPath(); c.ellipse(-.5, -.5, .4, .26, -.6, 0, TAU); c.fillStyle = light; c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
    // fat, because he is mostly cheese
    c.beginPath(); c.moveTo(-1.1, -.74); for (let i = 0; i <= 7; i++) { const x = -.95 + i * .27; c.quadraticCurveTo(x - .07, -.55 + (i % 2) * .1, x + .05, -.72 + (i % 3) * .035); } c.lineTo(1.1, -1.2); c.lineTo(-1.1, -1.2); c.fillStyle = '#ffd98a'; c.fill(); c.lineWidth = .03; c.strokeStyle = '#c98f3c'; c.stroke();
    // veins
    const vein = (col, w, ps) => { c.strokeStyle = col; c.lineWidth = w * (1 + this.beat * .5); for (const p of ps) { c.beginPath(); c.moveTo(p[0], p[1]); c.bezierCurveTo(...p.slice(2)); c.stroke(); } };
    vein('#7b1f55', .05, [[.05, -.65, .1, -.45, -.03, -.35, .03, -.05], [.62, -.6, .9, -.35, .72, 0, .9, .3], [-.8, -.35, -.72, .0, -.9, .2, -.66, .55]]);
    vein('#7b1f55', .03, [[.02, -.38, .1, -.34, .1, -.28, .16, -.22], [.78, -.12, .66, .0, .66, .05, .56, .06], [-.8, .12, -.66, .2, -.62, .24, -.58, .4], [-.3, .98, -.24, .82, -.36, .78, -.3, .68]]);
    // wear and tear grows with the business
    if (dirt > .12) this.stitches(c, -.62, .68, -.2, .86, 5);
    if (dirt > .3) this.stitches(c, .74, -.5, .9, -.16, 4);
    if (dirt > .45) { c.beginPath(); c.ellipse(-.72, .3, .13, .1, .3, 0, TAU); c.fillStyle = '#5b2a6e'; c.globalAlpha = .55; c.fill(); c.globalAlpha = 1; }
    if (dirt > .6) { c.beginPath(); c.ellipse(.5, .66, .12, .09, -.5, 0, TAU); c.fillStyle = '#3d0716'; c.fill(); c.lineWidth = .025; c.strokeStyle = '#6d071a'; c.stroke(); c.beginPath(); c.arc(.48, .65, .035, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.arc(.49, .655, .015, 0, TAU); c.fillStyle = K; c.fill(); }
    c.restore();
    this.path(c); c.lineWidth = lw * 1.35; c.strokeStyle = K; c.stroke();
    // wet shine
    c.lineWidth = .055; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(-.1, .05, .83, 3.45, 4.0); c.stroke(); c.beginPath(); c.arc(-.1, .05, .83, 4.12, 4.18); c.stroke();
    if (dirt > .2) this.plaster(c, -.62, -.54, -.5);
    if (dirt > .75) this.plaster(c, .12, .9, .3);

    this.face(c, t, ow, fever);
    if (s.zit >= 0) this.zit(c, s.zit, s.zitHp ?? 7, t);
    if (s.belly) for (let i = 0; i < 8; i++) if (s.belly[i] >= 0) this.leech(c, i, s.fat ? s.fat[i] : .3, t);
    c.restore();
  }
  arm(c, side, t) {
    const f = this.flail + (this.mood === 'fever' ? .7 : 0), w = Math.sin(t * (3 + f * 14) + side) * (.12 + f * .5);
    const x0 = side * .9, y0 = .05, up = f * 1.1, x2 = side * (1.42 + .06 * Math.sin(t * 2 + side)), y2 = .62 - up * 1.05 + w * .55, x1 = side * (1.4 + up * .1), y1 = .1 - up * .25 + w * .3;
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.lineWidth = .17; c.strokeStyle = K; c.stroke(); c.lineWidth = .09; c.strokeStyle = '#a11d3c'; c.stroke();
    c.save(); c.translate(x2, y2); c.rotate(Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2 + w * .4); c.fillStyle = '#fffaf0'; c.strokeStyle = K; c.lineWidth = .04;
    c.beginPath(); c.ellipse(0, .02, .13, .07, 0, 0, TAU); c.fill(); c.stroke();
    for (const [a, l] of [[-.75, .15], [-.2, .2], [.3, .2], [.95 * side, .16]]) { c.save(); c.translate(0, .1); c.rotate(-a); c.beginPath(); c.ellipse(0, l * .8, .06, .11, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    c.beginPath(); c.arc(0, .12, .125, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(0, .11, .11, 0, TAU); c.fill(); c.restore();
  }
  stitches(c, x0, y0, x1, y1, n) {
    c.strokeStyle = K; c.lineWidth = .025; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * .055, ny = (x1 - x0) / l * .055;
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k); c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.stroke(); }
  }
  plaster(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineWidth = .03; c.strokeStyle = K; c.fillStyle = '#f2c9a8';
    for (const r of [.75, -.75]) { c.save(); c.rotate(r); c.beginPath(); c.roundRect(-.2, -.06, .4, .12, .06); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#c8102e'; c.beginPath(); c.arc(0, 0, .035, 0, TAU); c.fill(); c.restore();
  }
  face(c, t, ow, fever) {
    const lx = this.look[0], ly = this.look[1], sleepy = this.mood === 'sleep';
    const eyes = [[-.33, -.2, .27], [.3, -.22, .22]];
    eyes.forEach(([x, y, r], i) => {
      const bulge = 1 + ow * .14 + this.beat * .03 + (fever ? .12 : 0), R = r * bulge;
      c.beginPath(); c.ellipse(x, y + .03, R * 1.18, R * 1.16, 0, 0, TAU); c.fillStyle = '#a11d3c'; c.globalAlpha = .7; c.fill(); c.globalAlpha = 1;
      c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = '#fffdf5'; c.fill();
      c.save(); c.clip();
      c.strokeStyle = '#e8707a'; c.lineWidth = .014;
      for (let k = 0; k < 7; k++) { const a = k * .9 + i * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * R, y + Math.sin(a) * R); c.quadraticCurveTo(x + Math.cos(a + .25) * R * .8, y + Math.sin(a + .25) * R * .8, x + Math.cos(a + .05) * R * .58, y + Math.sin(a + .05) * R * .58); c.stroke(); }
      if (this.eyeHit > .05 && i === (this.lookTo[0] > 0 ? 1 : 0)) { c.fillStyle = `rgba(200,16,46,${this.eyeHit * .8})`; c.fillRect(x - R, y - R, R * 2, R * 2); }
      if (fever) { c.strokeStyle = K; c.lineWidth = .035; c.beginPath(); for (let a = 0; a < 15; a += .3) { const q = a / 15 * R * .8, u = a + t * 9 * (i ? 1 : -1); c.lineTo(x + Math.cos(u) * q, y + Math.sin(u) * q); } c.stroke(); }
      else {
        const pr = R * (.42 - ow * .24), px = x + lx * R * .5, py = y + ly * R * .5;
        c.beginPath(); c.arc(px, py, pr * 1.5, 0, TAU); c.fillStyle = '#58b09c'; c.fill(); c.lineWidth = .02; c.strokeStyle = K; c.stroke();
        c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fillStyle = K; c.fill(); c.beginPath(); c.arc(px - pr * .4, py - pr * .45, pr * .36, 0, TAU); c.fillStyle = '#fff'; c.fill();
      }
      const lid = Math.max(this.blink > .5 ? 2 - this.blink * 2 : this.blink * 2, sleepy ? .72 : .14 + (i ? .06 : 0) - ow * .14);
      c.fillStyle = '#c42e45'; c.beginPath(); c.rect(x - R * 1.1, y - R * 1.1, R * 2.2, R * 2.1 * lid); c.fill(); c.lineWidth = .035; c.strokeStyle = K; c.beginPath(); c.moveTo(x - R, y - R * 1.1 + R * 2.1 * lid); c.quadraticCurveTo(x, y - R * 1.02 + R * 2.1 * lid + .02, x + R, y - R * 1.1 + R * 2.1 * lid); c.stroke();
      c.restore();
      c.beginPath(); c.arc(x, y, R, 0, TAU); c.lineWidth = .045; c.strokeStyle = K; c.stroke();
      // worried brow
      const s = i ? 1 : -1, up = ow * .1 + (fever ? .08 : 0); c.beginPath(); c.moveTo(x - s * R * .75, y - R * 1.32 - up); c.quadraticCurveTo(x, y - R * 1.5 - up, x + s * R * .8, y - R * 1.08); c.lineWidth = .075; c.stroke();
      // tears
      if (ow > .25) { const k = (t * 2.2 + i * .5) % 1; c.beginPath(); c.ellipse(x + s * (R + k * .22), y + R * .5 + k * k * .5, .035, .055, -s * .5, 0, TAU); c.fillStyle = '#9fdcf0'; c.fill(); c.lineWidth = .018; c.stroke(); }
    });
    // mouth
    const m = this.mouth, mw = .3 + m * .05, my = .32, mh = .05 + m * .33, sad = .1 - m * .06;
    const lip = new Path2D(); lip.moveTo(-mw, my + sad * .6); lip.bezierCurveTo(-mw * .6, my - .07 - m * .06, mw * .6, my - .07 - m * .06, mw, my + sad * .6);
    lip.bezierCurveTo(mw * .95, my + mh * 1.5, -mw * .95, my + mh * 1.5, -mw, my + sad * .6); lip.closePath(); c.fillStyle = '#3d0716'; c.fill(lip);
    c.save(); c.clip(lip);
    c.fillStyle = '#ff8fa3'; c.beginPath(); c.ellipse(.03, my + mh * 1.12, mw * .62, mh * .55, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff3cf'; c.strokeStyle = K; c.lineWidth = .02;
    for (let i = 0; i < 6; i++) { if (i === 4) continue; const x = -mw + (i + .15) * mw / 3; c.beginPath(); c.roundRect(x, my - .16, mw / 3 * .92, .17 + (i % 2) * .035, .03); c.fill(); c.stroke(); }
    c.restore(); c.lineWidth = .045; c.strokeStyle = K; c.stroke(lip);
    if (sleepy) { c.fillStyle = '#fff'; c.font = '900 .2px Grandstander,sans-serif'; const k = t * .5 % 1; c.globalAlpha = 1 - k; c.fillText('z', .75 + k * .2, -.75 - k * .5); c.globalAlpha = 1; }
  }
  zit(c, ripe, hp, t) {
    const [x, y] = Gary.zitAt, r = .07 + ripe * .17, sq = 1 + Math.sin(t * 7) * .04 * ripe + (7 - hp) * .025;
    c.save(); c.translate(x, y); c.rotate(-.2); c.scale(sq, 2 - sq);
    c.beginPath(); c.arc(0, 0, r * 1.75, 0, TAU); c.fillStyle = '#ff6f7c'; c.globalAlpha = .6; c.fill(); c.globalAlpha = 1;
    c.beginPath(); c.arc(0, 0, r * 1.2, 0, TAU); c.fillStyle = '#f04f61'; c.fill(); c.lineWidth = .035; c.strokeStyle = K; c.stroke();
    c.beginPath(); c.arc(-r * .06, -r * .1, r * .75, 0, TAU); c.fillStyle = ripe > .6 ? '#eef08a' : '#ffd0b0'; c.fill(); c.lineWidth = .02; c.stroke();
    c.beginPath(); c.arc(-r * .28, -r * .35, r * .2, 0, TAU); c.fillStyle = '#fff'; c.fill();
    c.restore();
  }
  leech(c, i, fat, t) {
    const [x, y, a] = Gary.leechAt(i), w = Math.sin(t * 2.2 + i * 1.7) * .22, L = .42 + fat * .28, W = .085 + fat * .15;
    c.save(); c.translate(x, y); c.rotate(a + w * .5); const g = 1 + Math.sin(t * 5 + i) * .05; c.scale(1, g);
    c.beginPath(); c.moveTo(-.04, -.06); c.bezierCurveTo(L * .3, -W * 1.4, L * .75, -W * 1.7 + w * .3, L, w * .3); c.bezierCurveTo(L * .75, W * 1.7 + w * .3, L * .3, W * 1.4, -.04, .06); c.closePath();
    c.fillStyle = fat > .6 ? '#8a2f55' : '#4b3b5b'; c.fill(); c.lineWidth = .04; c.strokeStyle = K; c.stroke();
    c.lineWidth = .02; c.strokeStyle = 'rgba(255,255,255,.25)'; for (let k = 1; k < 5; k++) { c.beginPath(); c.arc(L * k / 5 - .1, w * .06 * k, W * .9, -.8, .8); c.stroke(); }
    const ex = L * .8, ey = w * .25; for (const s of [-1, 1]) { c.beginPath(); c.arc(ex, ey + s * W * .42, .05, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = .018; c.strokeStyle = K; c.stroke(); c.beginPath(); c.arc(ex - .012, ey + s * W * .42, .022, 0, TAU); c.fillStyle = K; c.fill(); }
    c.restore();
  }
}

/** The goblin. He lives behind the pool and comes up when he has something to say. */
export class Goblin {
  constructor() { this.up = 0; this.want = 0; this.talk = 0; this.mouth = 0; this.t = 0; this.blink = 2; }
  step(dt) { this.t += dt; this.up = lerp(this.up, this.want, 1 - Math.exp(-dt * 7)); this.mouth = lerp(this.mouth, this.talk, 1 - Math.exp(-dt * 24)); this.blink -= dt; if (this.blink < -.12) this.blink = 1 + Math.random() * 4; }
  draw(c, X, Y, R) {
    if (this.up < .02) return;
    const t = this.t, m = this.mouth, g = '#7fb83a', d = '#4f8425';
    c.save(); c.translate(X, Y + (1 - this.up) * R * 2.6); c.scale(R, R); c.rotate(Math.sin(t * 1.7) * .05 + m * .03); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = K; c.lineWidth = .055;
    // coat
    c.beginPath(); c.moveTo(-.9, 1.8); c.quadraticCurveTo(-.85, .72, 0, .68); c.quadraticCurveTo(.85, .72, .9, 1.8); c.closePath(); c.fillStyle = '#5a1230'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.3, .7); c.lineTo(0, 1.3); c.lineTo(.3, .7); c.closePath(); c.fillStyle = '#fff3cf'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-.2, .82); c.lineTo(.2, 1.0); c.lineTo(.2, .82); c.lineTo(-.2, 1.0); c.closePath(); c.fillStyle = '#ffc93c'; c.fill(); c.stroke();
    // ears
    for (const s of [-1, 1]) { const w = Math.sin(t * 3 + s) * .07 + m * .1; c.beginPath(); c.moveTo(s * .5, -.25); c.quadraticCurveTo(s * 1.1, -.75 - w, s * 1.6, -.5 - w); c.quadraticCurveTo(s * 1.2, .1, s * .55, .18); c.closePath(); c.fillStyle = g; c.fill(); c.stroke(); c.beginPath(); c.moveTo(s * .7, -.2); c.quadraticCurveTo(s * 1.1, -.5 - w, s * 1.35, -.44 - w); c.quadraticCurveTo(s * 1.05, -.05, s * .72, .05); c.closePath(); c.fillStyle = '#d98a7a'; c.fill(); }
    c.beginPath(); c.arc(1.33, -.12, .07, 0, TAU); c.lineWidth = .04; c.strokeStyle = '#ffc93c'; c.stroke(); c.strokeStyle = K; c.lineWidth = .055;
    // head
    c.beginPath(); c.moveTo(0, -.82); c.bezierCurveTo(.75, -.85, .82, -.1, .66, .28); c.bezierCurveTo(.5, .85 + m * .12, -.5, .85 + m * .12, -.66, .28); c.bezierCurveTo(-.82, -.1, -.75, -.85, 0, -.82); c.closePath(); c.fillStyle = g; c.fill();
    c.save(); c.clip(); c.beginPath(); c.ellipse(.5, .3, .55, .9, .2, 0, TAU); c.fillStyle = d; c.globalAlpha = .55; c.fill(); c.globalAlpha = 1; for (const [x, y, r] of [[-.45, -.5, .06], [-.3, -.62, .04], [.35, -.6, .05]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = d; c.fill(); } c.restore(); c.stroke();
    // hat
    c.beginPath(); c.ellipse(0, -.72, .72, .12, -.06, 0, TAU); c.fillStyle = K; c.fill(); c.beginPath(); c.moveTo(-.42, -.74); c.lineTo(-.36, -1.42); c.quadraticCurveTo(0, -1.52, .42, -1.38); c.lineTo(.42, -.76); c.closePath(); c.fillStyle = '#2b1420'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-.42, -.82); c.lineTo(.42, -.84); c.lineTo(.42, -1.0); c.lineTo(-.4, -.98); c.closePath(); c.fillStyle = '#c8102e'; c.fill(); c.stroke();
    // eyes
    for (const [x, y, r] of [[-.27, -.28, .2], [.24, -.26, .16]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#ffe98a'; c.fill(); c.stroke(); if (this.blink > 0) { c.beginPath(); c.ellipse(x + .04, y + .01, r * .22, r * .6, 0, 0, TAU); c.fillStyle = K; c.fill(); } else { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = d; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(x - r * 1.2, y - r * (x < 0 ? 1.2 : .7)); c.lineTo(x + r * 1.2, y - r * (x < 0 ? .7 : 1.25)); c.lineWidth = .09; c.stroke(); c.lineWidth = .055; }
    // mouth
    const h = .07 + m * .32; const lip = new Path2D(); lip.moveTo(-.42, .26); lip.quadraticCurveTo(0, .36, .44, .2); lip.quadraticCurveTo(.3, .4 + h * 1.5, 0, .4 + h * 1.3); lip.quadraticCurveTo(-.3, .4 + h, -.42, .26); lip.closePath(); c.fillStyle = '#3d0716'; c.fill(lip); c.save(); c.clip(lip); c.fillStyle = '#d9607a'; c.beginPath(); c.ellipse(0, .5 + h * 1.2, .24, h * .7, 0, 0, TAU); c.fill(); c.fillStyle = '#ffe9a8'; c.lineWidth = .025; for (let i = 0; i < 6; i++) { const x = -.36 + i * .13; c.beginPath(); c.moveTo(x, .24); c.lineTo(x + .06, .4 + (i % 2) * .05); c.lineTo(x + .12, .24); c.fill(); c.stroke(); } c.restore(); c.lineWidth = .055; c.stroke(lip);
    // nose
    c.beginPath(); c.moveTo(-.08, -.2); c.bezierCurveTo(-.2, .1, -.26, .3, .02, .3); c.bezierCurveTo(.3, .28, .2, .05, .08, -.2); c.fillStyle = '#93cc4a'; c.fill(); c.stroke(); c.beginPath(); c.arc(.1, .1, .045, 0, TAU); c.fillStyle = d; c.fill();
    c.restore();
  }
}
