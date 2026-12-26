// node dev/patrol.mjs <out prefix> '<shots json>'   (needs vite; PORT, Q=high|medium|low)
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/')('playwright'), [out, list] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
p.on('console', m => { if (/error|warning/.test(m.type()) && !/GPU stall|GL Driver/.test(m.text())) console.log(m.text().slice(0, 900)); }); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:${process.env.PORT ?? 5391}/dev/patrol.html?q=${process.env.Q ?? 'high'}`); await p.waitForFunction('window.__show', null, { timeout: 200000 }); p.setDefaultTimeout(200000);
for (const s of JSON.parse(list.startsWith('[') ? list : fs.readFileSync(list, 'utf8'))) { const d = await p.evaluate(o => window.__show(o), s); fs.writeFileSync(`${out}-${s.name}.png`, Buffer.from(d.split(',')[1], 'base64')); }
await b.close();
