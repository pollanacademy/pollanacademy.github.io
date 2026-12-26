// Two browsers, two made-up accounts, one room, against the stand-in server: node tests/friends.mjs <base url, as for account.mjs> <outDir>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const t0 = Date.now(), errs = [], check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, ok ? '' : x); if (!ok) process.exitCode = 1; };
async function player(who, name) {
  const c = await b.newContext({ viewport: { width: 640, height: 360 } }); await c.addInitScript(() => localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: 'low', volume: 0 })));
  c.setDefaultTimeout(60000); const p = await c.newPage(); p.on('pageerror', e => errs.push(who + ' ' + e.stack?.slice(0, 400)));
  const until = (f, a = null, ms = 60000) => p.waitForFunction(f, a, { timeout: ms, polling: 200 }).then(() => true, () => false), on = (f, a) => p.evaluate(f, a);
  const ready = async () => { const ok = await until(() => window.__game?.ui.screen === 'title', null, 150000); if (ok) await on(() => { const e = __game.parts.env; e.__draw ??= e.render.bind(e); e.render = () => {}; }); return ok; };
  await p.goto(`${base}/?debug&lang=vi&account=${base}`, { waitUntil: 'commit' }); check(name + ': the game starts', await ready());
  await on(() => document.querySelector('.title [data-account]').click()); await p.fill('#acc-id', who); await p.fill('#acc-pw', 'matkhau-thu'); await p.keyboard.press('Enter');
  if (await until(() => document.querySelector('.acc:not([hidden]) .acc-page')?.dataset.view === 'name' || !document.querySelector('.acc:not([hidden])'), null, 40000) && await on(() => !!document.querySelector('.acc:not([hidden]) #acc-name'))) { await p.fill('#acc-name', name); await p.keyboard.press('Enter'); }
  check(name + ': logged in', await until(() => !document.querySelector('.acc:not([hidden])'), null, 40000), await on(() => document.querySelector('.acc:not([hidden]) .acc-page')?.innerText.slice(0, 200)));
  await p.waitForTimeout(1500); check(name + ': the game is back with what is saved online', await ready()); // signing in may load the page again
  return { p, on, until };
}
const [an, binh] = await Promise.all([player('0900000001', 'An'), player('0900000005', 'Binh')]);
for (const o of [an, binh]) { await o.on(() => { if (__game.ui.screen === 'title') document.querySelector('#ui .title button').click(); }); check('playing', await o.until(() => __game.ui.screen === 'play' && !!__game.company)); }
// nobody plays alone: both are put together by themselves, in a room without a host or a code
for (const o of [an, binh]) check('goes in with the others by itself', await o.until(() => __game.company.room.told?.mixed === true, null, 60000), await o.on(() => __game.company.room.why));
for (const o of [an, binh]) check('and meets the other one', await o.until(() => __game.company.room.mates.size === 1, null, 90000));
check('nobody is the host there', await an.on(() => !__game.company.room.told.host && !__game.company.room.told.code));
check('An opens a room', await an.on(() => __game.company.room.open()), await an.on(() => __game.company.room.why));
const code = await an.on(() => { const r = __game.company.room; return r.told?.code ?? r.told?.word ?? JSON.stringify(r.told); }); check('and gets a code', /^[0-9A-Z]{4,8}$/.test(code), code);
check('a wrong code opens nothing', !(await binh.on(() => __game.company.room.join('ZZZZZZ'))));
check('Binh joins with the code', await binh.on(c => __game.company.room.join(c), code), await binh.on(() => __game.company.room.why));
for (const o of [an, binh]) check('sees the other', await o.until(() => __game.company.room.mates.size === 1));
await an.on(() => __game.player.place(3, -95, 0)); await binh.on(() => __game.player.place(3, -91, 3.14));
for (const o of [an, binh]) check('the other one stands in the town', await o.until(() => { const f = [...__game.company.friends.list.values()][0]; return !!f && Math.hypot(f.pose.x - 3, f.pose.z + 93) < 4; }, null, 40000), await o.on(() => JSON.stringify([...__game.company.friends.list.values()].map(f => f.pose))));
await binh.on(() => __game.player.place(9, -91, 0)); check('An sees Binh walk away', await an.until(() => Math.abs([...__game.company.friends.list.values()][0]?.pose.x - 9) < 1.5, null, 40000));
await an.on(() => { const e = __game.parts.env; return new Promise(r => { __game.player.place(6, -84, Math.PI); __game.view.cut(); setTimeout(() => { e.render = d => { e.__draw(d); e.render = () => {}; r(); }; }, 1500); }); }); await an.p.screenshot({ path: `${out}/friends.png`, timeout: 60000 });
await binh.on(() => __game.company.room.leave()); check('Binh leaves, and is gone', await an.until(() => __game.company.room.mates.size === 0, null, 40000));
check('Binh is with the others again at once', await binh.until(() => __game.company.room.told?.mixed === true, null, 60000));
check('no errors', !errs.length, errs.join(' | ')); await b.close();
