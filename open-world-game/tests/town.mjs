// Walks the town in the real page: node tests/town.mjs <base url> <outDir> [quality] [w] [h]
// The gate stays shut, streets down to the beach, nothing in hand, no buttons to jump elsewhere, saving.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'low', w = '640', h = '360'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h } });
await c.addInitScript(q => { if (!localStorage.getItem('bennang-settings-v1')) localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q })); }, q);
const p = await c.newPage(), errs = [];
p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|KHR_parallel/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
p.on('pageerror', e => errs.push('pageerror: ' + e.stack?.slice(0, 500)));
const t0 = Date.now(), check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, x); if (!ok) process.exitCode = 1; };
const ready = () => p.waitForFunction(() => window.__game?.player && document.querySelector('button') && window.__game.ui.screen === 'title', null, { timeout: 250000 });
const noDraw = () => p.evaluate(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; });
const at = () => p.evaluate(() => ({ x: +__game.player.pos.x.toFixed(1), y: +__game.player.pos.y.toFixed(2), z: +__game.player.pos.z.toFixed(1), place: __game.place(), hud: document.querySelector('.area strong').textContent, tool: __game.ctx.camera.children.some(o => !o.isLight && !o.userData.town && o.visible), run: __game.tool.running }));
const shot = async n => { if (out === '-') return; await p.evaluate(() => new Promise(r => { const e = __game.parts.env; e.render = d => { e.__draw(d); e.render = () => {}; r(); }; })); await p.screenshot({ path: `${out}/town-${n}.png`, timeout: 60000 }); };
await p.goto(base + '?debug&lang=vi'); await ready(); await noDraw();
check('the garden is nowhere to be seen', !(await p.locator('#ui').innerText()).match(/vườn|cắt cỏ/i), await p.locator('#ui .title').innerText().then(t => t.replace(/\s+/g, ' ')));
await p.locator('#ui .title button').first().click(); await p.waitForTimeout(300);
await p.evaluate(() => __game.player.place(0, -62, 0)); await p.keyboard.down('w'); await p.evaluate(() => { __game.player.yaw = Math.PI; }); await p.waitForTimeout(2500); await p.keyboard.up('w'); let s = await at();
check('the gate is shut', s.z < -57 && s.place !== 'lane', JSON.stringify(s));
// follow the streets with the W key, steering toward each point
await p.evaluate(() => __game.player.place(0, -60, 0)); const way = [[0, -64], [0, -80], [5, -84], [5.5, -100], [0, -108], [0, -131], [14, -139], [14, -148]];
await p.keyboard.down('Shift'); await p.keyboard.down('w'); let ok = true, seen = new Set();
for (const [x, z] of way) { ok &&= await p.evaluate(([x, z]) => new Promise(r => { const g = __game, t = setInterval(() => { const q = g.player.pos, d = Math.hypot(x - q.x, z - q.z); g.player.yaw = Math.atan2(q.x - x, q.z - z); if (d < 0.9) { clearInterval(t); r(true); } }, 8); setTimeout(() => { clearInterval(t); r(false); }, 25000); }), [x, z]); const s = await at(); seen.add(s.place); if (!ok) { check('reach ' + [x, z], false, JSON.stringify(s)); break; } }
await p.keyboard.up('w'); await p.keyboard.up('Shift'); s = await at();
check('walk from the gate down to the sand', ok && s.place === 'beach' && s.y < -0.5, JSON.stringify(s) + ' via ' + [...seen]);
check('place name on screen', s.hud === 'Bãi biển'); check('no machine in hand', !s.tool);
await p.keyboard.press('f'); await p.waitForTimeout(250); check('no mowing in town', !(await at()).run); await p.keyboard.press('f');
await shot('1beach');
await p.evaluate(() => dispatchEvent(new CustomEvent('catco:pause'))); await p.waitForTimeout(400); for (const n of ['Vườn nhà', 'Thị trấn', 'Showroom xe', 'Bãi biển', 'Cầu tàu']) check('no button that takes one to: ' + n, await p.getByRole('button', { name: n, exact: true }).count() === 0); await shot('2pause');
await p.evaluate(() => __game.travel('town')); await p.waitForTimeout(400); s = await at(); check('back in the square', s.place === 'plaza', JSON.stringify(s)); await shot('3gate');
await p.reload(); await ready(); await noDraw(); s = await at(); check('position kept after reload', s.place === 'plaza', JSON.stringify(s));
console.log('console problems:', errs.length); for (const e of [...new Set(errs)].slice(0, 12)) console.log('  ', e); if (errs.length) process.exitCode = 1;
await b.close();
