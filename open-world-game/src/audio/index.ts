import type { ToolId } from '../core/config.ts';
import { pondDist, POND } from '../core/layout.ts';
import { shoreZ } from '../core/town.ts';
import type { AudioModule, Sfx, Surface, TalkSound, ToolState, TrafficSound, VehicleSound } from '../core/types.ts';
import { Birds } from './birds.ts';
import type { Pcm } from './dsp.ts';
import { forge, type Order } from './forge.ts';
import { Kit } from './kit.ts';
import { MOTORS } from './motor.ts';
import { Music, type Station } from './music.ts';
import { playSfx } from './sfx.ts';
import type { VehicleId } from '../vehicles/types.ts';
import { Talk } from './talk.ts';
import { SLOW, Traffic } from './traffic.ts';
import { Ride } from './vehicle.ts';
import { voiceOf } from './voices.ts';

const TOOLS: ToolId[] = ['trimmer', 'mower', 'pro'];
/** Playback rates, level and tone per machine. sag = rate lost under full load, lp = brightness in Hz. */
const FEEL: Record<ToolId, { idle: number; run: number; sag: number; gain: number; lp: number; shred: number }> = {
  trimmer: { idle: 0.44, run: 1.14, sag: 0.2, gain: 0.40, lp: 2300, shred: 1.12 },
  mower: { idle: 0.56, run: 1.02, sag: 0.15, gain: 0.66, lp: 1700, shred: 1 },
  pro: { idle: 0.5, run: 1, sag: 0.12, gain: 0.72, lp: 1500, shred: 0.88 },
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));

interface Engine { id: ToolId; soft: GainNode; hard: GainNode; src: AudioBufferSourceNode[]; out: GainNode; lp: BiquadFilterNode }

export class GameAudio implements AudioModule {
  private ac?: AudioContext; private kit?: Kit; private pcm = new Map<string, Pcm>(); private jobs: { k: string; o: Order; /** true when there is nothing left to do */ run: () => boolean }[] = []; /** The second thread, null where there is none. */ private smith: Worker | null = null; private busy = false; private ride = new Ride(); private others = new Traffic(); private people = new Talk(); private duck = 1;
  private vol = 0.8; private mus = 0.5; private paused = false; private broken = false; private pauseTimer = 0;
  private tool: ToolId = 'trimmer'; private eng?: Engine;
  private shred?: { g: GainNode; lp: BiquadFilterNode; src: AudioBufferSourceNode };
  private wind?: { low: GainNode; leaf: GainNode; lf: BiquadFilterNode; hf: BiquadFilterNode }; private water?: GainNode; private waves?: { g: GainNode; lp: BiquadFilterNode }; private birds?: Birds; private music?: Music;
  private rate = 0; private level = 0; private load = 0; private idleFor = 1e9; private cough = 0; private startAt = -9; private wasOn = false;
  private gust = 0.4; private gustTo = 0.5; private gustNext = 0; private tick = 0; private clock = 0; private foot = 0; private pos = { x: 0, z: 14 }; private beeAt = 18; private dogAt = 45; private bump = 0;

  constructor() {
    // raw material is computed from the start, so the first click does not stall
    const add = (k: string, ...o: Order) => this.add(k, ...o);
    add('pink', 'pink'); add('room', 'room');
    TOOLS.forEach((t, i) => { add(t + 'S', 'engine', t, false, 11 + i); add(t + 'H', 'engine', t, true, 21 + i); });
    add('shred', 'shred');
    for (const s of ['grass', 'gravel', 'mown', 'stone', 'sand', 'wood'] as const) for (let i = 0; i < 4; i++) add(`step${s}${i}`, 'step', s, i + 1);
    for (const m of [62, 74, 50, 38, 68, 56, 80, 44]) add('p' + m, 'felt', m);
    for (const m of [62, 50, 72]) add('g' + m, 'pluck', m);
    add('water', 'water'); add('waves', 'waves');
    if (typeof window === 'undefined') return;
    try { const w = this.smith = new Worker(new URL('./forge.ts', import.meta.url), { type: 'module' }); w.onmessage = e => this.forged(e.data.k, e.data.p); w.onerror = e => { e.preventDefault(); w.terminate(); this.smith = null; this.busy = false; this.pump(); }; } catch { this.smith = null; }
    setTimeout(this.pump, 60);
  }
  private made = new Set<string>(); private pumping = true; private soon = '';
  private add(k: string, ...o: Order) { this.made.add(k); let g: ReturnType<typeof forge> | undefined; this.jobs.push({ k, o, run: () => { const r = (g ??= forge(o)).next(); if (r.done) { this.pcm.set(k, r.value); this.ready(k); } return !!r.done; } }); }
  /** The second thread has finished one. */
  private forged(k: string, p: Pcm) { const i = this.jobs.findIndex(j => j.k === k); this.busy = false; if (i >= 0) { this.jobs.splice(i, 1); this.pcm.set(k, p); try { this.ready(k); } catch (e) { console.warn('audio', e); } } this.pump(); }
  /** Work out the engine of a vehicle, once, when somebody uses it. The one being got on goes before everything else. */
  private want(id: VehicleId, most: number, soon: boolean) {
    const mo = voiceOf(id).motor, m = MOTORS[mo];
    m.bands.forEach((_, i) => { const k = mo + i; if (i < most && !this.made.has(k)) this.add(k, 'motor', mo, i); });
    if (soon) {
      if (!this.made.has('grit')) { this.add('grit', 'grit'); this.add('squeal', 'squeal'); } if (voiceOf(id).crackle && !this.made.has('pop0')) for (let i = 0; i < 3; i++) this.add('pop' + i, 'pop', i);
      this.soon = mo; const first = (k: string) => k === 'pink' ? 0 : k === 'grit' || k === 'squeal' || k.startsWith(mo) ? 1 : 2; this.jobs.sort((a, b) => first(a.k) - first(b.k));
    }
    if (!this.pumping && this.jobs.length && typeof window !== 'undefined') { this.pumping = true; setTimeout(this.pump, 0); }
  }
  private pump = () => {
    const j = this.jobs[0]; if (!j) { this.pumping = false; return; }
    if (this.smith) { if (!this.busy) { this.busy = true; this.smith.postMessage({ k: j.k, o: j.o }); } return; }
    let done = true; try { done = j.run(); } catch (e) { console.warn('audio', e); } if (done) this.jobs.splice(this.jobs.indexOf(j), 1); setTimeout(this.pump, this.soon && j.k.startsWith(this.soon) ? 4 : 12);
  };
  /** Finish all preparation at once (tests). */
  flush() { while (this.jobs.length) if (this.jobs[0].run()) this.jobs.shift(); }

  unlock() {
    if (this.broken) return;
    try {
      if (!this.ac) {
        const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!C) { this.broken = true; return; }
        this.ac = new C({ latencyHint: 'interactive' });
        this.attach(this.ac);
      }
      if (!this.paused && this.ac.state !== 'running') void this.ac.resume().catch(() => {});
    } catch { this.broken = true; this.kit = undefined; }
  }
  /** Build the graph on a context. Used by unlock() and by offline renders in the harness. */
  attach(ac: BaseAudioContext) {
    this.kit = new Kit(ac);
    for (const k of [...this.pcm.keys()]) this.ready(k);
    this.birds = new Birds(this.kit); this.applyVolume(0); this.ride.attach(this.kit); this.others.attach(this.kit); this.people.attach(this.kit);
  }
  private ready(key: string) {
    const k = this.kit, p = this.pcm.get(key); if (!k || !p) return;
    this.pcm.delete(key); // the context keeps its own copy
    if (key === 'room') { k.setRoom(p); return; }
    const b = k.buffer(key, p);
    if (key === 'pink') {
      const low = k.gain(0, k.amb), leaf = k.gain(0, k.amb), lf = k.filter('lowpass', 340, 0.3, low), hf = k.filter('bandpass', 3300, 0.45, leaf);
      k.loop(b, lf, 0.8); k.loop(b, hf, 1.13); this.wind = { low, leaf, lf, hf };
    } else if (key === 'shred') { const g = k.gain(0, k.machine), lp = k.filter('lowpass', 3000, 0.4, g); this.shred = { g, lp, src: k.loop(b, lp) }; }
    else if (key === 'water') { this.water = k.gain(0, k.amb); k.loop(b, this.water); }
    else if (key === 'waves') { const g = k.gain(0, k.amb), lp = k.filter('lowpass', 6000, 0.3, g); this.waves = { g, lp }; k.loop(b, lp); }
    else if (key === 'p38') { this.music = new Music(k); this.music.tune(this.song, this.radio); }
    if (key === this.tool + 'H') this.mount();
    if (this.ride.kind) this.ride.mount();
  }
  /** Connect the current machine's loops, fading the previous one out. */
  private mount() {
    const k = this.kit; if (!k) return;
    const S = k.get(this.tool + 'S'), H = k.get(this.tool + 'H'), now = k.ac.currentTime, old = this.eng;
    if (old) { old.out.gain.cancelScheduledValues(now); old.out.gain.setTargetAtTime(0, now, 0.07); for (const s of old.src) s.stop(now + 0.6); this.eng = undefined; }
    if (!S || !H) return;
    const out = k.gain(0, k.machine), lp = k.filter('lowpass', 900, 0.5, out), soft = k.gain(1, lp), hard = k.gain(0, lp);
    this.eng = { id: this.tool, out, lp, soft, hard, src: [k.loop(S, soft, 0.4), k.loop(H, hard, 0.4)] }; this.rate = 0.2; this.level = 0; this.wasOn = false; this.idleFor = 1e9;
  }
  setTool(id: ToolId) { if (id === this.tool && this.eng) return; this.tool = id; this.mount(); }

  prepareVehicle(id: VehicleId) { this.want(id, 9, true); }
  setVehicle(id: VehicleId | null) { if (id) this.want(id, 9, true); this.ride.set(id); }
  vehicle(s: VehicleSound) { this.ride.input(s); }
  traffic(list: readonly TrafficSound[]) { for (let i = 0; i < list.length && i < 3; i++) this.want(list[i].id, SLOW, false); this.others.input(list); }
  honk(id: VehicleId, dx: number, dz: number) { if (!this.paused) this.others.honk(id, dx, dz, !!this.ride.kind); }

  loadVoices(thrifty = false) { if (!this.people.mute) void this.people.load(thrifty); }
  hasVoice(line: number) { return this.people.ready(line); }
  talk(list: readonly TalkSound[], crowd = 0) { if (this.paused) return; this.people.input(list, crowd); if (this.people.duck !== this.duck) { this.duck = this.people.duck; this.applyVolume(this.duck < 1 ? 0.12 : 0.6); } }
  voiceLevel(line: number) { return this.people.level(line); }

  private song: Station | null = 'bay'; private radio = false;
  tune(id: Station | null, radio: boolean) { this.song = id; this.radio = radio; this.music?.tune(id, radio); }
  setVolume(master: number, music: number, voices?: number) { this.vol = clamp(master); this.mus = clamp(music); if (voices !== undefined) { this.people.volume(clamp(voices)); this.people.mute = !(voices > 0 && master > 0); } this.applyVolume(0.05); }
  private applyVolume(tc: number) {
    const k = this.kit; if (!k) return; const now = k.ac.currentTime, set = (p: AudioParam, v: number) => { if (tc) p.setTargetAtTime(v, now, tc); else p.value = v; };
    if (!this.paused) set(k.master.gain, this.vol ** 1.6 * 1.25); set(k.music.gain, this.mus ** 1.6 * 1.5 * this.duck);
  }
  setPaused(p: boolean) {
    if (p === this.paused) return; this.paused = p;
    const k = this.kit, ac = this.ac; if (!k) return;
    const now = k.ac.currentTime, g = k.master.gain; clearTimeout(this.pauseTimer);
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
    if (p) { g.linearRampToValueAtTime(0, now + 0.16); if (ac) this.pauseTimer = window.setTimeout(() => { if (this.paused) void ac.suspend().catch(() => {}); }, 220); }
    else { if (ac) void ac.resume().catch(() => {}); g.linearRampToValueAtTime(this.vol ** 1.6 * 1.25, now + 0.22); }
  }
  channel() { const k = this.kit; return k && !this.paused ? { ac: k.ac, out: k.sfx } : null; }
  play(s: Sfx, strength = 1) { const k = this.kit; if (!k || this.paused && this.ac?.state !== 'running') return; try {
    const now = k.ac.currentTime; let id = this.ride.kind, wait = 0; if (s === 'engineStart') wait = this.ride.crank(now); else if (s === 'engineStop') id = this.ride.cut(now) ?? id;
    playSfx(k, s, Math.min(1.5, Math.max(0.1, strength)), id ? voiceOf(id).starter : 'quiet', wait); } catch { /* a missed sound must never stop the game */ } }
  footstep(surface: Surface) {
    const k = this.kit; if (!k) return; this.foot ^= 1;
    k.shot(k.get(`step${surface}${Math.random() * 4 | 0}`), k.ac.currentTime + 0.005, k.pan(this.foot ? 0.14 : -0.14, k.sfx), { grass: 0.34, gravel: 0.42, mown: 0.34, stone: 0.3, sand: 0.3, wood: 0.42 }[surface] * (0.75 + 0.4 * Math.random()), 0.9 + 0.2 * Math.random());
  }
  /** Optional: where the listener stands, for the pond and the beehives. */
  setPosition(x: number, z: number) { this.pos.x = x; this.pos.z = z; }

  update(dt: number, s: ToolState) {
    const k = this.kit; if (!k || this.paused) return;
    this.tick += dt; if (this.tick < 1 / 40) return; // control rate
    dt = Math.min(this.tick, 0.1); this.tick = 0; this.clock += dt;
    const now = k.ac.currentTime, to = (p: AudioParam, v: number, tc = 0.04) => p.setTargetAtTime(v, now, tc);
    const e = this.eng, F = FEEL[this.tool];
    if (e) {
      const want = s.running, was = this.idleFor > 6; this.idleFor = want ? 0 : this.idleFor + dt;
      if (this.ride.kind) this.idleFor = 1e9;
      const on = this.idleFor < 6; // after a few quiet seconds the engine is switched off
      if (on && !this.wasOn && was) this.startAt = this.clock;
      this.wasOn = on;
      const since = this.clock - this.startAt, L = clamp(s.load); this.load += ((want && !s.blocked ? L : 0) - this.load) * Math.min(1, dt * 9);
      this.cough += dt * (7 + 5 * Math.sin(this.clock * 2.3));
      const stut = s.blocked && want ? 0.5 + 0.5 * Math.sin(this.cough * 2.1) * Math.sin(this.cough * 0.83 + 1) : 0;
      let rt = !on ? 0.16 : !want ? F.idle : s.blocked ? F.idle + (F.run - F.idle) * 0.42 * stut : F.run - F.sag * this.load, tc = !on ? 0.5 : want ? 0.16 : 0.32;
      if (on && since < 0.55) { rt = since < 0.16 ? 0.3 : F.run * 1.08; tc = 0.12; } // catch and flare
      this.rate += (rt - this.rate) * (1 - Math.exp(-dt / tc));
      const hunt = 1 + 0.012 * Math.sin(this.clock * 5.3) + 0.009 * Math.sin(this.clock * 8.9 + 1) + (Math.random() - 0.5) * 0.008;
      const rn = clamp((this.rate - F.idle) / (F.run - F.idle)), lv = !on ? 0 : (0.40 + 0.42 * rn + 0.18 * this.load) * (s.blocked && want ? 0.55 + 0.45 * stut : 1);
      this.level += (lv - this.level) * (1 - Math.exp(-dt / (on ? 0.09 : 0.4)));
      for (const q of e.src) to(q.playbackRate, Math.max(0.05, this.rate * hunt), 0.03);
      to(e.out.gain, this.level * F.gain); to(e.hard.gain, 0.12 * rn + 0.62 * this.load); to(e.soft.gain, 1 - 0.45 * this.load); to(e.lp.frequency, F.lp * (0.42 + 0.58 * rn + 0.75 * this.load));
    }
    this.ride.update(dt, now); this.others.update(dt, now, !!this.ride.kind);
    if (this.shred) {
      const L = this.load; this.bump += (L - this.bump) * Math.min(1, dt * 2.5);
      const lively = clamp(0.8 + 1.4 * (L - this.bump)); // entering a thick patch bites a little harder
      to(this.shred.g.gain, L < 0.01 ? 0 : (0.16 + 1.0 * L ** 0.75) * lively, 0.035); to(this.shred.lp.frequency, 2100 + 4700 * L, 0.05); to(this.shred.src.playbackRate, F.shred * (0.9 + 0.16 * L + 0.02 * Math.min(5, s.speed)), 0.08);
    }
    // weather
    if (this.clock > this.gustNext) { this.gustTo = Math.random() ** 1.4; this.gustNext = this.clock + 2.5 + Math.random() * 6; }
    this.gust += (this.gustTo - this.gust) * Math.min(1, dt * 0.55);
    if (this.wind) { const g = this.gust, f = 0.5 + 0.5 * Math.sin(this.clock * 1.7) * Math.sin(this.clock * 0.61); to(this.wind.low.gain, 0.055 + 0.20 * g, 0.4); to(this.wind.lf.frequency, 240 + 330 * g, 0.5); to(this.wind.leaf.gain, 0.022 + 0.13 * g * (0.65 + 0.35 * f), 0.3); to(this.wind.hf.frequency, 2700 + 1500 * g, 0.5); }
    if (this.water) { const d = pondDist(this.pos.x, this.pos.z), m = Math.max(0, d - 1) * Math.min(POND.rx, POND.rz); to(this.water.gain, 0.30 * Math.exp(-m / 5.5), 0.3); }
    if (this.waves) { const m = Math.max(0, this.pos.z - shoreZ(this.pos.x)); to(this.waves.g.gain, m > 130 ? 0 : 0.55 * Math.exp(-m / 26), 0.3); to(this.waves.lp.frequency, 900 + 6500 * Math.exp(-m / 22), 0.3); }
    try {
      this.birds?.update(now, this.gust);
      if (this.mus > 0.01) this.music?.update(now);
      const hive = Math.hypot(this.pos.x - 39.8, this.pos.z + 5.4) < 9;
      if (this.clock > this.beeAt) { this.beeAt = this.clock + (hive ? 3 + Math.random() * 5 : 26 + Math.random() * 50); this.bee(k, now); }
      if (this.clock > this.dogAt) { this.dogAt = this.clock + 70 + Math.random() * 120; this.dog(k, now); }
    } catch { /* keep playing whatever is already scheduled */ }
  }

  private bee(k: Kit, t: number) {
    const d = 2.6 + Math.random() * 2.4, N = 90, F = new Float32Array(N), A = new Float32Array(N), f = 205 + 40 * Math.random(), c = 0.3 + 0.4 * Math.random(); let w = 0;
    for (let i = 0; i < N; i++) { const u = i / (N - 1); w = w * 0.85 + (Math.random() - 0.5) * 0.02; F[i] = f * (1.05 - 0.1 / (1 + Math.exp(-(u - c) * 16)) + w); A[i] = 0.055 * Math.exp(-(((u - c) / 0.17) ** 2)) * Math.sin(Math.PI * u) ** 0.3; } A[0] = A[N - 1] = 0;
    const s = Math.random() < 0.5 ? -1 : 1, out = k.gain(1, k.amb), b = k.filter('bandpass', 620, 0.8, out);
    let dest: AudioNode = b; if (k.ac.createStereoPanner) { const p = k.ac.createStereoPanner(); p.pan.setValueAtTime(-0.9 * s, t); p.pan.linearRampToValueAtTime(0.9 * s, t + d); p.connect(b); dest = p; }
    k.curve(t + 0.02, d, F, A, dest, 'sawtooth');
  }
  private dog(k: Kit, t: number) {
    const p = k.pan(Math.random() * 1.6 - 0.8, k.amb), lp = k.filter('lowpass', 1150, 0.5, p), bp = k.filter('bandpass', 640, 1.1, lp), send = k.gain(1.6, k.verb); lp.connect(send); let x = t + 0.05;
    for (let i = 0; i < 2 + (Math.random() * 2 | 0); i++) {
      const N = 24, F = new Float32Array(N), A = new Float32Array(N), f = 360 + 30 * Math.random(); for (let j = 0; j < N; j++) { const u = j / (N - 1); F[j] = f * (0.75 + 0.5 * Math.sin(Math.PI * u ** 0.6)); A[j] = 0.05 * Math.sin(Math.PI * u ** 0.45); } A[0] = A[N - 1] = 0;
      k.curve(x, 0.15, F, A, bp, 'sawtooth'); x += 0.34 + 0.16 * Math.random();
    }
  }
}
