import * as THREE from 'three';
import { CLEAR_AT, GARDEN, STATS, TOOL_SHAPE, type UpgradeId } from './config.ts';
import { Collision, type Collider } from './collide.ts';
import { CutMask } from './cutmask.ts';
import * as eco from './economy.ts';
import { floorAt, heightAt } from './ground.ts';
import { POST, SHOWROOM, TRAVEL, allowedSpot, deckAt, placeAt, type TravelId } from './town.ts';
import { AREAS, AREA_BY_ID, STATIONS, YARD, areaAt, inRect, pathDist, type AreaId } from './layout.ts';
import { Fares, STOPS } from './fares.ts';
import { jobLevel, JOBS, playerLevel, type Job } from './levels.ts';
import { Book, claim as claimGift, stamp as spendStamps } from './book.ts';
import { FISH_SPOT, Jobs, STARS, STARS_BONUS, STAR_PAY, door } from './jobs.ts';
import { Player } from './player.ts';
import { View } from './view.ts';
import { buyVehicle, givePlate, ownedOf, repaint, sizeOf, store as putAway, takeOut } from '../vehicles/garage.ts';
import type { Homes, Host } from '../home/index.ts';
import { Ride, detailFor } from '../vehicles/ride.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Emote, Look, Motion } from '../people/types.ts';
import { QUALITY, guessQuality, levelFor, lower, safeQuality } from './quality.ts';
import { setLens, TOUCH } from './device.ts';
import { Pacer } from './pace.ts';
import { Speed } from '../ui/speed.ts';
import { selfTest, TEST } from '../ui/selftest.ts';
import { MOVING, PASSES } from '../env/sun.ts';
import { Bench } from './bench.ts';
import { Passenger, type Under } from '../life/passenger.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { BENCH } from '../people/human.ts';
import { body as setBody, buy as buyItem, wear as wearItem, type Slot } from '../people/wardrobe.ts';
import type { Sfx, AudioModule, Ctx, EnvironmentModule, FxModule, DriveHud, GameApi, GameModule, GameState, InputModule, LoadStep, Prompt, Quality, QualityId, TrafficSound, TownCard, TownScene, Settings, ToolState, ToolsModule, UiModule, VehicleShow, WorldModule } from './types.ts';

// The town keeps its own save. The first time, it picks up what was earned while the two games were one, and leaves that save alone.
const SAVE = 'bennang-save-v1', PREFS = 'bennang-settings-v1', OLD_SAVE = 'catco-save-v1', OLD_PREFS = 'catco-settings-v1', OPEN = 'pollan-world-open', FELL = 'pollan-world-fell', FRESH = 'pollan-world-phone', AGAIN = 'pollan-world-again', PACE = 'pollan-pace';
const store = {
  get(k: string) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* private mode or full: play on without saving */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* same */ } },
};

export interface Parts {
  world: WorldModule; env: EnvironmentModule; grass: GameModule; tools: ToolsModule; fx: FxModule;
  audio: AudioModule; input: InputModule;
  /** Makes the player's own body, at a level of detail. */
  human?: (detail: number, look: Look) => Body;
  /** Homes to go into. */
  home?: (h: Host) => Homes;
  /** Townspeople and traffic. */
  life?: (ctx: Ctx, col: Collision) => Townsfolk;
}
const NOBODY: TrafficSound[] = [];
/** Pedals while somebody climbs on or off behind. */
const HELD = { gas: 0, steer: 0, hand: true };
const SEATED: NonNullable<Motion['seat']> = { kind: 'bench', seat: BENCH, t: 0, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 };
/** What the game needs of src/life. `on` is the vehicle under the player, from getting on until they are off again. */
export interface Townsfolk { /** somebody sits there or is on the way */ seatTaken?(p: { x: number; z: number }): boolean; /** the player makes a gesture */ greet?(emote: Emote): number[] | void; /** soft shadow under the player's feet, 0 to 1 */ ground?(x: number, y: number, z: number, strength: number, yaw?: number, speed?: number): void; readonly solids: Collider[]; /** Vehicles out on the road. */ readonly traffic: readonly { i: number; id: VehicleId; x: number; z: number; v: number; braking: boolean }[]; onHorn: (x: number, z: number) => void; init(progress?: (p: number) => void): Promise<void>; update(dt: number, player: { x: number; z: number; y: number; vx: number; vz: number }, on?: { x: number; z: number; yaw: number; v: number; r: number } | null, seat?: { x: number; z: number } | null): void; setQuality(q: Quality): void }
/** What the game needs of src/people/human.ts. */
export interface Body { readonly root: THREE.Object3D; readonly parcelAt: THREE.Object3D; readonly rodAt: THREE.Object3D; /** the gesture going on */ readonly emote: Emote | null; setLook(l: Look): void; update(dt: number, m: Motion): void; dispose(): void }

/** A throwaway context, only to ask which graphics chip this is before the real one is made. */
function probe(): QualityId {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) throw new Error('WebGL 2 is not available');
  const id = guessQuality(gl); gl.getExtension('WEBGL_lose_context')?.loseContext(); return id;
}

/** How many steps below the guess a phone starts, because the page was cut off there. */
const fell = () => TEST ? 0 : Math.min(2, Math.max(0, Number(store.get(FELL)) || 0));

const guessed = (q: QualityId) => (TOUCH ? lower(q, fell()) : q);
/** Seconds between frames while nothing is drawn. */
const pulse = () => new Promise<number[]>(done => { const t: number[] = []; let last = 0; const f = (now: number) => { if (last) t.push((now - last) / 1000); last = now; if (t.length < 9) requestAnimationFrame(f); else done(t.slice(2)); }; requestAnimationFrame(f); setTimeout(() => done(t.length ? t : [1 / 60]), 1500); });

function loadSettings(): Settings {
  const s: Settings = { quality: 'auto', volume: 0.8, music: 0.45, sensitivity: 1, autoCut: matchMedia('(pointer: coarse)').matches, invertY: false, lang: 'vi', fov: 68, view: 'third' };
  try {
    const d = JSON.parse(store.get(PREFS) ?? store.get(OLD_PREFS) ?? '{}');
    for (const k of Object.keys(s) as (keyof Settings)[]) if (typeof d[k] === typeof s[k]) (s as unknown as Record<string, unknown>)[k] = d[k];
  } catch { /* defaults */ }
  if (s.view !== 'first') s.view = 'third';
  if (TEST || (s.quality !== 'auto' && !QUALITY[s.quality])) s.quality = 'auto';
  // phones have a level of their own since then: whoever was put on a low one before starts afresh, once
  const fresh = TOUCH && !store.get(FRESH), died = TOUCH && !fresh && store.get(OPEN) === '1'; if (fresh) store.set(FRESH, '1');
  const safe = fresh ? 'auto' : safeQuality(s.quality, TOUCH, died);
  if (died && s.quality === 'auto') store.set(FELL, String(Math.min(2, fell() + 1)));
  if (safe !== s.quality) { s.quality = safe; store.set(PREFS, JSON.stringify(s)); }
  // language is shared with the rest of the Pollan site
  const q = new URLSearchParams(location.search).get('lang');
  s.lang = (q === 'en' || q === 'vi' ? q : store.get('pollan-lang')) === 'en' ? 'en' : 'vi';
  return s;
}

export class Game implements GameApi {
  readonly ctx: Ctx;
  state: GameState = eco.newState();
  settings: Settings = loadSettings();
  hasSave = false;
  isTouch = matchMedia('(pointer: coarse)').matches;
  player!: Player;
  jobs!: Jobs; fares!: Fares; book!: Book;
  ride!: Ride;
  private view!: View;
  private motion: Motion = { speed: 0, side: 0, air: null, seat: null, helmet: false, hold: null };
  private shown: VehicleShow | null = null; private looked = 0;
  private bench = new Bench(); private mirror: { turn: number; yaw: number; key: string } | null = null;
  private parts!: Parts;
  private ui!: UiModule;
  private col!: Collision;
  private saved: eco.SaveData | null = null;
  private tool: ToolState = { running: false, load: 0, speed: 0, forward: 0, lookDX: 0, lookDY: 0, fill: 0, blocked: false };
  private bar = { x: 0, z: 0, yaw: 0, on: false };
  private prompt: Prompt = null;
  private saveIn = 10; private fullTold = false; private idle = 0; private progIn = 0;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private auto: QualityId; private strong = false;
  private perf = { t: 0, n: 0, bad: 0, wait: 4 };
  private last = 0; private titleT = 0; private readied: Ride['id'] = null;

  private level(id: QualityId) { return levelFor(id, this.isTouch, this.strong); }
  private pacer = new Pacer(); private speed: Speed | null = null;
  /** Set while the page is in front, gone when it is left in the ordinary way: still there at the next start, it was cut off. */
  private watchOpen() { const mark = () => (document.hidden ? store.del(OPEN) : store.set(OPEN, '1')); mark(); document.addEventListener('visibilitychange', mark); addEventListener('pageshow', mark); addEventListener('pagehide', () => store.del(OPEN)); }

  constructor(canvas: HTMLCanvasElement) {
    this.watchOpen();
    // 'low' draws straight to the screen, where phones smooth edges almost for free. The rest do it in post.
    const low = (this.settings.quality === 'auto' ? guessed(probe()) : this.settings.quality) === 'low';
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: low, powerPreference: 'high-performance', stencil: false });
    renderer.shadowMap.enabled = true;
    // Flat values taken from the first corner of a triangle, as Apple's chips do it. Otherwise Safari writes the list of corners anew for every length a mesh is drawn at. All three corners carry the same value here.
    const pv = renderer.getContext().getExtension('WEBGL_provoking_vertex') as { provokingVertexWEBGL(m: number): void; FIRST_VERTEX_CONVENTION_WEBGL: number } | null; pv?.provokingVertexWEBGL(pv.FIRST_VERTEX_CONVENTION_WEBGL);
    const guess = guessQuality(renderer.getContext()); this.auto = guessed(guess); this.strong = this.isTouch && guess !== 'low';
    const camera = new THREE.PerspectiveCamera(this.settings.fov, innerWidth / innerHeight, 0.05, 900);
    const scene = new THREE.Scene();
    scene.add(camera);
    const V = (v: THREE.Vector3) => ({ value: v });
    this.ctx = {
      renderer, scene, camera, mask: new CutMask(),
      quality: this.level(this.settings.quality === 'auto' ? this.auto : this.settings.quality),
      uniforms: { uTime: { value: 0 }, uWind: { value: new THREE.Vector2(0.4, 0.2) }, uSunDir: V(new THREE.Vector3(0, 1, 0)), uSunColor: { value: new THREE.Color(3, 2.8, 2.4) }, uPlayer: V(new THREE.Vector3()), uBlade: V(new THREE.Vector3()) },
    };
    this.saved = eco.parseSave(store.get(SAVE) ?? store.get(OLD_SAVE));
    this.hasSave = !!this.saved;
    if (this.saved) this.state = this.saved.s;
  }

  async start(parts: Parts, ui: UiModule, extra: Collider[]) {
    this.parts = parts; this.ui = ui;
    this.col = new Collision(extra);
    this.player = new Player(this.col); this.jobs = new Jobs(this.state.town); this.fares = new Fares(this.state.town); this.levels(); this.book = new Book(() => this.state); this.book.onDone = (m, week) => { parts.audio.play('clear', 0.4); ui.missionDone(m, week); }; this.book.open();
    this.view = new View(this.col); this.ride = new Ride(this.ctx, this.col);
    this.ride.onEvent = e => {
      const a = parts.audio, car = this.ride.drive?.spec.kind === 'car';
      if (e === 'open') a.play('doorOpen'); else if (e === 'shut') a.play('doorShut'); else if (e === 'stand') a.play('stand');
      else if (e === 'start') { a.setVehicle(this.ride.id); a.play('engineStart'); parts.input.setDriving(true); this.player.pitch = car ? -0.15 : -0.17; }
      else if (e === 'stop') { a.setVehicle(null); a.play('engineStop'); parts.input.setDriving(false); }
      else if (e === 'left') { this.keepSpot(); this.save(); }
    };
    this.player.onLand = v => { parts.audio.play('land', Math.min(1, v / 6)); };
    this.player.onStep = () => {
      const p = this.player.pos, town = this.place(); if (this.home?.inside) return parts.audio.footstep('stone');
      if (town && town !== 'lane') return parts.audio.footstep(town === 'pier' ? 'wood' : deckAt(p.x, p.z) > heightAt(p.x, p.z) - 0.02 || Math.abs(p.x) < 2.8 ? 'stone' : town === 'beach' ? 'sand' : town === 'gateGreen' ? 'mown' : 'stone');
      const inGrass = areaAt(p.x, p.z) && pathDist(p.x, p.z) > 0;
      parts.audio.footstep(!inGrass ? 'gravel' : this.ctx.mask.heightFrac(p.x, p.z) < 0.2 ? 'mown' : 'grass');
    };
    // shares of the bar, close to how long each part really takes
    const steps: [GameModule, number, LoadStep][] = [[parts.world, GARDEN ? 0.45 : 0.6, 'town'], [parts.env, 0.22, 'trees'], ...(GARDEN ? [[parts.grass, 0.1, 'trees'], [parts.tools, 0.05, 'trees']] as [GameModule, number, LoadStep][] : []), [parts.fx, 0.02, 'light']];
    let done = 0; ui.setLoading(0, 'town');
    for (const [m, w, name] of steps) {
      await m.init(p => ui.setLoading(done + w * Math.min(1, Math.max(0, p)), name));
      done += w; ui.setLoading(done, name);
      await new Promise(r => setTimeout(r)); // let the bar repaint
    }
    await this.ride.init([...new Set<VehicleId>(['vario160', 'huracan', ...(this.state.garage.out ? [this.state.garage.out.id] : [])])]); this.ride.show(SHOWROOM.display, ['vario160', 'huracan']);
    this.embody();
    this.home = parts.home?.({ ctx: this.ctx, col: this.col, player: this.player, env: parts.env, body: () => this.body?.root ?? null, state: () => this.state, play: s => parts.audio.play(s), short: () => ui.denied('money'), save: () => this.save(), screen: s => { if (s === 'closet') this.openCloset(); else this.open(s); }, cut: () => { this.view.cut(); this.view.ceil = this.home?.inside ? this.home.inside.h - 0.32 : Infinity; } });
    if (parts.life) { this.life = parts.life(this.ctx, this.col); this.passenger = new Passenger(this.ctx); this.life.onHorn = (x, z) => { const c = this.ctx.camera.position, m = this.life!.traffic.find(t => t.x === x && t.z === z); parts.audio.honk(m?.id ?? 'vario160', ...this.toView(x - c.x, z - c.z)); }; await this.life.init(p => ui.setLoading(done + (1 - done) * 0.97 * p, 'light')); this.col.loose.push(...this.life.solids); }
    this.restore(); if (!GARDEN) this.lawnText = this.ctx.mask.serialize(); // now, not in the middle of the first walk
    if (GARDEN) parts.tools.setTool(this.state.tool, STATS.width[this.state.levels.width], true);
    parts.audio.setTool(this.state.tool);
    this.applySettings();
    parts.input.onRelease = () => { if (this.ui.screen === 'play') this.open('pause'); };
    let later = 0; addEventListener('resize', () => { if (!this.isTouch) return this.resize(); clearTimeout(later); later = window.setTimeout(this.resize, 120); }); // Safari sends a whole row of them while its bars slide
    PASSES.add(w => { if (!this.ctx.quality.beat || !this.body) return; if (w === 'far') this.body.root.visible = false; });
    MOVING.add(() => this.body?.root).add(() => (this.ride.busy ? this.ride.model?.root : null)); // the wide shadow map of a phone; camera() shows it again
    this.resize();
    let back = -1e9; document.addEventListener('visibilitychange', () => {
      if (!document.hidden) { back = performance.now(); return; }
      this.save();
      if (this.ui.screen === 'play') this.open('pause');
    });
    addEventListener('pagehide', () => this.save());
    this.ctx.renderer.domElement.addEventListener('webglcontextlost', e => {
      e.preventDefault(); this.save(); this.ctx.renderer.setAnimationLoop(null);
      // Safari takes the graphics away from a page in the background: start again by itself when it is looked at, but not over and over
      const aside = document.hidden || performance.now() - back < 4000, again = Math.abs(Date.now() - Number(store.get(AGAIN))) < 120000;
      if (!aside || again || TEST) return ui.fatal('context');
      const go = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', go); store.set(AGAIN, String(Date.now())); location.reload(); }; document.addEventListener('visibilitychange', go); go();
    });
    await this.firstFrames(p => ui.setLoading(done + (1 - done) * p, p < 0.5 ? 'light' : 'ready'));
    if (this.isTouch) this.pacer.screen(await pulse());
    if (TEST) return this.test();
    this.speed = Speed.make(this.ctx.renderer, () => { const q = this.settings.quality; return `${q === 'auto' ? 'auto: ' : ''}${this.ctx.quality.id}${this.pacer.scale < 1 ? ` at ${Math.round(this.pacer.scale * 100)}%` : ''}${this.pacer.beat > 0.02 ? ', screen at 30' : ''}`; });
    ui.setLoading(1, 'ready');
    ui.show('title');
    this.last = performance.now();
    this.ctx.renderer.setAnimationLoop(this.frame);
  }

  /** `?speed=test`: no game, only the drawing of two fixed views, timed. */
  private test() {
    const { ctx, parts, player: p } = this; this.ui.show('play'); this.started = true;
    return selfTest({ ctx, env: parts.env, stand: (x, z, yaw) => {
      p.place(x, z, yaw); p.pitch = -0.08; this.view.cut(); ctx.uniforms.uTime.value = 20;
      for (let i = 0; i < 3; i++) { this.camera(0.02, true); ctx.camera.updateMatrixWorld(true); this.folk(0.02); parts.world.setTown(this.scene()); parts.world.update(0.02); parts.env.update(0.02); }
    } });
  }

  /** Draw the views the player is about to see behind the loading picture, so nothing is left to stutter over afterwards. */
  private async firstFrames(progress: (p: number) => void) {
    const { ctx, parts } = this, gl = ctx.renderer.getContext() as WebGL2RenderingContext;
    const drawn = async () => { // the graphics chip says when it has really finished
      const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); if (!s) return;
      for (const t = performance.now(); performance.now() - t < 60000;) { await new Promise(r => setTimeout(r, 16)); const k = gl.clientWaitSync(s, 0, 0); if (k !== gl.TIMEOUT_EXPIRED) break; }
      gl.deleteSync(s);
    };
    this.titleCamera(0); ctx.scene.updateMatrixWorld(true); progress(0.05);
    if (this.isTouch && !TEST) { this.floor(); this.sized(this.pacer.from(store.get(PACE), this.ctx.quality.id)); }
    parts.env.recall?.(store); await parts.env.warm(p => progress(0.05 + p * 0.45));
    for (const title of [false, true]) {
      if (title) this.titleCamera(0); else this.camera(0, true);
      ctx.camera.updateMatrixWorld(true); parts.world.setTown(null); parts.world.update(0); parts.env.update(0); parts.env.render(0);
      await drawn(); progress(title ? 1 : 0.75);
      if (!title && !TEST) await parts.env.tune?.(store); // in the street, where there is most to draw
    }
  }

  private restore() {
    const d = this.saved, s = this.state, m = this.ctx.mask;
    if (!GARDEN) this.player.place(TRAVEL.town.x, TRAVEL.town.z, TRAVEL.town.yaw);
    if (!GARDEN) this.player.pitch = -0.08;
    this.ride.sync(s.garage);
    if (d) {
      this.jobs.resume(d.carry);
      if (!m.deserialize(d.mask)) for (const a of AREAS) s.cleared[a.id] = false;
      if (isFinite(d.pos[0]) && isFinite(d.pos[1]) && allowedSpot(d.pos[0], d.pos[1])) { const p = { x: d.pos[0], z: d.pos[1] }; this.col.resolve(p, 0.32); this.player.place(p.x, p.z, d.pos[2]); }
    }
    for (const [i, a] of AREAS.entries()) {
      m.allowed[i] = s.unlocked[a.id];
      s.progress[a.id] = Math.min(1, m.progress(a.id) / CLEAR_AT);
      if (a.gate && s.unlocked[a.id]) { this.col.openGate(a.id); this.parts.world.openGate(a.id, true); }
    }
  }

  /** The save knows where the vehicle was left, also in the middle of a drive. */
  private keepSpot() { const o = this.ride.spot(); if (o && this.state.garage.out) this.state.garage.out = o; }
  private lawnText?: string; // nothing is mown in town, so once is enough
  private save() {
    if (!this.player || !this.started) return;
    this.keepSpot();
    const at = this.home?.street, p = at ?? this.player.pos;
    const d: eco.SaveData = { v: 1, s: this.state, mask: GARDEN ? this.ctx.mask.serialize() : (this.lawnText ??= this.ctx.mask.serialize()), pos: [p.x, p.z, at?.yaw ?? this.player.yaw] }, c = this.jobs.carry; if (c) d.carry = { to: c.to, left: c.left };
    store.set(SAVE, JSON.stringify(d)); if (this.isTouch) store.set(PACE, this.pacer.note(this.ctx.quality.id));
    this.hasSave = true; this.saveIn = 15;
  }

  // ---- GameApi ----
  buyVehicle(id: VehicleId, paint: string): boolean {
    const r = buyVehicle(this.state, id, paint); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.parts.audio.play('buy'); this.save(); return true;
  }
  plateOf(id: VehicleId): string | null { const had = ownedOf(this.state.garage, id)?.plate, n = givePlate(this.state.garage, id); if (n && !had) { if (this.state.garage.out?.id === id) this.ride.sync(this.state.garage); this.save(); } return n; }
  sound(s: Sfx, strength?: number): void { this.parts.audio.play(s, strength); }
  repaintVehicle(id: VehicleId, paint: string): boolean {
    const r = repaint(this.state, id, paint); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.parts.audio.play('buy'); this.ride.sync(this.state.garage); this.save(); return true;
  }
  takeOutVehicle(id: VehicleId): boolean {
    if (this.ride.busy || !takeOut(this.state.garage, id, SHOWROOM.spawn)) return false;
    this.ride.sync(this.state.garage); this.save(); return true;
  }
  storeVehicle(): boolean { if (this.ride.busy || !putAway(this.state.garage)) return false; this.ride.sync(this.state.garage); this.save(); return true; }
  showVehicle(v: VehicleShow | null) { this.shown = v; if (!v) { this.ctx.camera.clearViewOffset(); this.ride.pose(null); this.view.cut(); } }
  leaveVehicle() { this.ride.exit(); }
  openCloset() { if (this.ride.busy || this.bench.at || !this.body || this.jobs.phase !== 'off') { if (this.ui.screen === 'pause') this.resume(); this.parts.audio.play('denied'); return; } this.open('closet'); }
  showLook(look: Look | null, turn: number) {
    if (!look) { if (this.mirror) { this.mirror = null; this.body?.setLook(this.state.wardrobe.look); this.ctx.camera.clearViewOffset(); this.resize(); this.view.cut(); } return; }
    const m = (this.mirror ??= { turn: 0, yaw: this.openSide(), key: '' }), key = JSON.stringify(look); m.turn = turn; if (key !== m.key) { m.key = key; this.body?.setLook(look); }
  }
  buyItem(slot: Slot, id: string): boolean {
    const r = buyItem(this.state, slot, id); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.parts.audio.play('buy'); this.save(); return true;
  }
  wearItem(slot: Slot, id: string, colour?: number, trim?: number): boolean { const ok = wearItem(this.state.wardrobe, slot, id, colour, trim) === 'ok'; if (ok) this.parts.audio.play('click'); return ok; }
  setBody(build: Look['build'], skin: number): boolean { return setBody(this.state.wardrobe, build, skin) === 'ok'; }
  emote(id: Emote) { if (this.ui.screen !== 'play' || this.ride.busy || this.jobs.phase !== 'off' || this.jobs.carry || this.player.air !== null) return; this.motion.emote = id; this.book.greet(this.life?.greet?.(id) || []); }
  openBook() { if (this.jobs.phase !== 'off') { this.parts.audio.play('denied'); return; } this.book.open(); this.open('book'); }
  claim(key: string) { const g = claimGift(this.state, key); if (g) { this.parts.audio.play('sell', 0.5); this.save(); } return g; }
  stamp(key: string): boolean {
    const ok = spendStamps(this.state, key) === 'ok'; this.parts.audio.play(ok ? 'buy' : 'denied'); if (ok) { if (key.startsWith('paint')) this.ride.sync(this.state.garage); else this.body?.setLook(this.state.wardrobe.look); this.save(); } return ok;
  }
  /** The side on which there is most room for somebody looking at the player: where the camera is, or else the next free one. */
  private under(): Under | null { const r = this.ride, d = r.drive; return r.busy && d && r.model && d.spec.kind === 'bike' ? { tilt: r.model.tilt, build: BUILD[r.id!]!, x: d.x, z: d.z, yaw: d.yaw, v: d.v } : null; }
  private openSide(): number {
    const p = this.player, room = (a: number) => { let d = 0.4; while (d < 3.4 && !this.col.blocks(p.pos.x + Math.sin(a) * d, p.pos.z + Math.cos(a) * d, 0.25)) d += 0.2; return d; };
    let best = p.yaw, most = 0; for (let i = 0; i < 16; i++) { const a = p.yaw + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 8, d = room(a); if (d > most + 0.3) { most = d; best = a; } } return best;
  }
  private driving(): DriveHud | null { const d = this.ride.drive; return this.ride.riding && d ? { id: this.ride.id!, speed: Math.abs(d.v), reverse: d.reversing && d.v < 0.4 } : null; }
  buy(id: UpgradeId): boolean {
    const r = eco.buy(this.state, id);
    if (r !== 'ok') { this.parts.audio.play('denied'); this.ui.denied(r); return false; }
    this.parts.audio.play('buy');
    if (id === 'width') { this.parts.tools.setTool(this.state.tool, STATS.width[this.state.levels.width]); this.parts.audio.setTool(this.state.tool); }
    this.fullTold = false;
    const p = this.player.pos;
    this.parts.fx.burst('upgrade', p.x - Math.sin(this.player.yaw) * 1.4, p.y + 0.6, p.z - Math.cos(this.player.yaw) * 1.4);
    this.save();
    return true;
  }
  setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    if (key === 'quality') value = safeQuality(value as Settings['quality'], this.isTouch, false) as Settings[K];
    this.settings[key] = value;
    store.set(PREFS, JSON.stringify(this.settings));
    if (key === 'lang') store.set('pollan-lang', String(value));
    if (key === 'quality') { store.del(FELL); if (value === 'auto' && this.isTouch) this.auto = guessQuality(this.ctx.renderer.getContext()); this.setQuality(value === 'auto' ? this.auto : (value as QualityId)); }
    this.applySettings();
  }
  private applySettings() {
    const s = this.settings;
    this.parts.audio.setVolume(s.volume, s.music);
    this.parts.input.setSensitivity(s.sensitivity);
    this.parts.input.setAutoCut(s.autoCut);
    this.resize();
  }
  passenger?: Passenger; private home?: Homes; private life?: Townsfolk; private heard: TrafficSound[] = []; private pool: TrafficSound[] = [];
  /** A place relative to the camera: metres to its right and ahead of it. */
  private toView(x: number, z: number): [number, number] { const e = this.ctx.camera.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, rx = e[0] / l, rz = e[2] / l; return [x * rx + z * rz, x * rz - z * rx]; } private lastAt = { x: 0, z: 0 };
  /** People and traffic see where the player is, how fast they come, and what they drive. */
  private folk(dt: number) {
    if (!this.life) return; if (dt <= 0) { this.parts.audio.traffic(NOBODY); return; } const p = this.player.pos, l = this.lastAt, d = this.ride.busy ? this.ride.drive : null, x = d?.x ?? p.x, z = d?.z ?? p.z, far = Math.hypot(x - l.x, z - l.z) > 3, vx = far ? 0 : (x - l.x) / dt, vz = far ? 0 : (z - l.z) / dt; l.x = x; l.z = z;
    this.passenger?.update(dt, this.fares, this.under());
    this.life.update(dt, { x, z, y: p.y, vx, vz }, d && { x: d.x, z: d.z, yaw: d.yaw, v: d.v, r: d.spec.kind === 'car' ? 1 : 0.4 }, this.bench.at);
    const c = this.ctx.camera.position, near = this.heard, list = this.life.traffic; near.length = 0; let n = 0;
    for (const m of list) { const dx = m.x - c.x, dz = m.z - c.z, d2 = dx * dx + dz * dz; if (d2 > 3600) continue; const e = (this.pool[n] ??= { id: m.id, key: 0, dx: 0, dz: 0, v: 0, load: 0 }); n++; const [a, b] = this.toView(dx, dz); e.id = m.id; e.key = m.i; e.dx = a; e.dz = b; e.v = Math.abs(m.v); e.load = m.braking ? 0 : Math.min(1, 0.25 + Math.abs(m.v) / 14); near.push(e); }
    near.sort((a, b) => a.dx * a.dx + a.dz * a.dz - b.dx * b.dx - b.dz * b.dz); this.parts.audio.traffic(near);
  }
  private body?: Body; private bodyDetail = 0;
  /** The player's body, made again when the graphics setting asks for another level of detail. */
  private embody() {
    const d = detailFor(this.ctx.quality); if (!this.parts.human || d === this.bodyDetail) return;
    const old = this.body; this.body = this.parts.human(d, this.state.wardrobe.look); this.bodyDetail = d;
    if (old) { old.root.parent?.add(this.body.root); this.body.root.position.copy(old.root.position); this.body.root.rotation.copy(old.root.rotation); this.body.root.visible = old.root.visible; old.dispose(); } else this.ctx.scene.add(this.body.root);
  }
  private setQuality(id: QualityId) {
    if (this.ctx.quality.id === id) return;
    const q = (this.ctx.quality = this.level(id)); this.pacer.reset();
    for (const m of [this.parts.world, this.parts.env, ...(GARDEN ? [this.parts.grass, this.parts.tools] : []), this.parts.fx]) m.setQuality?.(q);
    if (this.started) this.embody(); this.life?.setQuality(q);
    this.perf = { t: 0, n: 0, bad: 0, wait: 3 };
    this.resize();
  }
  resume() {
    this.parts.audio.unlock(); this.parts.audio.setPaused(false);
    this.ui.show('play');
    this.parts.input.setActive(true);
    this.parts.input.read(); // drop whatever piled up in the menu
    this.perf.wait = 2; this.pacer.settle();
  }
  private open(screen: 'pause' | 'shop' | 'dealer' | 'garage' | 'closet' | 'decor' | 'book') {
    this.ui.show(screen);
    this.parts.input.setActive(false);
    this.parts.audio.play('open');
    if (screen === 'pause') this.parts.audio.setPaused(true);
    this.save();
  }
  indoors() { return this.home?.inside?.id ?? null; }
  get decor() { return this.home?.decor ?? null; }
  arrange(on: boolean) { this.home?.arrange(on); }
  picture(id: string) { return this.home?.picture(id) ?? null; }
  place() { return this.player && !this.home?.inside ? placeAt(this.player.pos.x, this.player.pos.z) : null; }
  /** No machine in town: past the first bend of the lane it is left behind. */
  private get handsFree() { return !GARDEN || (!!this.player && this.player.pos.z < -15); }
  travel(to: TravelId) {
    this.bench.at = null; this.motion.emote = null; this.fares.drop(); this.passenger?.clear();
    if (this.ride.busy) { this.ride.abandon(); this.parts.audio.setVehicle(null); this.parts.input.setDriving(false); }
    this.home?.leave(); const t = TRAVEL[to]; this.view.cut(); this.player.place(t.x, t.z, t.yaw); if (to !== 'garden') this.player.pitch = 0;
    this.bar.on = false; this.save(); this.resume();
  }
  enter(to: 'town' | 'garden') { if (this.hasSave && !!this.place() === (to === 'town')) this.resume(); else this.travel(to); }
  town(): TownCard | null {
    if (!this.player || !this.handsFree || this.home?.inside) return null;
    const j = this.jobs, { x, z } = this.player.pos, way = (p: { x: number; z: number }) => { const t = this.player.yaw - Math.atan2(x - p.x, z - p.z); return { dist: Math.hypot(p.x - x, p.z - z), turn: Math.atan2(Math.sin(t), Math.cos(t)) }; };
    const left = STARS.filter((_, i) => !j.save.stars.includes(i)).map(s => way({ x: s[0], z: s[1] })).sort((a, b) => a.dist - b.dist)[0];
    const f = this.fares, goal = this.ride.busy ? f.goal : null, taken = goal && (f.phase === 'rides' || f.phase === 'boards');
    const rows: TownCard['rows'] = goal ? [{ id: f.phase === 'rides' ? 'drop' : 'fare', ...way(goal) }, ...(taken ? [] : [{ id: 'parcel' as const, ...way(POST) }])] : j.carry ? [{ id: 'door', ...way(door(j.carry.to)) }] : [{ id: 'parcel', ...way(POST) }, { id: 'fish', ...way(FISH_SPOT) }];
    rows.push({ id: 'stars', ...(left ?? { dist: 1e9, turn: 0 }) });
    return { carry: j.carry && { to: j.carry.to, pay: j.carry.pay, tip: j.tipNow }, fare: taken ? { to: STOPS[f.fare!.to].by, pay: f.fare!.pay, tip: f.tipNow } : null, rows, stars: j.save.stars.length, kinds: Object.keys(j.save.fish).length, level: playerLevel(j.save) };
  }
  private scene(): TownScene | null {
    if (!this.started || !this.handsFree || this.home?.inside) return null; const j = this.jobs, p = this.player;
    return { stars: j.save.stars, pins: this.ride.busy && this.fares.goal ? [this.fares.goal, null, null] : j.carry ? [door(j.carry.to), null, null] : [POST, j.phase === 'off' && this.place() !== 'pier' ? FISH_SPOT : null, null], carrying: !!j.carry, rod: !j.carry && this.place() === 'pier' && p.pos.z < -172, fish: this.lastFloat && { phase: j.phase, ...this.lastFloat }, step: p.bob, speed: p.speed, hands: this.body && this.settings.view === 'third' ? { parcel: this.body.parcelAt, rod: this.body.rodAt } : null };
  }
  private lastFloat: { x: number; z: number } | null = null;
  /** Tells of every job that went up since the last time. */
  private levels() {
    const s = this.state.town; for (const j of JOBS) { const n = jobLevel(s, j), was = this.known[j]; this.known[j] = n; if (was && n > was) { this.parts.audio.play('clear', 0.6); this.ui.levelUp(j, n, playerLevel(s)); } }
  }
  private known: Partial<Record<Job, number>> = {};
  /** Somebody on the back of the motorbike. */
  private taxiStep(dt: number) {
    const f = this.fares, { ride } = this, d = ride.drive, on = ride.riding && d?.spec.kind === 'bike' && !this.jobs.carry && this.handsFree, e = f.tick(dt, on ? { x: d!.x, z: d!.z, v: d!.v, hit: d!.hit } : null), { audio, fx } = this.parts;
    if (e === 'calls') { audio.play('open', 0.5); this.ui.taxi('calls'); } else if (e === 'lost') { audio.play('denied'); this.ui.taxi('lost'); }
    else if (e === 'off') { const p = f.paid!, at = STOPS[p.to]; eco.earn(this.state, p.pay); audio.play('sell', 0.5); fx.burst('upgrade', at.x, floorAt(at.x, at.z) + 1.6, at.z); this.ui.taxi({ ...p, by: at.by }); this.book.fare(p); this.levels(); this.save(); }
  }
  /** Parcels, fishing and starfish: one tick of life in town. */
  private townStep(dt: number) {
    const j = this.jobs, p = this.player.pos, { audio, fx } = this.parts, e = j.tick(dt, p.x, p.z);
    if (e === 'bite') audio.play('bite'); else if (e === 'gone') { audio.play('splash', 0.5); this.ui.missed('late'); }
    if (j.phase !== 'off') this.lastFloat = j.float;
    const i = this.handsFree ? j.star(p.x, p.z) : -1; if (i < 0) return;
    const n = j.save.stars.length, pay = STAR_PAY + (n === STARS.length ? STARS_BONUS : 0); eco.earn(this.state, pay);
    audio.play(n === STARS.length ? 'clear' : 'buy', 0.7); fx.burst('upgrade', STARS[i][0], p.y + 0.6, STARS[i][1]); this.ui.foundStar(n, pay); this.book.starfish(); this.save();
  }
  private townUse(p: NonNullable<Prompt>): boolean {
    const j = this.jobs, q = this.player.pos, { audio, fx } = this.parts;
    if (p.kind === 'parcel') { j.take(); audio.play('open'); this.save(); }
    else if (p.kind === 'door') { const to = j.carry!.to, r = j.hand()!; eco.earn(this.state, r.pay); audio.play('sell', 0.45); const d = door(to); fx.burst('upgrade', d.x, q.y + 1.2, d.z); this.ui.delivered(to, r.pay, r.tip); this.book.parcel(r); this.levels(); this.save(); }
    else if (p.kind === 'fish') {
      if (j.phase === 'off') { if (j.throwLine(q.x, q.z, this.player.yaw)) audio.play('splash', 0.6); return true; }
      const c = j.pull(); audio.play('splash', c ? 1 : 0.4); if (!c) { this.ui.missed('soon'); return true; }
      eco.earn(this.state, c.pay); this.book.weigh(c); audio.play(c.pay > 50 ? 'buy' : 'coin'); fx.burst('upgrade', q.x - Math.sin(this.player.yaw) * 1.6, q.y + 1.4, q.z - Math.cos(this.player.yaw) * 1.6); this.ui.caught(c); this.book.caught(c); this.levels(); this.save();
    } else return false;
    return true;
  }
  resetSave() {
    store.set(SAVE, ''); // empty, not gone: a missing save would fetch the old one again
    this.save = () => {}; // the reload below must not write the old game back
    location.reload();
  }
  interact() {
    const p = this.prompt, s = this.state, { audio, fx, world } = this.parts;
    if (this.ride.busy) return this.ride.exit();
    if (this.bench.at) return this.bench.leave();
    if (!p) return;
    if (p.kind === 'sit') { const q = this.player, at = this.bench.near(q.pos.x, q.pos.z, s => !!this.life?.seatTaken?.(s)); if (at) this.bench.sit(at, q.pos.x, q.pos.z, q.body); return; }
    if (p.kind === 'ride') { if (this.jobs.phase === 'off') this.ride.enter(this.player.pos.x, this.player.pos.z); return; }
    if (p.kind === 'dealer' || p.kind === 'garage') return this.open(p.kind);
    if (this.home?.use(p) || this.townUse(p)) return;
    if (p.kind === 'shop') return this.open('shop');
    if (p.kind === 'sell') {
      const r = eco.sell(s);
      if (!r) return audio.play('denied');
      audio.play('sell', Math.min(1, r.units / 600 + 0.3));
      fx.burst('sell', STATIONS.sell.x, heightAt(STATIONS.sell.x, STATIONS.sell.z) + 1.3, STATIONS.sell.z - 0.8);
      this.fullTold = false;
      this.ui.sold(r.units, r.money);
    } else if (p.kind === 'gate') {
      if (!eco.unlock(s, p.area)) { audio.play('denied'); return this.ui.denied('money'); }
      const g = AREA_BY_ID[p.area].gate!;
      this.col.openGate(p.area); world.openGate(p.area);
      this.ctx.mask.allowed[AREAS.findIndex(a => a.id === p.area)] = true;
      audio.play('gate'); fx.burst('unlock', g.x, heightAt(g.x, g.z) + 1, g.z);
      this.ui.unlockedArea(p.area);
    } else if (p.kind === 'regrow' && eco.regrow(s, p.area)) { this.ctx.mask.regrow(p.area, 7); audio.play('clear', 0.4); }
    this.save();
  }

  private findPrompt(): Prompt {
    const { x, z } = this.player.pos, s = this.state;
    const near = (a: { x: number; z: number }, r: number) => Math.hypot(x - a.x, z - a.z) < r;
    if (this.ride?.busy) return null;
    if (this.bench.at) return this.bench.seated ? { kind: 'rise' } : null;
    const h = this.home?.prompt(x, z); if (h || this.home?.inside) return h ?? null;
    if (this.handsFree) {
      const j = this.jobs, ride: Prompt = this.ride.near(x, z) ? { kind: 'ride', id: this.ride.id! } : null;
      if (ride && this.readied !== this.ride.id) { this.readied = this.ride.id; this.parts.audio.prepareVehicle(this.ride.id!); } // its engine is worked out before it is started
      if (j.carry) return j.atDoor(x, z) ? { kind: 'door', to: j.carry.to, pay: j.carry.pay, tip: j.tipNow } : ride;
      if (j.phase === 'off' && j.nearPost(x, z)) return { kind: 'parcel' }; // also with the bike left right beside the desk
      if (ride && j.phase === 'off') return ride;
      if (near(SHOWROOM.dealer, SHOWROOM.dealer.r)) return { kind: 'dealer' };
      if (near(SHOWROOM.garage, SHOWROOM.garage.r)) return { kind: 'garage' };
      if (j.phase !== 'off' || j.cast(x, z, this.player.yaw)) return { kind: 'fish', phase: j.phase };
      return j.nearPost(x, z) ? { kind: 'parcel' } : this.bench.near(x, z, s => !!this.life?.seatTaken?.(s)) ? { kind: 'sit' } : null;
    }
    if (near(STATIONS.sell.at, STATIONS.sell.radius)) return { kind: 'sell' };
    if (near(STATIONS.shop.at, STATIONS.shop.radius)) return { kind: 'shop' };
    for (const a of AREAS) if (a.gate && !s.unlocked[a.id] && inRect(YARD, x, z) && near(a.gate, 2.6)) return { kind: 'gate', area: a.id, price: a.price, canAfford: s.money >= a.price };
    if (s.here && s.progress[s.here] >= 1 && this.idle > 1.2 && !this.ctx.mask.isRegrowing(s.here)) return { kind: 'regrow', area: s.here, gain: eco.regrowGain(s, s.here) };
    return null;
  }

  private step(dt: number) {
    const { ctx, player, state: s, tool, parts } = this;
    const i = parts.input.read();
    player.look(i.lookX, this.settings.invertY ? -i.lookY : i.lookY); this.looked = Math.abs(i.lookX) + Math.abs(i.lookY);
    if (i.view) this.setSetting('view', this.settings.view === 'third' ? 'first' : 'third');
    const { ride } = this, aboard = ride.busy, sitting = !aboard && !!this.bench.at;
    if (sitting) {
      if (i.jump || Math.hypot(i.moveX, i.moveY) > 0.3) this.bench.leave();
      const who = { x: player.pos.x, z: player.pos.z, yaw: player.body }; this.bench.update(dt, who); player.pos.x = who.x; player.pos.z = who.z; player.ride(floorAt(who.x, who.z), who.yaw);
    }
    if (aboard) {
      ride.update(dt, this.fares.hold ? HELD : i, player.pos); const d = ride.drive!; player.ride(ride.state === 'walk' || ride.state === 'foot' ? floorAt(player.pos.x, player.pos.z) : d.y, d.yaw);
      if (d.hit > 1.2) parts.audio.play('bump', Math.min(1, d.hit / 12));
      if (ride.riding) { const h = player.pos, town = this.place(); parts.audio.vehicle({ rpm: d.rpm, load: d.load, speed: Math.abs(d.v), slip: d.slip, braking: d.braking, reverse: d.reversing, horn: i.horn, surface: town === 'beach' ? 'sand' : town === 'pier' ? 'wood' : deckAt(h.x, h.z) > heightAt(h.x, h.z) - 0.02 || town !== 'lane' ? 'stone' : 'gravel' }); }
    }
    this.taxiStep(dt);
    const full = eco.isFull(s), free = this.handsFree;
    tool.running = i.cut && !full && !free; tool.blocked = i.cut && full && !free;
    player.free = free;
    if (!aboard && !sitting) { if (i.jump && player.air === null) { player.jump(); parts.audio.play('jump'); } player.move(dt, i.moveX, i.moveY, i.sprint, tool.running, tool.load, s); }
    player.settle(dt, tool.running && player.speed > 0.5);
    this.idle = player.speed < 0.2 && !tool.running ? this.idle + dt : 0;

    // sweep the bar from where it was last frame, in short steps so turning leaves no gaps
    const b = { x: 0, z: 0 }, old = this.bar, shape = TOOL_SHAPE[s.tool], width = STATS.width[s.levels.width];
    player.bar(s, b);
    let cut = 0, load = 0;
    if (tool.running) {
      const from = old.on ? old : { ...b, yaw: player.yaw };
      const dyaw = player.yaw - from.yaw, dist = Math.hypot(b.x - from.x, b.z - from.z);
      const n = Math.min(12, Math.max(1, Math.ceil(Math.max(dist / 0.4, Math.abs(dyaw) / 0.12))));
      for (let k = 0; k < n; k++) {
        const L = (t: number, a: number, c: number) => a + (c - a) * t, t0 = k / n, t1 = (k + 1) / n;
        const r = ctx.mask.cut(L(t0, from.x, b.x), L(t0, from.z, b.z), L(t1, from.x, b.x), L(t1, from.z, b.z), from.yaw + dyaw * t1, width / 2, shape.depth, STATS.speed[s.levels.speed], dt / n, s.capacity - s.bag);
        eco.collect(s, r.byArea);
        cut += r.total; load = Math.max(load, r.load);
      }
      if (cut > 0) parts.fx.clippings(b.x, heightAt(b.x, b.z), b.z, player.yaw, width / 2, cut);
    }
    this.bar = { x: b.x, z: b.z, yaw: player.yaw, on: tool.running };
    tool.load += (load - tool.load) * (1 - Math.exp(-dt * 10));
    tool.speed = player.speed; tool.forward = player.forward; tool.lookDX = i.lookX; tool.lookDY = i.lookY; tool.fill = s.bag / s.capacity;
    const u = ctx.uniforms;
    u.uPlayer.value.copy(player.pos);
    u.uBlade.value.set(b.x, b.z, u.uBlade.value.z + ((tool.running ? 1 : 0) - u.uBlade.value.z) * (1 - Math.exp(-dt * 8)));

    if (eco.isFull(s) && !this.fullTold) { this.fullTold = true; parts.audio.play('full'); this.ui.bagFull(); this.save(); }
    s.here = areaAt(player.pos.x, player.pos.z)?.id ?? null;
    if ((this.progIn -= dt) <= 0) {
      this.progIn = 0.25;
      for (const a of AREAS) s.progress[a.id] = Math.min(1, ctx.mask.progress(a.id) / CLEAR_AT);
      if (s.here && s.progress[s.here] >= 1 && !s.cleared[s.here] && !ctx.mask.isRegrowing(s.here)) this.clear(s.here);
    }
    if ((!aboard || this.jobs.carry) && !this.home?.inside) this.townStep(dt);
    this.book.tick(dt, aboard || sitting ? 0 : player.speed * dt, ride.riding ? Math.abs(ride.drive!.v) * dt : 0, this.bench.t === 1 ? dt : 0);
    this.prompt = this.findPrompt();
    if (i.interact) this.interact();
    if ((this.saveIn -= dt) <= 0) this.save();
  }
  private clear(id: AreaId) {
    const bonus = eco.clearBonus(this.state, id), p = this.player.pos;
    this.parts.audio.play('clear'); this.parts.fx.burst('clear', p.x, p.y + 1.5, p.z);
    this.ui.clearedArea(id, bonus);
    this.save();
  }

  private titleCamera(dt: number) {
    this.titleT += this.calm ? 0 : dt;
    const a = Math.sin(this.titleT * 0.05) * 0.16, c = this.ctx.camera;
    c.position.set(-1.2 + a * 9, 2.35, -75.2);
    c.rotation.set(0.02, 0.2 + a, 0, 'YXZ');
    if (c.fov !== this.settings.fov && innerWidth >= innerHeight) { c.fov = this.settings.fov; c.updateProjectionMatrix(); }
    this.ctx.uniforms.uPlayer.value.copy(c.position);
    this.ctx.uniforms.uPlayer.value.y = -50;
  }

  /** The live vehicle behind the dealer and garage screens, kept in the part of the window those leave free. */
  private showCamera(v: VehicleShow) {
    const c = this.ctx.camera, k = sizeOf(v.id), eye = SHOWROOM.views[k], on = SHOWROOM.display[k], w = innerWidth, h = innerHeight, r = this.ui.pictureArea() ?? { x: 0, y: 0, w, h }, { reach, top } = this.ride.pose(v)!, y = on.y + top * 0.5;
    const dist = Math.hypot(eye[0] - on.x, eye[1] - y, eye[2] - on.z), half = Math.max((reach / Math.sqrt(1 - (reach / dist) ** 2) + 0.13) * (r.h / r.w), top * 0.5 + reach * 0.13 + 0.1); // half the height that must fit, also with one end turned toward the camera
    c.fov = Math.min(125, (2 * Math.atan((half * 1.12) / dist * (h / r.h)) * 180) / Math.PI); c.setViewOffset(w, h, w / 2 - (r.x + r.w / 2), h / 2 - (r.y + r.h / 2), w, h);
    c.position.set(...eye); c.lookAt(on.x, y, on.z); c.updateProjectionMatrix();
  }
  /** The player in front of the mirror, in the part of the window the wardrobe leaves free. */
  private mirrorCamera(dt: number, body: Body) {
    const c = this.ctx.camera, { yaw, turn } = this.mirror!, p = this.player.pos, m = this.motion, w = innerWidth, h = innerHeight, r = this.ui.pictureArea() ?? { x: 0, y: 0, w, h }, dist = 3.1, y = p.y + 0.93, half = Math.max(1.12, 0.62 * r.h / r.w);
    c.fov = Math.min(125, (2 * Math.atan(half / dist * (h / r.h)) * 180) / Math.PI); c.setViewOffset(w, h, w / 2 - (r.x + r.w / 2), h / 2 - (r.y + r.h / 2), w, h);
    c.position.set(p.x + Math.sin(yaw) * dist, y + 0.28, p.z + Math.cos(yaw) * dist); c.lookAt(p.x, y, p.z); c.updateProjectionMatrix();
    m.seat = null; m.speed = m.side = 0; m.air = m.hold = m.emote = null; m.helmet = false; body.root.visible = true; if (body.root.parent !== this.ctx.scene) this.ctx.scene.add(body.root);
    body.root.position.copy(p); body.root.rotation.set(0, yaw + Math.PI + turn, 0); body.update(dt, m); this.life?.ground?.(p.x, floorAt(p.x, p.z), p.z, 1, yaw + Math.PI + turn, 0);
  }
  /** Camera and body, for walking, riding and menus over the game. */
  private camera(dt: number, calm: boolean) {
    const { player: p, ride, view, motion: m, ctx, settings } = this, cam = ctx.camera, d = ride.drive, sat = ride.busy ? null : this.bench.at, base = innerWidth < innerHeight ? Math.min(88, settings.fov * 1.18) : settings.fov, first = settings.view === 'first' && !m.emote && !sat, body = this.body;
    if (this.home?.decor) { this.home.decor.view(this.ui.pictureArea(), dt || 1 / 60); if (body) body.root.visible = false; return; }
    if (this.shown) { this.showCamera(this.shown); if (body) body.root.visible = false; this.life?.ground?.(0, 0, 0, 0); return; }
    if (this.mirror && body) return this.mirrorCamera(dt, body);
    const seat = ride.seat(), j = this.jobs, fishing = j.phase !== 'off'; m.seat = seat; m.speed = seat ? 0 : p.along; m.side = seat ? 0 : p.across; m.air = p.air; m.helmet = seat?.kind === 'bike' && seat.t > 0.35;
    m.hold = seat ? null : j.carry ? 'parcel' : this.place() === 'pier' && p.pos.z < -172 ? 'rod' : null;
    if (!ride.busy) p.turnBody(dt, first || fishing);
    if (seat && d) {
      const aim = { yaw: p.yaw, pitch: p.pitch }, y = d.y; view.chase(cam, { x: d.x, y, z: d.z, yaw: d.yaw, speed: d.v, turned: ride.turned, car: seat.kind === 'car' }, aim, this.looked, base, calm, dt); p.yaw = aim.yaw; p.pitch = aim.pitch;
      if (first) { ride.eyes(cam.position); cam.rotation.set(p.pitch + d.pitch + 0.08, p.yaw, seat.kind === 'bike' ? d.roll * 0.5 : d.roll, 'YXZ'); view.eyes(cam, base, dt); }
    } else if (first) { view.eyes(cam, base, dt); p.applyTo(cam, calm); }
    else view.walk(cam, sat ? { x: p.pos.x, y: p.pos.y - 0.32 * this.bench.t, z: p.pos.z } : p.pos, p.yaw, p.pitch, Math.min(1, Math.max(0, p.speed - 2.4) / 2.8), base, dt);
    if (!body) return;
    if (sat && this.bench.t > 0) { SEATED.t = this.bench.t; m.seat = SEATED; }
    body.root.visible = !first && view.dist > (seat ? 1.4 : 0.75);
    if (seat) { if (body.root.parent !== ride.model!.tilt) { ride.model!.tilt.add(body.root); body.root.position.set(0, 0, 0); body.root.rotation.set(0, 0, 0); } }
    else { if (body.root.parent !== ctx.scene) { ctx.scene.add(body.root); p.body = d?.yaw ?? p.body; } body.root.position.copy(p.pos); if (m.seat && sat) body.root.position.set(sat.x, floorAt(sat.x, sat.z), sat.z); body.root.rotation.set(0, p.body, 0); }
    { const f = sat ? 0.375 : 0, x = (sat ? sat.x : p.pos.x) - Math.sin(p.body) * f, z = (sat ? sat.z : p.pos.z) - Math.cos(p.body) * f; this.life?.ground?.(x, floorAt(x, z), z, seat || !body.root.visible ? 0 : 1, p.body, m.speed); }
    body.update(dt, m); if (m.emote && !body.emote) m.emote = null; // over, or cut short by walking
  }

  private frame = (now: number) => {
    const raw = (now - this.last) / 1000; this.last = now;
    const dt = Math.min(0.05, Math.max(0, raw)), { parts, ctx, ui } = this, from = this.speed ? performance.now() : 0;
    ctx.uniforms.uTime.value += dt;
    const playing = ui.screen === 'play';
    this.home?.update(dt);
    if (playing) { if (!this.home?.fading) this.step(dt); this.watchSpeed(raw); }
    else { this.tool.running = this.tool.blocked = false; this.tool.load = this.tool.speed = this.tool.forward = this.tool.lookDX = this.tool.lookDY = 0; this.bar.on = false; ctx.uniforms.uBlade.value.z = 0; }
    const title = ui.screen === 'title' || (ui.screen === 'settings' && !this.started);
    if (playing) this.started = true;
    if (this.body && title) this.body.root.visible = false;
    if (title) this.titleCamera(dt); else this.camera(playing || this.mirror ? dt : 0, this.calm);
    ctx.camera.updateMatrixWorld(true);
    this.folk((playing || title) && !this.home?.inside ? dt : 0);
    ctx.mask.tick(dt);
    if (GARDEN) parts.tools.setState(this.tool);
    this.showTool(!title && !this.handsFree);
    parts.world.setTown(title ? null : this.scene());
    parts.world.update(dt); if (GARDEN) { parts.grass.update(dt); parts.tools.update(dt); } parts.fx.update(dt); parts.env.update(dt);
    const ear = this.home?.street ?? this.player.pos; parts.audio.setPosition(ear.x, ear.z); parts.audio.update(dt, this.tool);
    ui.update(dt, playing ? this.prompt : null, playing ? this.driving() : null);
    if (!this.pacer.resting) parts.env.render(dt);
    this.speed?.frame(raw, performance.now() - from);
  };
  private started = false;
  private showTool(on: boolean) { for (const c of this.ctx.camera.children) if (!(c as THREE.Light).isLight && !c.userData.town) c.visible = on; }

  /** A phone: a few more or fewer pixels, whatever level was picked. The level itself changes only on 'auto', and never to one that would build the town again. */
  private keepPace(raw: number) {
    const p = this.pacer; this.floor(); if (p.frame(raw)) this.sized(p.scale);
    else if (p.stuck > 8 && this.settings.quality === 'auto' && this.ctx.quality.id === 'phone') { this.auto = 'medium'; this.setQuality('medium'); }
  }
  private floor() { this.pacer.least = this.strong ? 1.5 / this.level(this.ctx.quality.id).pixelRatio : 0.6; } // below 1.5 a good phone's picture turns soft and wins nothing
  private sized(k: number) { const r = this.level(this.ctx.quality.id).pixelRatio * k; if (r === this.ctx.quality.pixelRatio) return; this.ctx.quality = { ...this.ctx.quality, pixelRatio: r }; this.parts.env.setQuality?.(this.ctx.quality); }
  /** On 'auto', step the graphics down if this device cannot hold about 45 frames a second. */
  private watchSpeed(raw: number) {
    const p = this.perf; if (this.isTouch) return this.keepPace(raw);
    if (this.settings.quality !== 'auto' || raw > 0.5) return;
    if (p.wait > 0) { p.wait -= raw; return; }
    p.t += raw; p.n++;
    if (p.t < 2.5) return;
    const slow = p.t / p.n > 1 / 45;
    p.t = p.n = 0;
    p.bad = slow ? p.bad + 1 : 0;
    if (p.bad < 2) return;
    p.bad = 0;
    const order: QualityId[] = ['low', 'medium', 'high', 'ultra'], i = order.indexOf(this.auto);
    if (i > 0) { this.auto = order[i - 1]; this.setQuality(this.auto); return; }
    // already on the lowest setting: draw fewer pixels instead
    const q = this.ctx.quality;
    if (q.pixelRatio * 0.8 > 0.52) {
      this.ctx.quality = { ...q, pixelRatio: q.pixelRatio * 0.8 }; this.parts.env.setQuality?.(this.ctx.quality); this.perf.wait = 2; }
  }

  private resize = () => {
    const w = innerWidth, h = innerHeight, c = this.ctx.camera;
    c.aspect = w / h;
    // keep a useful sideways view on a phone held upright
    c.fov = w < h ? Math.min(88, this.settings.fov * 1.18) : this.settings.fov;
    c.updateProjectionMatrix(); setLens(h, c.fov);
    this.parts?.env.resize(w, h);
  };
}
