/** Other people's vehicles, heard from where the player stands. Up to three at a time; nothing exists while the road is empty. */
import type { TrafficSound } from '../core/types.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Kit } from './kit.ts';
import { MOTORS } from './motor.ts';
import { engineBands, hornOn, turnOver, type Band } from './vehicle.ts';
import { clamp, Gearbox, HUB, lerp, voiceOf, type Voice } from './voices.ts';

/** Metres: begins to be heard, and is taken away. */
const HEAR = 44, GONE = 48, MOST = 3;
/** Loops a town speed needs. */
export const SLOW = 3;
interface Passer { id: VehicleId; X: Voice; box: Gearbox; key?: number; dx: number; dz: number; d: number; /** m/s, away from the listener */ going: number; load: number; bands: Band[]; out: GainNode; pan?: AudioParam; end: AudioNode; eng: GainNode; far: BiquadFilterNode; roll: GainNode; rollF: BiquadFilterNode; hiss: AudioBufferSourceNode; gone: boolean }

/** Revs a town driver would hold, 0..1. */
function revs(p: { id: VehicleId; X: Voice; box: Gearbox }, v: number, load: number, dt: number) {
  if (p.X.gears) return p.box.step(dt, v, load, VEHICLES[p.id]?.drive.top ?? 30, p.X.gears, 0.7);
  return p.X.starter === 'car' ? 0.3 * (1 - Math.exp(-v / 5)) + v / 90 + 0.08 * load : clamp(v / 5) * (0.24 + 0.4 * load) + v / 100;
}
const side = (dx: number, dz: number) => 0.8 * dx / Math.max(3, Math.hypot(dx, dz));

export class Traffic {
  private kit?: Kit; private list: readonly TrafficSound[] = []; private stale = 9; private voices: Passer[] = []; private t = 0; private lastHorn = -9;
  attach(k: Kit) { this.kit = k; }
  input(list: readonly TrafficSound[]) { this.list = list; this.stale = 0; }

  update(dt: number, now: number, riding: boolean) {
    const k = this.kit; if (!k) return; this.t += dt; this.stale += dt; const near = this.stale < 0.4 ? this.list : [];
    if (!near.length && !this.voices.length) return;
    for (const v of this.voices) v.gone = true;
    for (let i = 0; i < near.length && i < MOST; i++) {
      const s = near[i], d = Math.hypot(s.dx, s.dz); if (d > GONE) continue;
      let v = this.voices.find(q => q.gone && q.id === s.id && (s.key !== undefined ? q.key === s.key : Math.hypot(q.dx - s.dx, q.dz - s.dz) < 6));
      if (!v && d < HEAR && this.voices.length < MOST + 1) v = this.open(k, s, d, now); if (v) this.hear(v, s, d, dt, now, riding);
    }
    for (let i = this.voices.length - 1; i >= 0; i--) if (this.voices[i].gone) this.close(this.voices.splice(i, 1)[0], now);
  }
  private open(k: Kit, s: TrafficSound, d: number, now: number): Passer | undefined {
    const pink = k.get('pink'), X = voiceOf(s.id), mo = X.motor; if (!pink || MOTORS[mo].bands.some((_, i) => i < SLOW && !k.get(mo + i))) return undefined;
    const end = k.pan(side(s.dx, s.dz), k.machine), out = k.gain(0, end), far = k.filter('lowpass', 1500, 0.3, out), eng = k.gain(0, far), one = k.gain(1, eng), roll = k.gain(0, far), rollF = k.filter('bandpass', 520, 0.45, roll);
    end.connect(k.gain(0.10, k.verb)); one.channelCount = 1; one.channelCountMode = 'explicit'; // exhaust and intake together
    const v: Passer = { id: s.id, X, box: new Gearbox(), key: s.key, dx: s.dx, dz: s.dz, d, going: 0, load: s.load, bands: engineBands(k, mo, one, SLOW)!, out, pan: 'pan' in end ? (end as StereoPannerNode).pan : undefined, end, eng, far, roll, rollF, hiss: k.loop(pink, rollF, 1), gone: false };
    v.pan?.setValueAtTime(side(s.dx, s.dz), now); this.voices.push(v); return v;
  }
  private hear(v: Passer, s: TrafficSound, d: number, dt: number, now: number, riding: boolean) {
    const to = (p: AudioParam, x: number, tc = 0.05) => p.setTargetAtTime(x, now, tc), X = v.X, m = MOTORS[X.motor], sp = Math.abs(s.v), away = (d - v.d) / dt;
    if (Math.abs(away) < 70) v.going += (away - v.going) * Math.min(1, dt * 9); // a jump is somebody travelling, not a speed
    v.gone = false; v.dx = s.dx; v.dz = s.dz; v.d = d; v.load += (clamp(s.load) - v.load) * Math.min(1, dt * 5);
    const L = v.load, u = clamp(revs(v, sp, L, dt)), bend = 343 / (343 + v.going), i = v.bands[0].per;
    if (X.motor === 'ratchet') { turnOver(v.bands, 'ratchet', Math.max(200, HUB * sp), now, bend); to(v.eng.gain, X.gain * clamp(sp) * (L < 0.15 ? 1 : 0.35)); } else {
    turnOver(v.bands, X.motor, (m.idle + (m.limit - m.idle) * u) * (1 + 0.008 * Math.sin(this.t * 2.7 + i * 900)), now, bend);
    to(v.eng.gain, X.gain * lerp(X.idle, 1, u ** 0.8) * lerp(lerp(1, X.over, clamp(u * 4)), 1, L) * 1.5); }
    to(v.rollF.frequency, (480 + 14 * sp) * bend, 0.1); to(v.roll.gain, X.roll * (0.10 * clamp(sp / 1.5) + 0.75 * clamp(sp / 26) ** 0.8), 0.1);
    // spreads out over distance, loses its top on the way, a little duller behind the head
    to(v.out.gain, X.pass * (riding ? 0.38 : 1) * 7 / (d + 5) * clamp((HEAR + 2 - d) / 16), 0.06); to(v.far.frequency, (900 + 7000 * Math.exp(-d / 16)) * (s.dz < 0 ? 0.75 : 1), 0.08); if (v.pan) to(v.pan, side(s.dx, s.dz), 0.05);
  }
  private close(v: Passer, now: number) { v.out.gain.cancelScheduledValues(now); v.out.gain.setTargetAtTime(0, now, 0.08); for (const b of v.bands) b.src.stop(now + 0.8); v.hiss.stop(now + 0.8); v.hiss.onended = () => { v.out.disconnect(); v.end.disconnect(); }; }

  honk(id: VehicleId, dx: number, dz: number, riding: boolean) {
    const k = this.kit; if (!k) return; const now = k.ac.currentTime, d = Math.hypot(dx, dz); if (now - this.lastHorn < 0.6 || d > 70) return; this.lastHorn = now;
    const end = k.pan(side(dx, dz), k.sfx), lp = k.filter('lowpass', 1100 + 3500 * Math.exp(-d / 20), 0.3, end), h = hornOn(k, voiceOf(id), lp, (riding ? 0.2 : 0.26) * 12 / (d + 9)); h.off(now + 0.26 + 0.12 * Math.random(), () => end.disconnect());
  }
}
