// Motorbike taxi in the real page: node tests/taxi.mjs <base url> <outDir> [quality] [vehicle id] [w] [h] [touch]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'low', id = 'vario160', w = '960', h = '540', touch = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch });
await c.addInitScript(q => localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q, volume: 0 })), q);
const p = await c.newPage(), errs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|KHR_parallel/.test(m.text())) errs.push(m.text().slice(0, 300)); }); p.on('pageerror', e => errs.push(e.stack?.slice(0, 500)));
const t0 = Date.now(), check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, x); if (!ok) process.exitCode = 1; };
const on = (f, a) => p.evaluate(f, a), until = (f, ms = 15000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false), wait = ms => p.waitForTimeout(ms);
const shot = async n => { await on(() => new Promise(r => { const e = __game.parts.env; e.render = d => { e.__draw(d); e.render = () => {}; r(); }; })); await p.screenshot({ path: `${out}/taxi-${id}-${touch ? w + '-' : ''}${n}.png`, timeout: 60000 }); };
await p.goto(base + '?debug&lang=vi', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__game?.ui?.screen === 'title', null, { timeout: 100000 });
await on(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; }); await p.locator('#ui .title button').first().click({ force: true }); await wait(300);
await on(id => { const g = __game; g.state.money = 200000; g.buyVehicle(id, Object.values(g.state.garage.owned).find(v => v.id === id)?.paint ?? ''); if (!g.state.garage.owned.some(v => v.id === id)) g.state.garage.owned.push({ id, paint: 'x' }); g.state.garage.out = { id, x: 0, z: -73.6, yaw: -Math.PI / 2 }; g.ride.sync(g.state.garage); g.player.place(0, -75, 0); g.ride.enter(0, -75); }, id);
check('on the bike', await until(() => __game.ride.riding)); const money = await on(() => __game.state.money);
check('somebody calls', await until(() => __game.fares.phase === 'calls')); await wait(400);
// put the bike at the kerb by somebody, along the road, and let it stand
const park = () => on(() => { const g = __game, s = g.fares.goal, f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], d = g.ride.drive; d.place(s.x + f[0] * 2.1, s.z + f[1] * 2.1, s.yaw + Math.PI / 2); g.player.yaw = d.yaw + 0.9; g.player.pitch = -0.12; });
await on(() => { const g = __game, s = g.fares.goal, f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], d = g.ride.drive; d.place(s.x + f[0] * 5.4, s.z + f[1] * 5.4, s.yaw + Math.PI); g.player.yaw = s.yaw + Math.PI; g.player.pitch = -0.1; }); await wait(900); await shot('1waves'); check('stands there waving', await on(() => { const a = __game.passenger.at, s = __game.fares.goal; return !!a && Math.hypot(a.x - s.x, a.z - s.z) < 0.1; }));
if (await on(() => __game.fares.phase === 'calls')) await park(); check('comes over', await until(() => __game.fares.phase === 'boards', 5000)); check('climbs on', await until(() => { const a = __game.passenger.at; return a && a.t > 0.4; }, 12000)); await shot('2climbs');
check('seated behind', await until(() => __game.fares.phase === 'rides', 9000)); const f = await on(() => ({ ...__game.fares.fare })); check('the card says where to', await on(() => { const e = document.querySelector('.todo'); return !e.hidden && e.textContent.includes(__game.fares.fare.pay); }), await on(() => document.querySelector('.todo').innerText.replace(/\n/g, ' | ')));
for (const [n, a] of [['3side', 1.45], ['4back', 0.45], ['5front', 2.5]]) { await on(a => { const g = __game; g.player.yaw = g.ride.drive.yaw + a; g.player.pitch = -0.1; }, a); await wait(250); await shot(n); }
if (!touch) { await on(() => { const g = __game; g.player.yaw = g.ride.drive.yaw; }); await p.keyboard.down('w'); await wait(2500); await shot('6rides'); check('rides along', await on(() => __game.ride.drive.v > 2 && __game.passenger.at.t === 1)); await p.keyboard.up('w'); }
await park(); check('arrives, is paid', await until(() => __game.state.town.fares === 1, 6000), await on(() => JSON.stringify(__game.fares.paid))); await wait(900); await shot('7off');
check('the coins are right', await on(m => __game.state.money === m + __game.fares.paid.pay, money)); check('free again', await until(() => __game.fares.phase === 'none', 9000)); await wait(1500); await shot('8bye');
check('and the next one calls', await until(() => __game.fares.phase === 'calls', 15000)); await park(); await until(() => __game.fares.phase === 'rides', 15000); await on(() => __game.leaveVehicle()); check('getting off loses the fare', await until(() => __game.fares.phase === 'none' && !__game.ride.busy, 15000)); check('nothing paid', await on(() => __game.state.town.fares === 1)); await wait(300); await shot('9lost');
console.log('console problems:', errs.length); for (const e of errs.slice(0, 6)) console.log('  ', e); if (errs.length) process.exitCode = 1; await b.close();
