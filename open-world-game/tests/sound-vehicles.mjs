// The vehicles, rendered offline from the sources: firing rate against the real engines, loudness, seams, clicks. Nobody listens here; it only measures.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const SR = 48000, say = (ok, ...a) => { console.log(ok ? 'PASS' : 'FAIL', ...a); if (!ok) process.exitCode = 1; };

function power(x, at, n = 65536) {
  const re = new Float64Array(n), im = new Float64Array(n), p = new Float64Array(n / 2); for (let i = 0; i < n; i++) re[i] = (x[at + i] || 0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / n));
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const t = re[i]; re[i] = re[j]; re[j] = t; } }
  for (let l = 2; l <= n; l <<= 1) for (let k = 0; k < l / 2; k++) { const c = Math.cos(2 * Math.PI * k / l), s = -Math.sin(2 * Math.PI * k / l); for (let i = k; i < n; i += l) { const j = i + l / 2, a = re[j] * c - im[j] * s, b = re[j] * s + im[j] * c; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } }
  for (let i = 0; i < n / 2; i++) p[i] = re[i] ** 2 + im[i] ** 2; return p;
}
/** Repeat rate near f whose whole overtone series is strongest. */
function repeat(x, at, f) { const p = power(x, at), h = SR / 65536; let top = 0, got = 0; for (let q = f * 0.88; q < f * 1.12; q += h / 16) { let s = 0; for (let k = 1; k <= 8; k++) { const i = q * k / h, j = i | 0; s += Math.sqrt(p[j]) * (1 - i + j) + Math.sqrt(p[j + 1]) * (i - j); } if (s > top) { top = s; got = q; } } return got; }
const biquad = (x, b, a) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
/** Loudness as broadcasters measure it (ITU-R BS.1770), no gating. */
function lufs(r, a, b) { let s = 0; for (const c of r) { const k = biquad(biquad(c, [1.53512485958697, -2.69169618940638, 1.19839281085285], [-1.69065929318241, 0.73248077421585]), [1, -2, 1], [-1.99004745483398, 0.99007225036621]); for (let i = a * SR | 0; i < b * SR; i++) s += (k[i] || 0) ** 2; } return -0.691 + 10 * Math.log10(s / ((b - a) * SR) + 1e-12); }
const peak = (r, a = 0, b = 1e6) => { let p = 0; for (const c of r) for (let i = a * SR | 0; i < Math.min(c.length, b * SR); i++) p = Math.max(p, Math.abs(c[i])); return p; };
const share = (x, at, lo, hi) => { const p = power(x, at), h = SR / 65536; let s = 0, t = 0; p.forEach((v, i) => { t += v; if (i * h >= lo && i * h < hi) s += v; }); return 10 * Math.log10(s / t); };
/** Sharpest corner in the wave: a click is a corner. */
const corner = (x, a, b) => { let m = 0; for (let i = Math.max(2, a * SR | 0); i < b * SR; i++) m = Math.max(m, Math.abs(x[i] - 2 * x[i - 1] + x[i - 2])); return m; };
function wav(file, [L, R]) { const n = L.length, b = Buffer.alloc(44 + n * 4), q = x => Math.max(-32768, Math.min(32767, Math.round(x * 32767))); b.write('RIFF'); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); [[16, 4], [1, 2], [2, 2], [SR, 4], [SR * 4, 4], [4, 2], [16, 2]].reduce((o, [v, l]) => (b.writeUIntLE(v, o, l), o + l), 16); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) { b.writeInt16LE(q(L[i]), 44 + i * 4); b.writeInt16LE(q(R[i]), 46 + i * 4); } writeFileSync(file, b); }
/** Someone stands beside the road while it goes past: distance, delay (so the pitch falls) and side. */
function passBy([L, R], speed, dt, near = 5, when = 0.5) { const n = L.length, x = [0]; for (const v of speed) x.push(x.at(-1) + v * dt); const mid = x[Math.floor(speed.length * when)], at = i => { const t = i / SR / dt, j = Math.min(x.length - 2, t | 0); return x[j] + (x[j + 1] - x[j]) * Math.min(1, t - j) - mid; }, o = [new Float32Array(n), new Float32Array(n)];
  for (let i = 0; i < n; i++) { const s = at(i), d = Math.hypot(s, near), j = i - d / 343 * SR, k = Math.floor(j), u = j - k; if (k < 0 || k + 1 >= n) continue; const y = ((L[k] + R[k]) * (1 - u) + (L[k + 1] + R[k + 1]) * u) * 0.5 * (near + 3) / (d + 3), p = s / d * 0.7; o[0][i] = y * Math.sqrt((1 - p) / 2) * 1.41; o[1][i] = y * Math.sqrt((1 + p) / 2) * 1.41; } return o; }

/** The clicks of a hub are high; how often they come shows in the outline of the wave. */
const ticks = x => { const y = biquad(x, [0.8, -1.6, 0.8], [-1.56, 0.64]); let e = 0; return y.map(v => e += 0.08 * (Math.abs(v) - e)); };
async function voices(p, hear, save, out) {
  // every voice, and an id nobody has heard of: standing, half way, at the limiter, then off
  const ids = [...await p.evaluate(() => VOICED), 'nobody-knows-this'].filter(id => !process.env.ONLY || process.env.ONLY.split(',').includes(id)), hush = { bicycle: [-42, -26] };
  for (const id of ids) {
    const V = await p.evaluate(id => { const v = voiceOf(id), m = MOTORS[v.motor], a = new GameAudio(); a.attach(new OfflineAudioContext(2, 48000, 48000)); a.setVehicle(id); a.flush(); return { motor: v.motor, car: v.starter === 'car', idle: m.idle, limit: m.limit, fires: m.fire.length, built: !!a.ride.rig, horn: v.horn }; }, id), pedal = V.motor === 'ratchet';
    // engines hunt a little at idle, so twice the error is allowed there; the ten repeats bank by bank, the rest with every firing
    const step = V.motor === 'huracan' ? 144 : 720 / V.fires, steps = [0, 0.45, 1], real = steps.map((u, i) => pedal ? [2, 5, 8][i] * 18 / 2.1 : (V.idle + u * (V.limit - V.idle)) / 60 * 360 / step);
    const r = await hear(id, 6.6, `t => { const i = t < 2 ? 0 : t < 4 ? 1 : 2; return t < 6 ? ${pedal ? '{ speed: [2, 5, 8][i] }' : '{ gear: 1, rpm: [0, 0.45, 1][i], load: [0, 0.4, 1][i] }'} : (last.au.setVehicle(null), null); }`);
    const x = pedal ? ticks(r[0]) : r[0], got = real.map((f, i) => repeat(x, (0.55 + 2 * i) * SR, f)), off = Math.max(...got.map((g, i) => Math.abs(g / real[i] - 1) / (i ? 1 : 2))), loud = steps.map((_, i) => lufs(r, 0.6 + 2 * i, 1.9 + 2 * i)), run = corner(r[0], 4.5, 5.9);
    const w = hush[id] ? [hush[id], hush[id]] : V.car ? [[-36, -23], [-23.5, -13.5]] : [[-33, -27], [-22.5, -17]], fits = loud[0] > w[0][0] && loud[0] < w[0][1] && loud[2] > w[1][0] && loud[2] < w[1][1];
    const clean = corner(r[0], 5.95, 6.6) < run * 1.2 && corner(r[0], 0, 0.5) < run * 1.2 && peak(r, 6.5, 6.6) < peak(r, 4.5, 5.9) * 0.04; // what is left is the echo
    const h = await hear(id, 1.5, 't => ({ horn: t > 0.6 && t < 0.9 })');
    say(V.built && off < 0.01 && fits && clean && peak(r) < 0.9 && peak(h) > 0.08 && peak(h) < 0.9, id.padEnd(12), `${V.motor.padEnd(12)} rate ${got.map((g, i) => `${g.toFixed(1)}/${real[i].toFixed(1)}`).join(' ')} Hz, ${loud.map(l => l.toFixed(1)).join(' ')} LUFS, peak ${peak(r).toFixed(2)}, horn ${peak(h).toFixed(2)}, 2-5 kHz ${share(r[0], 4.55 * SR, 2000, 5000).toFixed(0)} dB${off < 0.01 ? '' : ' RATE'}${fits ? '' : ' LEVEL'}${clean ? '' : ` CLICK: corner ${corner(r[0], 0, 0.5).toFixed(4)} on, ${run.toFixed(4)} running, ${corner(r[0], 5.95, 6.6).toFixed(4)} off, left ${(peak(r, 6.5, 6.6) / peak(r, 4.5, 5.9)).toFixed(3)}`}`);
    const by = await hear(null, 2.4, `(t, dt, a) => { a.traffic([{ id: '${id}', key: 1, dx: 3, dz: 3, v: ${pedal ? 4 : 7}, load: ${pedal ? 0 : 0.4} }]); if (t > 2 && !last.keep.h) { last.keep.h = 1; a.honk('${id}', 3, 3); } }`), pass = lufs(by, 1.2, 2);
    say(pass > (pedal ? -48 : -40) && pass < loud[1] - 1 && peak(by) < 0.5 && peak(by, 2, 2.4) > peak(by, 1.2, 1.95), id.padEnd(12), `ridden by somebody else 4 m away ${pass.toFixed(1)} LUFS, then the horn, peak ${peak(by, 2, 2.4).toFixed(2)}`);
    if (out && !['vario160', 'huracan', 'nobody-knows-this'].includes(id)) save('voice-' + id, await hear(id, 14, `(t, dt, a, s) => { const spec = (VEHICLES['${id}'] ?? VEHICLES.${V.car ? 'huracan' : 'vario160'}).drive, d = s.d ??= new Drive(${pedal ? '{ ...spec, top: 8, accel: 1.4 }' : 'spec'}, { resolve() {} }, () => 0), once = (k, at, f) => { if (t >= at && !s[k]) { s[k] = 1; f(); } }; once('a', 0.1, () => a.play('engineStart')); once('b', 13, () => { a.setVehicle(null); a.play('engineStop'); });
      const g = t < 2 ? 0 : t < 8 ? 1 : t < 10 ? 0 : t < 10.5 ? 0.6 : -1; d.wantGas = Math.max(0, g); d.step(dt, { gas: g < 0 && d.v < 0.4 ? 0 : g, steer: 0, hand: false }); return { rpm: d.rpm, load: d.load, speed: d.v, slip: d.slip, braking: d.braking, reverse: d.reversing, horn: t > 9 && t < 9.4 }; }`));
  }
}

/** part: 'vehicles' is the mixing in depth with two of them and the traffic, 'voices' goes through every vehicle there is. */
export async function vehicles(p, base, out, part = 'vehicles') {
  p.on('pageerror', e => say(false, 'page error', e.message));
  await p.route('**/__blank', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body>' })); await p.goto(new URL('/__blank', base).href);
  const slices = await p.evaluate(async () => {
    const { GameAudio } = await import('/src/audio/index.ts'), { Drive } = await import('/src/vehicles/drive.ts'), { VEHICLES } = await import('/src/vehicles/garage.ts'), { MOTORS, motorLoop } = await import('/src/audio/motor.ts'), { voiceOf, VOICED } = await import('/src/audio/voices.ts');
    Object.assign(window, { Drive, VEHICLES, MOTORS, voiceOf, VOICED, GameAudio }); let ready; const loops = {}; // // worked out once, shared by every render
    window.hear = async o => { // f(t, dt, audio, store) is called 60 times a second and returns what the vehicle does
      const sr = 48000, ac = new OfflineAudioContext(2, o.dur * sr, sr), au = new GameAudio(); au.jobs = []; au.pcm = new Map(ready); au.made = new Set(ready.keys()); au.attach(ac);
      au.want = (id, most) => { const mo = voiceOf(id).motor; MOTORS[mo].bands.forEach((_, i) => { const k = mo + i; if (i >= most || au.made.has(k)) return; au.made.add(k); if (!loops[k]) { const g = motorLoop(MOTORS[mo], i, 31 + i); let r; while (!(r = g.next()).done); loops[k] = r.value; } au.pcm.set(k, loops[k]); au.ready(k); }); }; au.setVolume(0.8, 0); if (!o.town) { au.kit.amb.disconnect(); au.birds = undefined; }
      const f = (0, eval)(`(${o.f})`), keep = {}, still = { running: false, cutting: false, load: 0, speed: 0, blocked: false }; let err; au.setPosition(0, -100); window.last = { au, keep };
      for (let i = 0; i < o.dur * 60 - 1; i++) ac.suspend(i / 60).then(() => { try { if (!i && o.kind) au.setVehicle(o.kind); const s = f(i / 60, 1 / 60, au, keep); if (s) au.vehicle({ rpm: 0, load: 0, speed: 0, slip: 0, braking: false, reverse: false, horn: false, surface: 'stone', ...s }); au.update(1 / 60, still); } catch (e) { err ??= e; } ac.resume(); });
      const b = await ac.startRendering(); if (err) throw err; let s = ''; const u = new Uint8Array(Float32Array.from([...b.getChannelData(0), ...b.getChannelData(1)]).buffer); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s);
    };
    const a = new GameAudio(), before = a.jobs.map(j => j.k); a.setVehicle('huracan'); const added = a.jobs.map(j => j.k).filter(k => !before.includes(k)); let max = 0, sum = 0, n = 0; while (a.jobs.length) { const j = a.jobs[0], t = performance.now(), d = j.run(), e = performance.now() - t; if (added.includes(j.k)) { max = Math.max(max, e); sum += e; n++; } if (d) a.jobs.shift(); } ready = new Map([...a.pcm].filter(([k]) => !k.startsWith('huracan')));
    return { max, sum, n, early: before.filter(k => /^(single|under|vario|sport|hura|flat|four|dies|six|ratch|grit|sque|pop)/.test(k)).length };
  });
  say(slices.early === 0, `no vehicle sound is prepared at the start; the car then takes ${slices.n} slices, ${slices.sum.toFixed(0)} ms in all, longest ${slices.max.toFixed(1)} ms`);
  const hear = async (kind, dur, f, town = false) => { const b = Buffer.from(await p.evaluate(o => window.hear(o), { kind, dur, f: String(f), town }), 'base64'), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = a.length / 2; return [a.slice(0, n), a.slice(n)]; };
  const save = (name, r) => { if (out) { mkdirSync(out, { recursive: true }); wav(join(out, name + '.wav'), r); } };

  if (part === 'voices') return voices(p, hear, save, out);

  const air = await hear(null, 5, () => null, true), town = lufs(air, 2.3, 5); say(air[0].every(Number.isFinite) && town > -60, `town air alone ${town.toFixed(1)} LUFS`);
  const none = await hear(null, 1, () => null); say(peak(none) === 0 && await p.evaluate(() => !last.au.ride.rig), 'nobody rides: silent, and no vehicle nodes exist');

  // a single fires once in two turns; each bank of the ten repeats every 144 degrees
  for (const [kind, idle, limit, turn, steady] of [['vario160', 1700, 9000, 720, [-36, -17]], ['huracan', 900, 8500, 144, [-34, -13]]]) {
    let worst = 0, line = [], loud = [];
    for (const [u, load] of [[0, 0], [0.3, 0.5], [0.6, 0.5], [1, 1]]) {
      const r = await hear(kind, 2.7, `() => ({ rpm: ${u}, load: ${load} })`), rpm = idle + u * (limit - idle), real = rpm / 60 * 360 / turn, got = repeat(r[0], 1.2 * SR, real); worst = Math.max(worst, Math.abs(got / real - 1)); loud.push(lufs(r, 1.2, 2.6));
      line.push(`${rpm} rpm ${got.toFixed(1)}/${real.toFixed(1)} Hz ${loud.at(-1).toFixed(1)} LUFS peak ${peak(r).toFixed(2)} 2-5 kHz ${share(r[0], 1.2 * SR, 2000, 5000).toFixed(0)} dB`);
    }
    say(worst < 0.01, kind, 'fires at the real rate, heard/real:\n       ' + line.join('\n       ')); say(Math.min(...loud) > steady[0] && Math.max(...loud) < steady[1], kind, `loudness ${Math.min(...loud).toFixed(1)} to ${Math.max(...loud).toFixed(1)} LUFS`);

    const seams = await p.evaluate(async ([kind]) => { const { MOTORS, motorLoop } = await import('/src/audio/motor.ts'); return MOTORS[kind].bands.map((_, i) => { const g = motorLoop(MOTORS[kind], i, 31 + i); let r; while (!(r = g.next()).done); return Math.max(...r.value.ch.map(c => { const n = c.length, d = i => Math.abs(c[(i + 1) % n] - 2 * c[i % n] + c[(i - 1 + n) % n]); let m = 0; for (let i = 2; i < n - 2; i++) m = Math.max(m, d(i)); return Math.max(d(0), d(n - 1)) / m; })); }); }, [kind]);
    say(Math.max(...seams) < 1, kind, 'loops join without a corner', seams.map(v => v.toFixed(2)).join(' '));

    // getting on, off and pausing must not add a sharper corner than the engine itself makes
    const c = await hear(kind, 4.4, `(t, dt, a, s) => { if (t > 1.5 && !s.p) { s.p = 1; a.setPaused(true); } if (t > 2 && !s.q) { s.q = 1; a.setPaused(false); } if (t > 3.2 && !s.r) { s.r = 1; a.setVehicle(null); } return { rpm: 0.35, load: 0.4 }; }`), run = corner(c[0], 0.8, 1.5);
    say(corner(c[0], 0, 0.6) < run * 1.3 && corner(c[0], 1.5, 2.6) < run * 1.3 && corner(c[0], 3.15, 4.3) < run * 1.3 && peak(c, 1.75, 1.98) < 2e-3 && peak(c, 4.1, 4.3) < 2e-3, kind, `no clicks: corner ${run.toFixed(4)} running, ${corner(c[0], 0, 0.6).toFixed(4)} getting on, ${corner(c[0], 1.5, 2.6).toFixed(4)} pausing, ${corner(c[0], 3.15, 4.3).toFixed(4)} getting off`);

    const k = await hear(kind, 3, `(t, dt, a, s) => { if (t > 1.3 && !s.k) { s.k = 1; a.setVehicle(null); a.ride.cut(a.kit.ac.currentTime); } return { rpm: 0.2 }; }`), before = corner(k[0], 0.8, 1.3), off = corner(k[0], 1.28, 3);
    say(off < before * 1.5 && lufs(k, 1.35, 1.6) > lufs(k, 2.2, 2.4) + 12 && peak(k, 2.9, 3) < 3e-3, kind, `key off runs down without a click: corner ${before.toFixed(4)} then ${off.toFixed(4)}`);
    if (out) {
      save(kind + '-idle', await hear(kind, 6, `(t, dt, a, s) => { if (!s.a) { s.a = 1; a.play('engineStart'); } if (t > 5 && !s.b) { s.b = 1; a.play('engineStop'); } return {}; }`));
      save(kind + '-sweep', await hear(kind, 9, `t => { const u = t < 1 ? 0 : t < 6 ? (t - 1) / 5 : Math.max(0, 1 - (t - 6) / 2.4); return { rpm: u, load: t > 1 && t < 6 ? 1 : 0 }; }`));
    }
    // a ride with the game's own driving: away from the lights, lift, gas again, horn, hard braking with a slide, stop, key off
    const car = kind === 'huracan', gas = car ? 't < 1.6 ? 0 : t < 7 ? 1 : t < 8.4 ? 0 : t < 9.6 ? 0.8 : t < 10 ? 0 : -1' : 't < 1.6 ? 0 : t < 7.4 ? 1 : t < 9.4 ? 0.5 : t < 10 ? 0 : -1';
    const r = await hear(kind, 15, `(t, dt, a, s) => { const d = s.d ??= new Drive(VEHICLES.${kind}.drive, { resolve() {} }, () => 0), once = (k, at, f) => { if (t >= at && !s[k]) { s[k] = 1; f(); } }; s.v ??= [];
      once('a', 0.1, () => a.play('engineStart')); once('b', 14, () => { a.play('engineStop'); a.setVehicle(null); }); const g = ${gas}; d.wantGas = Math.max(0, g); d.step(dt, { gas: g < 0 && d.v < 0.4 ? 0 : g, steer: t > 10.2 && t < 11 ? 0.8 : 0, hand: t > 10.3 && t < 11 }); s.v.push(d.v);
      return { rpm: d.rpm, load: d.load, speed: d.v, slip: d.slip, braking: d.braking, reverse: d.reversing, horn: t > 9 && t < 9.4 }; }`, true), v = await p.evaluate(() => last.keep.v);
    say(r[0].every(Number.isFinite) && peak(r) < 0.95, kind, `a ride: top ${(Math.max(...v) * 3.6).toFixed(0)} km/h, standing ${lufs(r, 0.9, 1.5).toFixed(1)}, pulling ${lufs(r, 4, 7).toFixed(1)}, after ${lufs(r, 14.6, 15).toFixed(1)} LUFS, peak ${peak(r).toFixed(2)}`); save(kind + '-ride', r);
    if (out) { const w = []; const by = await hear(kind, 8, `(t, dt, a, s) => { const d = s.d ??= new Drive(VEHICLES.${kind}.drive, { resolve() {} }, () => 0); if (!s.v) { s.v = []; d.v = ${car ? 16 : 9}; d.gear = 3; } const g = ${car ? 't < 5 ? 1 : 0' : '1'}; d.wantGas = g; d.step(dt, { gas: g, steer: 0, hand: false }); s.v.push(d.v); return { rpm: d.rpm, load: d.load, speed: d.v }; }`); w.push(...await p.evaluate(() => last.keep.v)); save(kind + '-drive-by', passBy(by, w, 1 / 60)); }
  }

  const each = {}; for (const s of ['engineStart', 'engineStop', 'doorOpen', 'doorShut', 'stand', 'bump', 'jump', 'land']) { const r = await hear(null, 1.2, `(t, dt, a, s) => { if (!s.a && t > 0.05) { s.a = 1; a.play('${s}'); } return null; }`); each[s] = [peak(r), lufs(r, 0, 1.2)]; save('one-' + s, r); }
  say(Object.values(each).every(([q]) => q > 0.01 && q < 0.95), 'one-off sounds, peak:', Object.entries(each).map(([k, v]) => `${k} ${v[0].toFixed(2)}`).join(', '));
  for (const [kind] of [['vario160'], ['huracan']]) { const r = await hear(kind, 1.5, `t => ({ horn: t > 0.6 && t < 1 })`); say(peak(r, 0.6, 1) > 0.1 && peak(r) < 0.9 && corner(r[0], 1.3, 1.5) < corner(r[0], 0.65, 0.95), kind, `horn ${lufs(r, 0.65, 0.98).toFixed(1)} LUFS, peak ${peak(r).toFixed(2)}`); save(kind + '-horn', r); }
  const g = {}; for (const s of ['stone', 'gravel', 'mown', 'grass', 'sand', 'wood']) { const r = await hear('vario160', 1.6, `() => ({ speed: 9, rpm: 0, surface: '${s}' })`), q = await hear('huracan', 1.6, `() => ({ speed: 15, rpm: 0.3, slip: 0.9, surface: '${s}' })`); g[s] = `${lufs(r, 0.8, 1.5).toFixed(0)}/${lufs(q, 0.8, 1.5).toFixed(0)}`; } console.log('     tyres, scooter rolling / car sliding, LUFS:', JSON.stringify(g));

  // other people's vehicles, going past from the left at arm's length of a road
  const rolls = `(t, dt, a, s) => { const x = -40 + 10 * t; a.traffic(Math.abs(x) < 41 ? [{ id: ID, key: 1, dx: x, dz: 4, v: 10, load: 0.4 }] : []); return OWN; }`, by = (id, own = 'null', kind = null) => hear(kind, 9.5, rolls.replace('ID', `'${id}'`).replace('OWN', own));
  const own = {}; for (const id of ['vario160', 'huracan']) own[id] = { still: lufs(await hear(id, 2.5, '() => ({})'), 1.3, 2.4), going: lufs(await hear(id, 2.5, '() => ({ speed: 10, rpm: 0.5, load: 0.4 })'), 1.3, 2.4) };
  for (const id of ['vario160', 'huracan']) {
    const r = await by(id), left = await p.evaluate(() => last.au.others.voices.length), loud = lufs(r, 3.5, 4.5), start = lufs(r, 0.3, 1), f0 = repeat(r[0], 1 * SR, id === 'vario160' ? 53 : 165), f1 = repeat(r[1], 5.4 * SR, id === 'vario160' ? 50 : 155), bal = t => 10 * Math.log10(r[0].slice(t * SR, (t + 0.5) * SR).reduce((s, v) => s + v * v, 0) / r[1].slice(t * SR, (t + 0.5) * SR).reduce((s, v) => s + v * v, 0));
    say(loud < own[id].going - 3 && loud > start + 6 && peak(r) < 0.5, id, `goes past: ${start.toFixed(1)} far, ${loud.toFixed(1)} beside, ${lufs(r, 7, 7.7).toFixed(1)} LUFS far; the player's own is ${own[id].still.toFixed(1)} standing, ${own[id].going.toFixed(1)} going`);
    say(Math.abs(f1 / f0 - 0.945) < 0.012, id, `pitch falls to ${(f1 / f0).toFixed(3)} (sound itself: ${((343 - 9.7) / (343 + 9.7)).toFixed(3)})`); say(bal(1) > 3 && bal(6) < -3, id, `moves from left to right: ${bal(1).toFixed(1)} to ${bal(6).toFixed(1)} dB`);
    const run = corner(r[0], 3.6, 4.4); say(left === 0 && peak(r, 9.3, 9.5) < 2e-4 && corner(r[0], 0, 1) < run && corner(r[0], 7.8, 9.4) < run, id, `comes and goes without a click, and leaves nothing behind: ${left} voices, echo ${peak(r, 9.3, 9.5).toExponential(0)}`); save('traffic-' + id, r);
    const h = lufs(await hear(null, 1, `(t, dt, a, s) => { if (t > 0.2 && !s.a) { s.a = 1; a.honk('${id}', 1, 5); } }`), 0.25, 0.45), mine = lufs(await hear(id, 1.2, 't => ({ horn: t > 0.6 })'), 0.7, 1.1); say(h < mine - 4 && h > -36, id, `horn at the player ${h.toFixed(1)}, the player's own ${mine.toFixed(1)} LUFS`);
  }
  const three = `[{ id: 'huracan', key: 0, dx: 3, dz: 4, v: 6, load: 0.4 }, { id: 'vario160', key: 1, dx: -3, dz: 5, v: 6, load: 0.4 }, { id: 'vario160', key: 2, dx: 0, dz: -7, v: 6, load: 0.4 }]`;
  const crowd = await hear(null, 2.5, `(t, dt, a) => { if (!t) { const u = a.others.update.bind(a.others); a.others.update = (d, n) => u(d, n, true); } a.traffic(${three}); }`), all = lufs(crowd, 1.3, 2.4); say(all < own.vario160.still && peak(crowd) < 0.5, `three close at once, as heard while riding: ${all.toFixed(1)} LUFS, under the quietest engine of the player's`);
  const stop = await hear(null, 4, `(t, dt, a) => { if (t < 1) a.traffic(${three}); }`); say(await p.evaluate(() => last.au.others.voices.length) === 0 && peak(stop, 3.7, 4) < 2e-4, 'falls silent when nobody reports traffic any more');
}
