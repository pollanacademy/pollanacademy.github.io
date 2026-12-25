// Pictures of the real game: node tests/pics.mjs <base url> <outDir> <quality> <w> <h> <name,...>
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const [base, out, q, w, h, names] = process.argv.slice(2);
// x, z, yaw, pitch, width level, areas to open, swaths mown before the picture [x, z0, z1]
const V = {
  garden: [2.6, 4.6, 0.12, -0.29, 0, [], [[2.6, 9.6, 3], [3.35, 9.6, 1], [4.1, 9.6, 0]]],
  orchard: [23, 9.5, 0.25, -0.27, 2, ['orchard'], [[22.6, 19, 8.2], [23.7, 19, 6], [24.8, 19, 2]]],
  pond: [-20.5, 9, 1.25, -0.2, 3, ['pond'], [[-19, 18, 2], [-17.7, 18, 0]]],
  estate: [1.5, 41, 0.45, -0.27, 6, ['estate'], [[1.8, 52, 39], [4, 52, 34], [6, 52, 30]]],
  shop: [8.2, 14.6, Math.PI, -0.05, 0, [], []],
};
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.setDefaultTimeout(240000);
p.on('pageerror', e => console.log('pageerror', e.message));
await p.addInitScript(q => localStorage.setItem('catco-settings-v1', JSON.stringify({ quality: q })), q);
await p.goto(base + '?debug&lang=vi');
await p.waitForFunction(() => window.__game?.ui?.screen === 'title', null, { timeout: 200000 });
await p.evaluate(() => { const e = __game.parts.env; e.__draw = e.render.bind(e); e.render = () => {}; });
await p.getByRole('button', { name: 'Bắt đầu chơi' }).click();
for (const n of names.split(',')) {
  await p.evaluate(v => {
    const [x, z, yaw, pitch, lv, open, sw] = v, g = __game;
    g.state.levels.width = lv; g.state.money = 9999; g.state.capacity = 1e9;
    g.parts.tools.setTool(lv < 2 ? 'trimmer' : lv < 5 ? 'mower' : 'pro', [.75, .95, 1.15, 1.35, 1.6, 1.9, 2.25, 2.7][lv], true); g.state.tool = lv < 2 ? 'trimmer' : lv < 5 ? 'mower' : 'pro';
    for (const id of open) { g.state.unlocked[id] = true; g.parts.world.openGate(id, true); }
    g.ctx.mask.allowed.fill(true);
    for (const [sx, a, c] of sw) for (let t = a; t > c; t -= .3) { g.ctx.uniforms.uBlade.value.set(sx, t, 1); g.ctx.mask.cut(sx, t, sx, t - .3, 0, [.75, .95, 1.15, 1.35, 1.6, 1.9, 2.25, 2.7][lv] / 2 + .03, .5, 99, 1, 1e9); }
    g.player.place(x, z, yaw); g.player.pitch = pitch; g.state.bag = 0; g.parts.input.setAutoCut(true);
  }, V[n]);
  await p.waitForTimeout(1500);
  await p.evaluate(() => new Promise(r => { const e = __game.parts.env, u = __game.ctx.uniforms.uTime, t0 = u.value; e.render = e.__draw; const t = setInterval(() => { if (u.value > t0 + 0.06) { clearInterval(t); e.render = () => {}; __game.parts.input.setAutoCut(false); r(); } }, 20); }));
  await p.screenshot({ path: `${out}/pic-${n}-${q}.png`, timeout: 200000 }); console.log(n);
}
await b.close();
