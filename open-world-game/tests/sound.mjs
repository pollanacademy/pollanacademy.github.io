// Listens to the real game: node tests/sound.mjs <base url>. Measures loudness at the output while things happen.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 320, height: 200 } });
p.on('pageerror', e => { console.log('FAIL page error', e.message); process.exitCode = 1; });
await p.addInitScript(() => {
  localStorage.setItem('bennang-settings-v1', JSON.stringify({ quality: 'low', music: 0 }));
  const con = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (d, ...a) { // tap whatever reaches the speakers
    if (d instanceof AudioDestinationNode && !(this instanceof AnalyserNode)) { const an = (window.__an = this.context.createAnalyser()); an.fftSize = 8192; con.call(this, an); }
    return con.call(this, d, ...a);
  };
});
await p.goto(process.argv[2] + '?debug&lang=en');
await p.waitForFunction(() => window.__game?.player && window.__game.ui.screen === 'title', null, { timeout: 50000 });
await p.evaluate(() => { __game.parts.env.render = () => {}; });
await p.locator('button', { hasText: /go to town/i }).first().click(); await p.waitForTimeout(2500);
const hear = (ms = 1200) => p.evaluate(async ms => { const a = new Float32Array(8192); let peak = 0, sum = 0, n = 0; for (const t = performance.now(); performance.now() - t < ms;) { __an.getFloatTimeDomainData(a); for (const v of a) { peak = Math.max(peak, Math.abs(v)); sum += v * v; n++; } await new Promise(r => setTimeout(r, 60)); } return { rms: Math.sqrt(sum / n), peak, state: __an.context.state }; }, ms);
const log = (n, r, ok) => { console.log(ok ? 'PASS' : 'FAIL', n, `loudness ${(20 * Math.log10(r.rms + 1e-9)).toFixed(0)} dB, peak ${r.peak.toFixed(2)}`, r.state); if (!ok) process.exitCode = 1; };
const quiet = await hear(); log('town air is audible', quiet, quiet.rms > 1e-4 && quiet.state === 'running');
await p.keyboard.down('w'); await p.waitForTimeout(500); const steps = await hear(); log('footsteps', steps, steps.rms > 1e-4 && steps.peak < 1); await p.keyboard.up('w');
await p.evaluate(() => __game.travel('pier')); await p.waitForTimeout(2500); const sea = await hear(); log('the sea at the pier', sea, sea.rms > 1e-4 && sea.peak < 1);
for (const s of ['sell', 'buy', 'clear', 'denied', 'open']) { await p.evaluate(s => __game.parts.audio.play(s), s); const r = await hear(500); log(s, r, r.peak > .01 && r.peak < 1); }
// A real Esc makes the browser let go of the mouse, which is what pauses; a simulated key does not.
await p.evaluate(() => document.exitPointerLock()); await p.waitForTimeout(900); const z = await hear(300); log('pause is silent', z, z.rms < 1e-3 || z.state === 'suspended'); console.log(await p.evaluate(() => __game.ui.screen) === 'pause' ? 'PASS' : 'FAIL', 'pause menu is up');
await b.close();
