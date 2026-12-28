import { Core, compile } from './core.js';
import { Stage } from './stage.js';
import { Theatre } from './theatre.js';
import { Gary, Goblin } from './gary.js';
import { Audio } from './audio.js';
import { BUILDINGS, FILLS } from './content.js';
import { buildingSvg, uiSvg } from './icons.js';
import { long } from './format.js';
const $ = q => document.querySelector(q), still = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const el of document.querySelectorAll('[data-ic]')) el.innerHTML = uiSvg(el.dataset.ic);
$('#biz').innerHTML = BUILDINGS.map(([n, , d], b) => `<li>${buildingSvg(b)}<div><b>${n}</b>${d}</div></li>`).join('');
$('#src').textContent = `pub fn Game.squeeze(mut g: Game) -> bool {
    if g.zit_age < 0.0 { return false }
    if g.zit_hp > 1 {
        g.zit_hp -= 1
        g.tell(EV_ZIT_HIT, g.zit_hp.to_f64(), 0.0)
        return true
    }
    let k: f64 = if g.has(U_ZIT) { 2.0 } else { 1.0 }
    if g.has(U_ZIT + 2) { k *= 2.0 }
    if g.bone(17) { k *= 3.0 }
    let ripe = g.zit_ripe()
    let x = (g.raw * 150.0 * ripe * ripe + g.poke() * 8.0 + 5.0) * k + g.build.pus * ripe
    g.zit_age = -1.0
    g.zits += 1.0
    g.zit_in = g.rng.range(80.0, 200.0)
    g.gain(x)
    g.tell(EV_ZIT_POP, x, ripe)
    true
}`;
const audio = new Audio(new URL('../audio/', import.meta.url).href);

// Soundboard
const LINES = { g: ['g_site', 'g_fever', 'g_leechpop', 'g_zitpop', 'g_pocket'], r: ['r_welcome', 'r_ow9', 'r_crit2', 'r_zit', 'r_ow8'] };
let playing = null;
audio.ready.then(() => { for (const box of document.querySelectorAll('.lines')) for (const id of LINES[box.dataset.who]) { if (!audio.lines[id]) continue; const b = document.createElement('button'); b.textContent = audio.lines[id]; b.onclick = () => { audio.wake(); if (audio.now) audio.quiet(); audio.said = {}; playing?.classList.remove('on'); playing = b; b.classList.add('on'); audio.say(id, 5, 0); }; box.append(b); } });

// Portraits
const gob = new Goblin(), gary = new Gary(); gob.up = gob.want = 1; const cg = $('#p-gob').getContext('2d'), cr = $('#p-gary').getContext('2d'); let studio = null;
$('#p-gary').onclick = e => { audio.wake(); const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 3.4 - 1.7, y = (e.clientY - r.top) / r.height * 3.4 - 1.95; gary.poke(x, y); studio?.smear(x, y, .25); audio.squish(); };
/** Both of them sit for one renderer, side by side, with the meshes the hero already made. */
function portraits(dt) {
  if (studio === null && stage?.gl?.mesh[9]) { try { studio = new Theatre(document.createElement('canvas'), { clear: true, lite: stage.gl.lite }); for (const [m, [v, i]] of Object.entries(stage.gl.kept)) studio.upload(m, v, i); studio.resize(880, 440, 2000); studio.time = 0; } catch { studio = false; } }
  cg.clearRect(0, 0, 440, 440); cr.clearRect(0, 0, 440, 440); if (!studio || !stage?.gl) { gob.draw(cg, 220, 235, 128); gary.draw(cr, 220, 252, 128, { wear: .4 }); return; }
  studio.time += dt; studio.draw({ t: studio.time, dt, core: stage.core, gary, goblin: gob, gx: 1500, gy: 590, gr: 285, sunX: 1000, gobX: 500, gobY: 545, gobR: 288, s: { wear: .4 } }); cg.drawImage(studio.canvas, 0, 0, 440, 440, 0, 0, 440, 440); cr.drawImage(studio.canvas, 440, 0, 440, 440, 0, 0, 440, 440);
}

let stage = null, pokes = 0, last = performance.now();
const seen = new Map(), io = new IntersectionObserver(es => es.forEach(e => seen.set(e.target, e.isIntersecting))); for (const q of ['#hero', '.cast-band', '.max']) io.observe($(q));
function frame(now) {
  requestAnimationFrame(frame); const real = (now - last) / 1000, dt = Math.min(.05, real); last = now; if (!(dt > 0)) return; const m = audio.mouth(), who = audio.now?.who;
  if (seen.get($('#hero')) && stage) { stage.gary.talk = who === 'r' ? m : 0; stage.goblin.talk = who === 'g' ? m : 0; stage.level = 70 + Math.min(150, pokes * 1.5); stage.watch(real); stage.step(dt, { bpm: 70 + Math.min(90, pokes) }); stage.draw({ wear: Math.min(1, pokes / 60) }); bubble(); }
  if (seen.get($('.cast-band'))) { gob.talk = who === 'g' ? m : 0; gary.talk = who === 'r' ? m : 0; gob.step(dt); gary.step(dt, 70); portraits(dt); }
}
requestAnimationFrame(frame);
function bubble() { const b = $('#bubble'); if (b.hidden) return; const g = b.dataset.who === 'g', k = stage.k; const x = (g ? stage.gobX - 60 : stage.gx + stage.gr * .3) * k, y = (g ? 1000 - stage.level - 250 : stage.gy - stage.gr * 1.2) * k; b.style.left = Math.max(10, Math.min(stage.cw - b.offsetWidth - 10, x)) + 'px'; b.style.top = Math.max(10, y - b.offsetHeight) + 'px'; }
audio.onspeak = (who, text) => { if (!who) { playing?.classList.remove('on'); playing = null; } const b = $('#bubble'), show = who && seen.get($('#hero')); b.hidden = !show; b.dataset.who = who ?? ''; b.firstChild.textContent = text ?? ''; if (stage) stage.goblin.want = who === 'g' ? 1 : innerWidth > 860 ? (who ? .55 : 1) : 0; };

(async () => {
  const core = new Core(await compile(new URL('../wasm/hemogoblin.wasm', import.meta.url))); core.open(null);
  $('#fills').innerHTML = FILLS.map(([n], i) => `<li>${n[0].toUpperCase() + n.slice(1)}<span>${core.fill[i] < 1e12 ? long(core.fill[i]).replace(/\.0+ /, ' ') : core.fill[i].toExponential(1).replace('e+', ' × 10^').replace(/\^(\d+)/, (_, d) => [...d].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''))} drops</span></li>`).join('');
  const wide = () => innerWidth > 860, opt = { gx: .72, gw: .17, gr: 250, gy: 520 }; const fit = () => { Object.assign(opt, wide() ? { gx: .72, gw: .17, gr: 250, gy: 520 } : { gx: .5, gw: .3, gr: 200, gy: 330 }); }; fit(); addEventListener('resize', fit);
  stage = new Stage($('#shaker'), core, opt); stage.goblin.want = wide() ? 1 : 0; stage.calm ||= still;
  const words = ['He felt that.', 'He really felt that.', 'That one was load-bearing.', 'He’s asking for a manager.', 'You’re a natural. That’s worrying.', 'The game has numbers and everything. Just saying.'];
  let ow = 2; const poke = (x, y) => { const [u, v] = stage.body(x, y); if (!stage.gary.hit(u, v)) { core.slap(x, 260); core.spurt(x, y, 0, -500, 220, 13, 9); audio.squish(); return; } pokes++; const big = pokes % 9 === 0; stage.poke(x, y, big); audio.squish(); if (big) audio.sfx('gush', { vol: .7 }); if (pokes === 1) audio.say('r_ow2', 2, 0); else if (--ow <= 0) { ow = 4 + Math.random() * 6 | 0; audio.say('r_ow' + (1 + Math.floor(Math.random() * 12)), 1, 15); } $('#count').textContent = `Pokes: ${pokes}. ${words[Math.min(words.length - 1, Math.floor(pokes / 5))]}`; };
  const el = $('#gary'); el.addEventListener('pointerdown', e => { audio.wake(); poke(...stage.at(e)); }); el.addEventListener('pointermove', e => { const [u, v] = stage.body(...stage.at(e)), l = Math.max(1, Math.hypot(u, v)); stage.gary.lookTo = [u / l, v / l]; }); el.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); audio.wake(); poke(...stage.fromBody(Math.random() - .5, .5)); } });
  document.addEventListener('visibilitychange', () => document.hidden ? audio.ctx?.suspend() : audio.ctx?.resume());
  window.site = { stage, poke };
})().catch(e => { console.error(e); $('#count').textContent = 'Gary couldn’t load in this browser. Try a current Chrome, Edge, Firefox or Safari.'; });

// The tube fills as you read down it.
const fill = () => { const r = $('.tubewrap').getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / r.height)); $('#level').style.transform = `scaleY(${still ? 1 : .04 + k * .96})`; }; addEventListener('scroll', fill, { passive: true }); fill();

let ev = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; });
$('#inst').onclick = async () => { if (ev) { ev.prompt(); await ev.userChoice; ev = null; } else $('#inst').textContent = 'Use your browser’s menu: Install app'; };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
