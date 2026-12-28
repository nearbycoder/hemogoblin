// How long does it take to fill the universe?  usage: node tools/balance.mjs [casual|keen|unhinged] [maxDays]
// casual: 3 visits of 10 minutes a day. keen: 6 of 20. unhinged: 16 hours a day, clicking for a quarter of it.
import { readFileSync } from 'node:fs'; import { STYLES, play } from './robot.mjs';
const name = process.argv[2] ?? 'keen', wall = Date.now(), fmt = s => s < 3600 ? (s / 60).toFixed(1) + 'm' : s < 86400 ? (s / 3600).toFixed(1) + 'h' : (s / 86400).toFixed(1) + 'd';
const r = play(new WebAssembly.Module(readFileSync(new URL('../web/wasm/hemogoblin.wasm', import.meta.url))), STYLES[name], +(process.argv[3] ?? 400), { seed: +(process.env.SEED ?? 42), log: (c, a, ...x) => console.log(fmt(c).padStart(7), `play ${fmt(a)}`.padEnd(12), ...x) });
console.log(`${name}: ${r.won ? 'MAXIMUM BLOOD' : 'not finished'} after ${fmt(r.clock)} (${fmt(r.active)} of play), life ${r.s.life.toExponential(2)}, ${r.s.drains} drains, ${r.s.ups} upgrades, ${r.s.scabs} trophies, ${((Date.now() - wall) / 1000).toFixed(1)}s to simulate`);
console.log('first drains', r.drains.slice(0, 5).map(fmt).join(' '), '| first of each building', Object.values(r.first).map(fmt).join(' '));
