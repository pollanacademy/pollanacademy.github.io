// Listens to the real game: node tests/sound.mjs <base url>. Measures loudness at the output while things happen.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 320, height: 200 } });
p.on('pageerror', e => { console.log('FAIL page error', e.message); process.exitCode = 1; });
await p.addInitScript(() => {
  localStorage.setItem('catco-settings-v1', JSON.stringify({ quality: 'low', music: 0 }));
  const con = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...a) { // tap whatever reaches the speakers
    if (d instanceof AudioDestinationNode && !(this instanceof AnalyserNode)) { const an = (window.__an = this.context.createAnalyser()); an.fftSize = 8192; con.call(this, an); }
    return con.call(this, d, ...a);
  };
});
await p.goto(process.argv[2] + '?debug&lang=en');
await p.waitForFunction(() => window.__game?.player && !/Preparing/.test(document.body.innerText), null, { timeout: 50000 });
await p.evaluate(() => { __game.parts.env.render = () => {}; });
await p.locator('button', { hasText: /cắt cỏ|mow the garden/i }).first().click(); await p.waitForTimeout(2500);
const hear = (ms = 1200) => p.evaluate(async ms => { const a = new Float32Array(8192); let peak = 0, sum = 0, n = 0; for (const t = performance.now(); performance.now() - t < ms;) { __an.getFloatTimeDomainData(a); for (const v of a) { peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; } await new Promise(r => setTimeout(r, 60)); } return { rms: Math.sqrt(sum / n), peak, state: __an.context.state }; }, ms);
const log = (n, r, ok) => { console.log(ok ? 'PASS' : 'FAIL', n, `loudness ${(20 * Math.log10(r.rms + 1e-9)).toFixed(0)} dB, peak ${r.peak.toFixed(2)}`, r.state); if (!ok) process.exitCode = 1; };
const quiet = await hear(); log('garden air is audible', quiet, quiet.rms > 1e-4 && quiet.state === 'running');
await p.evaluate(() => __game.player.place(3, 8, 0)); await p.keyboard.press('f'); await p.keyboard.down('w'); await p.waitForTimeout(900);
const mow = await hear(); log('engine and cutting are louder', mow, mow.rms > quiet.rms * 2 && mow.peak < 1); await p.keyboard.up('w'); await p.keyboard.press('f');
for (const s of ['sell', 'buy', 'gate', 'clear', 'full', 'denied', 'open']) { await p.evaluate(s => __game.parts.audio.play(s), s); const r = await hear(500); log(s, r, r.peak > .01 && r.peak < 1); }
// A real Esc makes the browser let go of the mouse, which is what pauses; a simulated key does not.
await p.evaluate(() => document.exitPointerLock()); await p.waitForTimeout(900); const z = await hear(300); log('pause is silent', z, z.rms < 1e-3 || z.state === 'suspended'); console.log(await p.evaluate(() => __game.ui.screen) === 'pause' ? 'PASS' : 'FAIL', 'pause menu is up');
await b.close();
