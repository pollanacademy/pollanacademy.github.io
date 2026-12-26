/** The vehicle being ridden: engine, intake, tyres, wind, horn. Nothing here exists until someone gets on. */
import type { Surface, VehicleSound } from '../core/types.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Kit } from './kit.ts';
import { MOTORS, type MotorId } from './motor.ts';
import { clamp, Gearbox, HUB, lerp, voiceOf, type Voice } from './voices.ts';

/** Tyre on each ground: hum [Hz, level], loose bits [level, rate, Hz], how much it can squeal. */
const GROUND: Record<Surface, [number, number, number, number, number, number]> = {
  stone: [620, 0.62, 0.05, 1.2, 3600, 1], gravel: [420, 0.5, 0.85, 1, 3800, 0], mown: [300, 0.5, 0.16, 0.7, 1700, 0], grass: [330, 0.5, 0.3, 0.8, 2100, 0], sand: [480, 0.42, 0.34, 1.35, 2500, 0], wood: [210, 1.1, 0.5, 0.36, 900, 0.3],
};
export interface Band { src: AudioBufferSourceNode; g: GainNode; /** playback rate per rpm */ per: number }
/** Every loop starts on the same firing and is always repitched by the same crank speed, so they stay in step while they blend. Undefined until they are worked out. */
export function engineBands(k: Kit, kind: MotorId, to: AudioNode, most = 9): Band[] | undefined {
  const m = MOTORS[kind], bufs = m.bands.slice(0, most).map((_, i) => k.get(kind + i)); if (bufs.some(b => !b)) return undefined;
  const t0 = k.ac.currentTime + 0.01; return bufs.map((b, i) => { const g = k.gain(0, to), src = k.ac.createBufferSource(), per = b!.duration / (120 * Math.round(m.sec * m.bands[i] / 120)); src.buffer = b!; src.loop = true; src.playbackRate.value = m.idle * per; src.connect(g); src.start(t0, 0); return { src, g, per }; });
}
/** `bend` is the change of pitch from coming or going. */
export function turnOver(bands: Band[], kind: MotorId, crank: number, now: number, bend = 1) {
  const x = Math.log2(crank), B = MOTORS[kind].bands, n = bands.length, at = (i: number) => Math.log2(B[i]);
  bands.forEach((b, i) => { b.src.playbackRate.setTargetAtTime(crank * bend * b.per, now, 0.022); const up = i ? clamp((x - at(i - 1)) / (at(i) - at(i - 1))) : 1, dn = i < n - 1 ? clamp((at(i + 1) - x) / (at(i + 1) - at(i))) : 1; b.g.gain.setTargetAtTime(Math.min(up, dn) ** 0.75, now, 0.025); });
}
/** A horn that is sounding. */
export interface Horn { off(at: number, done?: () => void): void }
const waves = new WeakMap<BaseAudioContext, PeriodicWave>();
export function hornOn(k: Kit, X: Voice, to: AudioNode, level: number): Horn {
  const ac = k.ac, now = ac.currentTime + 0.005, g = k.gain(0, to), send = k.gain(0.25, k.verb); g.connect(send);
  if (X.horn === 'bell') { // the thumb lever spins a striker: a quick run of taps on a small steel dome, which rings on by itself
    const o = [[2090, 0.30], [2104, 0.18], [4480, 0.10], [6900, 0.03]].map(([f, a]) => { const v = k.gain(a, g), s = ac.createOscillator(); s.frequency.value = f; s.connect(v); s.start(now); s.stop(now + 2.2); return s; });
    g.gain.setValueAtTime(0, now); for (let i = 0; i < 7; i++) { const t = now + i * 0.042 + (i > 3 ? 0.05 : 0); g.gain.setTargetAtTime(level * (0.55 + 0.45 * Math.sin(i * 1.9 + 1)), t, 0.0012); g.gain.setTargetAtTime(0, t + 0.007, i === 6 ? 0.30 : 0.10); }
    return { off(_, done) { o[0].onended = () => { g.disconnect(); done?.(); }; } };
  }
  const lp = k.filter('lowpass', 3400, 0.5, g); let wave = waves.get(ac); // a struck steel disc: weak ground tone, strong middle partials
  if (!wave) waves.set(ac, wave = ac.createPeriodicWave(new Float32Array(13), Float32Array.from([0, 0.5, 0.62, 0.7, 0.55, 0.42, 0.34, 0.2, 0.12, 0.08, 0.05, 0.03, 0.02])));
  const o = X.horn.map(([f, a]) => { const v = k.gain(a * 0.3, lp), s = ac.createOscillator(); s.setPeriodicWave(wave); s.frequency.setValueAtTime(f * 0.965, now); s.frequency.setTargetAtTime(f, now, 0.018); s.connect(v); s.start(now); return s; });
  g.gain.setValueAtTime(0, now); g.gain.setTargetAtTime(level, now, 0.009);
  return { off(at, done) { const t = Math.max(at, now + 0.13); g.gain.setTargetAtTime(0, t, 0.014); for (const s of o) s.stop(t + 0.2); o[0].onended = () => { g.disconnect(); done?.(); }; } };
}
interface Rig {
  kind: VehicleId; X: Voice; blow?: OscillatorNode; blowG?: GainNode; out: GainNode; eng: GainNode; bands: Band[]; drive: GainNode; lp: BiquadFilterNode; air: GainNode; pops: GainNode;
  whine: OscillatorNode; whineG: GainNode; rollF: BiquadFilterNode; roll: GainNode; grit?: AudioBufferSourceNode; gritF: BiquadFilterNode; gritG: GainNode; windF: BiquadFilterNode; wind: GainNode; squeal?: AudioBufferSourceNode; squealG: GainNode; brake: GainNode; all: AudioScheduledSourceNode[];
}
const REST: VehicleSound = { rpm: 0, load: 0, speed: 0, slip: 0, braking: false, reverse: false, horn: false, surface: 'stone' };

export class Ride {
  kind: VehicleId | null = null;
  private kit?: Kit; private rig?: Rig; private left?: { r: Rig; at: number }; private s = REST; private horn?: Horn; private curve?: Float32Array<ArrayBuffer>;
  private on = true; private catchAt = -9; private rpm = 0; private load = 0; private held = 0; private lifted = 9; private popAt = 0; private dip = 0; private was = 0; private wasV = 0; private t = 0; private lv = 0; private box = new Gearbox(); private boost = 0;

  attach(k: Kit) { this.kit = k; this.mount(); }
  set(kind: VehicleId | null) {
    if (kind === this.kind) return; this.release(); this.kind = kind; this.s = REST; this.on = true; this.catchAt = -9; if (kind) this.mount();
  }
  input(s: VehicleSound) { this.s = s; }
  /** Key turned: the engine waits for the starter. Returns seconds until it catches. */
  crank(now: number): number { const c = this.kind ? voiceOf(this.kind).catch : 0; this.catchAt = now + c; this.on = true; this.rpm = 0; const r = this.rig; if (r) { r.eng.gain.cancelScheduledValues(now); r.eng.gain.setTargetAtTime(0, now, 0.02); this.lv = 0; } return c; }
  /** Key off: the crank runs down, also when the rider has just got off or is about to. Returns whose engine it was. */
  cut(now: number): VehicleId | null {
    const left = this.left && now - this.left.at < 0.15 ? this.left.r : undefined, r = this.rig ?? left; if (!r || !this.on && !left) return null; this.left = undefined; if (this.rig) { this.on = false; this.lv = 0; }
    for (const b of r.bands) { const p = b.src.playbackRate; p.cancelScheduledValues(now); p.setTargetAtTime(0.02, now, 0.22); }
    r.eng.gain.cancelScheduledValues(now); r.eng.gain.setTargetAtTime(0, now + 0.08, 0.13); r.whineG.gain.setTargetAtTime(0, now, 0.1); r.blowG?.gain.setTargetAtTime(0, now, 0.05);
    if (left) this.fade(r, now, true); return r.kind;
  }
  /** Call when a buffer arrives; builds the graph as soon as everything is there. */
  mount() {
    const k = this.kit, kind = this.kind; if (!k || !kind || this.rig) return;
    const X = voiceOf(kind), mo = X.motor; if (!k.get('pink') || !k.get('grit') || !k.get('squeal') || MOTORS[mo].bands.some((_, i) => !k.get(mo + i))) return;
    const ac = k.ac, now = ac.currentTime, all: AudioScheduledSourceNode[] = [], out = k.gain(0, k.machine); out.gain.setTargetAtTime(1, now, 0.05); out.connect(k.gain(0.07, k.verb));
    const eng = k.gain(0, out), lp = k.filter('lowpass', X.dull, 0.4, eng), sh = ac.createWaveShaper(), drive = k.gain(1, sh), split = ac.createChannelSplitter(2), sum = k.gain(1, split), air = k.gain(0, eng), pops = k.gain(1, k.filter('lowpass', 2600, 0.3, out));
    sum.channelCount = 2; sum.channelCountMode = 'explicit'; sh.curve = this.curve ??= Float32Array.from({ length: 1025 }, (_, i) => Math.tanh((i / 512 - 1) * 2)); sh.connect(lp); split.connect(drive, 0); split.connect(air, 1);
    const bands = engineBands(k, mo, sum)!; for (const b of bands) all.push(b.src);
    const osc = ac.createOscillator(), whineG = k.gain(0, out); osc.type = 'triangle'; osc.frequency.value = 40; osc.connect(whineG); osc.start(); all.push(osc);
    let blow: OscillatorNode | undefined, blowG: GainNode | undefined; if (X.turbo) { blowG = k.gain(0, out); blow = ac.createOscillator(); blow.frequency.value = 2000; blow.connect(blowG); blow.start(); all.push(blow); }
    const loop = (key: string, to: AudioNode[], rate = 1) => { const b = k.get(key); if (!b) return undefined; const s = k.loop(b, to[0], rate); for (const n of to.slice(1)) s.connect(n); all.push(s); return s; };
    const roll = k.gain(0, out), rollF = k.filter('bandpass', 600, 0.45, roll), wind = k.gain(0, out), windF = k.filter('bandpass', 500, 0.4, wind), brake = k.gain(0, out), brakeF = k.filter('bandpass', 2350, 26, brake), gritG = k.gain(0, out), gritF = k.filter('lowpass', 3000, 0.3, gritG), squealG = k.gain(0, out);
    loop('pink', [rollF, windF, brakeF], 1.07);
    this.rig = { kind, X, blow, blowG, out, eng, bands, drive, lp, air, pops, whine: osc, whineG, rollF, roll, gritF, gritG, grit: loop('grit', [gritF]), windF, wind, squealG, squeal: loop('squeal', [squealG]), brake, all };
    this.rpm = this.load = this.held = this.lv = this.dip = this.was = this.boost = 0; this.lifted = 9; this.box = new Gearbox();
  }
  private release() {
    const r = this.rig, k = this.kit; this.hush(); if (!r || !k) return; this.rig = undefined;
    const now = k.ac.currentTime; this.fade(r, now, !this.on); if (this.on) this.left = { r, at: now };
  }
  private fade(r: Rig, now: number, slow: boolean) {
    const tail = slow ? 0.2 : 0.05, p = r.out.gain; p.cancelScheduledValues(now); p.setTargetAtTime(0, now + (slow ? 0.35 : 0), tail);
    for (const s of r.all) s.stop(now + (slow ? 2 : 0.7)); r.all[0].onended = () => r.out.disconnect();
  }
  private hush() { const h = this.horn, k = this.kit; if (!h || !k) return; this.horn = undefined; h.off(k.ac.currentTime); }

  update(dt: number, now: number) {
    const k = this.kit, r = this.rig, s = this.s; if (!k || !r) return;
    const X = r.X, m = MOTORS[X.motor], to = (p: AudioParam, v: number, tc = 0.03) => p.setTargetAtTime(v, now, tc), v = Math.abs(s.speed); this.t += dt;
    if (s.horn !== !!this.horn) { if (s.horn) this.horn = hornOn(k, X, k.sfx, 0.5); else this.hush(); }

    if (X.motor === 'ratchet') { // the hub ticks while it coasts, the chain runs while the legs push
      const push = clamp(s.load * 5); this.lv = clamp(v / 0.8); turnOver(r.bands, 'ratchet', Math.max(200, HUB * v), now);
      to(r.eng.gain, this.lv); to(r.drive.gain, X.gain * (1 - push), 0.04); to(r.lp.frequency, 9000); to(r.air.gain, X.gain * 0.5 * push * (0.75 + 0.25 * Math.sin(this.t * 13)), 0.05);
      if (X.whine[1]) { to(r.whine.frequency, 60 + X.whine[0] * v, 0.05); to(r.whineG.gain, X.whine[1] * clamp(v / 2) * (0.2 + 0.8 * push), 0.08); }
    } else if (this.on && now >= this.catchAt) {
      const since = now - this.catchAt, flare = X.flare * Math.min(1, since / 0.09) * Math.exp(-Math.max(0, since - 0.12) / 0.3) * (this.catchAt > 0 ? 1 : 0);
      const load = clamp(s.load), rev = X.gears && s.gear === undefined ? this.box.step(dt, v, s.braking ? 0 : load, VEHICLES[r.kind]?.drive.top ?? 30, X.gears) : s.rpm, fall = (rev - this.was) / dt;
      if (this.lv > 0.2 && load > 0.3 && !s.braking && fall < -1.6 && v > this.wasV - 0.5 && this.dip < 0.05) { this.dip = 1; if (X.crackle && rev > 0.4) this.bang(k, r, now + 0.03, 0.3 * load * X.crackle); } // next gear: the spark is cut for a moment
      this.was = rev; this.wasV = v; this.dip *= Math.exp(-dt / 0.055); this.load += (load - this.load) * Math.min(1, dt * 16);
      const u = clamp(Math.max(rev, flare)), L = Math.max(this.load, flare * 1.6), calm = 1 - clamp(u * 6);
      this.rpm = m.idle + (m.limit - m.idle) * Math.min(1.02, Math.max(rev, flare)); const crank = this.rpm * (1 + calm * (0.010 * Math.sin(this.t * 3.1) + 0.008 * Math.sin(this.t * 7.3 + 1)) + 0.0025 * Math.sin(this.t * 23));
      turnOver(r.bands, X.motor, crank, now);
      const lv = lerp(X.idle, 1, u ** 0.8) * lerp(lerp(1, X.over, clamp(u * 4)), 1, L) * (1 - 0.2 * L) * (1 - 0.6 * this.dip); this.lv += (lv - this.lv) * Math.min(1, dt / 0.03);
      to(r.eng.gain, this.lv * X.gain); to(r.drive.gain, X.drive * (0.55 + 0.9 * L)); to(r.lp.frequency, lerp(X.dull, X.bright, clamp(0.4 * u + 0.6 * L))); to(r.air.gain, X.air[0] + (X.air[1] - X.air[0]) * L * (0.45 + 0.55 * u));
      // lifting off at high revs: fuel burns on in the pipes
      this.held = Math.max(load, this.held - dt * 2.2); if (X.crackle && load < 0.2 && this.held > 0.45 && u > 0.42) { this.lifted = 0; this.held = 0; this.popAt = now + 0.05; }
      this.lifted += dt; if (this.lifted < 1.1 && load < 0.25 && u > 0.22 && now >= this.popAt) { this.bang(k, r, now + 0.01, (0.35 + 0.65 * Math.random()) * X.crackle * u * (1.15 - this.lifted)); this.popAt = now + 0.035 + Math.random() * (0.08 + 0.22 * this.lifted); }
      if (X.turbo && r.blow && r.blowG) { // it takes a moment to spin up, and sighs when the gas is shut
        const want = L * clamp(u * 2.2); if (this.boost > 0.5 && load < 0.15) { k.puff(now + 0.01, 0.28, 3200, 1100, 0.7, 0.16 * this.boost, r.out, 0.12); this.boost = 0.2; }
        this.boost += (want - this.boost) * Math.min(1, dt * (want > this.boost ? 2.6 : 5)); to(r.blow.frequency, 1800 + (X.turbo[0] - 1800) * this.boost, 0.05); to(r.blowG.gain, X.turbo[1] * this.boost ** 1.5, 0.06);
      }
      to(r.whine.frequency, 40 + X.whine[0] * v, 0.05); to(r.whineG.gain, X.whine[1] * clamp((v - 1) / 7) * (0.55 + 0.45 * L), 0.06);
    } else if (this.on) this.was = s.rpm;

    const [rf, rg, gg, gr, gf, sq] = GROUND[s.surface], q = clamp(v / 26), start = clamp(v / 1.5);
    to(r.rollF.frequency, rf * (0.75 + 0.6 * q), 0.08); to(r.roll.gain, X.roll * rg * (0.10 * start + 0.62 * q ** 0.8), 0.07);
    to(r.gritF.frequency, gf * (0.6 + 0.5 * q), 0.08); to(r.gritG.gain, X.roll * gg * (start * 0.22 + 0.6 * clamp(v / 14)) + (1 - sq) * 0.45 * s.slip * start, 0.06); if (r.grit) to(r.grit.playbackRate, gr * (0.55 + 0.6 * q), 0.08);
    to(r.windF.frequency, 330 + 620 * q, 0.12); to(r.wind.gain, X.wind * 0.62 * clamp(v / 34) ** 1.7 * (1 + 0.13 * Math.sin(this.t * 2.3) * Math.sin(this.t * 0.9)), 0.12);
    const slide = clamp((s.slip - 0.12) / 0.6) * clamp(v / 4) * sq; to(r.squealG.gain, X.squeal * 0.36 * slide ** 1.3, 0.05); if (r.squeal) to(r.squeal.playbackRate, X.rubber * (0.94 + 0.12 * q + 0.06 * s.slip), 0.08);
    to(r.brake.gain, s.braking && !s.reverse && v > 0.35 ? X.brake * 10 * Math.exp(-(((v - 1.8) / 1.6) ** 2)) : 0, 0.09);
  }
  private bang(k: Kit, r: Rig, t: number, a: number) { k.shot(k.get('pop' + (Math.random() * 3 | 0)), t, r.pops, a * 1.2, 0.8 + 0.5 * Math.random()); }
}
