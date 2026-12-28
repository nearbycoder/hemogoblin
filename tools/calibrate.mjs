// Fits PAYBACK in core/content.blood so that a keen player meets each building on a chosen day.
// usage: node tools/calibrate.mjs [seconds] [workers]   (prints the table and writes it back)
// It patches candidate tables straight into the compiled WASM, plays each one, and evolves the best.
import { readFileSync, writeFileSync } from 'node:fs'; import { Worker, isMainThread, parentPort } from 'node:worker_threads'; import { execFileSync } from 'node:child_process'; import { STYLES, play } from './robot.mjs';
if (isMainThread) execFileSync(new URL('./build.sh', import.meta.url).pathname); // the table is looked up in the WASM, so they have to match
const DAY = 86400, FROM = 6, WANT = [,,,,,, , .34, .8, 1.7, 3, 5, 7.5, 10.5, 14, 18.5, 24, 30.5, 38, 47, 60];
const wasm = readFileSync(new URL('../web/wasm/hemogoblin.wasm', import.meta.url)), file = new URL('../core/content.blood', import.meta.url), src = readFileSync(file, 'utf8'), re = /(PAYBACK: \[f64; 20\] = \[)([^\]]*)(\])/;
const table = re.exec(src)[2].split(',').map(s => s.trim()).filter(Boolean).map(Number), bytes = t => Buffer.from(new Float64Array(t).buffer);
function score(pay) {
  const w = Buffer.from(wasm), old = bytes(table); let at = w.indexOf(old), n = 0; for (; at >= 0; at = w.indexOf(old, at + 1)) { bytes(pay).copy(w, at); n++; } if (!n) throw new Error('PAYBACK is not in the WASM; run tools/build.sh first');
  const cap = 85, r = play(new WebAssembly.Module(w), STYLES.keen, cap, { seed: 42 }); let err = 0; const at_ = b => (b === 20 ? (r.won ? r.clock : null) : r.first[b]);
  let missing = 0; for (let b = FROM + 1; b <= 20; b++) { const t = at_(b); if (t == null) missing++; const d = Math.log(Math.max(.1, (t ?? cap * DAY * (1 + .12 * missing)) / DAY) / WANT[b]); err += d * d * (b === 20 ? 3 : 1); }
  if (!r.won) err += .5 + Math.max(0, 87.85 - Math.log10(r.s.life)) * .04; return { err, days: Array.from({ length: 21 - FROM }, (_, i) => +((at_(i + FROM) ?? NaN) / DAY).toFixed(1)) };
}
if (!isMainThread) parentPort.on('message', p => parentPort.postMessage(score(p)));
else {
  const secs = +(process.argv[2] ?? 240), W = +(process.argv[3] ?? 6), workers = Array.from({ length: W }, () => new Worker(new URL(import.meta.url))), ask = (k, p) => new Promise((y, n) => { k.once('message', y); k.once('error', n); k.postMessage(p); });
  const all = async ps => { const out = [], q = ps.map((p, i) => [p, i]); await Promise.all(workers.map(async k => { for (let e; (e = q.shift());) out[e[1]] = await ask(k, e[0]); k.removeAllListeners('error'); })); return out; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()), t0 = Date.now(), N = W * 2, MU = Math.floor(N / 3);
  let mean = [...table], step = table.map((_, b) => b < FROM ? 0 : .35), best = { err: Infinity };
  for (let g = 0; (Date.now() - t0) / 1000 < secs; g++) {
    // neighbouring prices move together, or one cheap building spoils the run
    const pop = Array.from({ length: N }, (_, i) => { const drift = gauss() * .5, tilt = gauss() * .5; return mean.map((m, b) => i === 0 ? m : Math.max(1.8, m + step[b] * (gauss() * .7 + drift + tilt * (b - 13) / 7))); }), res = await all(pop), order = res.map((r, i) => ({ ...r, p: pop[i] })).sort((a, b) => a.err - b.err);
    if (order[0].err < best.err) best = order[0]; const elite = [best, ...order.slice(0, MU)]; const next = mean.map((_, b) => elite.reduce((s, e) => s + e.p[b], 0) / elite.length); step = step.map((s, b) => b < FROM ? 0 : Math.max(.03, .8 * s + .25 * Math.sqrt(elite.reduce((q, e) => q + (e.p[b] - next[b]) ** 2, 0) / elite.length))); mean = next;
    console.log(`round ${g} best ${best.err.toFixed(3)} | ${best.days.join(' ')}`);
  }
  workers.forEach(k => k.terminate()); writeFileSync(file, src.replace(re, (_, a, b, c) => `${a}\n    ${best.p.slice(0, 10).map(x => x.toFixed(2)).join(', ')},\n    ${best.p.slice(10).map(x => x.toFixed(2)).join(', ')},\n${c}`)); console.log(best.p.map(x => x.toFixed(2)).join(' '));
}
