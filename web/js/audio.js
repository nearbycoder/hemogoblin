// Sound. Recorded takes come from audio/ (rendered locally, see audio/script.json); anything missing is
// squelched together on the spot. Voices drive the mouths through an analyser.
const VOICE_TEXT = {};
const LEVEL = { music: .34, sfx: .75, voice: 1 };
export class Audio {
  constructor(base) {
    this.base = base; this.vol = { music: .7, sfx: .8, voice: 1 }; this.bufs = new Map(); this.list = null; this.lines = {};
    this.now = null; this.track = null; this.lastLine = 0; this.said = {}; this.onspeak = () => {};
    this.ready = fetch(base + 'manifest.json').then(r => r.json()).then(j => { this.list = j.files; this.lines = j.lines; }).catch(() => { this.list = []; });
  }
  /** Browsers only let sound start from a touch or click. */
  wake() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    const x = this.ctx = new A({ latencyHint: 'interactive' }); this.bus = {};
    const comp = x.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(x.destination);
    for (const k of ['music', 'sfx', 'voice']) { const g = this.bus[k] = x.createGain(); g.gain.value = this.vol[k] * LEVEL[k]; g.connect(comp); }
    this.duck = x.createGain(); this.duck.connect(this.bus.music);
    this.an = x.createAnalyser(); this.an.fftSize = 512; this.an.connect(this.bus.voice); this.wave = new Uint8Array(512);
    this.ready.then(() => { if (this.want) this.music(this.want); for (const id of this.list) if (id.startsWith('sfx_')) this.load(id); });
  }
  set(k, v) { this.vol[k] = v; if (this.bus) this.bus[k].gain.setTargetAtTime(v * LEVEL[k], this.ctx.currentTime, .05); }
  has(id) { return !!this.list?.includes(id); }
  load(id) {
    if (!this.bufs.has(id)) this.bufs.set(id, fetch(`${this.base}${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => this.ctx.decodeAudioData(b, y, n))).catch(() => { this.bufs.delete(id); return null; }));
    return this.bufs.get(id);
  }
  async sfx(name, { vol = 1, rate = 1, jitter = .12 } = {}) {
    if (!this.ctx || this.ctx.state !== 'running' || !this.vol.sfx) return;
    const id = 'sfx_' + name;
    if (!this.has(id)) return this.fake(name, vol);
    const b = await this.load(id); if (!b) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate * (1 + (Math.random() - .5) * 2 * jitter); g.gain.value = vol; s.connect(g).connect(this.bus.sfx); s.start();
  }
  squish(power = 0) { const n = 1 + Math.floor(Math.random() * 4); this.sfx('squish' + n, { vol: .55 + power * .3, rate: 1 + power * .35, jitter: .2 }); }
  /** One wet noise, made of filtered noise and a falling blip. */
  fake(name, vol) {
    const x = this.ctx, t = x.currentTime, big = /splat|pop|explode|gush|fever/.test(name), len = big ? .4 : .13;
    if (!this.noise) { this.noise = x.createBuffer(1, x.sampleRate, x.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const n = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); n.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 3.5; f.frequency.setValueAtTime(900 + Math.random() * 700, t); f.frequency.exponentialRampToValueAtTime(140, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * .9, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len); n.connect(f).connect(g).connect(this.bus.sfx); n.start(t, Math.random() * .5, len + .05);
    const o = x.createOscillator(), h = x.createGain(); o.frequency.setValueAtTime(260 + Math.random() * 120, t); o.frequency.exponentialRampToValueAtTime(70, t + len * .8); h.gain.setValueAtTime(vol * .4, t); h.gain.exponentialRampToValueAtTime(.001, t + len * .8); o.connect(h).connect(this.bus.sfx); o.start(t); o.stop(t + len);
  }
  thump(v = 1) { // lub
    if (!this.ctx || this.ctx.state !== 'running' || !this.vol.sfx) return; const x = this.ctx, t = x.currentTime, o = x.createOscillator(), g = x.createGain();
    o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(38, t + .12); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.34 * v, t + .012); g.gain.exponentialRampToValueAtTime(.001, t + .17); o.connect(g).connect(this.bus.sfx); o.start(t); o.stop(t + .2);
  }
  async music(name) {
    this.want = name; if (!this.ctx) return; await this.ready;
    const id = 'music_' + name; if (this.track?.id === id || !this.has(id)) return;
    const b = await this.load(id); if (!b || this.want !== name || this.track?.id === id) return;
    this.hush(); const tr = this.track = { id, g: this.ctx.createGain(), src: [] }, x = this.ctx, fade = .06; tr.g.gain.setValueAtTime(0, x.currentTime); tr.g.gain.linearRampToValueAtTime(1, x.currentTime + .8); tr.g.connect(this.duck);
    // Takes are cut to a loop; skip the silence MP3 adds at both ends and overlap a hair.
    const d = b.getChannelData(0); let a = 0, z = d.length - 1; while (a < d.length && Math.abs(d[a]) < .002) a++; while (z > a && Math.abs(d[z]) < .002) z--;
    const from = Math.min(a / b.sampleRate, .2), len = Math.max(1, z / b.sampleRate - from); let at = x.currentTime + .05;
    const next = () => { if (tr !== this.track) return; const s = x.createBufferSource(), g = x.createGain(); s.buffer = b; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + fade); g.gain.setValueAtTime(1, at + len - fade); g.gain.linearRampToValueAtTime(0, at + len); s.connect(g).connect(tr.g); s.start(at, from, len); tr.src.push(s); if (tr.src.length > 3) tr.src.shift(); at += len - fade; if (name !== 'ending') tr.timer = setTimeout(next, Math.max(50, (at - x.currentTime - 2) * 1000)); };
    next();
  }
  hush() { const t = this.track; if (!t) return; clearTimeout(t.timer); t.g.gain.cancelScheduledValues(this.ctx.currentTime); t.g.gain.setTargetAtTime(0, this.ctx.currentTime, .25); setTimeout(() => t.src.forEach(s => { try { s.stop(); } catch {} }), 1500); this.track = null; }
  /**
   * Say a line. `rank` beats a lower one that is still talking; `once` seconds before it can be said again.
   * Without sound the speech bubble still appears.
   */
  async say(id, rank = 1, once = 20) {
    const now = performance.now() / 1000; if (this.now && (this.now.rank >= rank)) return false; if (now - (this.said[id] ?? -1e9) < once) return false;
    this.said[id] = now; const text = this.lines[id] ?? ''; if (this.now) this.quiet(); const me = this.now = { id, rank, who: id[0] };
    let b = null; if (this.ctx?.state === 'running' && this.vol.voice && this.has(id)) b = await this.load(id); if (this.now !== me) return false;
    const secs = b ? b.duration : 1.2 + text.length * .055; this.onspeak(me.who, text, secs);
    if (b) { const s = me.src = this.ctx.createBufferSource(); s.buffer = b; s.connect(this.an); s.start(); this.duck.gain.setTargetAtTime(.4, this.ctx.currentTime, .1); }
    me.end = setTimeout(() => { if (this.now === me) this.quiet(); }, secs * 1000 + 150); return true;
  }
  quiet() { const n = this.now; if (!n) return; clearTimeout(n.end); try { n.src?.stop(); } catch {} this.now = null; this.duck?.gain.setTargetAtTime(1, this.ctx.currentTime, .4); this.onspeak(null); }
  /** 0..1 loudness of whoever is talking. */
  mouth() { if (!this.now) return 0; if (!this.now.src) return .25 + .25 * Math.sin(performance.now() / 55); this.an.getByteTimeDomainData(this.wave); let s = 0; for (const v of this.wave) s += (v - 128) ** 2; return Math.min(1, Math.sqrt(s / 512) / 26); }
}
