// node shot.mjs <url> <out.png> [w] [h] [waitMs] : screenshot a page, printing console errors.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [url, out, w = 1280, h = 720, wait = 500] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 600)); });
p.on('pageerror', e => console.log('pageerror', e.message));
await p.goto(url);
await p.waitForFunction(() => window.__ready === true, null, { timeout: 180000 }).catch(() => console.log('never became ready'));
await p.waitForTimeout(+wait);
await p.screenshot({ path: out, timeout: 120000 });
await b.close();
