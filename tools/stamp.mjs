// Writes the file list and a content hash into sw.js. usage: node tools/stamp.mjs DIR
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
const dir = process.argv[2]; if (!dir) throw new Error('usage: node tools/stamp.mjs DIR');
rmSync(join(dir, 'dev'), { recursive: true, force: true });
const walk = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [relative(dir, p)]; });
const files = walk(dir).filter(f => !/^(sw\.js|\.nojekyll)$|OFL|shot-|share/.test(f)).sort();
const h = createHash('sha256'); for (const f of files) h.update(f).update(readFileSync(join(dir, f)));
const v = h.digest('hex').slice(0, 12), list = files.map(f => f === 'index.html' ? './' : f.replace(/\/index\.html$/, '/'));
const sw = join(dir, 'sw.js'), src = readFileSync(sw, 'utf8'), out = src.replace(/const VERSION = .*;/, `const VERSION = '${v}', FILES = ${JSON.stringify(list)};`);
if (out === src) throw new Error('sw.js was already stamped or has changed shape');
writeFileSync(sw, out); console.log('stamped', v, files.length, 'files');
