import { Core, compile, EV, NB, NU, NA, NM, SECRET } from './core.js';
import { Stage, DYES } from './stage.js';
import { Gary } from './gary.js';
import { Audio } from './audio.js';
import { BUILDINGS, upgrades, FILLS, TROPHIES, SECRET_ID, MARROW, PRIZES, NEWS, TITLES, EMPTY } from './content.js';
import { buildingSvg, upgradeSvg, uiSvg, dataUrl } from './icons.js';
import { split, long, short, time } from './format.js';

const $ = (q, el = document) => el.querySelector(q), make = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const KEY = 'hemogoblin.save', META = 'hemogoblin.meta';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } } };
const pack = f => { const b = new Uint8Array(f.buffer, f.byteOffset, f.byteLength); let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); };
const unpack = t => { try { const s = atob(t.trim()); if (!s.length || s.length % 8) return null; const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return new Float64Array(b.buffer); } catch { return null; } };

const meta = Object.assign({ t: Date.now(), name: 'Gary', dye: 'red', music: .7, sfx: .8, voice: 1, amount: 1, shake: true, heard: {} }, JSON.parse(store.get(META) || '{}'));
let core, stage, audio, s, UPGRADES, dead = false;

// ---------------------------------------------------------------- saving
function save() { if (dead || !core?.h) return; meta.t = Date.now(); if (!store.set(KEY, pack(core.save())) && !save.moaned) { save.moaned = 1; toast('gear', 'Can’t save', 'This browser is blocking storage. Export your save in Settings.'); } store.set(META, JSON.stringify(meta)); }
addEventListener('pagehide', save); setInterval(save, 10000);

// ---------------------------------------------------------------- small theatre
const popPool = [];
function pop(x, y, text, cls = '') {
  const el = popPool.length > 26 ? popPool.shift() : $('#pops').appendChild(document.createElement('b')); popPool.push(el);
  el.textContent = text; el.className = cls; const k = stage.k, big = cls === 'big', px = Math.max(8, Math.min(stage.cw - 20, x * k)), py = Math.max(60, y * k), dx = (Math.random() - .5) * 70;
  el.animate([{ transform: `translate(${px}px,${py}px) translate(-50%,-50%) scale(${big ? .3 : .6}) rotate(${(Math.random() - .5) * 20}deg)`, opacity: 1 }, { transform: `translate(${px + dx * .4}px,${py - 34}px) translate(-50%,-50%) scale(${big ? 1.25 : 1.05})`, opacity: 1, offset: .25 }, { transform: `translate(${px + dx}px,${py - (big ? 90 : 120)}px) translate(-50%,-50%) scale(1)`, opacity: 0 }], { duration: big ? 1300 : 850, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
}
function toast(icon, title, text, ms = 4200) {
  const t = make(`<div class="toast">${icon.startsWith('<') ? icon : uiSvg(icon)}<div><b>${esc(title)}</b>${esc(text)}</div></div>`), box = $('#toasts'); while (box.children.length > (innerWidth > 820 ? 2 : 0)) box.firstChild.remove();
  box.append(t); setTimeout(() => t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(60%)' }], { duration: 260 }).onfinish = () => t.remove(), ms);
}
function dialog(html, buttons = [['Lovely', null]]) {
  const d = $('#dlg'); if (d.open) d.close(); d.innerHTML = html + '<div class="row"></div>';
  buttons.forEach(([label, fn, alt]) => { const b = make(`<button class="go ${alt ? 'alt' : ''}">${esc(label)}</button>`); b.onclick = () => { d.close(); fn?.(); }; d.lastChild.append(b); }); d.showModal(); return d;
}
const secret = k => { if (core.secret(SECRET_ID[k])) audioEvents(); };
/** Say it at most once ever, for explanations. */
const firstTime = (id, rank = 3) => { if (meta.heard[id]) return false; meta.heard[id] = 1; return audio.say(id, rank); };

// ---------------------------------------------------------------- poking
const CRIES = ['SPLORT!', 'GUSH!', 'SQUELCH!', 'ARTERY!', 'SPLAT!', 'BLORP!', 'JUICY!', 'KER-SPLOOSH!'];
const OWS = Array.from({ length: 12 }, (_, i) => 'r_ow' + (i + 1));
let pokes = 0, eyePokes = 0, slaps = 0, lastTouch = performance.now(), nextOw = 3;
function pokeAt(x, y) {
  lastTouch = performance.now(); const [u, v] = stage.body(x, y), G = stage.gary; if (G.gone > .2) return;
  for (let i = 0; i < 8; i++) if (s.belly[i] >= 0) { const [lx, ly, a] = Gary.leechAt(i), L = .32; if (Math.hypot(u - lx - Math.cos(a) * L, v - ly - Math.sin(a) * L) < .3) { core.popLeech(i); audioEvents(); return; } }
  if (s.zit >= 0 && Math.hypot(u - Gary.zitAt[0], v - Gary.zitAt[1]) < .24) { core.squeeze(); G.poke(u, v, .7); audioEvents(); return; }
  if (!G.hit(u, v)) { const P = stage.ooze?.pool; if (P && y > P[Math.min(95, Math.max(0, Math.round(x / stage.w * 95)))] - 20) { core.slap(x, 300); core.spurt(x, y - 20, 0, -620, 260, 15, 12); audio.sfx('splat1', { vol: .4 }); if (++slaps === 50) secret('pool'); } return; }
  const got = core.click(); if (!got) return; pokes++;
  let crit = false; core.events((k, a, b) => { if (k === EV.CRIT) crit = true; else handle(k, a, b); });
  stage.poke(x, y, crit); audio.squish(s.heat);
  if (crit) { pop(x, y - 60, pick(CRIES), 'big'); pop(x + 40, y + 10, '+' + short(got), 'gold'); audio.sfx('gush', { vol: .8 }); if (Math.random() < .3) audio.say(pick(['r_crit1', 'r_crit2']), 1, 25); } else pop(x, y - 30, '+' + short(got));
  if (G.inEye(u, v)) { if (++eyePokes === 10) secret('eye'); if (Math.random() < .12) audio.say('r_eye', 1, 40); }
  else if (--nextOw <= 0) { nextOw = 5 + rnd(14); audio.say(pick(OWS), 1, 30); }
  if (s.heat > .93) audio.say(Math.random() < .5 ? 'r_combo' : 'g_combo', 1, 90);
  if (navigator.vibrate && meta.sfx) try { navigator.vibrate(crit ? 40 : 8); } catch {}
}
function bindPoking() {
  const el = $('#gary'), held = new Map();
  el.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); el.focus({ preventScroll: true }); audio.wake(); try { el.setPointerCapture(e.pointerId); } catch {} const p = stage.at(e); held.set(e.pointerId, { p, t: performance.now() + 420 }); pokeAt(...p); });
  el.addEventListener('pointermove', e => { const p = stage.at(e), [u, v] = stage.body(...p), l = Math.max(1, Math.hypot(u, v)); stage.gary.lookTo = [u / l, v / l]; const h = held.get(e.pointerId); if (h) h.p = p; $('#stage').classList.toggle('on-gary', stage.gary.hit(u, v)); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, e => held.delete(e.pointerId));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); audio.wake(); pokeAt(...stage.fromBody((Math.random() - .5) * .9, .35 + Math.random() * .4)); } });
  // Holding a finger down massages him gently, so nobody needs a new wrist.
  setInterval(() => { const n = performance.now(); for (const h of held.values()) if (n > h.t) pokeAt(...h.p); }, 180);
}

// ---------------------------------------------------------------- things that happen
const audioEvents = () => core.events(handle);
let clotPos = null, nurseShow = 0;
function handle(k, a, b) {
  const [X, Y, R] = [stage.gx, stage.gy, stage.gr];
  switch (k) {
    case EV.CLOT: { const el = $('#clot'); clotPos = { x: stage.cw * (.14 + Math.random() * .72), y: stage.ch * (.3 + Math.random() * .4), p: Math.random() * 9 }; el.innerHTML = stage.gl ? '' : uiSvg('clot'); el.hidden = false; audio.sfx('clot', { vol: .7 }); audio.say('g_clot', 2, 120); break; }
    case EV.CLOT_GONE: $('#clot').hidden = true; break;
    case EV.CLOT_GET: {
      $('#clot').hidden = true; const [x, y] = clotPos ? [clotPos.x / stage.k, clotPos.y / stage.k] : [X, Y]; core.spurt(x, y, 0, -500, 700, 18, 50, 2); core.glass(x, y, 40, 14, 2); stage.bump(9);
      pop(x, y, PRIZES[a][0] + '!', 'gold'); toast('clot', PRIZES[a][0], a === 1 ? `+${long(b)} drops, straight into the bucket.` : a === 3 ? 'It was a raisin.' : `${PRIZES[a][1]} for ${Math.round(b)} seconds.`); audio.sfx('clotget'); audio.say('g_clotget', 2, 60); break; }
    case EV.LEECH: audio.sfx('leechon', { vol: .7 }); if (!firstTime('g_leech')) audio.say(Math.random() < .5 ? 'r_leech' : 'g_leech', 1, 300); break;
    case EV.LEECH_POP: { const [lx, ly] = stage.fromBody(...Gary.leechAt(a).slice(0, 2).map(v => v * 1.25)); core.spurt(lx, ly, 0, -300, 560, 20, 60); core.glass(lx, ly, 52, 16); stage.bump(12); pop(lx, ly, '+' + short(b), 'gold'); audio.sfx('leechpop'); audio.say('g_leechpop', 2, 90); break; }
    case EV.ZIT: audio.sfx('zitgrow', { vol: .6 }); if (!firstTime('g_zit')) audio.say(Math.random() < .5 ? 'r_zit' : 'g_zit', 1, 240); break;
    case EV.ZIT_HIT: { const [x, y] = stage.fromBody(...Gary.zitAt); core.spurt(x, y, 160, -420, 160, 9, 6, 1); audio.squish(.8); break; }
    case EV.ZIT_POP: { const [x, y] = stage.fromBody(...Gary.zitAt); stage.gary.poke(...Gary.zitAt, 2.2); core.spurt(x, y, 520, -760, 420, 22, 90, 1); for (let i = 0; i < 4; i++) core.glass(x + (Math.random() - .3) * 380, y + (Math.random() - .6) * 380, 60, 14, 1); stage.wound(...Gary.zitAt, 1.6, 1); stage.bump(18); pop(x, y - 60, 'PUS!', 'pus'); pop(x + 60, y, '+' + short(a), 'gold'); audio.sfx('zitpop'); audio.say(Math.random() < .5 ? 'r_zitpop' : 'g_zitpop', 2, 20); break; }
    case EV.FEVER: stage.gary.mood = 'fever'; stage.bump(20); pop(X, Y - R * 1.2, 'ARTERIAL SPRAY!', 'big'); audio.sfx('fever'); audio.music('fever'); audio.say(Math.random() < .5 ? 'g_fever' : 'r_fever', 3, 20); break;
    case EV.FEVER_END: stage.gary.mood = 'ok'; audio.music(tab === 'marrow' ? 'marrow' : 'main'); break;
    case EV.TROPHY: { const [n, d] = TROPHIES[a]; toast('trophy', n, d); audio.sfx('trophy', { vol: .55, jitter: .04 }); audio.say('g_trophy', 1, 400); break; }
    case EV.FILL: { const [w, j] = FILLS[a]; if (a < 2) { toast('type', `You filled ${w}`, j); break; } pop(X, 330, 'FILLED!', 'big'); toast('type', `You filled ${w}`, j, 7000); audio.sfx('milestone', { jitter: 0 }); stage.bump(16); core.slap(stage.w / 2, 500); const v = { 6: 'g_pool', 10: 'g_ocean', 11: 'g_moon', 18: 'g_galaxy' }[a]; if (v) audio.say(v, 4, 5); break; }
    case EV.WIN: win(a); break;
    case EV.AUTOBUY: flash(a < 100 ? a : -1); break;
    case EV.NURSE: { const n = performance.now(); if (n - nurseShow > 240) { nurseShow = n; const q = Math.random() * 6.28, [x, y] = stage.fromBody(Math.cos(q) * .7, Math.sin(q) * .7); core.spurt(x, y, Math.cos(q) * 260, -380, 120, 9, 3); stage.gary.poke(Math.cos(q), Math.sin(q), .25); } break; }
    case EV.ERUPT: { // something you own goes off under the surface
      const x = stage.w * (.12 + Math.random() * .76), y = 1000 - stage.level; for (let i = 0; i < 5; i++) setTimeout(() => core.spurt(x, y - 8, 0, -1250 + i * 120, 150, 20 - i * 2, 14), i * 70); core.slap(x, 620); stage.bump(5); audio.sfx('gush', { vol: .35 }); pop(x, y - 150, `${BUILDINGS[a][0]} erupts! +${short(b)}`, 'gold small'); break; }
    case EV.ORBIT: core.spurt(X, Y - R * .4, 0, -900, 900, 30, 90); for (let i = 0; i < 5; i++) core.glass(Math.random() * stage.w, Math.random() * 700, 60, 12); stage.bump(26); stage.gary.poke(0, -.8, 3); pop(X, Y - R, 'FROM ORBIT!', 'big'); pop(X, Y - R * .4, '+' + short(a), 'gold'); audio.sfx('explode', { vol: .8 }); break;
    case EV.CRIT: break;
  }
}

function win(play) {
  audio.music('ending'); stage.burst(); audio.sfx('explode'); setTimeout(() => audio.say('g_ending', 9, 0), 900); setTimeout(() => audio.say('r_ending', 9, 0), 9500);
  dialog(`<h2>Maximum Blood</h2><p>The observable universe is full.</p><p><strong>${long(s.max)} drops</strong></p><p>It took ${time(play)} of play, ${long(s.clicks)} pokes, ${s.drains} drained ${esc(meta.name)}${s.drains === 1 ? '' : 's'} and ${long(s.zits)} zits.</p><p>There is nowhere left to put any more. You can keep going, but it’s just going to sit on top.</p>`, [['Keep bleeding', () => audio.music('main')]]);
}
function askDrain() {
  const n = s.ironReady; audio.say('g_ready', 3, 60);
  dialog(`<h2>Pull the plug?</h2><p>${esc(meta.name)} loses all his blood, buildings and upgrades. You keep trophies, marrow and</p><p><strong>${long(n)} iron</strong></p><p>Every iron makes everything bleed ${flags()[NU + NA + 21] === 2 ? 2 : 1}% more, forever, and buys grafts in the Marrow.</p>`, [['Not yet', null, 1], ['Drain him', drain]]);
}
function drain() {
  const G = stage.gary; audio.say('r_drain', 9, 0); audio.sfx('drain'); G.mood = 'fever'; stage.bump(20);
  setTimeout(() => { audio.sfx('explode'); stage.burst(); G.gone = 1; $('#flood').hidden = false; audio.say('g_drain', 9, 0); }, 1500);
  setTimeout(() => { const got = core.drain(); audioEvents(); s = core.state(); save(); show('marrow'); toast('bone', 'Drained', `+${long(got)} iron. Spend it on something bony.`, 6000); }, 3100);
  setTimeout(() => { $('#flood').hidden = true; G.gone = 0; G.mood = 'ok'; stage.gl?.wash(); G.poke(0, 1, 2); audio.say(Math.random() < .5 ? 'g_reborn' : 'r_reborn', 9, 0); refresh(true); }, 6000);
}

// ---------------------------------------------------------------- the panel
const TABS = [['shop', 'shop', 'Shop'], ['works', 'works', 'The Works'], ['marrow', 'bone', 'Marrow'], ['trophies', 'trophy', 'Trophies'], ['settings', 'gear', 'Settings']];
let tab = 'shop', tipFor = null;
const flags = () => core.flags();
const page = {};
function show(name) {
  tab = name; for (const [n] of TABS) { page[n].hidden = n !== name; $(`#tab-${n}`).setAttribute('aria-selected', n === name); }
  hideTip(); if (stage?.gary.mood !== 'fever') audio?.music(name === 'marrow' ? 'marrow' : 'main'); refresh(true);
}
function buildPanel() {
  for (const [n, icon, label] of TABS) {
    const b = make(`<button role="tab" id="tab-${n}" aria-controls="page-${n}" aria-selected="false">${uiSvg(icon)}<span>${label}</span></button>`); b.onclick = () => { audio.wake(); audio.sfx('tap', { vol: .5 }); show(n); }; $('#tabs').append(b);
    page[n] = $('#pages').appendChild(make(`<div class="page" role="tabpanel" id="page-${n}" aria-labelledby="tab-${n}" hidden></div>`));
  }
  // shop
  page.shop.innerHTML = `<h2>Upgrades</h2><div id="ups"></div><p id="noups">${EMPTY.ups}</p><h2>Businesses</h2><div class="row" id="amounts"></div><div id="shops"></div>`;
  for (const n of [1, 10, 100, 0]) { const b = make(`<button class="chip" data-n="${n}">${n ? '×' + n : 'Max'}</button>`); b.onclick = () => { meta.amount = n; audio.sfx('tap', { vol: .5 }); refresh(true); }; $('#amounts').append(b); }
  const ig = make('<button class="chip" id="igor" hidden>Igor: off</button>'); ig.onclick = () => { core.igor(!s.igor); s = core.state(); refresh(true); }; $('#amounts').append(ig);
  for (let b = 0; b < NB; b++) {
    const el = make(`<button class="shop" id="shop-${b}" hidden>${buildingSvg(b)}<div><b></b><span></span></div><strong></strong></button>`); $('#shops').append(el);
    el.onclick = () => { audio.wake(); const n = shopNow[b * 4 + 2]; if (core.buy(b, n)) { s = core.state(); audio.sfx('buy', { vol: .7 }); flash(b); if (!meta.heard['b' + b]) { meta.heard['b' + b] = 1; const v = { 0: 'g_buy', 5: 'g_bank', 9: 'g_clown', 18: 'g_nostril' }[b]; if (v) audio.say(v, 2, 5); } refresh(true); } else { audio.sfx('deny', { vol: .6 }); audio.say('g_broke', 1, 60); } };
    hint(el, () => el.classList.contains('mys') ? { name: '???', body: 'Something wet is under the sheet. Keep bleeding.' } : { name: BUILDINGS[b][0], q: BUILDINGS[b][2], body: `Each one bleeds <u>${short(shopNow[b * 4 + 3])}</u> a second.<br>All of yours: <u>${short(shopNow[b * 4 + 3] * shopNow[b * 4])}</u>, ${s.raw > 0 ? (100 * shopNow[b * 4 + 3] * shopNow[b * 4] / s.raw).toFixed(1) : 0}% of the total.` });
  }
  // works
  page.works.innerHTML = '<h2>The Works</h2><p id="noworks">Nothing here yet. Buy a Leaky Syringe and it will leak in this room.</p><div id="works"><canvas></canvas></div>';
  // marrow
  page.marrow.innerHTML = `<h2>The Marrow</h2><div class="big" id="ironbox"></div><div class="tree"></div>`;
  MARROW.forEach(([n, e], m) => { const el = make(`<button class="node" id="node-${m}"><b>${esc(n)}</b><small>${esc(e)}</small><i></i></button>`); el.onclick = () => { if (core.graft(m)) { s = core.state(); audio.sfx('upgrade'); toast('bone', n, MARROW[m][2]); save(); refresh(true); } else audio.sfx('deny', { vol: .5 }); }; hint(el, () => ({ name: n, body: e, q: MARROW[m][2] })); $('.tree').append(el); });
  // trophies
  page.trophies.innerHTML = '<h2>Trophies</h2><div class="big" id="scabbox"></div><div class="tros"></div><h2>Medical records</h2><dl id="stats"></dl>';
  TROPHIES.forEach(([n, d], t) => { const el = make(`<button class="tro" id="tro-${t}" aria-label="${esc(n)}">?</button>`); $('.tros').append(el); hint(el, () => { const own = flags()[NU + t]; return { name: own || t < SECRET ? n : '???', body: own ? d : t >= SECRET && t < NA - 1 ? 'A secret. A wet one.' : `${d}<br><u class="no">${(100 * core.goal(t)).toFixed(core.goal(t) < .1 ? 1 : 0)}% there</u>` }; }, true); });
  settings();
}
function settings() {
  const p = page.settings; p.innerHTML = `<h2>Settings</h2>
  ${[['music', 'Music'], ['sfx', 'Squelching'], ['voice', 'Voices']].map(([k, l]) => `<label class="set">${l}<input type="range" id="vol-${k}" min="0" max="1" step=".05" value="${meta[k]}"></label>`).join('')}
  <label class="set">Blood<select id="dye"><option value="red">Blood</option><option value="ketchup">Ketchup Mode</option><option value="alien">Alien</option><option value="crab">Horseshoe crab</option><option value="ink">Squid</option></select></label>
  <label class="set">Heart’s name<input type="text" id="gname" maxlength="18" autocomplete="off"></label>
  <label class="set">Screen shake<select id="shk"><option value="1">On</option><option value="">Off</option></select></label>
  <h2>Take it with you</h2><p id="instp"></p><div class="row" style="margin-top:9px"><button class="go" id="inst">Install the game</button></div>
  <h2>Save</h2><p>Saved on this device every ten seconds. Export it to move it or to keep a spare.</p><div class="row" style="margin-top:9px"><button class="go alt" id="exp">Export</button><button class="go alt" id="imp">Import</button><button class="go" id="wipe">Start over</button></div>
  <h2>Credits</h2><p>Game rules and gore physics are written in <a href="https://blood-lang.org/" target="_blank" rel="noopener">Blood</a> and run as WebAssembly. Voices by Qwen3-TTS, noises by MOSS SoundEffect, music by ACE-Step, all rendered on one long-suffering computer. Fonts: Rubik Wet Paint and Grandstander. Not affiliated with the Blood language team, or with any heart.</p><div class="row" style="margin-top:9px"><button class="go alt" id="cred">I read all of it</button><a class="go alt" href="../" style="text-decoration:none">Front page</a><a class="go alt" href="https://github.com/nearbycoder/hemogoblin" target="_blank" rel="noopener" style="text-decoration:none">Source</a></div>`;
  for (const k of ['music', 'sfx', 'voice']) $('#vol-' + k).oninput = e => { audio.wake(); meta[k] = +e.target.value; audio.set(k, meta[k]); if (k === 'sfx') audio.squish(); if (!meta.music && !meta.sfx && !meta.voice) secret('mute'); };
  $('#dye').value = meta.dye; $('#dye').onchange = e => { meta.dye = e.target.value; dye(); if (meta.dye === 'ketchup') { secret('ketchup'); audio.say('g_ketchup', 3, 5); } save(); };
  $('#gname').value = meta.name; $('#gname').onchange = e => { const v = e.target.value.trim() || 'Gary'; if (v !== meta.name) { meta.name = v; if (v !== 'Gary') secret('name'); save(); } e.target.value = meta.name; };
  $('#shk').value = meta.shake ? '1' : ''; $('#shk').onchange = e => { meta.shake = !!e.target.value; stage.calm = !meta.shake; save(); };
  $('#exp').onclick = () => { save(); const t = pack(core.save()), d = dialog('<h2>Your save</h2><p>Copy this somewhere dry.</p><textarea readonly id="out" aria-label="Save text"></textarea>', [['Close', null, 1], ['Copy', () => navigator.clipboard?.writeText(t).then(() => toast('gear', 'Copied', 'It’s in your clipboard. Wash your clipboard.'), () => toast('gear', 'Couldn’t copy', 'Select the text and copy it by hand.'))]]); $('#out', d).value = t; secret('export'); };
  $('#imp').onclick = () => { const d = dialog('<h2>Import a save</h2><p>Paste it here. It replaces the game on this device.</p><textarea id="in" aria-label="Save text"></textarea>', [['Cancel', null, 1], ['Import', () => { const f = unpack($('#in', d).value); if (f && core.open(f)) { s = core.state(); save(); refresh(true); toast('gear', 'Transfused', 'Your save is in.'); } else dialog('<h2>Wrong blood type</h2><p>That text isn’t a complete Hemogoblin save, so nothing changed. Copy the whole thing and try again.</p>', [['OK', null]]); }]]); };
  $('#wipe').onclick = () => dialog(`<h2>Start over?</h2><p>This throws away everything, including iron, marrow and trophies. ${esc(meta.name)} will be so relieved. It can’t be undone.</p>`, [['Keep my game', null, 1], ['Throw it away', () => { dead = true; try { localStorage.removeItem(KEY); localStorage.removeItem(META); } catch {} location.reload(); }]]);
  $('#cred').onclick = () => { secret('credits'); toast('trophy', 'Nobody reads the credits', 'You monster. You lovely monster.'); };
  $('#inst').onclick = install; installText();
}
let promptEv = null; const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptEv = e; if (page.settings) installText(); }); addEventListener('appinstalled', () => { promptEv = null; core && secret('install'); });
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installText() { $('#instp').textContent = standalone() ? 'Already installed. You’re in its pocket now.' : 'Puts Hemogoblin on your home screen. It works with no connection, and Gary is always in.'; $('#inst').hidden = standalone(); }
async function install() {
  if (promptEv) { promptEv.prompt(); await promptEv.userChoice; promptEv = null; return; }
  dialog(ios ? '<h2>On iPhone or iPad</h2><p>1. Tap <b>Share</b> in the browser bar.</p><p>2. Choose <b>Add to Home Screen</b>.</p><p>3. Tap <b>Add</b>. That’s it, he lives with you now.</p>' : '<h2>Install</h2><p><b>Android:</b> open the browser menu (⋮) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p><p><b>Computer:</b> in Chrome or Edge, use the install icon at the end of the address bar.</p>');
}
function dye() { const c = DYES[meta.dye] ?? DYES.red; stage.dye(c); }

// ---------------------------------------------------------------- tooltips
function hint(el, fn, tapShows = false) {
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') tip(el, fn); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); });
  if (tapShows) el.addEventListener('click', () => tip(el, fn));
}
function tip(el, fn) {
  const t = $('#tip'), h = fn(); tipFor = { el, fn }; t.innerHTML = `<b>${h.name}</b>${h.body}${h.q ? `<q>${h.q}</q>` : ''}`; t.hidden = false;
  const r = el.getBoundingClientRect(), w = t.offsetWidth, k = t.offsetHeight, wide = innerWidth > 820; let x = wide ? $('#panel').getBoundingClientRect().left - w - 12 : (innerWidth - w) / 2, y = wide ? r.top + r.height / 2 - k / 2 : r.top - k - 10; if (!wide && y < 8) y = r.bottom + 10;
  t.style.left = Math.max(8, x) + 'px'; t.style.top = Math.max(8, Math.min(innerHeight - k - 8, y)) + 'px';
}
function hideTip() { $('#tip').hidden = true; tipFor = null; }

// ---------------------------------------------------------------- keeping it all up to date
let shopNow = new Float64Array(NB * 4), upSig = '', flagSig = '';
const flash = b => { const el = b >= 0 && $('#shop-' + b); if (el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); } };
const setText = (el, t) => { if (el._t !== t) { el._t = t; el.textContent = t; } };
const cls = (el, c, on) => { if (el['_' + c] !== on) { el['_' + c] = on; el.classList.toggle(c, on); } };
function refresh(force) {
  if (!core?.h || !stage) return; shopNow = Float64Array.from(core.shop(meta.amount)); const F = Uint8Array.from(flags());
  let n = 0; for (let u = 0; u < NU; u++) if (F[u] === 1 && core.costU[u] <= s.bank) n++;
  let nodes = 0; for (let m = 0; m < NM; m++) if (F[NU + NA + m] === 1 && core.costM[m] <= s.iron) nodes++;
  for (const [t, k] of [['shop', n], ['marrow', nodes]]) { const b = $('#tab-' + t); let d = $('.dot', b); if (!!d !== k > 0) { d ? d.remove() : b.append(make('<span class="dot"></span>')); d = $('.dot', b); } if (d) setText(d, String(k)); }
  if (tab === 'shop') {
    const vis = []; for (let u = 0; u < NU; u++) if (F[u] === 1) vis.push(u); vis.sort((a, b) => core.costU[a] - core.costU[b]); const list = vis.slice(0, 18), sig = list.join();
    if (sig !== upSig) { upSig = sig; hideTip(); const box = $('#ups'); box.textContent = ''; for (const u of list) { const U = UPGRADES[u], el = make(`<button class="up" data-u="${u}" aria-label="${esc(U.name)}">${upgradeSvg(u)}${U.b !== undefined ? `<em>${buildingSvg(U.b)}</em>` : ''}</button>`); let how = 'mouse'; el.addEventListener('pointerdown', e => { how = e.pointerType; }); el.onclick = () => { const info = () => upTip(u, how !== 'mouse'); if (how !== 'mouse' && tipFor?.el !== el) { tip(el, info); return; } if (core.upgrade(u)) { s = core.state(); audio.sfx('upgrade', { vol: .8 }); stage.bump(6); stage.gary.poke(0, 1, 1.2); toast(upgradeSvg(u), U.name, U.effect); hideTip(); refresh(true); } else { audio.sfx('deny', { vol: .6 }); audio.say('g_broke', 1, 60); } }; hint(el, () => upTip(u)); box.append(el); } }
    for (const el of $('#ups').children) cls(el, 'can', core.costU[+el.dataset.u] <= s.bank); $('#noups').hidden = list.length > 0;
    for (const b of $('#amounts').querySelectorAll('[data-n]')) b.setAttribute('aria-pressed', +b.dataset.n === meta.amount);
    const ig = $('#igor'); ig.hidden = F[NU + NA + 7] !== 2; ig.setAttribute('aria-pressed', !!s.igor); setText(ig, `Igor: ${s.igor ? 'on' : 'off'}`);
    let seen = 0; for (let b = 0; b < NB; b++) if (shopNow[b * 4] > 0 || s.run >= core.costB[b] * .35 || (meta.heard['b' + b])) seen = b + 1;
    for (let b = 0; b < NB; b++) { const el = $('#shop-' + b), own = shopNow[b * 4], cost = shopNow[b * 4 + 1], k = shopNow[b * 4 + 2]; el.hidden = b > seen + 1; const mys = b >= seen && b > 0; cls(el, 'mys', mys); cls(el, 'can', cost <= s.bank); setText(el.children[1].children[0], mys ? '???' : BUILDINGS[b][0]); setText(el.children[1].children[1], short(cost) + (k > 1 ? ` for ${k}` : '')); setText(el.children[2], own ? String(own) : ''); }
  } else if (tab === 'marrow') {
    const next = s.ironUnit * (s.ironAll + s.ironReady + 1) ** (1 / s.ironPow);
    const html = `<b>${long(s.iron)} iron</b> to spend<br>${long(s.ironAll)} iron ever collected: everything bleeds +${long(s.ironAll * (F[NU + NA + 21] === 2 ? 2 : 1))}%.<br>${s.ironReady >= 1 ? `Pull the plug now for <b>${long(s.ironReady)}</b> more.` : `The next iron comes at ${long(next)} drops, all-time.`}`; if ($('#ironbox')._h !== html) { $('#ironbox')._h = html; $('#ironbox').innerHTML = html + (s.ironReady >= 1 ? '<div class="row" style="margin:12px 0 0"><button class="go" id="plug2">Pull the plug</button></div>' : ''); const b = $('#plug2'); if (b) b.onclick = askDrain; }
    for (let m = 0; m < NM; m++) { const f = F[NU + NA + m], el = $('#node-' + m); cls(el, 'own', f === 2); cls(el, 'lock', f === 0); cls(el, 'can', f === 1 && core.costM[m] <= s.iron); setText(el.children[2], f === 2 ? 'Grafted' : short(core.costM[m]) + ' iron'); }
  } else if (tab === 'trophies') {
    const sig = F.slice(NU, NU + NA).join(''); if (sig !== flagSig) { flagSig = sig; for (let t = 0; t < NA; t++) if (F[NU + t] && !$('#tro-' + t).classList.contains('own')) { const el = $('#tro-' + t); el.classList.add('own'); el.innerHTML = t < 100 ? buildingSvg(Math.floor(t / 5)) : uiSvg(t < 120 ? 'type' : t < 128 ? 'finger' : t < 136 ? 'pulse' : t < 140 ? 'crit' : t < 145 ? 'clot' : t < 150 ? 'leech' : t < 155 ? 'zit' : t < 159 ? 'pulse' : t < 165 ? 'bone' : t < 170 ? 'shop' : 'trophy'); } $('#scabbox').innerHTML = `<b>${s.scabs} of ${NA}</b> trophies<br>Each one leaves a scab, and every scab makes everything bleed ${F[NU + NA + 9] === 2 ? '1.5' : '1'}% more.`; }
    $('#stats').innerHTML = [['Blood, all-time', long(s.life)], ['Blood, this ' + esc(meta.name), long(s.run)], ['Pokes', long(s.clicks)], ['Arteries hit', long(s.crits)], ['Golden clots', long(s.clots)], ['Leeches popped', long(s.leeches)], ['Zits popped', long(s.zits)], ['Arterial Sprays', long(s.fevers)], ['Times drained', long(s.drains)], ['Best rate', long(s.best) + '/s'], ['Time spent on this', time(s.play)], ['Job title', TITLES[Math.min(20, s.filled)]]].map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('');
  }
  if (tipFor && !force) { if (tipFor.el.isConnected) tip(tipFor.el, tipFor.fn); else hideTip(); }
}
const upTip = (u, touch) => { const U = UPGRADES[u], ok = core.costU[u] <= s.bank; return { name: U.name, body: `${U.effect}<br><u class="${ok ? '' : 'no'}">${long(core.costU[u])} drops</u>${touch && ok ? '<br>Tap again to buy.' : ''}`, q: U.flavour }; };

function hud() {
  const [d, w] = split(s.bank); setText($('#bank b'), d); setText($('#bank i'), (w ? w + ' ' : '') + 'drops of blood'); setText($('#rate'), long(s.rate) + ' a second');
  const f = Math.min(19, s.filled), lo = f ? Math.log10(core.fill[f - 1]) : 0, hi = Math.log10(core.fill[f]), k = Math.max(0, Math.min(1, (Math.log10(Math.max(1, s.life)) - lo) / (hi - lo))); $('#fill i').style.transform = `scaleX(${s.won ? 1 : k})`;
  setText($('#fill p'), s.won ? 'Everything is full. Everything.' : `Filling ${FILLS[f][0]}`);
  setText($('#bpm'), String(Math.round(bpm()))); setText($('#combo'), s.heat > .04 ? `×${(1 + s.heat * 4).toFixed(1)}` : ''); $('.rage i').style.transform = `scaleX(${s.fever > 0 ? s.fever / s.feverLen : s.rage})`;
  const B = []; if (s.fever > 0) B.push(['fever', 'Arterial Spray', 'All bleeding ×3', s.fever, 1]); if (s.frenzy > 0) B.push(['frenzy', 'Blood Frenzy', 'All bleeding ×7', s.frenzy]); if (s.clickfest > 0) B.push(['fest', 'Poke-a-Palooza', 'Pokes ×33', s.clickfest, 1]);
  const box = $('#buffs'); for (const [id, n, e, t, hot] of B) { let el = $('#buff-' + id); if (!el) { el = make(`<div class="buff ${hot ? 'hot' : ''}" id="buff-${id}">${n}<small>${e}</small><div class="tube"><i></i></div></div>`); el._max = t; box.append(el); } el._max = Math.max(el._max, t); $('i', el).style.transform = `scaleX(${t / el._max})`; el._k = tickN; } for (const el of [...box.children]) if (el._k !== tickN) el.remove();
  $('#plug').hidden = !(s.ironReady >= Math.max(1, s.ironAll * .5)); 
}
const bpm = () => s.fever > 0 ? 240 : 62 + s.heat * 150;
let news = 0; function headline() { const pool = NEWS.filter(([t]) => t(s)).flatMap(([, l]) => l); let t; do t = pick(pool); while (t === headline.last && pool.length > 1); headline.last = t; const b = $('#news'); b.classList.add('flip'); setTimeout(() => { b.firstChild.textContent = t.replaceAll('Gary', meta.name); b.classList.remove('flip'); }, 350); }

// ECG
const ecg = []; function drawEcg(dt) { const c = $('#pulse canvas'), x = c.getContext('2d'), p = stage.gary.phase % 1, v = p < .06 ? -.12 : p < .1 ? 1 : p < .14 ? -.35 : p > .24 && p < .36 ? .22 * Math.sin((p - .24) / .12 * Math.PI) : 0; ecg.push(v); if (ecg.length > 110) ecg.shift(); x.clearRect(0, 0, 220, 60); x.strokeStyle = s.fever > 0 ? '#ff5a6e' : '#7dffc0'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); ecg.forEach((q, i) => x.lineTo(i * 2, 38 - q * 30)); x.stroke(); }

// The Works: a lane for every business, crewed by whatever you bought.
const art = []; let worksT = 0;
function drawWorks(t) {
  const own = [...Array(NB).keys()].filter(b => shopNow[b * 4] > 0), c = $('#works canvas'), W = $('#works').clientWidth, H = 104, d = Math.min(2, devicePixelRatio || 1); $('#noworks').hidden = own.length > 0; const h = own.length * H; if (c.width !== Math.round(W * d) || c.height !== Math.round(h * d)) { c.width = W * d; c.height = h * d; c.style.height = h + 'px'; }
  if (!h) return; const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); const top = page.works.scrollTop - 60, bot = top + page.works.clientHeight + 100;
  own.forEach((b, r) => { const y = r * H; if (y + H < top || y > bot) return; { const [c1, c2] = [['#3f8f86', '#164643'], ['#c98436', '#5a2f12'], ['#5a70ad', '#232c52'], ['#ad4f68', '#4a1428'], ['#6f9040', '#29390f'], ['#8d62a0', '#38204a']][b % 6], g = x.createRadialGradient(W * .4, y - 10, 10, W * .4, y + 20, W * .7); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, y, W, H - 6); } x.fillStyle = 'rgba(29,11,18,.18)'; for (let i = 0; i < W; i += 34) x.fillRect(i + (b % 2) * 17, y + 4, 3, H - 34); { const g = x.createLinearGradient(0, y + H - 30, 0, y + H - 6); g.addColorStop(0, '#a86f42'); g.addColorStop(.18, '#6b3f22'); g.addColorStop(1, '#2b160c'); x.fillStyle = g; x.fillRect(0, y + H - 30, W, 24); } { const g = x.createLinearGradient(0, y + H - 26, 0, y + H - 6); g.addColorStop(0, '#ff5a6c'); g.addColorStop(.25, '#c8102e'); g.addColorStop(1, '#5c0616'); x.fillStyle = g; } x.beginPath(); x.moveTo(0, y + H - 6); for (let i = 0; i <= W; i += 14) x.lineTo(i, y + H - 16 - Math.min(9, shopNow[b * 4] * .1) + Math.sin(i * .05 + t * 2 + b) * 2.5); x.lineTo(W, y + H - 6); x.fill();
    const n = Math.min(24, shopNow[b * 4]), gap = Math.min(50, (W - 56) / Math.max(1, n - 1)); if (!art[b]) { art[b] = new Image(); art[b].src = dataUrl(buildingSvg(b)); }
    if (art[b].complete) for (let i = 0; i < n; i++) { const j = Math.abs(Math.sin(t * (3 + (i * 7 % 5) * .3) + i * 1.9)), sx = 8 + i * gap, sy = y + 24 + (i % 2) * 7 - j * 9; x.save(); x.translate(sx + 20, sy + 42); x.scale(1 + (1 - j) * .1, 1 - (1 - j) * .1); x.drawImage(art[b], -21, -42, 42, 42); x.restore(); const q = (t * 1.4 + i * .37) % 1; if (i % 3 === 0) { x.fillStyle = '#c8102e'; x.beginPath(); x.ellipse(sx + 20, sy + 40 + q * 22, 2.5, 4, 0, 0, 7); x.fill(); } }
    x.font = '900 14px Grandstander,sans-serif'; const label = `${shopNow[b * 4]} ${BUILDINGS[b][shopNow[b * 4] === 1 ? 0 : 1]}`; x.lineWidth = 5; x.strokeStyle = '#1d0b12'; x.lineJoin = 'round'; x.strokeText(label, 9, y + 18); x.fillStyle = '#fff'; x.fillText(label, 9, y + 18); });
  x.fillStyle = '#1d0b12'; own.forEach((_, r) => x.fillRect(0, r * H + H - 6, W, 6));
}

// ---------------------------------------------------------------- the heartbeat of it all
let last = 0, tickN = 0, uiT = 0, newsT = 0, started = false, idleSaid = 0;
function frame(now) {
  requestAnimationFrame(frame); let dt = (now - last) / 1000; last = now; if (!(dt > 0)) return; const real = dt; if (dt > 1) { catchUp(dt); dt = .016; } tickN++;
  core.tick(dt); audioEvents(); s = core.state();
  const o = Math.max(0, Math.min(1, Math.log10(Math.max(1, s.life)) / Math.log10(s.max))); stage.level = 55 + o * 235; if (stage.cw < 500) stage.level += 20;
  const G = stage.gary, idle = (now - lastTouch) / 1000; if (G.mood !== 'fever') G.mood = idle > 90 && s.heat === 0 ? 'sleep' : 'ok';
  const m = audio.mouth(), who = audio.now?.who; G.talk = who === 'r' ? m : 0; stage.goblin.talk = who === 'g' ? m : 0;
  for (let i = 0; i < 8; i++) fat[i] = Math.min(1, s.belly[i] / (s.raw * 480 + 1));
  if (started) stage.watch(real); stage.step(Math.min(dt, .05), { bpm: bpm() }); stage.draw({ wear: o * 1.7, zit: s.zit, zitHp: s.zitHp, belly: s.belly, fat }); drawEcg(dt);
  if (clotPos && !$('#clot').hidden) { const e = $('#clot').style, x = clotPos.x + Math.sin(now / 700 + clotPos.p) * 24, y = clotPos.y + Math.cos(now / 900 + clotPos.p) * 18; e.left = x + 'px'; e.top = y + 'px'; stage.clot = { x: x / stage.k, y: y / stage.k }; } else stage.clot = null;
  if (bubbleWho) placeBubble();
  if (tab === 'works' && now - worksT > 32) { worksT = now; drawWorks(now / 1000); }
  hud(); if (now - uiT > 200) { uiT = now; refresh(); } if (now - newsT > 11000) { newsT = now; headline(); }
  if (started) { if (idle > 120 && now - idleSaid > 300000) { idleSaid = now; audio.say(pick(['r_idle1', 'r_idle2', 'g_idle']), 1, 60); } if (idle > 600) secret('idle'); }
}
const fat = new Array(8).fill(0);
/** The tab was asleep. Short naps are simulated, long ones are paid at the away rate. */
function catchUp(secs) { if (secs < 90) { for (let i = 0; i < secs; i++) core.tick(1); return; } const got = core.away(secs); s = core.state(); welcomeBack(secs, got); }
function welcomeBack(secs, got) { if (got < 1) return; dialog(`<h2>You’re back!</h2><p>You were gone for ${time(secs)}. We kept squeezing.</p><p><strong>+${long(got)} drops</strong></p>${secs > s.awayCap ? `<p>${esc(meta.name)} dried up after ${time(s.awayCap)}. The Marrow can fix that.</p>` : ''}`, [['Mop it up', () => { audio.wake(); audio.say(Math.random() < .5 ? 'g_back' : 'r_back', 3, 5); }]]); }

let bubbleWho = null; function placeBubble() { const b = $('#bubble'), w = b.offsetWidth, h = b.offsetHeight, k = stage.k; let x, y; if (bubbleWho === 'g') { x = stage.gobX * k - w + 60; y = (1000 - stage.level - 250) * k - h; b.className = 'r'; } else if (innerWidth > 820) { x = (stage.gx - stage.gr * .75) * k - w; y = (stage.gy - stage.gr * .7) * k - h; b.className = 'r'; } else { x = (stage.gx + stage.gr * .5) * k; y = (stage.gy + stage.gr * .55) * k; b.className = 'r'; } b.style.left = Math.max(8, Math.min(stage.cw - w - 8, x)) + 'px'; b.style.top = Math.max(44, y) + 'px'; }

async function boot() {
  const mod = await compile(new URL('../wasm/hemogoblin.wasm', import.meta.url)); core = new Core(mod); UPGRADES = upgrades(core.kinds);
  const raw = store.get(KEY), old = raw && unpack(raw); let hurt = false; if (!(old && core.open(old))) { if (raw) { hurt = true; store.set(KEY + '.broken', raw); } core.open(null); }
  s = core.state(); audio = new Audio(new URL('../audio/', import.meta.url).href); for (const k of ['music', 'sfx', 'voice']) audio.vol[k] = meta[k];
  stage = new Stage($('#shaker'), core, { gw: .25, gr: 205, gy: 535, tall: { gy: 575, gr: 185 } }); if (!meta.shake) stage.calm = true; dye(); buildPanel();
  audio.onspeak = (who, text) => { bubbleWho = who; const b = $('#bubble'); stage.goblin.want = who === 'g' ? 1 : 0; b.hidden = !who; if (who) { b.firstChild.textContent = text.replaceAll('Gary', meta.name); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; placeBubble(); } };
  stage.onbeat = () => audio.thump(.35 + s.heat * .5); let plopT = 0; stage.onplop = n => { const t = performance.now(); if (t - plopT > 110) { plopT = t; audio.sfx('drip', { vol: Math.min(.5, .06 + n * .03), jitter: .35 }); } };
  bindPoking(); $('#clot').onclick = () => { audio.wake(); core.grab(); audioEvents(); }; $('#plug').onclick = askDrain; $('#news').onclick = () => { headline(); newsT = performance.now(); secret('news'); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); audio.ctx?.suspend(); } else audio.ctx?.resume(); });
  document.addEventListener('pointerdown', e => { if (tipFor && !e.target.closest('.up,.tro,.node,.shop')) hideTip(); }); page.shop.addEventListener('scroll', hideTip, { passive: true }); page.trophies.addEventListener('scroll', hideTip, { passive: true });
  $('#pulse').title = 'Poke faster to raise his pulse. Fill the bar for an Arterial Spray.';
  headline(); show('shop'); last = performance.now(); requestAnimationFrame(frame);
  await Promise.race([stage.ready, new Promise(r => setTimeout(r, 9000))]);
  const go = $('#start'); go.disabled = false; go.textContent = old ? 'Keep bleeding' : 'Start bleeding';
  go.onclick = () => { if (started) return; started = true; audio.wake(); audio.music('main'); $('#title').classList.add('off'); $('#gary').focus({ preventScroll: true }); setTimeout(() => $('#title').hidden = true, 1000); lastTouch = performance.now();
    if (hurt) dialog('<h2>Clotted save</h2><p>Your save couldn’t be read, so this is a fresh game. The damaged one is kept in this browser as “hemogoblin.save.broken”.</p>');
    else if (old) { const secs = (Date.now() - meta.t) / 1000; if (secs > 60) welcomeBack(secs, core.away(secs)); s = core.state(); } else { setTimeout(() => audio.say('r_welcome', 3, 0), 900); setTimeout(() => audio.say('g_welcome', 4, 0), 4600); }
    const h = new Date().getHours(); if (h === 3) secret('night'); if (standalone()) secret('install'); };
  if (new URLSearchParams(location.search).has('go')) go.click();
  if (location.hostname === '127.0.0.1') window.hg = { core, stage, audio, handle, refresh, show, get s() { return s; } };
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(() => {});
}
boot().catch(e => { console.error(e); const b = $('#start'); b.textContent = 'Gary flatlined'; $('#title small').textContent = `The game couldn’t start (${e.message}). Reload the page, and if it keeps happening try a current version of Chrome, Edge, Firefox or Safari.`; });
