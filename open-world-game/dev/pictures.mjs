// Draws the small pictures of the shop with the game itself, in the light of its showroom: node dev/pictures.mjs <base url>  ->  src/showroom/vehicles.webp and the list in sheet.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright'), at = f => new URL('../src/showroom/' + f, import.meta.url);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.addInitScript(() => localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: 'low', volume: 0 })));
await p.goto(process.argv[2] + '?debug&lang=vi', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__game?.player && __game.ui.screen === 'title', null, { timeout: 330000 }); p.setDefaultTimeout(200000);
await p.evaluate(() => { __game.parts.env.render = () => {}; }); await p.locator('#ui .title button').first().click(); await p.evaluate(() => __game.player.place(51.2, -111.9, Math.PI / 2)); await p.waitForFunction(() => __game.hall?.inside && !__game.hall.fading);
const { ids, url } = await p.evaluate(async () => {
  const [{ draw }, { COLS }, { onSale }, { READY }] = await Promise.all(['showroom/pictures', 'showroom/sheet', 'vehicles/garage', 'vehicles/catalog'].map(f => import(`/src/${f}.ts`))), ids = onSale(READY), W = 236, H = 116, c = document.createElement('canvas'); c.width = W * COLS; c.height = H * Math.ceil(ids.length / COLS); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  for (const [i, id] of ids.entries()) { const m = new Image(); m.src = draw(__game.ctx.renderer, __game.hall.hall.probe.texture, id, 2); await m.decode(); g.drawImage(m, (i % COLS) * W, Math.floor(i / COLS) * H, W, H); await new Promise(r => setTimeout(r)); }
  return { ids, url: c.toDataURL('image/webp', 0.88) };
});
writeFileSync(at('vehicles.webp'), Buffer.from(url.split(',')[1], 'base64')); writeFileSync(at('sheet.ts'), readFileSync(at('sheet.ts'), 'utf8').replace(/(SHEET: readonly VehicleId\[\] = )\[.*?\]/s, `$1[${ids.map(i => `'${i}'`).join(', ')}]`)); console.log(ids.length, 'pictures'); await b.close();
