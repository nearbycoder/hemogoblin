// The host half of core/abi.blood: loads the Blood module and gives its exports friendly names.
// Every rule of the game lives on the other side of this file.

export const NB = 20, NU = 222, NA = 182, NM = 24, TIERS = 8, COLS = 96, DROPS = 900, SECRET = 170;
export const EV = { CRIT: 1, CLOT: 2, CLOT_GONE: 3, CLOT_GET: 4, LEECH: 5, LEECH_POP: 6, ZIT: 7, ZIT_HIT: 8, ZIT_POP: 9,
  FEVER: 10, FEVER_END: 11, TROPHY: 12, FILL: 13, DRAIN: 14, WIN: 15, AUTOBUY: 16, NURSE: 17, ERUPT: 18, ORBIT: 19 };
const FIELDS = `bank run life iron ironAll clicks crits clots leeches zits fevers drains play best won igor
rate raw poke heat rage fever feverLen frenzy clickfest clotLeft zit zitHp ironReady steady scabs awayShare awayCap
filled max leechSlots ups ironUnit ironPow`.split(/\s+/);

export async function compile(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return WebAssembly.compile(await res.arrayBuffer());
}

export class Core {
  constructor(module) {
    this.module = module;
    this.e = new WebAssembly.Instance(module, {}).exports;
    this.e.__wasm_call_ctors?.();
    this.bufs = {};
    this.s = { belly: new Array(8).fill(-1) };
    const n = NB + NU + NM + 20, b = this.buf('prices', n * 8);
    this.e.hg_prices(b, n);
    const p = Array.from(new Float64Array(this.e.memory.buffer, b, n));
    this.costB = p.slice(0, NB); this.costU = p.slice(NB, NB + NU);
    const kb = this.buf('kinds', 240); this.e.hg_kinds(kb, 240); this.kinds = Uint8Array.from(new Uint8Array(this.e.memory.buffer, kb, 240));
    this.costM = p.slice(NB + NU, NB + NU + NM); this.fill = p.slice(NB + NU + NM);
  }
  buf(name, bytes) {
    if (!this.bufs[name]) {
      const p = this.e.blood_alloc(bytes, 16) >>> 0;
      if (!p) throw new Error('Out of memory');
      this.bufs[name] = p;
    }
    return this.bufs[name];
  }
  f64(p, n) { return new Float64Array(this.e.memory.buffer, p, n); }
  f32(p, n) { return new Float32Array(this.e.memory.buffer, p, n); }

  // ---- the business ----
  open(save, seed = (Math.random() * 2 ** 32) >>> 0) {
    let h = 0n;
    if (save) {
      const b = this.buf('save', 1024 * 8);
      if (save.length <= 1024) { this.f64(b, save.length).set(save); h = this.e.hg_load(b, save.length, seed); }
      if (!h) return false;
    } else h = this.e.hg_new(seed);
    if (this.h) this.e.hg_drop(this.h);
    this.h = h;
    this.state();
    return true;
  }
  save() {
    const b = this.buf('save', 1024 * 8), n = this.e.hg_save(this.h, b, 1024);
    return Float64Array.from(this.f64(b, n));
  }
  tick(dt) { this.e.hg_tick(this.h, dt); }
  away(secs) { return this.e.hg_away(this.h, secs); }
  act(verb, a = 0, n = 0) { return this.e.hg_do(this.h, verb, a, n); }
  click() { return this.act(0); }
  buy(b, n) { return !!this.act(1, b, n); }
  upgrade(u) { return !!this.act(2, u); }
  grab() { return !!this.act(3); }
  popLeech(i) { return !!this.act(4, i); }
  squeeze() { return !!this.act(5); }
  drain() { return this.act(6); }
  graft(m) { return !!this.act(7, m); }
  igor(on) { this.act(8, on ? 1 : 0); }
  secret(i) { return !!this.act(9, i); }
  goal(t) { return this.e.hg_goal(this.h, t); }
  state() {
    const b = this.buf('state', 64 * 8);
    this.e.hg_state(this.h, b, 64);
    const f = this.f64(b, 48);
    for (let i = 0; i < FIELDS.length; i++) this.s[FIELDS[i]] = f[i];
    for (let i = 0; i < 8; i++) this.s.belly[i] = f[40 + i];
    return this.s;
  }
  /** [owned, price, count, each] per building; `n` 0 means as many as possible. */
  shop(n) { const b = this.buf('shop', NB * 32); this.e.hg_shop(this.h, n, b, NB * 4); return this.f64(b, NB * 4); }
  flags() {
    const n = NU + NA + NM, b = this.buf('flags', n);
    this.e.hg_flags(this.h, b, n);
    return new Uint8Array(this.e.memory.buffer, b, n);
  }
  events(fn) {
    const b = this.buf('events', 400 * 8), n = this.e.hg_events(this.h, b, 399);
    if (!n) return;
    const e = Float64Array.from(this.f64(b, n));
    for (let i = 0; i < n; i += 3) fn(e[i], e[i + 1], e[i + 2]);
  }

  // ---- the mess ----
  goreOpen() { this.g = this.e.hg_gore_new((Math.random() * 2 ** 32) >>> 0); this.plops = 0; }
  stage(w, gx, gy, gr, level) { this.e.hg_gore_stage(this.g, w, gx, gy, gr, level); }
  spurt(x, y, dx, dy, spread, r, n, kind = 0) { this.e.hg_gore_spurt(this.g, x, y, dx, dy, spread, r, n, kind); }
  glass(x, y, r, n, kind = 0) { this.e.hg_gore_glass(this.g, x, y, r, n, kind); }
  face(x, y) { return this.e.hg_face(x, y); }
  slap(x, p) { this.e.hg_gore_slap(this.g, x, p); }
  gore(dt) {
    const d = this.buf('drops', DROPS * 32), p = this.buf('pool', COLS * 4);
    const r = this.e.hg_gore_step(this.g, dt, d, DROPS * 8, p, COLS) >>> 0;
    this.plops = r >>> 16;
    const n = r & 0xffff;
    return { n, drops: this.f32(d, n * 8), pool: this.f32(p, COLS) };
  }
}
