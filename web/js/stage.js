// The operating theatre: tiles, Gary, the goblin, the mess. Shared by the game and the front page.
import { Gary, Goblin } from './gary.js';
import { Theatre } from './theatre.js';
const K = '#1d0b12', TAU = Math.PI * 2;
export const DYES = { red: [.80, .055, .16], ketchup: [.88, .16, .05], alien: [.25, .75, .15], crab: [.12, .38, .85], ink: [.12, .09, .16] };

export class Stage {
  /** `el` holds three canvases: .bg, .cast, .gore */
  constructor(el, core, opt = {}) {
    this.el = el; this.core = core; this.opt = opt; core.goreOpen();
    [this.bg, this.cast, this.wet] = ['.bg', '.cast', '.gore'].map(s => el.querySelector(s));
    this.gary = new Gary(); this.goblin = new Goblin(); this.shake = 0; this.t = 0; this.level = opt.level ?? 60; this.nags = [];
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.quality = 1; this.slow = 0; this.wounds = []; this.floats = [];
    const lite = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency ?? 8) < 5;
    try { if (sessionStorage.getItem('flat')) throw new Error('3D was too slow last time'); const T = new Theatre(this.wet, { lite }); this.ready = T.load(core.module, opt.onmesh).then(() => { this.gl = T; if (this.dyed) T.dye(this.dyed); this.bg.style.visibility = this.cast.style.visibility = 'hidden'; this.resize(); }); } catch (e) { console.info('Playing in 2D:', e.message); this.ready = Promise.resolve(); }
    // Whatever flies also lands on the wall behind.
    const spurt = core.spurt.bind(core); core.spurt = (x, y, dx, dy, spread, r, n, kind = 0) => { spurt(x, y, dx, dy, spread, r, n, kind); if (this.gl && r > 8 && Math.random() < n / 26) for (let i = 0; i < Math.min(4, 1 + n / 22); i++) { const a = Math.random() * TAU, q = (dx * .22 + Math.cos(a) * spread * .55), v = (dy * .16 + Math.sin(a) * spread * .45), l = Math.hypot(q, v) || 1; this.gl.splat(x + q, y + v, r * (2.2 + Math.random() * 3.6), kind, [q / l, v / l], .55 + Math.random() * .45); } };
    new ResizeObserver(() => this.resize()).observe(el); this.resize();
    for (let i = 0; i < 8; i++) this.floats.push({ x: Math.random(), k: i, s: .7 + Math.random() * .5, z: -150 + (i * 97 % 280), p: Math.random() * 9, v: (Math.random() - .5) * .012 });
  }
  resize() {
    const r = this.el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const d = Math.min(devicePixelRatio || 1, 2) * this.quality; this.cw = r.width; this.ch = r.height;
    this.w = 1000 * r.width / r.height; this.k = r.height / 1000;
    for (const c of [this.bg, this.cast]) { c.width = r.width * d; c.height = r.height * d; }
    { const q = Math.min(d, Math.sqrt(2.6e6 / (r.width * r.height))); this.gl?.resize(Math.max(2, r.width * q | 0), Math.max(2, r.height * q | 0), this.w); }
    this.d = d; const o = { ...this.opt, ...(r.width < 520 ? this.opt.tall : null) };
    this.gx = this.w * (o.gx ?? .5); this.gy = o.gy ?? 455; this.gr = Math.min(o.gr ?? 235, this.w * (o.gw ?? .27));
    if (!this.gl) this.paint();
  }
  /** Client point to stage units. */
  at(e) { const r = this.el.getBoundingClientRect(); return [(e.clientX - r.left) / this.k, (e.clientY - r.top) / this.k]; }
  body(x, y) { return [(x - this.gx) / this.gr, (y - this.gy) / this.gr]; }
  fromBody(x, y) { return [this.gx + x * this.gr, this.gy + y * this.gr]; }

  paint() {
    const c = this.bg.getContext('2d'), s = this.k * this.d, W = this.w; c.setTransform(s, 0, 0, s, 0, 0);
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    c.fillStyle = '#2f7f78'; c.fillRect(0, 0, W, 1000);
    const q = 92, ox = (W / 2) % q - q;
    for (let y = -10; y < 1000; y += q) for (let x = ox; x < W; x += q) {
      const v = rnd(); c.fillStyle = v < .06 ? '#26706b' : v < .5 ? '#57a89c' : v < .93 ? '#62b3a6' : '#7cc4b4';
      c.beginPath(); c.roundRect(x + 3, y + 3, q - 6, q - 6, 9); c.fill();
      c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.roundRect(x + 9, y + 9, q - 18, 9, 4); c.fill();
      if (v > .86 && v < .93) { c.strokeStyle = '#26706b'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 14, y + 8); c.lineTo(x + 34, y + 38); c.lineTo(x + 28, y + 58); c.lineTo(x + 50, y + 86); c.stroke(); }
    }
    // light from the lamp
    const g = c.createRadialGradient(this.gx, this.gy - 60, 60, this.gx, this.gy, 760); g.addColorStop(0, 'rgba(255,246,205,.62)'); g.addColorStop(.42, 'rgba(255,240,190,.12)'); g.addColorStop(1, 'rgba(8,28,34,.72)'); c.fillStyle = g; c.fillRect(0, 0, W, 1000);
    // old stains that never came out
    const stain = (x, y, r) => { c.fillStyle = 'rgba(120,12,32,.5)'; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, k = r * (i % 2 ? .62 + rnd() * .25 : .85 + rnd() * .6); c.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } c.fill(); for (let i = 0; i < 4; i++) { const h = r * (.8 + rnd() * 2.6); c.beginPath(); c.roundRect(x - r * .6 + i * r * .38, y, r * .13, h, r * .06); c.fill(); } };
    stain(W * .08, 250, 62); stain(W * .93, 420, 80); stain(W * .84, 150, 34); stain(W * .16, 620, 40);
    // a handprint, sliding
    c.save(); c.translate(W * .9, 640); c.rotate(.25); c.fillStyle = 'rgba(150,14,40,.62)'; c.beginPath(); c.ellipse(0, 0, 26, 30, 0, 0, TAU); for (let i = 0; i < 5; i++) { const a = -2.5 + i * .42; c.moveTo(0, 0); c.ellipse(Math.cos(a) * 44, Math.sin(a) * 46, 8, 20, a + 1.57, 0, TAU); } c.fill(); c.fillRect(-20, 10, 9, 90); c.fillRect(-4, 14, 8, 130); c.fillRect(12, 10, 8, 70); c.restore();
    // the lamp and the meat hooks
    c.strokeStyle = K; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(this.gx, -10); c.lineTo(this.gx, 26); c.stroke();
    c.fillStyle = '#e9e2cf'; c.beginPath(); c.moveTo(this.gx - 150, 62); c.quadraticCurveTo(this.gx, -34, this.gx + 150, 62); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff6c9'; c.beginPath(); c.ellipse(this.gx, 62, 134, 13, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.stroke();
    if (W > 760) for (const [x, l] of [[W * .1, 90], [W * .2, 150], [W * .82, 110]]) { c.strokeStyle = K; c.lineWidth = 7; c.beginPath(); c.moveTo(x, -5); c.lineTo(x, l); c.arc(x - 18, l, 18, 0, 2.6); c.stroke(); c.strokeStyle = '#b8c4c6'; c.lineWidth = 3; c.stroke(); }
  }
  dye(c) { this.dyed = c; this.gl?.dye(c); }
  bump(x) { if (!this.calm) this.shake = Math.min(26, this.shake + x); }
  /** Poke at stage point; bleeds from there. */
  poke(x, y, crit = false, kind = 0) {
    const [u, v] = this.body(x, y); this.gary.poke(u, v, crit ? 1.8 : 1); this.gary.lookTo = [Math.max(-1, Math.min(1, u)), Math.max(-1, Math.min(1, v + .2))];
    const l = Math.hypot(u, v) || 1, n = crit ? 46 : 7;
    if (this.gl) { this.gl.smear(u, v, crit ? .62 : .20 + Math.random() * .16, kind, crit ? 1 : .8); if (crit) { this.gl.hit = 1; for (let i = 0; i < 3; i++) this.gl.splat(x + (u / l) * 260 + (Math.random() - .5) * 420, y - 60 + (Math.random() - .5) * 420, 70 + Math.random() * 90, kind, [u / l, v / l]); } }
    this.core.spurt(x, y, u / l * (crit ? 700 : 330), v / l * 250 - (crit ? 900 : 520), crit ? 420 : 210, crit ? 21 : 12, n, kind);
    if (crit) { this.core.glass(x + (Math.random() - .5) * 200, y + (Math.random() - .5) * 160, 46, 16, kind); this.bump(13); this.wound(u, v, 2.4); } else this.bump(1.6);
  }
  /** Keep spraying from a hole in Gary for a while. */
  wound(u, v, secs, kind = 0) { this.wounds.push({ u, v, t: secs, kind }); if (this.wounds.length > 6) this.wounds.shift(); }
  burst(kind = 0) { // everything, everywhere
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; this.core.spurt(this.gx + Math.cos(a) * 90, this.gy + Math.sin(a) * 90, Math.cos(a) * 900, Math.sin(a) * 700 - 500, 700, 30, 34, kind); }
    for (let i = 0; i < 9; i++) this.core.glass(Math.random() * this.w, Math.random() * 800, 60 + Math.random() * 60, 12, kind); this.bump(26);
  }
  step(dt, s = {}) {
    this.t += dt; const G = this.gary;
    G.step(dt, s.bpm ?? 62); this.goblin.step(dt);
    if (G.beat > .85 && !this._b) { this._b = 1; this.onbeat?.(); if (Math.random() < .5 && G.gone < 1) this.core.spurt(this.gx + .7 * this.gr, this.gy - .92 * this.gr, 120, -90, 60, 9, 2, 0); } else if (G.beat < .3) this._b = 0;
    if (G.mood === 'fever') { this._f = (this._f ?? 0) + dt; while (this._f > .03) { this._f -= .03; const a = this.t * 7; this.core.spurt(...this.fromBody(-.66, -1.4), Math.sin(a) * 420 - 120, -1250, 120, 17, 3); this.core.spurt(...this.fromBody(.7, -.93), Math.cos(a * 1.3) * 380 + 250, -1000, 120, 15, 2); } this.bump(dt * 60); }
    for (const w of this.wounds) { w.t -= dt; w.a = (w.a ?? 0) + dt; while (w.a > .05) { w.a -= .05; const [x, y] = this.fromBody(w.u, w.v), l = Math.hypot(w.u, w.v) || 1; this.core.spurt(x, y, w.u / l * 420, w.v / l * 260 - 420 - 260 * Math.abs(Math.sin(this.t * 9)), 60, 10, 2, w.kind); } }
    this.wounds = this.wounds.filter(w => w.t > 0);
    this.core.stage(this.w, this.gx, this.gy, this.gr, this.level);
    this.ooze = this.core.gore(dt); if (this.core.plops) this.onplop?.(this.core.plops);
    this.shake *= Math.exp(-dt * 9);
  }
  draw(s = {}) {
    const pool = this.ooze?.pool, surf = x => pool ? pool[Math.max(0, Math.min(95, Math.round(x / this.w * 95)))] : 960, bob = Math.sin(this.t * 1.6) * 7;
    for (const f of this.floats) { f.x += f.v / 60; if (f.x < .02 || f.x > .98) f.v *= -1; }
    this.gobX = this.w - Math.max(105, this.w * .13); const gs = this.opt.gob ?? 88; this.el.style.transform = this.shake > .4 ? `translate(${(Math.random() - .5) * this.shake}px,${(Math.random() - .5) * this.shake}px)` : '';
    if (!this.gl) return this.draw2d(s, pool, surf, bob, gs);
    const dt = Math.min(.05, this.t - (this.drawn ?? this.t)); this.drawn = this.t; this.flick = Math.random() < .004 ? .55 : Math.min(1, (this.flick ?? 1) + dt * 5);
    this.gl.draw({ t: this.t, dt, core: this.core, gary: this.gary, goblin: this.goblin, gx: this.gx, gy: this.gy + bob, gr: this.gr, s, gobX: this.gobX, gobY: surf(this.gobX) - gs * 1.02, gobR: gs, ooze: this.ooze, shake: this.shake, flick: this.calm ? 1 : this.flick, clot: this.clot,
      props: this.floats.map(f => { const x = f.x * this.w; return { k: f.k % 4, x, y: surf(x) + Math.sin(this.t * 1.7 + f.p) * 5, z: f.z, s: f.s, t: this.t + f.p }; }) });
  }
  /** For browsers that cannot do the good stuff. */
  draw2d(s, pool, surf, bob, gs) {
    const c = this.cast.getContext('2d'), k = this.k * this.d; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cast.width, this.cast.height); c.setTransform(k, 0, 0, k, 0, 0);
    // shadow on the wall
    if (this.gary.gone < 1) { c.fillStyle = 'rgba(8,40,44,.32)'; c.save(); c.translate(this.gx + 34, this.gy + 34); c.scale(this.gr, this.gr); this.gary.path(c, .02); c.fill(); c.restore(); }
    this.gary.draw(c, this.gx, this.gy + bob, this.gr, s);
    this.goblin.draw(c, this.gobX, surf(this.gobX) - gs, gs);
    for (const f of this.floats) { this.flotsam(c, f, f.x * this.w, surf(f.x * this.w)); }
    if (pool) { c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(0, 1000); for (let i = 0; i < 96; i++) c.lineTo(i / 95 * this.w, pool[i]); c.lineTo(this.w, 1000); c.fill(); const o = this.ooze; for (let i = 0; i < o.n; i++) { c.beginPath(); c.arc(o.drops[i * 8], o.drops[i * 8 + 1], o.drops[i * 8 + 2], 0, TAU); c.fill(); } }
  }
  flotsam(c, f, x, y) {
    c.save(); c.translate(x, y - 6 + Math.sin(this.t * 1.7 + f.p) * 5); c.rotate(Math.sin(this.t * 1.1 + f.p) * .3); c.scale(f.s, f.s); c.strokeStyle = K; c.lineWidth = 5; c.lineJoin = 'round';
    if (f.k % 3 === 0) { c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.fillStyle = '#fffdf5'; c.fill(); c.stroke(); c.beginPath(); c.arc(4, -7, 9, 0, TAU); c.fillStyle = '#6b73c9'; c.fill(); c.beginPath(); c.arc(5, -8, 4.5, 0, TAU); c.fillStyle = K; c.fill(); }
    else if (f.k % 3 === 1) { c.rotate(.5); c.fillStyle = '#fff3cf'; c.beginPath(); c.moveTo(-26, -5); c.lineTo(26, -5); c.arc(32, -8, 9, 2.4, 1.2); c.arc(32, 7, 9, 5, 3.6); c.lineTo(-26, 5); c.arc(-32, 7, 9, -.5, 4.6); c.arc(-32, -8, 9, 1.8, .6); c.closePath(); c.fill(); c.stroke(); }
    else { c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-30, -4); c.quadraticCurveTo(-26, 20, 4, 18); c.quadraticCurveTo(30, 14, 24, -6); c.quadraticCurveTo(8, 0, 2, -10); c.quadraticCurveTo(-14, -4, -30, -4); c.fill(); c.stroke(); c.beginPath(); c.arc(12, -20, 16, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(26, -22); c.lineTo(42, -18); c.lineTo(26, -12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = K; c.beginPath(); c.arc(16, -24, 3.5, 0, TAU); c.fill(); }
    c.restore();
  }
  /** Drop resolution when the device cannot keep up, then the third dimension. `dt` is the real time between frames. */
  watch(dt) {
    if (document.hidden || dt > 10) return; const w = Math.min(.3, dt * 2); this.slow += ((dt > .024 ? 1 : 0) - this.slow) * w; this.pace = (this.pace ?? .016) * .8 + dt * .2; if (this.slow < .6) return;
    if (this.quality > .5) { this.quality = Math.max(.5, this.quality * (this.pace > .1 ? .5 : .8)); this.slow = 0; this.resize(); } else if (this.gl && this.pace > .09 && (this.crawl = (this.crawl ?? 0) + dt) > 4) this.flat();
  }
  flat() { try { sessionStorage.setItem('flat', '1'); } catch {} this.gl = null; this.quality = 1; this.slow = 0; this.pace = .016; this.bg.style.visibility = this.cast.style.visibility = ''; this.wet.style.visibility = 'hidden'; this.resize(); }
}
