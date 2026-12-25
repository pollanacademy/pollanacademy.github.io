// node dev/cover.mjs <outDir> <quality> <shots.json>   (needs `npx vite --port 5170`)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/')('playwright'), [out, q, file] = process.argv.slice(2), shots = JSON.parse(fs.readFileSync(file, 'utf8'));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.setDefaultTimeout(400000);
p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 600))); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
await p.goto(`http://localhost:5170/dev/cover.html?q=${q}`); await p.waitForFunction(() => window.__shoot);
for (const [n, s] of Object.entries(shots)) { const t = Date.now(), u = await p.evaluate(s => window.__shoot(s), s); fs.writeFileSync(`${out}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(n, Date.now() - t, 'ms'); }
await b.close();
