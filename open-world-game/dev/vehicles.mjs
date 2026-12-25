// node dev/vehicles.mjs <out prefix> <shots.json>   (needs: npx vite --port 5170)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const [out, list] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.log(m.text().slice(0, 600)); }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT ?? 5171}/dev/vehicles.html?quality=${process.env.Q ?? 'high'}`); await p.waitForFunction('window.__show', null, { timeout: 90000 });
for (const s of JSON.parse(list.startsWith('[') ? list : fs.readFileSync(list, 'utf8'))) { const d = await p.evaluate(o => window.__show(o), s); fs.writeFileSync(`${out}-${s.name}.png`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close();
