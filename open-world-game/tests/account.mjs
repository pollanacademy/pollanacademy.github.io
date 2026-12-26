// The school account in the real page, against a stand-in server with made-up people (never the real one):
// node tests/account.mjs <base url, which also answers /auth/v1, /rest/v1 and /_> <outDir> [part of the name of the parts to run]
// On a busy machine SLOW=4 waits four times as long.
// The server knows 0900000001, 5 and 6 (approved) and 0900000003 (waiting), all with the password below, and starts with no saves.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, only = ''] = process.argv.slice(2), SLOW = +(process.env.SLOW ?? 1), PASS = 'matkhau-thu', GUEST = 'bennang-save-v1', id = i => `00000000-0000-4000-8000-00000000000${i}`;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const t0 = Date.now(), errs = [], check = (n, ok, x = '') => { console.log(((Date.now() - t0) / 1000).toFixed(1) + 's', ok ? 'PASS' : 'FAIL', n, ok ? '' : x); if (!ok) process.exitCode = 1; };
const ctl = async o => (await fetch(base + '/_', { method: 'POST', body: JSON.stringify(o) })).json(), sql = async s => (await ctl({ sql: s })).out;
const row = async i => JSON.parse((await sql(`select json_build_object('name', name, 'rev', rev, 'money', save #> '{s,money}') from public.pw_saves where user_id = '${id(i)}'`)) || 'null');
/** a browser of its own */
async function browser(put = {}) {
  const c = await b.newContext({ viewport: { width: 640, height: 360 } });
  await c.addInitScript(([put]) => { if (location.protocol === 'about:') return; if (localStorage.getItem('t')) return; localStorage.setItem('t', '1'); localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: 'low', volume: 0 })); for (const k in put) localStorage.setItem(k, put[k]); }, [put]);
  c.setDefaultTimeout(30000 * SLOW); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.stack?.slice(0, 400)));
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  const on = (f, a) => p.evaluate(f, a), until = (f, a = null, ms = 15000) => p.waitForFunction(f, a, { timeout: ms * SLOW, polling: 200 }).then(() => true, () => false);
  const o = {
    c, p, on, until,
    async ready() { const ok = await until(() => window.__game?.ui.screen === 'title', null, 70000); if (ok) await on(() => { const e = __game.parts.env; e.render = () => {}; }); return ok; },
    async load() { await p.goto(`${base}/?debug&lang=vi&account=${base}`, { waitUntil: 'commit' }); return o.ready(); },
    /** through a reload that the page does by itself */
    async again() { await until(() => !window.__game, null, 20000); return o.ready(); },
    text: () => on(() => document.querySelector('.acc:not([hidden]) .acc-page')?.innerText ?? ''), line: () => on(() => document.querySelector('.title [data-account]')?.textContent),
    view: v => until(v => document.querySelector('.acc:not([hidden]) .acc-page')?.dataset.view === v, v), gone: () => until(() => !document.querySelector('.acc:not([hidden])')),
    get: k => on(k => localStorage.getItem(k), k), money: () => on(() => __game.state.money),
    async login(who, pw = PASS) { await on(() => { if (!document.querySelector('.acc:not([hidden])')) document.querySelector('.title [data-account]').click(); }); await p.fill('#acc-id', who); await p.fill('#acc-pw', pw); await p.keyboard.press('Enter'); },
    shot: n => p.screenshot({ path: `${out}/account-${n}.png`, timeout: 60000 }).catch(() => {}),
  };
  return o;
}
/** a save as the game writes it */
const save = (money, runs = 3, more = {}) => JSON.stringify({ v: 1, s: { money, totalEarned: money + 400, town: { runs, fares: 0, happy: 0, fish: { crab: 2 }, stars: [] } }, mask: '', pos: [0, -76, 0], ...more });
const part = async (n, f) => { if (n.includes(only)) { console.log('--', n); await ctl({ mode: 'ok' }); try { await f(); } catch (e) { check(n, false, e.message.slice(0, 300)); } } };

/** what account 1 has online before a part begins */
const seed = money => sql(`insert into public.pw_saves (user_id, name, save, rev, earned, jobs, saved_at) values ('${id(1)}', 'Bống', '${save(money)}', 3, ${money + 400}, 5, now()) on conflict (user_id) do update set save = excluded.save, rev = pw_saves.rev + 1, earned = excluded.earned, room = 60000, jobs_room = 60`);

await part('1 moving in', async () => {
  const o = await browser({ [GUEST]: save(300) }); check('opens for a guest', await o.load()); check('the line says log in', await o.line() === 'Đăng nhập');
  check('a guest asks the server nothing', (await ctl({})).log.length === 0);
  await o.login('12345', 'x'); check('not a phone number', /10 số/.test(await o.text())); check('and nothing was sent', (await ctl({})).log.length === 0);
  await o.p.fill('#acc-id', ''); await o.p.focus('#acc-id'); await o.p.keyboard.type('wasde 0900 000 001'); check('game keys only type', await o.p.inputValue('#acc-id') === 'wasde 0900 000 001' && await o.on(() => __game.ui.screen) === 'title');
  await o.login('0900 000 005', 'sai-mat-khau'); check('wrong password', await o.until(() => /Sai số điện thoại/.test(document.querySelector('.acc-page')?.innerText)));
  await o.login('0900 000 005'); check('then the name', await o.view('name')); check('the field is empty', await o.p.inputValue('#acc-name') === '');
  await o.p.fill('#acc-name', 'stupid'); await o.p.keyboard.press('Enter'); check('a bad name is refused kindly', await o.until(() => /chưa dùng được/.test(document.querySelector('.acc-page')?.innerText)));
  await o.p.fill('#acc-name', 'Bống'); await o.p.keyboard.press('Enter'); check('a good one closes the panel', await o.gone()); check('the line shows it', await o.line() === 'Tài khoản: Bống');
  check('no reload, the game goes on', await o.money() === 300);
  check('the guest progress is moved aside', await o.until(k => localStorage.getItem(k) === '' && !!localStorage.getItem(k + ':guest-backup') && !localStorage.getItem(k + ':guest-claim'), GUEST));
  const r = await row(5); check('and is online', r?.name === 'Bống' && r.money === 300 && r.rev === 1, JSON.stringify(r));
  check('no phone number is kept by the game', !(await o.on(() => Object.keys(localStorage).filter(k => k.startsWith('bennang')).map(k => localStorage.getItem(k)).join())).includes('0900'));
  await o.c.close();
});
await part('2 another device', async () => {
  await seed(300); const { rev } = await row(1), o = await browser({ [GUEST]: save(55) }); await o.load(); await o.login('0900000001'); check('fetches the account game', await o.again()); check('the same money', await o.money() === 300, await o.money()); check('and name', await o.line() === 'Tài khoản: Bống');
  check('what the guest had stays with the guest', JSON.parse(await o.get(GUEST)).s.money === 55);
  await o.on(() => { __game.state.money += 50; __game.state.totalEarned += 50; __game.enter('town'); }); await o.until(() => __game.started); await o.on(() => __game.save());
  let r; for (let i = 0; i < 20 && (r = await row(1)).rev === rev; i++) await o.p.waitForTimeout(500); check('playing saves online', r.money === 350, JSON.stringify(r));
  await ctl({}); await o.on(() => { for (let i = 0; i < 5; i++) { __game.state.money++; __game.state.totalEarned++; __game.save(); } }); await o.p.waitForTimeout(2500); check('not more than once a minute', (await ctl({})).log.filter(x => /pw_save/.test(x)).length === 0);
  await o.on(() => { __game.state.garage.owned.push({ id: 'vario160', paint: 'do' }); __game.save(); }); await o.p.waitForTimeout(6500); r = await row(1); check('a vehicle is saved at once', r.rev === rev + 2 && r.money === 355, JSON.stringify(r));
  await o.on(() => { __game.state.money += 5; __game.state.totalEarned += 5; }); await o.p.goto('about:blank'); await new Promise(f => setTimeout(f, 1500)); r = await row(1); check('and when the page closes', r.money === 360 && r.rev === rev + 3, JSON.stringify(r));
  check('coming back asks nothing', await o.load() && await o.gone() && await o.money() === 360); await o.c.close();
});
const played = (money, rev) => ({ [`${GUEST}:${id(1)}`]: save(money), [`${GUEST}:${id(1)}:sync`]: JSON.stringify({ rev, dirty: true, at: Date.now() - 86400e3, name: 'Bống', asked: true }) });
await part('3 both changed, online wins', async () => {
  await seed(360); const { rev, money: was } = await row(1), o = await browser(played(777, rev - 1)); await o.load(); await o.login('0900000001');
  check('asks', await o.view('ask')); const t = await o.text(); check('shows both', /Cấp \d[\s\S]*388\.500[\s\S]*Cấp \d[\s\S]*180\.000/.test(t), t); await o.shot('ask'); check('nothing is overwritten meanwhile', (await row(1)).rev === rev);
  await o.p.locator('.acc-side').nth(1).click(); check('begins again', await o.again()); check('with the online game', await o.money() === was); check('the other one is kept aside', JSON.parse(await o.get(`${GUEST}:${id(1)}:old`)).s.money === 777); await o.c.close();
});
await part('4 both changed, this device wins', async () => {
  await seed(360); const { rev } = await row(1), o = await browser(played(888, rev - 1)); await o.load(); await o.login('0900000001'); await o.view('ask'); await o.p.locator('.acc-side').nth(0).click(); check('begins again', await o.again()); check('with this game', await o.money() === 888);
  let r; for (let i = 0; i < 20 && (r = await row(1)).money !== 888; i++) await o.p.waitForTimeout(500); check('which is online now', r.money === 888 && r.rev === rev + 1, JSON.stringify(r)); await o.c.close();
});
await part('5 a waiting account', async () => {
  const o = await browser({ [GUEST]: save(120) }); await o.load(); await o.login('0900000003'); check('waiting: says so', await o.view('waiting')); await o.shot('waiting'); check('and plays on', await o.money() === 120);
  await o.p.locator('.acc-out button').click(); check('logs out', await o.again()); check('the guest game is still there', await o.money() === 120 && await o.line() === 'Đăng nhập');
  await o.c.close();
});
await part('0 a second account on one computer', async () => {
  const o = await browser({ [GUEST]: '', [`${GUEST}:${id(1)}`]: save(500) }); await o.load(); await o.login('0900000006'); check('a second account', await o.view('name') || await o.again()); check('sees nothing of the first', await o.ready() && await o.money() === 0, await o.money()); check('and is asked for a name', await o.view('name')); check('nothing of it went online', await row(6) === null); await o.c.close();
});
await part('6 no server', async () => {
  await seed(360); const o = await browser({ [GUEST]: save(40) }); await o.load(); await ctl({ mode: 'down' }); await o.login('0900000001'); check('login without a server', await o.until(() => /Không kết nối/.test(document.querySelector('.acc-page')?.innerText), null, 25000));
  await ctl({ mode: 'ok' }); await o.login('0900000001'); await o.again(); const m = await o.money(), rev = (await row(1)).rev; await ctl({ mode: 'down' }); await o.p.reload({ waitUntil: 'commit' }); check('opens without a server', await o.ready()); check('with the local game', await o.money() === m); check('and the name', await o.line() === 'Tài khoản: Bống');
  await o.on(() => { __game.state.money += 9; __game.state.totalEarned += 9; __game.enter('town'); }); await o.until(() => __game.started); await o.on(() => __game.save()); await ctl({ mode: 'ok' });
  let r; for (let i = 0; i < 60 && (r = await row(1)).rev === rev; i++) await o.p.waitForTimeout(500); check('catches up by itself', r.money === m + 9, JSON.stringify(r)); await o.c.close();
});
await part('7 a new game', async () => {
  await seed(360); const o = await browser(); await o.load(); await o.login('0900000001'); await o.again(); await o.on(() => __game.resetSave()); check('asks a second time', await o.view('reset')); await o.shot('reset'); await o.p.keyboard.press('Escape'); check('no is no', await o.gone() && (await row(1)).money > 0);
  await o.on(() => __game.resetSave()); await o.p.locator('.acc-bad').click(); check('begins again', await o.again()); check('from nothing', await o.money() === 0 && !(await o.on(() => __game.hasSave))); check('online too', (await row(1)).money === 0); await o.c.close();
});
await part('8 a save from a newer game', async () => {
  await seed(360); await sql(`update public.pw_saves set save = jsonb_set(save, '{v}', '2'), rev = rev + 1 where user_id = '${id(1)}'`); const { rev } = await row(1);
  const o = await browser(played(70, 1)); await o.load(); await o.login('0900000001'); check('opens the local game', await o.again() && await o.money() === 70); check('and says why', await o.view('hold') && /bản mới/.test(await o.text()));
  await o.p.keyboard.press('Escape'); await o.on(() => { __game.state.money++; __game.state.totalEarned++; __game.enter('town'); }); await o.until(() => __game.started); await o.on(() => __game.save()); await o.p.waitForTimeout(3000); check('the online one is not touched', (await row(1)).rev === rev); await o.c.close();
});
await part('9 two tabs', async () => {
  const o = await browser({ [GUEST]: save(200) }); await o.load(); await o.on(() => __game.enter('town')); await o.until(() => __game.started); await o.on(() => { __game.state.money = 205; __game.save(); });
  const p = await o.c.newPage(), on = (f, a) => p.evaluate(f, a); await p.goto(`${base}/?debug&lang=vi&account=${base}`, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__game?.ui.screen === 'title', null, { timeout: 60000 * SLOW, polling: 200 }); await on(() => { __game.parts.env.render = () => {}; });
  await o.on(() => { __game.state.money = 206; __game.save(); }); const rests = () => p.waitForFunction(() => document.querySelector('.acc-page')?.dataset.view === 'tab', null, { timeout: 15000 * SLOW, polling: 200 }).then(() => true, () => false); check('the second tab rests while the first plays on', await rests());
  await on(() => { document.title = 'old'; document.querySelector('.acc-page [data-first]').click(); }); await p.waitForFunction(() => document.title !== 'old' && window.__game?.ui.screen === 'title', null, { timeout: 60000 * SLOW, polling: 200 }); await on(() => { __game.parts.env.render = () => {}; });
  check('play here wins', !(await on(() => document.querySelector('.acc-page')?.dataset.view)) && await on(() => __game.state.money) === 206 && await o.view('tab')); await on(() => __game.enter('town')); await p.waitForFunction(() => __game.started, null, { polling: 200 }); await on(() => { __game.state.money = 999; __game.save(); });
  check('the first is told', await o.view('tab')); await o.p.keyboard.press('Escape'); check('and stays closed', await o.view('tab')); await o.shot('tab'); await o.on(() => { __game.save(); dispatchEvent(new Event('pagehide')); }); check('it writes nothing', JSON.parse(await o.get(GUEST)).s.money === 999);
  await o.p.close(); check('nor when it closes', await on(k => JSON.parse(localStorage.getItem(k)).s.money, GUEST) === 999); await o.c.close();
});
check('no errors in the page', !errs.length, errs.join('\n')); await b.close();
