// The display and the menus in the real page, all in one started game: node tests/hud.mjs <base url> <outDir> [quality] [all|foot|ride] [pictures]
// `foot` and `ride` are its two halves, for a computer on which the whole takes too long; pictures: names such as 3pause,4ride, or `every`
// Draws nothing except for the pictures, so it also passes on a slow computer.
import { createRequire } from 'node:module'; const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'low', part = 'all', pics = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 320, height: 180 } }), p = await c.newPage(), errs = [];
p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
const t0 = Date.now(), check = (n, ok, more = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, more); if (!ok) process.exitCode = 1; };
const on = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms), until = (f, ms = 20000) => p.waitForFunction(f, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
const ready = async () => { await p.waitForFunction(() => window.__game?.ui?.screen === 'title', null, { timeout: 200000 }); await on(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; }); };
const size = async (w, h) => { await p.setViewportSize({ width: w, height: h }); await wait(400); };
const shot = async n => { if (pics !== 'every' && !pics.split(',').includes(n)) return; await on(() => new Promise(r => { const e = __game.parts.env; let k = 0; e.render = d => { e.__draw(d); if (++k > 1) { e.render = () => {}; r(); } }; })); await p.screenshot({ path: `${out}/hud-${n}.png`, timeout: 60000 }); };
const text = s => on(s => { const e = document.querySelector(s); return !e || e.closest('[hidden]') || +getComputedStyle(e).opacity < 0.05 || getComputedStyle(e).display === 'none' ? '' : e.innerText.replace(/\s+/g, ' ').trim(); }, s);
/** Parts that touch each other, reach over the edge, or are too small for a thumb. */
const clash = () => on(() => {
  const see = e => { const r = e?.getBoundingClientRect(), s = e && getComputedStyle(e); return e && r.width && r.height && s.visibility !== 'hidden' && +s.opacity > 0.05 && !e.closest('[hidden]') ? r : null; };
  const R = ['.mini', '.todo', '.purse', '.hud-row', '.prompt', '.face', '.drive-exit', '.t-gas', '.t-brake', '.t-horn', '.t-use', '.t-jump', '.area.on', '.subs', '.hints'].map(n => [n, see(document.querySelector(n))]).filter(x => x[1]), o = [];
  for (const [n, r] of R) { if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) o.push(`${n} over the edge`); if (/t-|exit/.test(n) && document.querySelector('.is-touch') && Math.min(r.width, r.height) < 43) o.push(`${n} small`); }
  for (let i = 0; i < R.length; i++) for (let k = i + 1; k < R.length; k++) { const r = R[i][1], s = R[k][1]; if (Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1 && Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1) o.push(`${R[i][0]} on ${R[k][0]}`); } return o.join(', ');
});

await p.addInitScript(q => { if (!localStorage.getItem('bennang-settings-v1')) localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q, volume: 0 })); }, q);
await p.goto(base + '?debug&lang=vi', { waitUntil: 'commit' }); await ready(); check('the menu stands', true);
await size(1280, 720); await shot('1title'); check('the first line starts the game', (await text('#ui .title button')) === 'Chơi', await text('#ui .title button'));
await on(() => { __game.state.money = 49; }); await p.locator('#ui .title button').first().click({ force: true }); await until(() => __game.ui.screen === 'play'); await wait(900);
check('what one has is not shown as a gain', !(await on(() => document.querySelector('.delta').classList.contains('on'))) && /24\.500/.test(await text('.purse')), await text('.purse'));
check('one task and the first vehicle to save for', /Nhận gói hàng/.test(await text('.todo')) && /Mua xe .+24\.500 ₫ \/ /.test(await text('.aim')), await text('.todo'));

if (part !== 'ride') { // on foot, a parcel
const z = await on(() => { const g = __game; g.player.place(6.4, -80.6, -0.4); g.player.yaw = Math.atan2(6.4 - 8.6, -80.6 + 85.6); return g.player.pos.z; }); await p.keyboard.down('w'); check('walks', await until(() => __game.player.pos.z < -81.2)); await until(() => document.body.dataset.prompt === 'parcel'); await p.keyboard.up('w'); await wait(300);
check('the desk offers a parcel', /gói hàng/.test(await text('.prompt')), `${await text('.prompt')} from ${z}`); await shot('2walk'); check('nothing touches on foot', !(await clash()), await clash());
await size(800, 450); // keys wait for the window to be painted, which is slow without a graphics card
await p.keyboard.press('e'); check('parcel in the arms', await until(() => __game.jobs.carry)); await wait(700); check('the task names the door, the wish steps aside', /Giao tới/.test(await text('.todo h2')) && !(await text('.aim')), await text('.todo'));
await on(() => { const e = document.querySelector('.delta'); window.__gain = ''; new MutationObserver(() => { window.__gain ||= e.textContent; }).observe(e, { childList: true, characterData: true, subtree: true }); }); // it is gone again after a moment, too short for a slow computer to be looked at
await on(() => { const g = __game, r = g.town().rows[0]; g.player.place(r.x, r.z, 0); }); await until(() => document.body.dataset.prompt === 'door', 8000); await p.keyboard.press('e'); check('delivered', await until(() => !__game.jobs.carry && __game.state.money > 49, 9000)); await wait(600);
check('the pay shows as a gain', await until(() => /^\+\d/.test(window.__gain), 6000), await on(() => window.__gain)); await wait(400); check('and the wish counts on', !/24\.500/.test(await text('.aim')) && !!(await text('.aim')), await text('.aim'));

// keys, pause, wardrobe
await p.keyboard.press('Tab'); check('Tab lists the keys', await until(() => /Phanh/.test([...document.querySelectorAll('.keys')].filter(e => !e.hidden).map(e => e.textContent).join()), 6000)); await p.keyboard.press('Tab');
await on(() => __game.ui.show('pause')); await wait(400); check('the pause menu lists the controls', /Đi bộ.+Lái xe/.test(await text('.by-keys')) && !(await text('.by-touch'))); await size(1280, 720); await shot('3pause'); await size(800, 450);
await on(() => document.querySelectorAll('.pause-body button')[1].click()); check('the wardrobe opens from it', await until(() => __game.ui.screen === 'closet', 6000), await on(() => __game.ui.screen)); await on(() => document.querySelector('.closet .x').click()); check('and closes', await until(() => __game.ui.screen !== 'closet', 6000));
await on(() => { if (__game.ui.screen !== 'play') __game.resume(); }); await until(() => __game.ui.screen === 'play', 5000);
}

if (part !== 'foot') { // riding, a guest
await on(() => { const g = __game, G = g.state.garage; G.owned.push({ id: 'vario160', paint: 'do' }); G.out = { id: 'vario160', x: 0, z: -73.6, yaw: -Math.PI / 2 }; g.ride.sync(G); g.player.place(0, -75, 0); g.ride.enter(0, -75); }); check('on the bike', await until(() => __game.ride.riding)); await wait(700);
check('a vehicle of one\'s own ends the wish', !(await text('.aim')));
check('somebody calls', await until(() => __game.fares.phase === 'calls', 30000)); await on(() => { const g = __game, s = g.fares.goal, f = [-Math.sin(s.yaw), -Math.cos(s.yaw)], d = g.ride.drive; d.place(s.x + f[0] * 2.1, s.z + f[1] * 2.1, s.yaw + Math.PI / 2); g.player.yaw = d.yaw + 0.5; g.player.pitch = -0.12; });
check('seated behind', await until(() => __game.fares.phase === 'rides', 25000)); await wait(500); check('the task says where to', /Đưa khách tới/.test(await text('.todo h2')), await text('.todo'));
await on(() => { const d = __game.ride.drive; d.place(-10, -73.4, -Math.PI / 2); d.v = 9; __game.player.yaw = d.yaw + 0.15; }); await wait(250); check('the speed shows', +(await text('.kph b')) > 5, await text('.kph')); await shot('4ride'); check('nothing touches while riding', !(await clash()), await clash());

// the same with thumbs
await on(() => { const e = n => new PointerEvent(n, { pointerType: 'touch', pointerId: 7, clientX: innerWidth - 40, clientY: innerHeight / 2, bubbles: true, cancelable: true }), v = document.getElementById('view') ?? document.querySelector('canvas'); v.dispatchEvent(e('pointerdown')); v.dispatchEvent(e('pointerup')); }); check('a finger on the screen shows the thumb controls', await until(() => document.querySelector('.cc').classList.contains('is-touch'), 6000));
for (const [w, h] of [[844, 390], [667, 375], [568, 320], [390, 844], [320, 568]]) { await size(w, h); await on(() => { __game.ride.drive.v = 8; }); const x = await clash(); check(`riding at ${w}x${h}`, !x, x); if (w === 844 || w === 390) await shot(`5ride-${w}`); }
await on(() => __game.ui.show('pause')); await wait(400); check('fingers instead of keys', /Kéo bên trái/.test(await text('.by-touch')) && !(await text('.by-keys'))); await on(() => __game.resume()); await until(() => __game.ui.screen === 'play', 5000);
await on(() => { const g = __game; g.ride.drive.v = 0; g.leaveVehicle(); }); await until(() => !__game.ride.busy, 15000); await on(() => { const g = __game; g.state.garage.owned.length = 1; g.state.garage.out = null; g.ride.sync(g.state.garage); g.player.place(7.4, -83.2, -0.4); g.player.yaw = -0.45; }); await until(() => document.body.dataset.prompt === 'parcel', 8000);
for (const [w, h] of [[390, 844], [320, 568], [568, 320], [844, 390]]) { await size(w, h); const x = await clash(); check(`on foot at ${w}x${h}`, !x, x); if (w === 844 || w === 390) await shot(`6walk-${w}`); }
check('a tap on the task offers fishing or starfish', await on(() => { const n = document.querySelector('.todo h2'), was = n.textContent; document.querySelector('.pick').click(); return new Promise(r => setTimeout(() => r(n.textContent !== was), 900)); }), await text('.todo'));
}
console.log('console problems:', errs.length); for (const e of errs.slice(0, 6)) console.log('  ', e); if (errs.length) process.exitCode = 1; await b.close();
