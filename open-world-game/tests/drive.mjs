// Plays the vehicle part in the real page: node tests/drive.mjs <base url> <outDir> [quality] [w] [h] [vehicle id] [touch]
import { createRequire } from 'node:module';
import { HALL, SPOTS } from '../src/showroom/floor.ts';
import { VEHICLES } from '../src/vehicles/garage.ts';
const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'low', w = '640', h = '360', id = 'huracan', touch = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch });
await c.addInitScript(q => { if (!localStorage.getItem('bennang-settings-v1')) localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q, volume: 0 })); }, q);
const p = await c.newPage(), errs = [];
p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|KHR_parallel/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
p.on('pageerror', e => errs.push('pageerror: ' + e.stack?.slice(0, 500)));
const t0 = Date.now(), check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, x); if (!ok) process.exitCode = 1; };
const ready = () => p.waitForFunction(() => window.__game?.player && window.__game.ui.screen === 'title', null, { timeout: 250000 });
const noDraw = () => p.evaluate(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; });
const shot = async n => { await p.evaluate(() => new Promise(r => { const e = __game.parts.env; e.render = d => { e.__draw(d); e.render = () => {}; r(); }; })); await p.screenshot({ path: `${out}/drive-${id}-${n}.png`, timeout: 170000 }); };
const until = (f, ms = 15000, a) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), on = f => p.evaluate(f), wait = ms => p.waitForTimeout(ms);
const at = () => on(() => { const g = __game, d = g.ride.drive; return { state: g.ride.state, x: d && +d.x.toFixed(1), z: d && +d.z.toFixed(1), v: d && +d.v.toFixed(1), money: g.state.money, prompt: document.body.dataset.prompt ?? '' }; });
const hold = async (k, on) => { if (!touch) return on ? p.keyboard.down(k) : p.keyboard.up(k); const s = { w: '.t-gas', s: '.t-brake' }[k]; await p.locator(s).dispatchEvent(on ? 'pointerdown' : 'pointerup', { pointerId: 7, pointerType: 'touch', bubbles: true }); };
const use = () => touch ? p.locator('.t-use').dispatchEvent('pointerdown', { pointerId: 5, pointerType: 'touch', bubbles: true }) : p.keyboard.press('e');
await p.goto(base + '?debug&lang=vi', { waitUntil: 'commit' }); await ready(); await noDraw();
await p.locator('#ui .title button').first().click(); await wait(300);
await on(() => { const g = __game, D = g.constructor; g.state.money = 2e7; Object.assign(g.state.town, { runs: 1e4, fares: 1e4, fish: { crab: 2e4 } }); g.player.place(54.6, -111.9, Math.PI / 2); });
await wait(1500); await on(() => __game.player.place(51.2, -111.9, Math.PI / 2)); check('walking in at the doors leads into the hall', await until(() => __game.hall?.inside && !__game.hall.fading, 60000)); await shot('0hall');
await p.evaluate(([x, z]) => __game.player.place(x, z, Math.PI), [HALL.x + SPOTS.dealer.x, HALL.z + SPOTS.dealer.z]); check('the dealer can be talked to', await until(() => document.body.dataset.prompt === 'dealer', 6000), JSON.stringify(await at())); await shot('1shop');
await use(); check('the dealer screen opens', await until(() => __game.ui.screen === 'dealer', 4000)); await wait(1500); await shot('2dealer');
const before = (await at()).money; check('buying takes the money once', await p.evaluate(([id, paint]) => { const g = __game, a = g.buyVehicle(id, paint), b = g.buyVehicle(id, paint); return a && !b; }, [id, VEHICLES[id].paints[0].id]) && (await at()).money < before, JSON.stringify(await at()));
check('taken out onto the forecourt', await p.evaluate(id => __game.takeOutVehicle(id), id)); await on(() => { __game.resume(); }); check('back outside with it', await until(() => !__game.hall.inside && !__game.hall.fading, 15000)); await on(() => { const d = __game.ride.drive; __game.player.place(d.x + 1, d.z + 1.7, 0); });
const offered = await until(() => document.body.dataset.prompt === 'ride', 5000); check('offers a ride', offered, JSON.stringify(await at())); if (!offered) { console.log('stopping: nothing after this can work'); await b.close(); process.exit(1); } await shot('3beside');
await use(); check('getting on', await until(() => ['on', 'ride'].includes(__game.ride.state), 20000)); await until(() => __game.ride.seated > 0.45); await shot('4mount'); check('seated', await until(() => __game.ride.riding, 9000));
await wait(400); await shot('5seated');
if (touch) {
  const r = await on(() => { const o = {}; for (const c of ['t-gas', 't-brake', 't-horn', 'drive', 'stick']) { const e = document.querySelector('.' + c), b = e?.getBoundingClientRect(); o[c] = !b ? null : c === 'stick' ? [b.x - 52, b.y - 52, b.x + 52, b.y + 52] : [b.x, b.y, b.right, b.bottom]; } return { o, w: innerWidth, h: innerHeight }; });
  const all = Object.entries(r.o), inside = all.every(([, b]) => b && b[0] >= 0 && b[1] >= 0 && b[2] <= r.w && b[3] <= r.h && b[2] - b[0] >= 44), apart = all.every(([, a], i) => all.slice(i + 1).every(([, b]) => a && b && (a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1])));
  check('pedals, horn, stick and exit are on screen and apart', inside && apart, inside && apart ? '' : JSON.stringify(r));
}
 await hold('w', 1); const moved = await until(() => __game.ride.drive.x > 63, 15000); await hold('w', 0); check('drives out of the gate', moved, JSON.stringify(await at()));
// along the side road, north to south, steering with the real controls
const turn = await p.evaluate(() => new Promise(r => { const g = __game, d = g.ride.drive; d.place(66.8, -118, Math.PI); g.view.cut(); g.player.yaw = Math.PI; r(true); })); await hold('w', 1); await until(() => __game.ride.drive.v > 6, 9000); await shot('6drive'); const v = (await at()).v; await hold('w', 0); check('picks up speed', turn && v > 5, String(v));
await hold('s', 1); check('brakes and then reverses', await until(() => __game.ride.drive.v < -0.4, 9000)); await hold('s', 0);
// back to the start of the road first: on a slow computer the car has already rolled to the wall at its end, and a car at a standstill cannot turn
if (!touch) { await on(() => { const g = __game; g.ride.drive.place(66.8, -118, Math.PI); g.view.cut(); }); await hold('w', 1); await until(() => __game.ride.drive.v > 2, 9000); await p.keyboard.down('d'); const y = await on(() => __game.ride.drive.yaw); let dy = 0; for (let i = 0; i < 40 && Math.abs(dy) <= 0.03; i++) { await wait(250); dy = (await on(() => __game.ride.drive.yaw)) - y; } await shot('7turn'); await p.keyboard.up('d'); await hold('w', 0); check('D turns right', dy < -0.03, dy.toFixed(2)); }
await p.evaluate(() => __game.leaveVehicle()); check('gets off', await until(() => __game.ride.state === 'foot', 12000), JSON.stringify(await at())); await wait(300); await shot('8parked');
if (!touch) { await on(() => { const q = __game.player, y = q.pos.y, j = q.jump.bind(q); globalThis.hops = 0; q.jump = () => { j(); hops++; }; globalThis.high = 0; const f = () => { high = Math.max(high, q.pos.y - y); requestAnimationFrame(f); }; f(); }); await p.keyboard.press(' '); check('jumps', await until(() => hops === 1 && high > 0.1 && __game.player.air === null, 15000), await on(() => high.toFixed(2))); await p.keyboard.press('v'); await wait(300); check('V changes the view', await on(() => __game.settings.view === 'first')); await p.keyboard.press('v'); }
const spot = await at(); await on(() => __game.save()); await p.reload({ waitUntil: 'commit' }); await ready(); await noDraw(); const s = await at(); check('vehicle, colour and money kept after reload', Math.hypot(s.x - spot.x, s.z - spot.z) < 0.5 && s.money === spot.money && await p.evaluate(id => __game.state.garage.owned.some(v => v.id === id) && __game.state.garage.out?.id === id, id), JSON.stringify(s));
console.log('console problems:', errs.length); for (const e of [...new Set(errs)].slice(0, 12)) console.log('  ', e); if (errs.length) process.exitCode = 1;
await b.close();
