// Films townspeople and traffic in the real page: node tests/folk.mjs <base url> <outDir> [quality] [w] [h]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'medium', w = '1280', h = '720'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h } });
await c.addInitScript(q => localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q, volume: 0 })), q);
const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.stack?.slice(0, 500))); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|KHR_parallel/.test(m.text())) errs.push(m.text().slice(0, 300)); });
const t0 = Date.now(), check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, x); if (!ok) process.exitCode = 1; };
await p.goto(base + '?debug&lang=vi'); await p.waitForFunction(() => window.__game?.player && __game.ui.screen === 'title', null, { timeout: 150000 }); console.log('loaded', ((Date.now() - t0) / 1000).toFixed(1) + 's');
await p.evaluate(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; });
await p.locator('#ui .title button').first().click(); await p.waitForTimeout(400);
const shot = async n => { const info = await p.evaluate(() => new Promise(r => { const g = __game, e = g.parts.env; e.render = d => { const i = g.ctx.renderer.info; i.autoReset = false; i.reset(); e.__draw(d); const o = { calls: i.render.calls, tris: i.render.triangles }; i.autoReset = true; e.render = () => {}; r(o); }; })); await p.screenshot({ path: `${out}/folk-${q}-${n}.png`, timeout: 60000 }); return info; };
const folk = () => p.evaluate(() => { const l = __game.life, w = l.crowd; return { people: w.count, cars: w.moving, seen: l.folk.filter(f => f.now).length, seenCars: l.cars.filter(c => c.model.root.visible).length }; });
const place = (x, z, yaw, pitch = -0.08) => p.evaluate(a => { const g = __game; g.player.place(a[0], a[1], a[2]); g.player.pitch = a[3]; }, [x, z, yaw, pitch]);
for (const [n, x, z, yaw] of [['plaza', 0, -46, 0], ['lanterns', 0, -88, 0], ['market', 20, -128, 1.2], ['seafront', -10, -150, -1.4], ['palmroad', 62, -90, 0]]) { await place(x, z, yaw); await p.waitForTimeout(1500); const i = await shot(n); console.log(' ', n, JSON.stringify(await folk()), JSON.stringify(i)); }
const f = await folk(); check('people are out and some are in view', f.people > 4 && f.cars > 0, JSON.stringify(f));
const m = await p.evaluate(async () => { const w = __game.life.crowd, a = w.people.slice(0, w.count).map(p => [p.x, p.z]); await new Promise(r => setTimeout(r, 4000)); return w.people.slice(0, w.count).filter((p, i) => Math.hypot(p.x - a[i][0], p.z - a[i][1]) > 0.3).length; }); check('they walk about', m >= 2, m + ' moved');
// stand next to somebody walking, to see one up close
await p.evaluate(() => { const w = __game.life.crowd, q = w.people.slice(0, w.count).find(p => p.mode !== 'sit' && Math.hypot(p.vx, p.vz) > 0.4) ?? w.people[0], g = __game; g.player.place(q.x + q.vx * 3 + 0.9, q.z + q.vz * 3 + 0.9, Math.atan2(q.vx, q.vz)); g.player.pitch = -0.05; }); await p.waitForTimeout(700); await shot('close');
check('no console problems', errs.length === 0, errs.slice(0, 3).join(' | ')); await b.close();
