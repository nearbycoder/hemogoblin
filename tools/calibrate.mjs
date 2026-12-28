// Fits PAYBACK in core/content.blood so that a keen player meets each building on a chosen day.
// usage: node tools/calibrate.mjs [rounds]   (writes the table back when done)
import { readFileSync, writeFileSync, mkdtempSync, cpSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const root = new URL('..', import.meta.url).pathname, file = join(root, 'core/content.blood');
const DAY = 86400, FROM = 7;
const WANT = [,,,,,,, .34, .8, 1.7, 3, 5, 7.5, 10.5, 14, 18.5, 24, 30.5, 38, 47, 60];
const dir = mkdtempSync(join(tmpdir(), 'hg-cal-')); cpSync(join(root, 'core'), dir, { recursive: true, filter: f => !f.includes('/.blood') });
console.log('working in', dir);
const src = readFileSync(file, 'utf8'), re = /(PAYBACK: \[f64; 20\] = \[)([^\]]*)(\])/;
let pay = re.exec(src)[2].split(',').map(Number).filter(x => x);
const text = p => src.replace(re, (_, a, b, c) => `${a}\n    ${p.slice(0, 10).map(x => x.toFixed(2)).join(', ')},\n    ${p.slice(10).map(x => x.toFixed(2)).join(', ')},\n${c}`);
let best = null;
for (let round = 0; round < +(process.argv[2] ?? 30); round++) {
  writeFileSync(join(dir, 'content.blood'), text(pay));
  execFileSync('blood', ['build', 'hg.version', '-o', 'g.wasm', '--emit', 'cdylib', '--target', 'wasm32-unknown-unknown', '--release'], { cwd: dir, stdio: 'ignore' });
  const r = spawnSync('node', [join(root, 'tools/balance.mjs'), 'keen', '80'], { env: { ...process.env, WASM: join(dir, 'g.wasm'), JSON_OUT: '1' }, encoding: 'utf8' });
  const o = JSON.parse(/JSON(.*)/.exec(r.stdout)[1]);
  let err = 0;
  // Building b arrives when b - 1 has earned enough, so lateness is the fault of the one before it.
  const next = [...pay], damp = 1 / (1 + round / 25);
  const at = b => b === 20 ? (o.won ? o.clock : 90 * DAY) / DAY : (o.first[b] ?? 90 * DAY) / DAY;
  let early = 0;
  for (let b = FROM + 1; b <= 20; b++) {
    const off = Math.log10((WANT[b] - (WANT[b - 1] ?? 0)) / Math.max(.02, at(b) - at(b - 1))) * .5 + Math.log10(WANT[b] / at(b)) * .5;
    err += Math.abs(Math.log10(WANT[b] / at(b)));
    next[b - 1] += Math.max(-.5, Math.min(.5, off * .6)) * damp / (1 + early * .35);
    if (Math.abs(off) > .15) early++;
  }
  // Nothing in the shop is allowed to be a joke. Only the names are.
  for (let b = FROM; b < 20; b++) next[b] = Math.min(next[b - 1] + 1.9, Math.max(next[b - 1] - .1, next[b]));
  console.log(`round ${round} error ${err.toFixed(2)} ${o.won ? 'won' : 'not won'} at ${(o.clock / DAY).toFixed(1)}d |`, Object.entries(o.first).slice(FROM).map(([b, t]) => (t / DAY).toFixed(1)).join(' '));
  if (!best || err < best.err) { best = { err, pay: [...pay] }; writeFileSync(join(dir, 'best.txt'), text(best.pay)); }
  pay = next;
}
writeFileSync(file, text(best.pay));
console.log('kept error', best.err.toFixed(2), best.pay.map(x => x.toFixed(2)).join(' '));
