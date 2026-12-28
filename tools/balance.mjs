// Plays the real WASM with a robot player and reports how long everything takes.
// usage: node tools/balance.mjs [casual|keen|unhinged] [maxDays]
// casual: 3 visits of 10 minutes a day. keen: 6 of 20. unhinged: 16 hours a day, clicking for a quarter of it.
import { readFileSync } from 'node:fs';
import { Core, NB, NU, NA, NM } from '../web/js/core.js';
const STYLES = { casual: { visits: 3, mins: 10, busy: .5 }, keen: { visits: 6, mins: 20, busy: .5 }, unhinged: { visits: 1, mins: 960, busy: .25 } };
const name = process.argv[2] ?? 'keen', style = STYLES[name], maxDays = +(process.argv[3] ?? 400);
const c = new Core(new WebAssembly.Module(readFileSync(process.env.WASM ?? new URL('../web/wasm/hemogoblin.wasm', import.meta.url))));
c.open(null, 42);
let clock = 0, active = 0, filled = 0, drains = [], firstB = {};
const fmt = s => s < 3600 ? (s / 60).toFixed(1) + 'm' : s < 86400 ? (s / 3600).toFixed(1) + 'h' : (s / 86400).toFixed(1) + 'd';
const log = (...a) => console.log(fmt(clock).padStart(7), `play ${fmt(active)}`.padEnd(12), ...a);
function shopping() {
  for (let guard = 0; guard < 60; guard++) {
    let did = false;
    const f = c.flags();
    for (let u = 0; u < NU; u++) if (f[u] === 1 && c.costU[u] < c.s.bank) { c.upgrade(u); did = true; c.state(); }
    for (let m = 0; m < NM; m++) if (f[NU + NA + m] === 1 && c.costM[m] <= c.s.iron) { c.graft(m); did = true; c.state(); }
    const sh = c.shop(1); let best = 1e300, at = -1;
    for (let b = 0; b < NB; b++) { const pay = sh[b * 4 + 1] / sh[b * 4 + 3]; if (pay < best && sh[b * 4 + 1] < c.s.bank * 20) { best = pay; at = b; } }
    if (at >= 0 && sh[at * 4 + 1] <= c.s.bank) { const own = sh[at * 4]; c.buy(at, 1); if (!(at in firstB)) { firstB[at] = clock; } did = true; c.state(); }
    if (!did) return;
  }
}
const step = 1, wall = Date.now();
outer: for (let day = 0; day < maxDays; day++) for (let v = 0; v < style.visits; v++) {
  let runStart = clock;
  for (let t = 0; t < style.mins * 60; t += step) {
    const busy = (t % 60) < 60 * style.busy;
    if (busy) for (let i = 0; i < 6; i++) c.click();
    c.tick(step); clock += step; active += step;
    if (t % (active < 7200 ? 2 : 10) === 0) {
      const s = c.state();
      if (s.clotLeft > 0 && s.clotLeft < 11) c.grab();
      if (s.zit > .9) c.squeeze();
      if (t % 600 === 0 || s.ironReady > 0) for (let i = 0; i < 8; i++) c.popLeech(i);
      c.events(() => {});
      shopping();
      while (filled < s.filled) { log('filled', filled, `drains ${s.drains} bank/s ${s.rate.toExponential(1)} iron ${s.ironAll.toExponential(1)}`); filled++; }
      if (s.won) break outer;
      // Pull the plug when it at least doubles the iron, and never sooner than 20 minutes in.
      if (s.ironReady >= Math.max(8, s.ironAll * 1.0) && s.run > 0 && clock - (drains.at(-1) ?? 0) > 1200) { c.drain(); drains.push(clock); c.state(); shopping(); }
    }
  }
  const gap = 86400 / style.visits - style.mins * 60;
  c.away(gap); clock += gap; c.state(); shopping();
}
const s = c.state();
if (process.env.JSON_OUT) { console.log('JSON' + JSON.stringify({ first: firstB, won: !!s.won, clock, active })); process.exit(); }
console.log(`${name}: ${s.won ? 'MAXIMUM BLOOD' : 'not finished'} after ${fmt(clock)} (${fmt(active)} of play), life ${s.life.toExponential(2)}, ${s.drains} drains, ${s.ups} upgrades, ${s.scabs} trophies, ${((Date.now() - wall) / 1000).toFixed(1)}s to simulate`);
console.log('first drains', drains.slice(0, 5).map(fmt).join(' '), '| first of each building', Object.values(firstB).map(fmt).join(' '));
