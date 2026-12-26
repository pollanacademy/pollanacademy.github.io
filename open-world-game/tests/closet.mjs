// Wardrobe, gestures and benches in the real page: node tests/closet.mjs <base url> <outDir> [quality] [w] [h] [touch]; '-' for <outDir> takes no pictures, which is much faster without a graphics card
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, q = 'low', w = '960', h = '540', touch = ''] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: +w, height: +h }, hasTouch: !!touch, isMobile: !!touch });
await c.addInitScript(q => { if (!localStorage.getItem('bennang-settings-v1')) localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: q, volume: 0 })); }, q);
const p = await c.newPage(), errs = [], name = touch ? `${w}x${h}` : 'pc';
p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/ReadPixels|KHR_parallel/.test(m.text())) errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
p.on('pageerror', e => errs.push('pageerror: ' + e.stack?.slice(0, 500)));
const t0 = Date.now(), check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, x); if (!ok) process.exitCode = 1; };
const ready = () => p.waitForFunction(() => window.__game?.player && window.__game.ui.screen === 'title', null, { timeout: 250000 });
const noDraw = () => p.evaluate(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; });
const shot = async n => { if (out === '-') return; await p.evaluate(() => new Promise(r => { const e = __game.parts.env; e.render = d => { e.__draw(d); e.render = () => {}; r(); }; })); await p.screenshot({ path: `${out}/closet-${name}-${n}.png`, timeout: 60000 }); };
const until = (f, ms = 15000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false), on = (f, a) => p.evaluate(f, a), wait = ms => p.waitForTimeout(ms);
const tap = async sel => { const l = p.locator(sel).first(); if (touch) await l.tap({ force: true }); else await l.click({ force: true }); };
await p.goto(base + '?debug&lang=vi', { waitUntil: 'commit' }); await ready(); await noDraw(); await tap('#ui .title button'); await wait(300);
await on(() => { const g = __game; g.state.money = 18000; g.player.place(0, -76, 0); });
if (touch) { await on(() => __game.ui.show('pause')); await p.locator('.pause-body button').nth(1).tap(); } else await p.keyboard.press('c');
check('the wardrobe opens', await until(() => __game.ui.screen === 'closet', 15000)); await wait(500); await shot('1open');
const pick = async (tab, n) => { await p.locator(`.closet-tabs input[value="${tab}"]`).evaluate(e => e.click()); await p.locator('.closet-items input').nth(n).evaluate(e => e.click()); await wait(200); };
const st = () => on(() => ({ money: __game.state.money, look: { ...__game.state.wardrobe.look }, on: { ...__game.body.look } }));
await pick('top', 6); let s = await st(); check('something not owned is only tried on', s.on.top === 'aodai' && s.look.top === 'tee' && s.money === 18000, JSON.stringify([s.on.top, s.look.top, s.money])); await shot('2try');
await tap('.closet .lot-main'); await wait(300); s = await st(); check('buying pays once and puts it on', s.look.top === 'aodai' && s.on.top === 'aodai' && s.money === 15000, JSON.stringify([s.look.top, s.money]));
await pick('hat', 1); await tap('.closet .lot-main'); await wait(200); s = await st(); check('a hat as well', s.look.hat === 'nonla' && s.money === 14880); await on(() => { __game.state.money = 1000; });
await pick('bag', 1); await tap('.closet .lot-main'); await wait(200); s = await st(); check('too dear: nothing happens', s.look.bag === 'none' && s.money === 1000); await shot('3dear');
await pick('body', 1); s = await st(); check('the other build', s.look.build === 'b' && s.on.build === 'b'); await shot('4body');
const inside = await on(() => { const r = document.querySelector('.closet .sheet').getBoundingClientRect(), m = document.querySelector('.closet .lot-main').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight + 1 && m.bottom <= innerHeight && m.height >= 40; }); check('the panel and its button fit the screen', inside);
await tap('.closet .x'); check('closes', await until(() => __game.ui.screen === 'play', 15000)); s = await st(); check('keeps what is worn', s.on.top === 'aodai' && s.on.hat === 'nonla');
const waved = until(() => __game.body.emote === 'wave', 60000); // asked for beforehand: on a slow computer the wave is over by the time the key comes back
if (touch) { await tap('.hud-book'); await wait(300); await tap('.ph-apps [data-app="moves"]'); await wait(200); await shot('5tray'); await tap('.pv button'); } else { await p.keyboard.press('g'); await wait(150); await shot('5tray'); await p.keyboard.press('1'); }
check('waves', await waved); await on(() => { __game.player.yaw += Math.PI; }); await wait(900); await shot('6wave'); check('and stops by itself', await until(() => __game.motion.emote === null, 15000));
await on(() => __game.emote('dance')); await until(() => __game.body.emote === 'dance', 3000); await wait(600); await shot('7dance');
if (!touch) { await p.keyboard.down('w'); check('walking ends it', await until(() => __game.motion.emote === null, 4000)); await p.keyboard.up('w'); }
await on(() => { const g = __game; g.motion.emote = null; g.player.place(8, -140.2 - 1.9, Math.PI); g.player.body = 0; }); // in front of a seafront bench
check('a bench offers a seat', await until(() => document.body.dataset.prompt === 'sit', 5000), await on(() => document.body.dataset.prompt));
if (touch) await p.locator('.t-use').dispatchEvent('pointerdown', { pointerId: 5, pointerType: 'touch', bubbles: true }); else await p.keyboard.press('e');
check('sits down', await until(() => __game.bench.t === 1, 12000)); await on(() => { __game.player.yaw = 2.6; __game.player.pitch = -0.08; }); await wait(300); await shot('8bench'); check('and may get up', await on(() => document.body.dataset.prompt === 'rise'));
await on(() => { __game.player.yaw = 0.5; }); await wait(300); await shot('9sea');
if (touch) await p.locator('.t-use').dispatchEvent('pointerdown', { pointerId: 5, pointerType: 'touch', bubbles: true }); else { await p.keyboard.down('d'); await wait(200); await p.keyboard.up('d'); }
check('stands up again', await until(() => !__game.bench.at, 12000));
await on(() => __game.save()); await p.reload({ waitUntil: 'commit' }); await ready(); s = await st(); check('clothes and money kept after reload', s.look.top === 'aodai' && s.look.hat === 'nonla' && s.look.build === 'b' && s.on.top === 'aodai' && s.money === 1000, JSON.stringify([s.look.top, s.money]));
console.log('console problems:', errs.length); for (const e of errs.slice(0, 8)) console.log('  ', e); if (errs.length) process.exitCode = 1; await b.close();
