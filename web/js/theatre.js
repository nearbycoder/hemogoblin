// The renderer. Meshes come from core/sculpt.blood; everything here is lights, wetness and matrices.
import * as SH from './shaders.js';
import { Gary } from './gary.js';
const TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lin = c => c.map(v => v ** 2.2), D = 2600;
const M = { // column-major 4x4
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  at(x, y, z) { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); },
  size(x, y = x, z = x) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); },
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  all(...m) { return m.reduce(M.mul); },
  p(m, [x, y, z]) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; },
  /** Inverse transpose of the top corner, for normals. */
  n(m) { const [a, b, c, , d, e, f, , g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, k = 1 / (a * A + b * B + c * C || 1e-9); return new Float32Array([A * k, B * k, C * k, (c * h - b * i) * k, (a * i - c * g) * k, (b * g - a * h) * k, (b * f - c * e) * k, (c * d - a * f) * k, (a * e - b * d) * k]); },
  /** Rotation whose +z is `v`. */
  face(v) { const l = Math.hypot(...v), z = v.map(q => q / l), q = Math.abs(z[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let x = [q[1] * z[2] - q[2] * z[1], q[2] * z[0] - q[0] * z[2], q[0] * z[1] - q[1] * z[0]]; const m = Math.hypot(...x); x = x.map(w => w / m); const y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]]; return new Float32Array([...x, 0, ...y, 0, ...z, 0, 0, 0, 0, 1]); },
};
const LAMP = (v => v.map(x => x / Math.hypot(...v)))([-.42, -.70, .66]);
const INK = [[.86, .06, .15], [.84, .87, .30], [1, .74, .20]];

export class Theatre {
  constructor(canvas, { clear = false, lite = false } = {}) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: clear, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL 2 is not available');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) throw new Error('No float render targets');
    gl.getExtension('OES_texture_float_linear'); this.canvas = canvas; this.clear = clear; this.lite = lite; this.mesh = {}; this.stamps = []; this.blood = lin([.80, .055, .16]); this.hit = 0; this.rt = {}; this.tick = 0; this.faces = new Map();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.rt = {}; this.build(); for (const [m, [v, i]] of Object.entries(this.kept)) this.upload(m, v, i); if (this.dims) this.resize(...this.dims); });
    this.kept = {}; this.build();
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.bindAttribLocation(p, 0, v === SH.OBJ_VS ? 'pos' : 'q'); if (v === SH.DROP_VS) { gl.bindAttribLocation(p, 1, 'a'); gl.bindAttribLocation(p, 2, 'b'); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), k = a.name.replace(/\[0\]$/, ''); u[k] = [gl.getUniformLocation(p, a.name), a.type]; } if (u.nz) { gl.useProgram(p); gl.uniform1i(u.nz[0], 6); } return { p, u };
  }
  /** Set uniforms by name; textures go in as [unit, texture]. */
  set(P, o) {
    const gl = this.gl; for (const k in o) { const e = P.u[k]; if (!e) continue; const [l, t] = e, v = o[k]; switch (t) {
      case gl.FLOAT: v.length ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break;
      case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(l, false, v); break; case gl.INT: case gl.BOOL: gl.uniform1i(l, v); break;
      case gl.SAMPLER_3D: break;
      default: gl.activeTexture(gl.TEXTURE0 + v[0]); gl.bindTexture(gl.TEXTURE_2D, v[1]); gl.uniform1i(l, v[0]); } }
  }
  /** Value noise on a 16-cell torus, four samples to a cell, with its gradient alongside. */
  noise() {
    const gl = this.gl, L = 16, N = 64, v = new Float32Array(L ** 3), d = new Float32Array(N ** 3 * 4); let s = 20261227; for (let i = 0; i < v.length; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; v[i] = ((s ^ s >>> 13) >>> 0) / 2 ** 32; }
    const at = (x, y, z) => v[((z & 15) * L + (y & 15)) * L + (x & 15)], f = t => t * t * t * (t * (t * 6 - 15) + 10), g = t => 30 * t * t * (t * (t - 2) + 1); let o = 0;
    for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i >> 2, y = j >> 2, z = k >> 2, a = (i & 3) / 4, b = (j & 3) / 4, c = (k & 3) / 4, u = f(a), p = f(b), q = f(c), A = at(x, y, z), B = at(x + 1, y, z), C = at(x, y + 1, z), E = at(x + 1, y + 1, z), F = at(x, y, z + 1), G = at(x + 1, y, z + 1), H = at(x, y + 1, z + 1), I = at(x + 1, y + 1, z + 1), k1 = B - A, k2 = C - A, k3 = F - A, k4 = A - B - C + E, k5 = A - C - F + H, k6 = A - B - F + G, k7 = B + C + F + I - A - E - G - H; d[o++] = A + k1 * u + k2 * p + k3 * q + k4 * u * p + k5 * p * q + k6 * q * u + k7 * u * p * q; d[o++] = g(a) * (k1 + k4 * p + k6 * q + k7 * p * q); d[o++] = g(b) * (k2 + k5 * q + k4 * u + k7 * q * u); d[o++] = g(c) * (k3 + k6 * u + k5 * p + k7 * u * p); }
    this.nz = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_3D, this.nz); gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, N, N, N, 0, gl.RGBA, gl.FLOAT, d); gl.generateMipmap(gl.TEXTURE_3D); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  build() {
    this.noise(); const gl = this.gl; this.P = { obj: this.prog(SH.OBJ_VS, SH.OBJ_FS), depth: this.prog(SH.OBJ_VS, SH.DEPTH_FS), drop: this.prog(SH.DROP_VS, SH.DROP_FS), soak: this.prog(SH.FULL_VS, SH.SOAK_FS), stamp: this.prog(SH.STAMP_VS, SH.STAMP_FS), wet: this.prog(SH.FULL_VS, SH.WET_FS), down: this.prog(SH.FULL_VS, SH.DOWN_FS), up: this.prog(SH.FULL_VS, SH.UP_FS), post: this.prog(SH.FULL_VS, SH.POST_FS) };
    if (!this.clear) Object.assign(this.P, { wall: this.prog(SH.FULL_VS, SH.WALL_FS), room: this.prog(SH.FULL_VS, SH.ROOM_FS) });
    const quad = this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vq = gl.createVertexArray(); gl.bindVertexArray(this.vq); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vd = gl.createVertexArray(); gl.bindVertexArray(this.vd); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); this.ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferData(gl.ARRAY_BUFFER, 900 * 32, gl.DYNAMIC_DRAW); for (const [i, o] of [[1, 0], [2, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, o); gl.vertexAttribDivisor(i, 1); }
    // a ball and a tube
    const ball = [], bi = [], A = 44, B = 30; for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const t = j / B * Math.PI, a = i / A * TAU, q = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)]; ball.push(...q, ...q, 1, 1, 1, 1, 1, 1, 1); if (i < A && j < B) { const k = j * (A + 1) + i; bi.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } } this.upload('ball', new Float32Array(ball), new Uint32Array(bi), false);
    const tube = [], ti = [], rows = [[0, -1], [0, -.94], [0, -.7], [0, -.35], ...Array.from({ length: 19 }, (_, i) => [i / 18, 0]), [1, .35], [1, .7], [1, .94], [1, 1]], C = 18; rows.forEach(([t, k], j) => { for (let i = 0; i <= C; i++) { const a = i / C * TAU; tube.push(t, k, 0, Math.cos(a), Math.sin(a), 0, 1, 1, 1, 1, 1, 1, 1); if (i < C && j < rows.length - 1) { const q = j * (C + 1) + i; ti.push(q, q + 1, q + C + 1, q + 1, q + C + 2, q + C + 1); } } }); this.upload('tube', new Float32Array(tube), new Uint32Array(ti), false);
    this.shadow = this.target(this.lite ? 1024 : 1536, this.lite ? 1024 : 1536, 'depth'); this.bodySoak = [this.target(256, 256, 'rgba'), this.target(256, 256, 'rgba')];
  }
  upload(m, v, i, keep = true) {
    const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW); [[3, 0], [3, 12], [3, 24], [4, 36]].forEach(([n, o], k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 52, o); });
    const eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW); gl.bindVertexArray(null); this.mesh[m] = { a, n: i.length }; if (keep) this.kept[m] = [v, i];
  }
  target(w, h, kind, old) {
    const gl = this.gl; if (old) { gl.deleteFramebuffer(old.f); for (const t of old.all ?? []) gl.deleteTexture(t); for (const r of old.rb ?? []) gl.deleteRenderbuffer(r); }
    const f = gl.createFramebuffer(), o = { f, w, h, all: [], rb: [] }; gl.bindFramebuffer(gl.FRAMEBUFFER, f); const tex = (i, a, b, c, q) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, a, b, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, q], [gl.TEXTURE_MAG_FILTER, q], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, c, gl.TEXTURE_2D, t, 0); o.all.push(t); return t; };
    if (kind === 'depth') { o.t = tex(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.DEPTH_ATTACHMENT, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
    else if (kind === 'msaa') { const n = Math.min(this.lite ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES)); for (const [i, a] of [[gl.RGBA16F, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]]) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, i, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, a, gl.RENDERBUFFER, r); o.rb.push(r); } }
    else if (kind === 'pair') { o.t = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.COLOR_ATTACHMENT0, gl.LINEAR); o.t2 = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.COLOR_ATTACHMENT1, gl.LINEAR); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); }
    else o.t = kind === 'half' ? tex(gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.COLOR_ATTACHMENT0, gl.LINEAR) : tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.COLOR_ATTACHMENT0, gl.LINEAR);
    if (kind !== 'msaa' && kind !== 'depth') { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } return o;
  }
  /** Pixels, then stage width in units. */
  resize(pw, ph, w) {
    this.dims = [pw, ph, w]; if (this.lost) return; const R = this.rt, same = R.scene && R.scene.w === pw && R.scene.h === ph; if (same && this.w === w) return; this.w = w; this.canvas.width = pw; this.canvas.height = ph; const mk = (k, a, b, t) => R[k] = this.target(Math.max(2, a | 0), Math.max(2, b | 0), t, R[k]);
    mk('msaa', pw, ph, 'msaa'); mk('scene', pw, ph, 'half'); mk('wet', pw, ph, 'half'); mk('drops', pw / 2, ph / 2, 'half'); for (let i = 0; i < 5; i++) mk('b' + i, pw / 2 ** (i + 1), ph / 2 ** (i + 1), 'half');
    if (this.clear) return; const sh = 560, sw = clamp(w * .56, 200, 1400); if (!R.sa || R.sa.w !== (sw | 0)) { mk('sa', sw, sh, 'rgba'); mk('sb', sw, sh, 'rgba'); }
    mk('wall', pw, ph, 'pair'); this.pass('wall', R.wall, { w, px: [1 / pw, 1 / ph] });
  }
  pass(name, to, u) { const gl = this.gl, P = this.P[name]; gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : this.canvas.width, to ? to.h : this.canvas.height); gl.disable(gl.DEPTH_TEST); gl.useProgram(P.p); this.set(P, u); gl.bindVertexArray(this.vq); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  dye(c) { this.blood = lin(c); INK[0] = c.map(v => Math.min(1, v * 1.06 + .01)); }
  /** Blood lands on the wall behind (x, y in stage units). */
  splat(x, y, size, kind = 0, dir = [0, 1], amt = 1) { if (this.stamps.length < 40) this.stamps.push({ wall: 1, u: 500 + (y - 500) / 1.077, x: this.w / 2 + (x - this.w / 2) / 1.077, size, kind, dir, amt }); }
  /** ...or on Gary (heart units). */
  smear(x, y, size, kind = 0, amt = 1) { if (this.stamps.length < 40) this.stamps.push({ x, y, size, kind, dir: [Math.cos(x * 9), Math.sin(x * 9)], amt }); }
  wash() { const gl = this.gl; for (const t of this.bodySoak) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } }
  soak(dt) {
    const gl = this.gl, R = this.rt, go = this.tick % 2 === 0; const run = (a, b, rate) => { this.pass('soak', b, { t: [0, a.t], px: [1 / a.w, 1 / a.h], time: this.t % 97, rate }); return [b, a]; };
    if (go) { this.bodySoak = run(...this.bodySoak, -1); if (!this.clear) [R.sa, R.sb] = run(R.sa, R.sb, 1); }
    if (!this.stamps.length) return; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); for (const s of this.stamps.splice(0, 12)) { if (s.wall && this.clear) continue; const seed = Math.random() * 90; if (s.wall) this.pass('stamp', R.sa, { at: [s.x / this.w, 1 - s.u / 1000, s.size, 1.25], dir: [s.dir[0], -s.dir[1]], asp: [1 / this.w, .001], ink: INK[s.kind] ?? INK[0], seed, amt: s.amt }); else this.pass('stamp', this.bodySoak[0], { at: [s.x * .36 + .5, s.y * .36 + .5, s.size * .36, 1.1], dir: s.dir, asp: [1, 1], ink: INK[s.kind] ?? INK[0], seed, amt: s.amt }); } gl.disable(gl.BLEND);
  }

  // ---- posing ----
  add(mesh, m, u = {}) { if (this.mesh[mesh]) this.list.push({ g: this.mesh[mesh], u: { kind: 0, M: m, Nm: M.n(m), tint: [1, 1, 1, 1], glow: 0, ...u }, cast: u.cast !== false }); }
  ball(p, r, rot, u) { const s = Array.isArray(r) ? r : [r, r, r]; this.add('ball', M.all(M.at(...p), rot ?? M.size(1), M.size(...s)), u); }
  tube(a, b, c, r0, r1, tint, look = [0, 0, 1, 0]) { this.list.push({ g: this.mesh.tube, u: { kind: 6, b0: a, b1: b, b2: c, rad: [r0, r1], tint, look, M: M.size(1), Nm: M.n(M.size(1)), glow: 0 }, cast: true }); }
  faceZ(core, x, y) { const k = x + ',' + y; if (!this.faces.has(k)) this.faces.set(k, core.face(x, y)); return this.faces.get(k); }
  gary(G, X, Y, R, s, core, dt) {
    const t = G.t, f = G.mood === 'fever', ow = G.hurt, sq = G.sx * .5, jit = f ? .012 : 0, j = () => (Math.random() - .5) * jit * R; G.yaw = (G.yaw ?? 0) + (G.look[0] * .30 - (G.yaw ?? 0)) * Math.min(1, dt * 7); G.pitch = (G.pitch ?? 0) + (-G.look[1] * .16 - (G.pitch ?? 0)) * Math.min(1, dt * 7);
    const rot = M.all(M.rz(G.tilt * .14 + Math.sin(t * 1.1) * .02), M.ry(G.yaw + G.tilt * .22), M.rx(G.pitch - ow * .06)), B = M.all(M.at(X + j(), Y + j(), 20), rot, M.size(R * (1 + sq), R * (1 - sq), R * (1 + sq * .4)));
    const ring = new Float32Array(48); // springs by angle, not by outline point
    for (let i = 0; i < 48; i++) ring[i] = G.offAt(i / 48 * TAU); const dents = new Float32Array(24); G.dents.forEach((q, i) => dents.set([q.x, q.y, q.a, q.t], i * 4));
    const warp = ([x, y, z]) => { const r = Math.hypot(x, y), sm = (a, b, v) => { const k = clamp((v - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, w = sm(.05, .7, r) * (1 - .65 * sm(.85, 1.3, -y)), o = 1 + G.offAt(Math.atan2(y, x)) * w, be = 1 + G.beat * .022; x *= o * be; y *= o * be; z *= be * (1 + G.beat * .05); for (const q of G.dents) { const ex = x - q.x, ey = y - q.y, g = Math.exp(-(ex * ex + ey * ey) * 13), k = q.a * Math.exp(-q.t * 7) * Math.cos(q.t * 19); z -= k * g * .42; x += ex * g * k * .55; y += ey * g * k * .55; } return [x, y, z]; }, W = q => M.p(B, warp(q));
    const m = G.mouth, sad = .06, inv = M.n(rot).slice(), toLocal = new Float32Array([inv[0], inv[3], inv[6], inv[1], inv[4], inv[7], inv[2], inv[5], inv[8]]), ripe = s.zit >= 0 ? s.zit : -1, zr = ripe >= 0 ? (.07 + ripe * .15) * (1 + Math.sin(t * 7) * .03 * ripe) : 0;
    this.add(0, B, { kind: 1, ring, dent: dents, beat: G.beat, mouth: [.0, .36 + sad * .3, .30 + m * .05, m], Rot: toLocal, wear: s.wear ?? 0, fever: f ? 1 : 0, zit: [...Gary.zitAt, zr, ripe], soak: [3, this.bodySoak[0].t], tint: [1, 1, 1, 0] });
    // eyes
    const sleepy = G.mood === 'sleep', eyes = [[-.33, -.20, .55, .252], [.31, -.22, .55, .203]]; eyes.forEach(([x, y, z, r], i) => { const c = W([x, y, z]), q = r * R * (1 + ow * .10 + G.beat * .02 + (f ? .10 : 0)), blink = G.blink > .5 ? 2 - G.blink * 2 : G.blink * 2, open = sleepy ? .02 : f ? 1.5 : .74 - i * .07 + ow * .75; this.ball(c, q, rot, { kind: 4, look: [G.look[0] * .62, G.look[1] * .55, 1, f ? 1 : 0], lids: [open - blink * (open + .5), .85 - ow * .1], pupil: .25 - ow * .13, hurtEye: G.eyeHit > .05 && i === (G.lookTo[0] > 0 ? 1 : 0) ? G.eyeHit : 0, tint: [.93, .90, .84, 0], time: t }); this.ball(c, q * 1.055, rot, { kind: 5, lids: [open - blink * (open + .5), 1.0 + ow * .35], tint: [.46, .035, .07, 1] });
      const S = i ? 1 : -1, up = ow * .10 + (f ? .08 : 0), br = v => W([v[0], v[1], v[2]]); this.tube(br([x - S * r * .85, y - r * 1.22 - up, .70 - i * .02]), br([x, y - r * 1.62 - up, .80]), br([x + S * r * .95, y - r * 1.02, .66]), R * .030, R * .046, [.05, .006, .012, .75], [60, 1.2, .6, 0]);
      if (ow > .25) for (let k = 0; k < 3; k++) { const v = (t * 2.2 + i * .5 + k * .33) % 1, p = W([x + S * (r + v * .30), y + r * .5 + v * v * .8, .62]); this.ball(p, [R * .026, R * .040, R * .026], null, { kind: 8, tint: [.16, .40, .55, 1], cast: false }); } });
    // arms
    for (const S of [-1, 1]) { const fl = G.flail + (f ? .7 : 0), w = Math.sin(t * (3 + fl * 14) + S) * (.12 + fl * .5), up = fl * 1.1, a = W([S * .86, .05, .02]), y1 = .12 - up * .25 + w * .3, y2 = .62 - up * 1.05 + w * .55, x1 = S * (1.42 + up * .1), x2 = S * (1.42 + .06 * Math.sin(t * 2 + S)), b = M.p(B, [x1, y1, .10]), c = M.p(B, [x2, y2, .34]); this.tube(a, b, c, R * .068, R * .048, [.36, .018, .05, .8], [70, 1.4, 1, 0]); const dx = c[0] - b[0], dy = c[1] - b[1], an = Math.atan2(dy, dx) - Math.PI / 2; this.add(2, M.all(M.at(...c), M.rz(an + w * .4), M.ry(S * .35), M.size(S * R * 1.2, R * 1.2, R * 1.2))); }
    if (zr) { const [x, y] = Gary.zitAt, z = this.faceZ(core, x, y), sq2 = (7 - (s.zitHp ?? 7)) * .03; this.ball(W([x, y, z + zr * .25]), [R * zr * (1 + sq2), R * zr * (1 + sq2), R * zr * (1.15 - sq2)], M.mul(rot, M.face([x * .75, y * .5, .8])), { kind: 7, zit: [0, 0, 0, ripe] }); }
    if (s.belly) for (let i = 0; i < 8; i++) if (s.belly[i] >= 0) { const [x, y, a] = Gary.leechAt(i), fat = s.fat?.[i] ?? .3, w = Math.sin(t * 2.2 + i * 1.7), L = .46 + fat * .30, k = (.092 + fat * .13) / .205 * (1 + Math.sin(t * 5 + i) * .05), q = W([x * .93, y * .93, .20]); this.add(3, M.all(M.at(...q), M.rz(a + w * .12), M.ry(-.42), M.size(R * L, R * k, R * k)), { kind: 3, bend: w * .8, tint: [1, 1, 1, fat] }); }
  }
  goblin(g, X, Y, R) {
    if (g.up < .02) return; const t = g.t, m = g.mouth, y = Y + (1 - g.up) * R * 2.8, rot = M.all(M.rz(Math.sin(t * 1.7) * .05 + m * .03), M.ry(-.28 + Math.sin(t * .9) * .12), M.rx(-.06 + m * .05)), B = M.all(M.at(X, y, -30), rot, M.size(R)), inv = M.n(rot), loc = new Float32Array([inv[0], inv[3], inv[6], inv[1], inv[4], inv[7], inv[2], inv[5], inv[8]]);
    this.add(1, B, { kind: 2, jaw: m, mouth: [0, .345, .37, .12 + m * .95], Rot: loc });
    for (const [x, ey, z, r, i] of [[-.27, -.24, .50, .195, 0], [.25, -.23, .50, .160, 1]]) { const c = M.p(B, [x, ey, z]), sh = g.blink > 0 ? .62 - i * .12 + m * .3 : -.6; this.ball(c, r * R, rot, { kind: 4, look: [Math.sin(t * .8) * .35, .05, 1, 0], lids: [sh, .8], pupil: .20, hurtEye: 0, tint: [.92, .74, .22, 1], time: t }); this.ball(c, r * R * 1.06, rot, { kind: 5, lids: [sh, .85], tint: [.10, .24, .035, 1] }); }
  }
  prop(k, x, y, z, s, t) { const r = [M.rz(Math.sin(t * 1.1) * .3), M.ry(Math.sin(t * .6) * .5)]; if (k === 0) this.ball([x, y - s * 6, z], s * 21, M.all(...r), { kind: 4, look: [.3 + Math.sin(t) * .4, -.7, .8, 0], lids: [4, 4], pupil: .22, hurtEye: 0, tint: [.93, .90, .84, 0], time: t }); else this.add([null, 6, 5, 9][k], M.all(M.at(x, y - s * [0, 2, 12, 6][k], z), ...r, k === 2 ? M.ry(x > this.w / 2 ? Math.PI : 0) : M.rx(.5), M.size(s * [0, 32, 34, 26][k]))); }

  /** One frame. `o` is everything Stage knows. */
  draw(o) {
    if (this.lost || !this.rt.scene) return; const gl = this.gl, R = this.rt, w = this.w; this.t = o.t; this.tick++; this.list = []; this.hit *= Math.exp(-o.dt * 7);
    if (o.gary && o.gary.gone < 1) this.gary(o.gary, o.gx, o.gy, o.gr, o.s ?? {}, o.core, o.dt); if (o.goblin) this.goblin(o.goblin, o.gobX, o.gobY, o.gobR);
    for (const f of o.props ?? []) this.prop(f.k, f.x, f.y, f.z, f.s, f.t);
    if (o.clot) { const k = 46 * (1 + Math.sin(o.t * 5.7) * .07); this.add(4, M.all(M.at(o.clot.x, o.clot.y, 260), M.rz(Math.sin(o.t * 2.8) * .2), M.ry(Math.sin(o.t * 1.9) * .55), M.size(k)), { glow: 2 + Math.sin(o.t * 5.7), cast: false }); }
    if (!this.clear) { const sw = Math.sin(o.t * .9) * .02 + (o.shake ?? 0) * .006 * Math.sin(o.t * 21); this.add(7, M.all(M.at(o.gx + sw * 300, 34, -80), M.rz(sw), M.rx(.62), M.size(Math.min(112, w * .16))), { glow: o.flick ?? 1, cast: false }); if (w > 760) for (const [x, y, p] of [[.09, 120, 0], [.19, 190, 2], [.83, 140, 4]]) this.add(8, M.all(M.at(w * x, y - 170, -110), M.rz(Math.sin(o.t * .8 + p) * .06 + sw * 2), M.at(0, 170, 0), M.ry(p + Math.sin(o.t * .5 + p) * .3), M.size(42)), {}); }
    this.soak(o.dt);
    // from the lamp
    const cx = o.gx ?? w / 2, half = clamp(w * .5 + 160, 560, 980), x = [LAMP[2], 0, -LAMP[0]], l = Math.hypot(...x); x.forEach((v, i) => x[i] = v / l); const y = [LAMP[1] * x[2] - LAMP[2] * x[1], LAMP[2] * x[0] - LAMP[0] * x[2], LAMP[0] * x[1] - LAMP[1] * x[0]], C = [o.sunX ?? (w > 1500 ? cx : w / 2), 540, 0], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const S = new Float32Array([x[0] / half, y[0] / half, -LAMP[0] / 1300, 0, x[1] / half, y[1] / half, -LAMP[1] / 1300, 0, x[2] / half, y[2] / half, -LAMP[2] / 1300, 0, -dot(C, x) / half, -dot(C, y) / half, dot(C, LAMP) / 1300, 1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadow.f); gl.viewport(0, 0, this.shadow.w, this.shadow.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, null); this.objects('depth', { S, toLamp: 1, w }, true);
    // the scene
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.msaa.f); gl.viewport(0, 0, R.msaa.w, R.msaa.h); gl.clearColor(0, 0, 0, -9); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const all = { S, w, time: o.t % 1000, blood: this.blood, shadow: [5, this.shadow.t] };
    if (!this.clear) { this.pass('room', R.msaa, { ...all, A: [0, R.wall.t], B: [1, R.wall.t2], soak: [2, R.sa.t], lampAt: [o.gx, o.gy - 40], flick: o.flick ?? 1 }); gl.enable(gl.DEPTH_TEST); }
    this.objects('obj', { ...all, toLamp: 0, soak: [3, this.bodySoak[0].t] });
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.msaa.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.scene.f); gl.blitFramebuffer(0, 0, R.scene.w, R.scene.h, 0, 0, R.scene.w, R.scene.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST);
    // wetness
    gl.bindFramebuffer(gl.FRAMEBUFFER, R.drops.f); gl.viewport(0, 0, R.drops.w, R.drops.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (o.ooze?.n) { gl.useProgram(this.P.drop.p); this.set(this.P.drop, { w }); gl.bindVertexArray(this.vd); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, o.ooze.drops); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.ooze.n); gl.disable(gl.BLEND); }
    this.pass('wet', R.wet, { ...all, scene: [0, R.scene.t], drops: [1, R.drops.t], pool: o.ooze?.pool ?? new Float32Array(96).fill(2000), px: [1 / R.drops.w, 1 / R.drops.h], clear: this.clear ? 1 : 0 });
    if (!this.clear) { let src = R.wet; for (let i = 0; i < 5; i++) { this.pass('down', R['b' + i], { t: [0, src.t], px: [1 / src.w, 1 / src.h], first: i ? 0 : 1 }); src = R['b' + i]; } gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = 4; i > 0; i--) this.pass('up', R['b' + (i - 1)], { t: [0, R['b' + i].t], px: [1 / R['b' + i].w, 1 / R['b' + i].h] }); gl.disable(gl.BLEND); }
    this.pass('post', null, { t: [0, R.wet.t], bloom: [1, R.b0.t], time: o.t % 100, hit: this.hit, clear: this.clear ? 1 : 0, fever: o.gary?.mood === 'fever' && !this.clear ? .5 : 0 });
  }
  objects(name, u, casting = false) { const gl = this.gl, P = this.P[name]; gl.useProgram(P.p); this.set(P, u); for (const q of this.list) { if (casting && !q.cast) continue; this.set(P, q.u); gl.bindVertexArray(q.g.a); gl.drawElements(gl.TRIANGLES, q.g.n, gl.UNSIGNED_INT, 0); } }

  /** Fetch the meshes, from a worker if we can. Resolves when Gary himself is ready. */
  load(module, each) {
    const coarse = this.lite ? 1.35 : 1; return new Promise(done => { const got = (m, v, i) => { this.upload(m, v, i); each?.(m, v, i); if ([0, 1, 2, 7].every(k => this.mesh[k])) done(); }, plain = () => import('./sculptor.js').then(s => s.sculptAll(module, coarse, got));
      try { const k = new Worker(new URL('./sculptor.js', import.meta.url), { type: 'module' }); k.onmessage = e => { if (e.data.done) k.terminate(); else got(e.data.m, e.data.v, e.data.ix); }; k.onerror = () => { k.terminate(); plain(); }; k.postMessage({ module, coarse }); } catch { plain(); } });
  }
}
