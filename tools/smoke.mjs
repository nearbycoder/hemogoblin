// Plays the real page in headless Chrome with real pointer events. No dependencies.
// usage: node tools/smoke.mjs [webDir] [outDir for screenshots]   PART=game or PART=site runs one half
import http from 'node:http'; import { readFile } from 'node:fs/promises'; import { writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { spawn } from 'node:child_process'; import { join, extname } from 'node:path'; import { tmpdir } from 'node:os';
const root = process.argv[2] ?? 'web', out = process.argv[3], T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const srv = http.createServer(async (q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; try { const b = await readFile(join(root, p)); r.writeHead(200, { 'content-type': T[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1');
await new Promise(y => srv.once('listening', y)); const base = `http://127.0.0.1:${srv.address().port}`, dir = mkdtempSync(join(tmpdir(), 'hg-smoke-'));
const chrome = spawn(process.env.CHROME ?? 'google-chrome-stable', ['--headless=new', '--disable-extensions', '--no-first-run', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required', '--mute-audio', '--remote-debugging-port=0', `--user-data-dir=${dir}`, ...(process.env.CI ? ['--no-sandbox'] : []), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((y, n) => { let s = ''; chrome.stderr.on('data', d => { s += d; const m = /listening on (ws:\S+)/.exec(s); if (m) y(m[1]); }); chrome.once('exit', () => n(new Error('Chrome quit: ' + s))); });
const ws = new WebSocket(wsUrl); await new Promise(y => ws.onopen = y); let id = 0; const wait = new Map(), bad = []; let sess;
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w[1](new Error(m.error.message)) : w[0](m.result); } else if (m.method === 'Runtime.exceptionThrown') bad.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') bad.push(m.params.args.map(a => a.value ?? a.description).join(' ')); else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) bad.push(m.params.response.status + ' ' + m.params.response.url); };
const cmd = (method, params = {}, s = sess) => new Promise((y, n) => { wait.set(++id, [y, n]); ws.send(JSON.stringify({ id, method, params, sessionId: s })); });
const sleep = ms => new Promise(y => setTimeout(y, ms)), ev = async x => { const r = await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'eval failed'); return r.result.value; };
const until = async (x, what, ms = 15000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(60)) if (await ev(x)) return; throw new Error('Timed out waiting for ' + what); };
const click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
const clickOn = async q => { const [x, y] = await ev(`(()=>{const e=document.querySelector(${JSON.stringify(q)});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()`); await click(x, y); };
const size = (width, height, mobile = false) => cmd('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
const shot = async (n, type = 'png') => { if (out) writeFileSync(join(out, n), Buffer.from((await cmd('Page.captureScreenshot', { format: type, ...(type === 'jpeg' ? { quality: 86 } : {}) })).data, 'base64')); };
const ok = (c, what) => { if (!c) throw new Error('Failed: ' + what); console.log('ok', what); };
let fail = 0;
try {
  const { targetId } = await cmd('Target.createTarget', { url: 'about:blank' }, undefined); sess = (await cmd('Target.attachToTarget', { targetId, flatten: true }, undefined)).sessionId;
  for (const d of ['Page', 'Runtime', 'Network']) await cmd(d + '.enable'); await size(1280, 760);
  if (process.env.PART !== 'site') {
  await cmd('Page.navigate', { url: base + '/play/' }); await until('!!window.hg && !document.querySelector("#start").disabled', 'the game to load'); await shot('title.png');
  await clickOn('#start'); await until('document.querySelector("#title").hidden', 'the title to slide off'); ok(await ev('hg.audio.ctx?.state==="running"'), 'sound starts on the first click');
  console.log('   3D at', await ev(`new Promise(y=>{let n=0,t=performance.now();const f=()=>++n>5?y((5000/(performance.now()-t)).toFixed(1)):requestAnimationFrame(f);f()})`), 'frames a second'); await until('hg.stage.pace<.09', 'a playable frame rate, in 3D or flat', 60000); ok(true, 'it runs smoothly ' + await ev('hg.stage.gl?"in 3D":"in 2D, since there is no GPU here"'));
  const gary = await ev('[hg.stage.gx*hg.stage.k, (hg.stage.gy+60)*hg.stage.k]'); for (let i = 0; i < 200 && (i < 40 || i % 10 || await ev('hg.s.clicks<30')); i++) { await click(gary[0] + (i % 7 - 3) * 14, gary[1] + (i % 5) * 9); await sleep(45); }
  await until('hg.s.clicks>=30 && hg.s.life>=30', 'the clicks to count'); ok(true, 'clicks bleed Gary'); await shot('poke.png');
  await until('hg.s.bank>=15', 'enough for a syringe'); await clickOn('#shop-0'); ok(await ev('hg.core.shop(1)[0]===1 && hg.s.rate>0'), 'a syringe can be bought and it bleeds');
  await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space' }); // must not explode, whatever has focus
  for (const t of ['works', 'marrow', 'trophies', 'settings', 'shop']) { await clickOn('#tab-' + t); await sleep(120); ok(await ev(`!document.querySelector('#page-${t}').hidden`), `the ${t} tab opens`); }
  // A rich save goes in through the same door players use.
  const life = await ev('hg.s.life'); await ev('window.dispatchEvent(new Event("pagehide"))'); await cmd('Page.reload'); await until('!!window.hg && !document.querySelector("#start").disabled', 'the reload'); ok(await ev(`hg.s.life>=${life}`), 'progress survives a reload');
  await clickOn('#start'); await until('document.querySelector("#title").hidden', 'the title to go'); await until('hg.stage.pace<.09', 'a playable frame rate again', 60000);
  await ev(`(()=>{const s=hg.core.save();s[3]=s[4]=1e18;s[5]=1e19;for(let i=0;i<9;i++)s[20+i]=40;for(let i=0;i<5;i++)s[472+i]=1e14;hg.core.open(s)})()`); await sleep(300);
  await ev('hg.handle(2,0,0)'); await sleep(100); ok(await ev('!document.querySelector("#clot").hidden'), 'a golden clot floats in');
  const leeches = await ev('hg.s.belly.filter(b=>b>=0).length'); const L = await ev(`import('${base}/js/gary.js').then(({Gary})=>{const [u,v,a]=Gary.leechAt(hg.s.belly.findIndex(b=>b>=0)),[x,y]=hg.stage.fromBody(u+Math.cos(a)*.32,v+Math.sin(a)*.32);return[x*hg.stage.k,y*hg.stage.k]})`); await click(...L); await until(`hg.s.belly.filter(b=>b>=0).length<${leeches}`, 'the leech to pop'); ok(true, 'a leech pops when poked'); await shot('leech.png');
  await until('!document.querySelector("#plug").hidden', 'the plug'); await clickOn('#plug'); await sleep(200); await ev(`[...document.querySelectorAll('#dlg .go')].at(-1).click()`); await until('hg.s.drains===1', 'the drain', 9000); ok(await ev('hg.s.iron>0 && hg.core.shop(1)[0]===0'), 'pulling the plug trades everything for iron'); await until('document.querySelector("#flood").hidden', 'the flood to drain', 9000);
  await clickOn('#node-0'); await sleep(200); ok(await ev('hg.core.flags()[222+182]===2'), 'marrow can be grafted');
  await size(390, 844, true); await sleep(700); await clickOn('#tab-shop'); await sleep(200); ok(await ev('document.documentElement.scrollWidth<=390'), 'nothing hangs off the side of a phone'); await shot('phone.png');
  }
  if (process.env.PART !== 'game') {
  await size(1280, 760); await cmd('Page.navigate', { url: base + '/' }); await until('!!window.site', 'the front page'); const g = await ev('[site.stage.gx*site.stage.k, site.stage.gy*site.stage.k]'); for (let i = 0; i < 9; i++) { await click(...g); await sleep(40); } ok(/Pokes: 9/.test(await ev('document.querySelector("#count").textContent')), 'the front-page Gary can be poked'); await shot('site.png');
  await size(390, 844, true); await sleep(500); ok(await ev('document.documentElement.scrollWidth<=390'), 'the front page fits a phone' + await ev(`[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>391&&!e.closest('pre')).slice(0,4).map(e=>' <'+e.tagName+'.'+e.className+'#'+e.id+' '+Math.round(e.getBoundingClientRect().right)+'>').join('')`)); await shot('site-phone.png');
  }
  const favicon = bad.filter(b => !/favicon/.test(b)); ok(!favicon.length, 'no errors in the console' + (favicon.length ? ':\n' + favicon.join('\n') : ''));
} catch (e) { fail = 1; console.error(e.message); if (bad.length) console.error(bad.join('\n')); await shot('failed.png').catch(() => {}); }
ws.close(); chrome.kill(); srv.close(); await new Promise(y => chrome.once('exit', y)); rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); process.exit(fail);
