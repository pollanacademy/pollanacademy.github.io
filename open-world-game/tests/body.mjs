// Films the player's own body in the real page: node tests/body.mjs <base url> <outDir> [quality] [w] [h]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'low', w = '960', h = '540'] = process.argv.slice(2), id = 'body', touch = '';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch });
await c.addInitScript(q => { if (!localStorage.getItem('bennang-settings-v1')) localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q, volume: 0 })); }, q);
const p = await c.newPage(), errs = [];
p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|KHR_parallel/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
p.on('pageerror', e => errs.push('pageerror: ' + e.stack?.slice(0, 500)));
const t0 = Date.now(), check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, x); if (!ok) process.exitCode = 1; };
const ready = () => p.waitForFunction(() => window.__game?.player && window.__game.ui.screen === 'title', null, { timeout: 100000 });
const noDraw = () => p.evaluate(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; });
const shot = async n => { await p.evaluate(() => new Promise(r => { const e = __game.parts.env; e.render = d => { e.__draw(d); e.render = () => {}; r(); }; })); await p.screenshot({ path: `${out}/drive-${id}-${n}.png`, timeout: 60000 }); };
const until = (f, ms = 15000, a) => p.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false), on = f => p.evaluate(f), wait = ms => p.waitForTimeout(ms);
const at = () => on(() => { const g = __game, d = g.ride.drive; return { state: g.ride.state, x: d && +d.x.toFixed(1), z: d && +d.z.toFixed(1), v: d && +d.v.toFixed(1), money: g.state.money, prompt: document.body.dataset.prompt ?? '' }; });
const hold = async (k, on) => { if (!touch) return on ? p.keyboard.down(k) : p.keyboard.up(k); const s = { w: '.t-gas', s: '.t-brake' }[k]; await p.locator(s).dispatchEvent(on ? 'pointerdown' : 'pointerup', { pointerId: 7, pointerType: 'touch', bubbles: true }); };
const use = () => touch ? p.locator('.t-use').dispatchEvent('pointerdown', { pointerId: 5, pointerType: 'touch', bubbles: true }) : p.keyboard.press('e');
await p.goto(base + '?debug&lang=vi'); await ready(); await noDraw();
await p.locator('#ui .title button').first().click(); await wait(300);
// camera placed by hand around the player: turn, height, distance
const film = async (n, a, y, d, up = 1, fov = 40) => { await p.evaluate(([a, y, d, up, fov]) => new Promise(r => { const g = __game, e = g.parts.env; e.render = dt => { const c = g.ctx.camera, o = g.body.root.getWorldPosition(c.position.clone()), k = [c.position.clone(), c.quaternion.clone(), c.fov], f = o.clone(); f.y += up; g.body.root.visible = true; const yaw = (g.ride.drive && g.ride.busy ? g.ride.drive.yaw : g.player.body) + a; c.position.set(o.x - Math.sin(yaw) * d, o.y + y, o.z - Math.cos(yaw) * d); c.fov = fov; c.updateProjectionMatrix(); c.lookAt(f); c.updateMatrixWorld(true); e.__draw(dt); c.position.copy(k[0]); c.quaternion.copy(k[1]); c.fov = k[2]; c.updateProjectionMatrix(); e.render = () => {}; r(); }; }), [a, y, d, up, fov]); await p.screenshot({ path: `${out}/body-${n}.png`, timeout: 60000 }); };
const body = () => on(() => { const g = __game, r = g.body.root; return { vis: r.visible, on: r.parent === g.ctx.scene ? 'scene' : 'vehicle', x: +r.position.x.toFixed(2), y: +r.position.y.toFixed(2), z: +r.position.z.toFixed(2), px: +g.player.pos.x.toFixed(2), pz: +g.player.pos.z.toFixed(2) }; });
await on(() => { const g = __game; g.player.place(62.5, -100, 0); }); await wait(600);
let s = await body(); check('the body stands where the player is', s.vis && s.on === 'scene' && Math.hypot(s.x - s.px, s.z - s.pz) < 0.05, JSON.stringify(s));
await shot('1stand'); await film('2face', 0.45, 1.5, 2.6, 0.95);
await p.keyboard.down('w'); await wait(900); await shot('3walk'); await film('4walk', 1.3, 1.3, 3, 0.9); await p.keyboard.down('Shift'); await wait(900); await film('5run', 1.2, 1.2, 3.2, 0.9); await p.keyboard.press('Space'); await until(() => __game.player.air !== null, 2000); await film('6jump', -1.2, 1.2, 3.6, 0.9); await p.keyboard.up('Shift'); await p.keyboard.up('w');
await until(() => __game.player.air === null, 4000); await on(() => { const g = __game; g.jobs.carry = { to: 0, pay: 50, tip: 20, left: 60, par: 60 }; }); await wait(900); await film('7parcel', 0.6, 1.5, 2.6, 0.95);
await p.keyboard.press('v'); await wait(400); s = await body(); check('first person hides the body and still shows the parcel', !s.vis && await on(() => { let v = false; __game.ctx.camera.traverse(o => { if (o.isMesh && o.visible && o.geometry.attributes.position.count > 200) v = true; }); return v; }), JSON.stringify(s)); await shot('8first'); await p.keyboard.press('v');
await on(() => { const g = __game; g.jobs.carry = null; g.player.place(34, -200, 0); }); await wait(1200); s = await body(); check('fishing rod in the hand on the pier', await on(() => { let v = false; __game.body.rodAt.traverse(o => { if (o.isMesh && o.visible) v = true; }); return v; }), JSON.stringify(s)); await film('9rod', 0.9, 1.6, 3.4, 1.2); await shot('9rodview');
for (const id of ['vario160', 'huracan']) {
  await on(id => 0); await p.evaluate(id => { const g = __game; g.state.money = 2e7; Object.assign(g.state.town, { runs: 1e4, fares: 1e4, fish: { crab: 1e4 } }); g.buyVehicle(id, id === 'huracan' ? 'inti' : 'xanh'); g.takeOutVehicle(id); g.resume(); const d = g.ride.drive; g.player.place(d.x + 1, d.z + 1.7, 0); }, id);
  await until(() => document.body.dataset.prompt === 'ride', 5000); await p.keyboard.press('e'); await until(() => __game.ride.state === 'on', 6000);
  for (const t of [0.25, 0.6]) { await until(t => __game.ride.seated >= t, 6000, t); await film(`${id}-on${t * 100}`, 2.2, 1.7, id === 'huracan' ? 5 : 3.6, 0.7); }
  check(id + ': seated, body rides along', await until(() => __game.ride.riding, 9000) && (await body()).on === 'vehicle'); await wait(500);
  if (id === 'huracan') { await film('car-side', 1.45, 1.35, 4.6, 0.8, 34); await film('car-front', 0.5, 1.3, 4.8, 0.7, 34); } else { await film('bike-side', 1.4, 1.3, 3.6, 0.85); await film('bike-front', 0.55, 1.5, 3.4, 0.9); await film('bike-rear', 2.6, 1.7, 3.6, 0.9); }
  await p.keyboard.down('w'); await wait(1500); await shot(id + '-drive'); await p.keyboard.up('w'); await p.keyboard.down('s'); await until(() => Math.abs(__game.ride.drive.v) < 0.4, 9000); await p.keyboard.up('s'); await p.keyboard.press('e'); await until(() => __game.ride.state === 'foot' || !__game.ride.busy, 9000); await wait(300); s = await body(); check(id + ': gets off onto their feet', s.on === 'scene' && Math.hypot(s.x - s.px, s.z - s.pz) < 0.05, JSON.stringify(s));
}
console.log('console problems:', errs.length); errs.slice(0, 5).forEach(e => console.log('  ', e)); await b.close();
