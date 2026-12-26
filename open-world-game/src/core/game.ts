import * as THREE from 'three';
import { eye } from './climb.ts';
import { STATIONS as SONGS } from '../audio/music.ts';
import { homeOf, streetDoor } from '../home/home.ts';
import { VEHICLES } from '../vehicles/garage.ts';
import { CLEAR_AT, GARDEN, ISLAND, STATS, TOOL_SHAPE, type UpgradeId } from './config.ts';
import { Collision, type Collider } from './collide.ts';
import { CutMask } from './cutmask.ts';
import * as eco from './economy.ts';
import { Clock, clockText, heldHour, MORNING } from './clock.ts';
import { firmSpot, floorAt, heightAt } from './ground.ts';
import { CHIN, depthAt, payOf } from './swim.ts';
import { Water } from '../water/index.ts';
import type { Visit } from '../showroom/visit.ts';
import { EXHIBIT, HALL, LOOK, SPOTS } from '../showroom/floor.ts';
import { Rescue, backOnRoad } from '../island/rescue.ts';
import { surfaceAt } from '../island/underfoot.ts';
import { SEA_Y, BUILDINGS, POST, SHOWROOM, TRAVEL, allowedSpot, deckAt, placeAt, type TravelId } from './town.ts';
import { AREAS, AREA_BY_ID, STATIONS, YARD, areaAt, inRect, pathDist, type AreaId } from './layout.ts';
import { Fares, STOPS } from './fares.ts';
import { jobLevel, JOBS, playerLevel, type Job } from './levels.ts';
import { Book, claim as claimGift, stamp as spendStamps } from './book.ts';
import { goBy as goByTitle } from './feats.ts';
import { buyGear as payGear, counterAt, counterOf, hasRod, lacks, sellerOf, type GearId } from './gear.ts';
import { FISH_SPOT, Jobs, STARS, STARS_BONUS, STAR_PAY, door } from './jobs.ts';
import type { App } from './link.ts';
import { Player } from './player.ts';
import { Pocket } from './pocket.ts';
import { route, type Target } from './route.ts';
import { View } from './view.ts';
import { buyVehicle, FIRST, givePlate, groupOf, ownedOf, repaint, sizeOf, store as putAway, takeOut } from '../vehicles/garage.ts';
import type { Homes, Host } from '../home/index.ts';
import type { Beat, Folk, Police } from '../police/index.ts';
import { onRoad } from '../life/paths.ts';
import type { Host as Company } from '../room/index.ts';
import { Ride, detailFor } from '../vehicles/ride.ts';
import type { VehicleId } from '../vehicles/types.ts';
import type { Emote, Look, Motion } from '../people/types.ts';
import { QUALITY, guessQuality, levelFor, lower, nameOf, safeQuality } from './quality.ts';
import { setLens, TOUCH } from './device.ts';
import { Beats, Pacer } from './pace.ts';
import { Speed } from '../ui/speed.ts';
import { selfTest, TEST } from '../ui/selftest.ts';
import { MOVING, PASSES } from '../env/sun.ts';
import { Bench, PLACES } from './bench.ts';
import { keep, store } from '../net/keep.ts';
import { Passenger, type Under } from '../life/passenger.ts';
import { LINES } from '../audio/lines.ts';
import { loudAt } from '../audio/talk.ts';
import { PLAYER, RIDER, Talk, type Cast, type Facts } from '../life/talk.ts';
import { BUILD } from '../vehicles/catalog.ts';
import { BENCH } from '../people/human.ts';
import { body as setBody, buy as buyItem, wear as wearItem, type Slot } from '../people/wardrobe.ts';
import type { Sfx, AudioModule, Ctx, EnvironmentModule, FxModule, DriveHud, GameApi, GameModule, GameState, InputModule, LoadStep, Prompt, Quality, Level, TalkSound, TrafficSound, TownCard, TownScene, Settings, ToolState, ToolsModule, UiModule, VehicleShow, WorldModule } from './types.ts';

const PREFS = 'bennang-settings-v1', OLD_PREFS = 'catco-settings-v1', OPEN = 'pollan-world-open', FELL = 'pollan-world-fell', FRESH = 'pollan-world-phone', AGAIN = 'pollan-world-again', PACE = 'pollan-pace';

export interface Parts {
  world: WorldModule; env: EnvironmentModule; grass: GameModule; tools: ToolsModule; fx: FxModule;
  audio: AudioModule; input: InputModule;
  /** Makes the player's own body, at a level of detail. */
  human?: (detail: number, look: Look) => Body;
  /** Homes to go into. */
  home?: (h: Host) => Homes;
  /** The showroom to walk into. */
  hall?: (h: Host) => Visit;
  /** Townspeople and traffic. */
  life?: (ctx: Ctx, col: Collision) => Townsfolk;
  /** The traffic police. */
  police?: (b: Omit<Beat, 'built'>) => Police;
}
const NOBODY: TrafficSound[] = [], NONE: TalkSound[] = [];
/** Pedals while somebody climbs on or off behind. */
const HELD = { gas: 0, steer: 0, hand: true };
const SEATED: NonNullable<Motion['seat']> = { kind: 'bench', seat: BENCH, t: 0, steer: 0, axisAt: [0, 0, 0], axis: [0, 1, 0], speed: 0 };
/** What the game needs of src/life. `on` is the vehicle under the player, from getting on until they are off again. */
export interface Townsfolk extends Cast { /** opens the mouth of somebody */ mouth(id: number, open: number): void; /** somebody sits there or is on the way */ seatTaken?(p: { x: number; z: number }): boolean; /** a cat or dog within reach that can be petted, and to begin it */ petNear?(x: number, z: number): { kind: 'cat' | 'dog'; x: number; z: number } | null; /** food for the animal just petted */ feed?(): void; pet?(x: number, z: number): { kind: 'cat' | 'dog'; x: number; z: number; /** a dog on its feet */ tall?: boolean } | null; /** the player makes a gesture */ greet?(emote: Emote): number[] | void; /** soft shadow under the player's feet, 0 to 1 */ ground?(x: number, y: number, z: number, strength: number, yaw?: number, speed?: number): void; readonly solids: Collider[]; /** Vehicles out on the road. */ readonly traffic: readonly { i: number; id: VehicleId; x: number; z: number; v: number; braking: boolean }[]; onHorn: (x: number, z: number) => void; init(progress?: (p: number) => void): Promise<void>; update(dt: number, player: { x: number; z: number; y: number; vx: number; vz: number }, on?: { x: number; z: number; yaw: number; v: number; r: number } | null, seat?: { x: number; z: number } | null): void; setQuality(q: Quality): void }
/** What the game needs of src/people/human.ts. */
export interface Body { /** how loud they speak, 0 to 1 */ talk: number; readonly root: THREE.Object3D; readonly parcelAt: THREE.Object3D; readonly rodAt: THREE.Object3D; /** the gesture going on */ readonly emote: Emote | null; setLook(l: Look): void; update(dt: number, m: Motion): void; dispose(): void }

/** A throwaway context, only to ask which graphics chip this is before the real one is made. */
function probe(): Level {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) throw new Error('WebGL 2 is not available');
  const id = guessQuality(gl); gl.getExtension('WEBGL_lose_context')?.loseContext(); return id;
}

/** How many steps below the guess a phone starts, because the page was cut off there. */
const fell = () => TEST ? 0 : Math.min(2, Math.max(0, Number(store.get(FELL)) || 0));

/** The level a computer came down to last time: it starts there instead of being slow again. */
const LEVEL = 'pollan-world-level', LEVELS: Level[] = ['low', 'medium', 'high', 'ultra'];
const guessed = (q: Level) => { if (TOUCH) return lower(q, fell()); const i = LEVELS.indexOf(store.get(LEVEL) as Level); return i >= 0 && i < LEVELS.indexOf(q) ? LEVELS[i] : q; };
/** Seconds between frames while nothing is drawn. */
const pulse = () => new Promise<number[]>(done => { const t: number[] = []; let last = 0; const f = (now: number) => { if (last) t.push((now - last) / 1000); last = now; if (t.length < 9) requestAnimationFrame(f); else done(t.slice(2)); }; requestAnimationFrame(f); setTimeout(() => done(t.length ? t : [1 / 60]), 1500); });

function loadSettings(): Settings {
  const s: Settings = { quality: 'auto', volume: 0.8, music: 0.45, voice: 0.8, subs: true, sensitivity: 1, autoCut: matchMedia('(pointer: coarse)').matches, invertY: false, lang: 'vi', fov: 68, view: 'third', station: 'soft' };
  try {
    const d = JSON.parse(store.get(PREFS) ?? store.get(OLD_PREFS) ?? '{}');
    for (const k of Object.keys(s) as (keyof Settings)[]) if (typeof d[k] === typeof s[k]) (s as unknown as Record<string, unknown>)[k] = d[k];
  } catch { /* defaults */ }
  if (s.view !== 'first') s.view = 'third';
  if (s.station !== 'soft' && s.station !== 'off' && !SONGS.includes(s.station)) s.station = 'soft';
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

const SPOT = new THREE.Vector3(); const AIM = new THREE.Vector3(), FROM = new THREE.Vector3();
/** Where the player's vehicle stands on the title screen: a bike on the promenade, a car at the kerb. */
const TITLE_SPOT = { bike: { x: -50.2, z: -139.3, yaw: 0.9 }, car: { x: -44, z: -136.2, yaw: -Math.PI / 2 } };

/** Wheels off the road sound like gravel. */
const out = (x: number, z: number) => { const s = surfaceAt(x, z); return s === 'grass' ? 'gravel' : s; };
/** Pages that lie over the world while it goes on; the others bring a camera of their own. */
const MENUS: ReadonlySet<string> = new Set(['pause', 'settings', 'shop', 'book', 'gear']);

export class Game implements GameApi {
  readonly ctx: Ctx;
  state: GameState = eco.newState();
  /** Time of day in town. */ private time = new Clock(MORNING, typeof location === 'undefined' ? null : heldHour(location.search)); private apart = 0; private mates = false;
  settings: Settings = loadSettings();
  hasSave = false;
  account: GameApi['account'] = null; // src/ui/account.ts
  company: GameApi['company'] = null; // src/room
  isTouch = matchMedia('(pointer: coarse)').matches;
  player!: Player;
  jobs!: Jobs; fares!: Fares; book!: Book;
  ride!: Ride; private pocket!: Pocket;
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
  private auto: Level; private strong = false;
  private perf = { t: 0, n: 0, bad: 0, wait: 4 };
  private last = 0; private titleT = 0; private readied: Ride['id'] = null;

  private level(id: Level) { return levelFor(id, this.isTouch, this.strong); }
  private beats = new Beats(); private pacer = new Pacer(); private speed: Speed | null = null;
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
    const camera = new THREE.PerspectiveCamera(this.settings.fov, innerWidth / innerHeight, 0.05, ISLAND.on ? 6500 : 900);
    const scene = new THREE.Scene();
    scene.add(camera);
    const V = (v: THREE.Vector3) => ({ value: v });
    this.ctx = {
      renderer, scene, camera, mask: new CutMask(),
      quality: this.level(this.settings.quality === 'auto' ? this.auto : this.settings.quality),
      uniforms: { uTime: { value: 0 }, uWind: { value: new THREE.Vector2(0.4, 0.2) }, uSunDir: V(new THREE.Vector3(0, 1, 0)), uSunColor: { value: new THREE.Color(3, 2.8, 2.4) }, uPlayer: V(new THREE.Vector3()), uBlade: V(new THREE.Vector3()) },
    };
    this.read(keep.raw()); keep.host = { save: () => this.save(), started: () => this.started }; keep.begin();
  }
  private read(raw: string | null) { this.saved = eco.parseSave(raw); this.hasSave = !!this.saved; this.state = this.saved?.s ?? eco.newState(); this.time.set(this.saved?.hour ?? MORNING); }

  async start(parts: Parts, ui: UiModule, extra: Collider[]) {
    this.parts = parts; this.ui = ui;
    this.col = new Collision(extra);
    this.player = new Player(this.col);
    const people = () => { this.jobs = new Jobs(this.state.town); this.jobs.box = () => !lacks(this.state.gear, 'far'); this.jobs.tackle = () => { const { own } = this.state.gear; return { carbon: own.includes('carbon'), net: own.includes('net') }; }; this.fares = new Fares(this.state.town); this.levels(); this.book = new Book(() => this.state); this.book.onDone = (m, week) => { parts.audio.play('clear', 0.4); ui.missionDone(m, week); }; this.book.onFeat = q => { parts.audio.play('clear', 0.5); ui.featDone(q); }; this.book.open();
    this.pocket = new Pocket({
      state: () => this.state, settings: () => this.settings, canvas: this.ctx.renderer.domElement, riding: () => this.ride.busy, job: () => this.errand(), set: (k, v) => this.setSetting(k, v), view: () => { this.view.cut(); this.motion.emote = null; this.resize(); },
      at: () => { const s = this.street, d = this.ride.busy ? this.ride.drive : null, p = this.player.pos; return s ? { x: s.x, z: s.z, face: s.yaw } : d ? { x: d.x, z: d.z, face: d.yaw } : { x: p.x, z: p.z, face: this.player.body }; },
    }); };
    this.view = new View(this.col); this.ride = new Ride(this.ctx, this.col);
    this.ride.onEvent = e => {
      const a = parts.audio, car = this.ride.drive?.spec.kind === 'car';
      if (e === 'open') a.play('doorOpen'); else if (e === 'shut') a.play('doorShut'); else if (e === 'stand') a.play('stand');
      else if (e === 'start') { a.setVehicle(this.ride.id); a.play('engineStart'); if (car && groupOf(this.ride.id!) === 'sport') this.talk?.event('wow'); parts.input.setDriving(true); this.player.pitch = car ? -0.15 : -0.17; }
      else if (e === 'stop') { a.setVehicle(null); a.play('engineStop'); parts.input.setDriving(false); }
      else if (e === 'left') { this.keepSpot(); this.save(); }
    };
    this.player.probe = eye(this.ctx.renderer, this.ctx.scene, () => [this.body?.root]);
    this.player.onLand = v => { parts.audio.play('land', Math.min(1, v / 6)); };
    this.water = new Water(this.ctx); this.player.onWater = into => { const p = this.player.pos; parts.audio.play('splash', into ? 0.7 : 0.35); if (into && this.motion) this.motion.emote = null; void p; };
    this.player.onStep = () => {
      if (ISLAND.on && !this.indoor && this.place() === 'lane') return parts.audio.footstep(surfaceAt(this.player.pos.x, this.player.pos.z));
      const p = this.player.pos, town = this.place(); if (this.indoor) return parts.audio.footstep('stone');
      if (town && town !== 'lane') return parts.audio.footstep(town === 'pier' ? 'wood' : deckAt(p.x, p.z) > heightAt(p.x, p.z) - 0.02 || Math.abs(p.x) < 2.8 ? 'stone' : town === 'beach' ? 'sand' : town === 'gateGreen' ? 'mown' : 'stone');
      const inGrass = areaAt(p.x, p.z) && pathDist(p.x, p.z) > 0;
      parts.audio.footstep(!inGrass ? 'gravel' : this.ctx.mask.heightFrac(p.x, p.z) < 0.2 ? 'mown' : 'grass');
    };
    // shares of the bar, close to how long each part really takes
    const steps: [GameModule, number, LoadStep][] = [[parts.world, GARDEN ? 0.45 : 0.6, 'town'], [parts.env, 0.22, 'trees'], ...(GARDEN ? [[parts.grass, 0.1, 'trees'], [parts.tools, 0.05, 'trees']] as [GameModule, number, LoadStep][] : []), [parts.fx, 0.02, 'light']];
    let done = 0; ui.setLoading(0, 'town'); ISLAND.later = true;
    for (const [m, w, name] of steps) {
      await m.init(p => ui.setLoading(done + w * Math.min(1, Math.max(0, p)), name));
      done += w; ui.setLoading(done, name);
      await new Promise(r => setTimeout(r)); // let the bar repaint
    }
    { const other = await keep.settle(); if (other) this.read(other.raw); } people(); // the online save came in while the town was being built
    await this.ride.init([...new Set<VehicleId>(['vario160', 'huracan', ...(this.state.garage.out ? [this.state.garage.out.id] : [])])]); this.ride.show(EXHIBIT, ['vario160', 'huracan']);
    this.embody();
    const host: Host = { ctx: this.ctx, col: this.col, player: this.player, env: parts.env, body: () => this.body?.root ?? null, state: () => this.state, play: s => parts.audio.play(s), short: () => ui.denied('money'), save: () => this.save(), screen: s => { if (s === 'closet') this.openCloset(); else this.open(s); }, cut: () => { this.view.cut(); this.view.ceil = this.home?.inside ? this.home.inside.h - 0.32 : this.hall?.inside ? 4.3 : Infinity; }, seats: l => { this.bench.places = l ?? PLACES; }, ride: this.ride }; this.home = parts.home?.(host); this.hall = parts.hall?.(host);
    if (parts.life) { this.life = parts.life(this.ctx, this.col); this.talk = new Talk(this.life, l => parts.audio.hasVoice(l)); this.passenger = new Passenger(this.ctx); this.life.onHorn = (x, z) => { const c = this.ctx.camera.position, m = this.life!.traffic.find(t => t.x === x && t.z === z); parts.audio.honk(m?.id ?? 'vario160', ...this.toView(x - c.x, z - c.z)); }; await this.life.init(p => ui.setLoading(done + (1 - done) * 0.97 * p, 'light')); this.col.loose.push(...this.life.solids); }
    if (parts.police) { this.police = parts.police({ ctx: this.ctx, col: this.col, state: () => this.state, lang: () => (this.settings.lang === 'en' ? 'en' : 'vi'), touch: this.isTouch, sound: () => parts.audio.channel?.() ?? null, life: () => (this.life as Folk | undefined) ?? null, save: () => this.save(), pay: n => { this.state.money = Math.max(0, this.state.money - n); this.pocket.bank.note('fine'); parts.audio.play('buy', 0.5); this.save(); }, off: () => { this.fares.drop(); this.passenger?.clear(); this.jobs.carry = null; }, bring: (car, foot) => { const r = this.ride, p = this.player; if (r.riding) { r.drive!.place(car.x, car.z, car.yaw); if (this.state.garage.out) Object.assign(this.state.garage.out, { x: car.x, z: car.z, yaw: car.yaw }); this.put(foot.x, foot.z, foot.yaw); } else { if (this.state.garage.out) { Object.assign(this.state.garage.out, { x: car.x, z: car.z, yaw: car.yaw }); r.sync(this.state.garage); } this.put(foot.x, foot.z, foot.yaw); } this.view.cut(); this.save(); } }); await this.police.init(() => new Promise(r => setTimeout(r))); }
    this.restore(); if (!GARDEN) this.lawnText = this.ctx.mask.serialize(); // now, not in the middle of the first walk
    if (GARDEN) parts.tools.setTool(this.state.tool, STATS.width[this.state.levels.width], true);
    parts.audio.setTool(this.state.tool);
    this.applySettings(); if (!TEST) parts.env.hour = this.time.hour;
    if (parts.env.lights) parts.env.lights.beams = add => { const d = this.ride.riding ? this.ride.drive : null; if (d) add(d.x, d.y, d.z, d.yaw, d.spec.kind === 'car'); const c = this.ctx.camera.position; let n = 0; for (const m of (this.life?.traffic ?? []) as unknown as readonly { id: string; x: number; z: number; yaw: number }[]) { const x = m.x - c.x, z = m.z - c.z; if (x * x + z * z < 8100 && n++ < 24) add(m.x, floorAt(m.x, m.z), m.z, m.yaw, m.id === 'bus' || VEHICLES[m.id as VehicleId]?.kind === 'car'); } };
    parts.input.onRelease = () => { if (this.ui.screen === 'play') this.open('pause'); };
    let later = 0; addEventListener('resize', () => { if (!this.isTouch) return this.resize(); clearTimeout(later); later = window.setTimeout(this.resize, 120); }); // Safari sends a whole row of them while its bars slide
    let hid: THREE.Object3D | null = null; PASSES.add(w => { const o = this.body?.root; if (w === 'far') { if (this.ctx.quality.beat && o?.visible) { o.visible = false; hid = o; } } else if (hid) { hid.visible = true; hid = null; } });
    MOVING.add(() => this.body?.root).add(() => (this.ride.busy ? this.ride.model?.root : null)); // the wide shadow map of a phone; camera() shows it again
    this.resize();
    let back = -1e9; document.addEventListener('visibilitychange', () => {
      this.parts.audio.setPaused(document.hidden); if (!document.hidden) { back = performance.now(); return; }
      this.save(); keep.leave(false);
      if (this.ui.screen === 'play' || this.ui.screen === 'phone') this.open('pause');
    });
    addEventListener('pagehide', () => { this.save(); keep.leave(true); });
    this.ctx.renderer.domElement.addEventListener('webglcontextlost', e => {
      e.preventDefault(); this.save(); this.ctx.renderer.setAnimationLoop(null);
      // Safari takes the graphics away from a page in the background: start again by itself when it is looked at, but not over and over
      const aside = document.hidden || performance.now() - back < 4000, again = Math.abs(Date.now() - Number(store.get(AGAIN))) < 120000;
      if (!aside || again || TEST) return ui.fatal('context');
      const go = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', go); store.set(AGAIN, String(Date.now())); location.reload(); }; document.addEventListener('visibilitychange', go); go();
    });
    route(TRAVEL.town, POST, 'foot'); // the net of streets is made on first use
    const p = this.player.pos, inTown = Math.abs(p.x) < 95 && p.z > -235 && p.z < -38; if (!inTown) await this.landscape(); // from the streets one sees next to nothing of the island: it is built behind the title
    await this.firstFrames(p => ui.setLoading(done + (1 - done) * p, p < 0.5 ? 'light' : 'ready'));
    if (this.isTouch) this.pacer.screen(await pulse());
    if (TEST) { await this.landscape(); return this.test(); }
    this.speed = Speed.make(this.ctx.renderer, () => { const q = this.settings.quality; return `${q === 'auto' ? 'auto: ' : ''}${nameOf(this.ctx.quality)}${this.pacer.scale < 1 ? ` at ${Math.round(this.pacer.scale * 100)}%` : ''}${this.pacer.beat > 0.02 ? ', screen at 30' : ''}`; });
    ui.setLoading(1, 'ready');
    ui.show('title'); keep.ready = true; keep.onChange?.();
    this.last = performance.now();
    this.ctx.renderer.setAnimationLoop(this.frame); if (inTown) void this.landscape().catch(e => console.error('landscape', e));
  }
  /** The land beyond the town and its woods. */
  private async landscape() { const { world, env } = this.parts; await world.begin?.(o => env.adopt!(o)); await env.begin?.(); }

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
    parts.world.solids?.(this.col); await parts.world.settle?.(); await parts.env.settle?.();
    if (this.isTouch && !TEST) { this.floor(); this.sized(this.pacer.from(store.get(PACE), nameOf(this.ctx.quality))); }
    parts.env.recall?.(store); await parts.env.warm(p => progress(0.05 + p * 0.45));
    for (const title of [false, true]) {
      if (title) this.titleCamera(0); else this.camera(0, true);
      ctx.camera.updateMatrixWorld(true); await parts.world.settle?.(); await parts.env.settle?.(); parts.world.setTown(null); parts.world.update(0); parts.env.update(0); parts.env.render(0);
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
      if (isFinite(d.pos[0]) && isFinite(d.pos[1]) && firmSpot(d.pos[0], d.pos[1])) { const p = { x: d.pos[0], z: d.pos[1] }; this.col.resolve(p, 0.32); this.player.place(p.x, p.z, d.pos[2]); }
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
    this.state.totalEarned = Math.max(this.state.totalEarned, this.state.money); // the online save refuses more money than was ever earned
    const at = this.street, p = at ?? (this.player.swim ? this.player.dry : this.player.pos);
    const d: eco.SaveData = { v: 1, s: this.state, mask: GARDEN ? this.ctx.mask.serialize() : (this.lawnText ??= this.ctx.mask.serialize()), pos: [p.x, p.z, at?.yaw ?? this.player.yaw] }, c = this.jobs.carry; if (c) d.carry = { to: c.to, left: c.left }; d.hour = this.time.hour;
    keep.write(JSON.stringify(d), this.state); if (this.isTouch) store.set(PACE, this.pacer.note(nameOf(this.ctx.quality)));
    this.hasSave = true; this.saveIn = 15;
  }

  // ---- GameApi ----
  buyVehicle(id: VehicleId, paint: string): boolean {
    const r = buyVehicle(this.state, id, paint); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.pocket.bank.note('vehicle', id); this.parts.audio.play('buy'); this.talk?.event('sold'); this.save(); return true;
  }
  plateOf(id: VehicleId): string | null { const had = ownedOf(this.state.garage, id)?.plate, n = givePlate(this.state.garage, id); if (n && !had) { if (this.state.garage.out?.id === id) this.ride.sync(this.state.garage); this.save(); } return n; }
  sound(s: Sfx, strength?: number): void { this.parts.audio.play(s, strength); }
  repaintVehicle(id: VehicleId, paint: string): boolean {
    const r = repaint(this.state, id, paint); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.pocket.bank.note('paint', id); this.parts.audio.play('buy'); this.ride.sync(this.state.garage); this.save(); return true;
  }
  takeOutVehicle(id: VehicleId): boolean {
    if (this.ride.busy || !takeOut(this.state.garage, id, SHOWROOM.spawn)) return false;
    this.ride.sync(this.state.garage); this.hall?.out(); this.save(); return true;
  }
  storeVehicle(): boolean { if (this.ride.busy || !putAway(this.state.garage)) return false; this.ride.sync(this.state.garage); this.save(); return true; }
  vehiclePicture(id: VehicleId) { return this.hall?.picture(id) ?? null; }
  showVehicle(v: VehicleShow | null) { if (v && !this.shown) this.stood = null; this.shown = v; this.hall?.borrow(!!v); if (!v) { this.ctx.camera.clearViewOffset(); this.ride.pose(null); this.view.cut(); } }
  leaveVehicle() { this.ride.exit(); }
  openCloset() { if (this.ride.busy || this.bench.at || !this.body || this.jobs.phase !== 'off') { if (this.ui.screen === 'pause') this.resume(); this.parts.audio.play('denied'); return; } this.open('closet'); }
  showLook(look: Look | null, turn: number) {
    if (!look) { if (this.mirror) { this.mirror = null; this.dress(); this.ctx.camera.clearViewOffset(); this.resize(); this.view.cut(); } return; }
    const m = (this.mirror ??= { turn: 0, yaw: this.openSide(), key: '' }), key = JSON.stringify(look); m.turn = turn; if (key !== m.key) { m.key = key; this.body?.setLook(look); }
  }
  buyGear(id: GearId): boolean {
    const r = payGear(this.state, id); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.pocket.bank.note('gear', id); this.parts.audio.play('buy'); this.save(); return true;
  }
  /** Says what has to be bought first, and leads to the nearest place that has it. */
  private need(g: GearId) { const p = this.player.pos, c = sellerOf(g, p.x, p.z); this.pocket.go({ x: c.x, z: c.z, by: 'place', id: c.id }); this.parts.audio.play('open', 0.6); this.ui.lacking(g, c.id); }
  /** Clothes are sold at the boutique, the beach shop and the tailor's only; what one owns can be put on anywhere. */
  atClothes(): boolean { const p = this.player.pos; return BUILDINGS.some((b, i) => (b.trade === 'clothes' || b.trade === 'tailor') && Math.hypot(door(i).x - p.x, door(i).z - p.z) < 6); }
  buyItem(slot: Slot, id: string): boolean {
    if (!this.atClothes()) { this.parts.audio.play('denied'); return false; }
    const r = buyItem(this.state, slot, id); if (r !== 'ok') { this.parts.audio.play('denied'); if (r === 'money') this.ui.denied('money'); return false; }
    this.pocket.bank.note('clothes', `${slot}:${id}`); this.parts.audio.play('buy'); this.save(); return true;
  }
  wearItem(slot: Slot, id: string, colour?: number, trim?: number): boolean { const ok = wearItem(this.state.wardrobe, slot, id, colour, trim) === 'ok'; if (ok) { this.parts.audio.play('click'); this.dressed = true; } return ok; }
  setBody(build: Look['build'], skin: number): boolean { return setBody(this.state.wardrobe, build, skin) === 'ok'; }
  emote(id: Emote) { if (this.ui.screen !== 'play' || this.ride.busy || this.jobs.phase !== 'off' || this.jobs.carry || this.player.air !== null) return; this.motion.emote = id; if (id === 'wave' || id === 'dance') this.talk?.event(id); this.book.greet(this.life?.greet?.(id) || []); }
  openBook() { if (this.jobs.phase !== 'off') { this.parts.audio.play('denied'); return; } this.book.open(); this.open('book'); }
  get link() { return this.pocket; }
  route() { return this.pocket?.guide.line ?? null; }
  target() { const g = this.pocket?.guide; return g?.target ? { ...g.target, left: g.left } : null; }
  aim(t: Target | null) { this.pocket.go(t); }
  openPhone(app: App | null = null) {
    const r = this.ride; if (this.jobs.phase !== 'off' || this.home?.fading || this.hall?.fading) { this.parts.audio.play('denied'); return; }
    if (r.busy && (!r.riding || Math.abs(r.drive!.v) > 0.5)) { this.parts.audio.play('denied'); this.ui.pocket(); return; }
    this.motion.emote = null; this.ui.phoneApp(app); this.open('phone');
  }
  /** Where the job in hand leads. Somebody who only waves does not take the place of a target the player chose. */
  private errand(): Target | null {
    const f = this.fares, g = this.ride.busy ? f.goal : null, c = this.jobs.carry, own = this.pocket.guide.target;
    if (g && (f.phase !== 'calls' || !own || own.by === 'job')) return { x: g.x, z: g.z, by: 'job', id: `house:${g.by}` };
    return c ? { ...door(c.to), by: 'job', id: `house:${c.to}` } : null;
  }
  claim(key: string) { const g = claimGift(this.state, key); if (g) { this.pocket.bank.note('book'); this.parts.audio.play('sell', 0.5); this.save(); } return g; }
  goBy(id: string | null) { const ok = goByTitle(this.state, id); if (ok) this.save(); return ok; }
  stamp(key: string): boolean {
    const ok = spendStamps(this.state, key) === 'ok'; this.parts.audio.play(ok ? 'buy' : 'denied'); if (ok) { if (key.startsWith('paint')) this.ride.sync(this.state.garage); else this.dress(); this.save(); } return ok;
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
    if (key === 'quality') { store.del(FELL); if (!this.isTouch) { store.del(LEVEL); if (value === 'auto') this.auto = guessQuality(this.ctx.renderer.getContext()); } if (value === 'auto' && this.isTouch) this.auto = guessQuality(this.ctx.renderer.getContext()); this.setQuality(value === 'auto' ? this.auto : (value as Level)); }
    this.applySettings();
  }
  private applySettings() {
    const s = this.settings;
    this.parts.audio.setVolume(s.volume, s.music, s.voice); this.parts.audio.tune(s.station === 'off' ? null : s.station === 'soft' ? 'bay' : s.station, s.station !== 'soft');
    this.parts.input.setSensitivity(s.sensitivity);
    this.parts.input.setAutoCut(s.autoCut);
    this.resize();
  }
  police?: Police; passenger?: Passenger; private home?: Homes; private hall?: Visit; private life?: Townsfolk; private heard: TrafficSound[] = []; private pool: TrafficSound[] = [];
  /** A place relative to the camera: metres to its right and ahead of it. */
  private toView(x: number, z: number): [number, number] { const e = this.ctx.camera.matrixWorld.elements, l = Math.hypot(e[0], e[2]) || 1, rx = e[0] / l, rz = e[2] / l; return [x * rx + z * rz, x * rz - z * rx]; } private lastAt = { x: 0, z: 0 };
  /** People and traffic see where the player is, how fast they come, and what they drive. */
  private folk(dt: number) {
    if (!this.life) return; if (dt <= 0) { this.parts.audio.traffic(NOBODY); return; } const p = this.player.pos, l = this.lastAt, d = this.ride.busy ? this.ride.drive : null, x = d?.x ?? p.x, z = d?.z ?? p.z, far = Math.hypot(x - l.x, z - l.z) > 3, vx = far ? 0 : (x - l.x) / dt, vz = far ? 0 : (z - l.z) / dt; l.x = x; l.z = z;
    this.passenger?.update(dt, this.fares, this.under());
    this.life.update(dt, { x, z, y: p.y, vx, vz }, d && { x: d.x, z: d.z, yaw: d.yaw, v: d.v, r: d.spec.kind === 'car' ? 1 : 0.4 }, this.bench.at);
    const c = this.ctx.camera.position, near = this.heard, list = this.life.traffic; near.length = 0; let n = 0;
    for (const m of list) { const dx = m.x - c.x, dz = m.z - c.z, d2 = dx * dx + dz * dz; if (d2 > 3600) continue; const e = (this.pool[n] ??= { id: m.id, key: 0, dx: 0, dz: 0, v: 0, load: 0 }); n++; const [a, b] = this.toView(dx, dz); e.id = m.id; e.key = m.i; e.dx = a; e.dz = b; e.v = Math.abs(m.v); e.load = m.braking ? 0 : Math.min(1, 0.25 + Math.abs(m.v) / 14); near.push(e); }
    for (const m of this.company?.sounds() ?? []) { const dx = m.x - c.x, dz = m.z - c.z; if (dx * dx + dz * dz > 3600) continue; const [a, b] = this.toView(dx, dz); near.push({ id: m.id, key: m.key, dx: a, dz: b, v: m.v, load: Math.min(1, 0.25 + m.v / 14) }); }
    near.sort((a, b) => a.dx * a.dx + a.dz * a.dz - b.dx * b.dx - b.dz * b.dz); this.parts.audio.traffic(near);
  }
  private talk?: Talk; private said: TalkSound[] = []; private dressed = false; private horn = false; private homes = -1; private voices = 3;
  private facts: Facts = { x: 0, z: 0, speed: 0, on: null, v: 0, horn: false, hush: false, inside: false, build: 'a' };
  /** What people say: who is heard, from where, what is written below, and whose mouth moves. */
  private chat(dt: number) {
    const T = this.talk, { audio } = this.parts, screen = this.ui.screen, f = this.facts, list = this.said, life = this.life; if (!T || !life) return; list.length = 0;
    if (!this.started || screen === 'title') { if (T.now.length) { T.clear(); audio.talk(list); this.ui.speech(list); } return; }
    if (this.voices > 0 && this.settings.voice > 0 && this.settings.volume > 0 && (this.voices -= dt) <= 0) { const n = (navigator as { connection?: { saveData?: boolean; type?: string } }).connection; audio.loadVoices(this.isTouch || !!n?.saveData || n?.type === 'cellular'); } const at = this.street, d = this.ride.busy ? this.ride.drive : null, me = this.player.pos, p = at ?? d ?? me, s = this.state;
    f.x = p.x; f.z = p.z; f.speed = d ? 0 : this.player.speed; f.on = d && this.ride.riding ? this.ride.id : null; f.v = d?.v ?? 0; f.horn = this.horn; f.hush = screen !== 'play' || !!this.home?.fading || !!this.hall?.fading; f.inside = !!at; f.build = s.wardrobe.look.build;
    const homes = s.home.owned.length; if (this.homes >= 0 && homes > this.homes) this.moved = true; this.homes = homes; if (this.moved && !at && !f.hush) { this.moved = false; T.event('homeSold', { x: me.x + 1.6, y: me.y + 1.5, z: me.z + 1 }); }
    T.update(dt, f); const m = this.passenger?.mouth ?? null; T.taxi(dt, this.fares.phase, m?.build === 'b' ? 'chi' : 'anh', m, Math.abs(f.v), (d?.hit ?? 0) > 2.5);
    const c = this.ctx.camera.position; for (const q of T.now) {
      const own = q.soul === PLAYER, [dx, dz] = own || at ? [0, 1] : this.toView(q.x - c.x, q.z - c.z), dist = own ? 0 : Math.hypot(q.x - p.x, q.z - p.z), open = Math.max(0, audio.voiceLevel(q.line.id)); list.push({ line: q.line.id, dx, dz, d: dist, inside: !!at && !own });
      if (own) { if (this.body) this.body.talk = open; } else if (q.soul === RIDER) this.passenger?.speak(open); else if (q.soul >= 0) life.mouth(q.soul, open);
    }
    if (this.body && !T.now.some(q => q.soul === PLAYER)) this.body.talk = 0; if (!T.now.some(q => q.soul === RIDER)) this.passenger?.speak(0);
    audio.talk(list, f.inside ? 0 : T.crowd); this.ui.speech(this.settings.subs && screen === 'play' ? list.filter(l => loudAt(l.d, LINES[l.line].who === 'loa') > 0.1) : NONE, this.settings.subs && screen === 'play' && !at ? this.police?.heard(p.x, p.z) : null);
  }
  private moved = false;
  private body?: Body; private bodyDetail = 0; private barefoot = false;
  /** Shoes come off at the door. */
  private get worn() { const l = this.state.wardrobe.look; return (this.barefoot = !!this.home?.inside) ? { ...l, shoes: 'bare' as const } : l; }
  private dress() { this.body?.setLook(this.worn); }
  /** The player's body, made again when the graphics setting asks for another level of detail. */
  private embody() {
    const d = detailFor(this.ctx.quality); if (!this.parts.human || d === this.bodyDetail) return;
    const old = this.body; this.body = this.parts.human(d, this.worn); this.bodyDetail = d;
    if (old) { old.root.parent?.add(this.body.root); this.body.root.position.copy(old.root.position); this.body.root.rotation.copy(old.root.rotation); this.body.root.visible = old.root.visible; old.dispose(); } else this.ctx.scene.add(this.body.root);
  }
  private setQuality(id: Level) {
    if (nameOf(this.ctx.quality) === id) return;
    for (const f of PASSES) f('main'); // whatever the last shadow map hid shows again: the new level may have no such passes
    const q = (this.ctx.quality = this.level(id)); this.pacer.reset();
    for (const m of [this.parts.world, this.parts.env, ...(GARDEN ? [this.parts.grass, this.parts.tools] : []), this.parts.fx]) m.setQuality?.(q);
    if (this.started) this.embody(); this.life?.setQuality(q);
    this.perf = { t: 0, n: 0, bad: 0, wait: 3 };
    this.resize();
  }
  resume() {
    this.parts.audio.unlock(); this.parts.audio.setPaused(false);
    if (this.ui.screen === 'phone' && this.motion.emote === 'phone') this.motion.emote = null;
    this.ui.show('play'); if (this.dressed) { this.dressed = false; this.talk?.event('clothes'); }
    this.parts.input.setActive(true);
    this.parts.input.read(); // drop whatever piled up in the menu
    this.perf.wait = 2; this.pacer.settle();
  }
  private open(screen: 'pause' | 'shop' | 'dealer' | 'garage' | 'closet' | 'decor' | 'book' | 'phone' | 'gear') {
    this.ui.show(screen);
    this.parts.input.setActive(false);
    this.parts.audio.play('open');
    this.save();
  }
  /** The step before the school, while the player is inside: it is no home, and the map and the name of the place stay with it. */
  private get porch() { return this.home?.inside?.id === 'school' ? this.home.street : null; }
  clock() { return { text: clockText(this.time.hour), dark: this.time.dark }; }
  /** The clock runs while one plays; with friends about, everybody goes by the same real clock. Clothes and vehicles are looked at in daylight, and the title shows the afternoon or the night. */
  private day(dt: number, on: boolean) {
    if ((this.apart -= dt) < 0) { this.apart = 1; this.mates = !!this.company?.dots().length; } if (on) this.time.step(dt, this.mates ? Date.now() : null); this.parts.env.hour = this.mirror || (this.shown && !this.indoor) || (this.titled && !this.time.dark) ? null : this.time.hour;
  }
  indoors() { return this.porch ? null : this.home?.inside?.id ?? null; }
  get decor() { return this.home?.decor ?? null; }
  arrange(on: boolean) { this.home?.arrange(on); }
  picture(id: string) { return this.home?.picture(id) ?? null; }
  /** Behind a door, with the town at rest: a home or the showroom. */
  private get indoor() { return !!this.home?.inside || !!this.hall?.inside; }
  /** Where the town should think the player is, then. */
  private get street() { return this.home?.street || this.hall?.street || null; }
  private rescue = new Rescue();
  place() { if (this.hall?.inside) return 'showroom' as const; const o = this.porch; if (o) return placeAt(o.x, o.z); return this.player && !this.home?.inside ? placeAt(this.player.pos.x, this.player.pos.z) : null; }
  /** No machine in town: past the first bend of the lane it is left behind. */
  private get handsFree() { return !GARDEN || (!!this.player && this.player.pos.z < -15); }
  travel(to: TravelId) { const t = TRAVEL[to]; this.put(t.x, t.z, t.yaw); if (to !== 'garden') this.player.pitch = 0; }
  /** Stand there now, whatever the player was doing. */
  private put(x: number, z: number, yaw: number) {
    this.police?.drop();
    this.company?.drop(); this.bench.at = null; this.motion.emote = null; this.fares.drop(); this.passenger?.clear(); this.talk?.clear();
    if (this.ride.busy) { this.ride.abandon(); this.parts.audio.setVehicle(null); this.parts.input.setDriving(false); }
    this.home?.leave(); this.hall?.leave(); this.view.cut(); this.player.place(x, z, yaw);
    this.bar.on = false; this.save(); this.resume();
  }
  /** What playing with friends may ask: how the player stands, and a free spot to step off. */
  companion(): Company {
    let yaw = 0, turn = 0; const { ctx } = this;
    return {
      ctx, build: (id, paint) => this.ride.build(id, paint), look: () => this.state.wardrobe.look, plate: () => this.state.garage.owned.find(v => v.id === this.ride.id)?.plate, hidden: () => !this.started || this.indoor || this.ui.screen === 'title' || !!this.shown || !!this.mirror,
      own: () => (this.ride.riding && this.ride.model ? { tilt: this.ride.model.tilt, id: this.ride.id!, v: this.ride.drive!.v } : null), honk: (id, x, z) => { const c = ctx.camera.position; if (Math.hypot(x - c.x, z - c.z) < 90) this.parts.audio.honk(id, ...this.toView(x - c.x, z - c.z)); },
      pose: (p, dt) => {
        if (!this.started) return false; const q = this.player, m = this.motion, { ride } = this, d = ride.drive, seat = ride.seat(), at = this.street, b = this.bench.at; Object.assign(p, { kind: 1, x: q.pos.x, y: q.pos.y, z: q.pos.z, yaw: q.body, v: q.along, side: q.across, air: q.air, steer: 0, pitch: 0, roll: 0, horn: false, head: false, brake: false, reverse: false, left: false, right: false, sits: false, id: null, paint: '', with: 0, emote: this.body?.emote ?? null, hold: m.hold });
        if (at || this.ui.screen === 'title') { p.kind = 0; p.v = p.side = 0; p.air = p.emote = p.hold = null; if (at) { p.x = at.x; p.z = at.z; p.y = floorAt(at.x, at.z); } return true; }
        if (this.company?.lift()) Object.assign(p, { kind: 3, air: null, emote: null, hold: null, v: 0, side: 0 });
        else if (seat && d) {
          const l = ride.model!.mat.look; if (dt > 0) { turn += (Math.atan2(Math.sin(d.yaw - yaw), Math.cos(d.yaw - yaw)) / dt - turn) * (1 - Math.exp(-dt * 12)); if (Math.abs(turn) > 4) turn = 0; } yaw = d.yaw;
          Object.assign(p, { kind: 2, x: d.x, y: d.y, z: d.z, yaw: d.yaw, v: d.v, side: turn, air: null, steer: d.steer, pitch: d.pitch, roll: d.roll, horn: this.horn, head: l.lamps.value.x > 0.5, brake: ride.riding && d.braking, reverse: ride.riding && d.reversing, left: l.signal.value.x > 0.5, right: l.signal.value.y > 0.5, id: ride.id, paint: this.state.garage.owned.find(o => o.id === ride.id)?.paint ?? '', emote: null, hold: null, sits: this.fares.hold || this.fares.phase === 'rides' });
        } else if (b && this.bench.t > 0.5) Object.assign(p, { x: b.x, z: b.z, y: floorAt(b.x, b.z), sits: true, v: 0, side: 0 });
        return true;
      },
      stepOff: (x, z) => { const q = this.freeSpot(x, z, [1.3, 1.8, 2.6, 3.6, 5, 7, 10, 14, 19], 1) ?? { x, z }, y = this.player.yaw; this.player.place(q.x, q.z, y); this.player.pitch = -0.1; },
    };
  }
  /** Somewhere to stand near (x, z): nothing there, on the same level, and not on the road unless `road` metres of it are allowed. */
  private freeSpot(x: number, z: number, far: number[], road = -0.3): { x: number; z: number } | null {
    const h = floorAt(x, z), clear = (q: { x: number; z: number }) => { const w = { ...q }; this.col.resolve(w, 0.4); return Math.hypot(w.x - q.x, w.z - q.z) < 0.02 && allowedSpot(q.x, q.z) && onRoad(q.x, q.z) < road && floorAt(q.x, q.z) > -0.2; };
    for (const r of far) for (let i = 0; i < 12; i++) { const a = (i * 5 * Math.PI) / 6 + r, q = { x: x + Math.sin(a) * r, z: z + Math.cos(a) * r }; if (Math.abs(floorAt(q.x, q.z) - h) < 0.5 + r * 0.08 && clear(q)) return q; } return null;
  }
  enter(to: 'town' | 'garden') { if (this.account?.locked()) return this.account.open(); { const q = this.player.pos; this.player.probe?.down(q.x, q.z, q.y + 2); /* once, so that the first climb does not wait for it */ } if (this.hasSave && !!this.place() === (to === 'town')) this.resume(); else this.travel(to); }
  at() { const o = this.porch ?? (this.hall?.inside ? this.hall.street : null); if (o) return { x: o.x, z: o.z, yaw: o.yaw, face: o.yaw, car: null, in: true }; const p = this.player, r = this.ride, d = r?.drive; return p ? { x: p.pos.x, z: p.pos.z, yaw: p.yaw, face: r?.busy && d ? d.yaw : p.body, car: d && !r.busy ? { x: d.x, z: d.z } : null } : null; }
  spot() {
    const p = this.prompt, q = p && this.thing(p); if (!q) return null; const v = SPOT.set(q.x, floorAt(q.x, q.z) + q.y, q.z).project(this.ctx.camera); return v.z < 1 ? { x: (v.x + 1) / 2, y: (1 - v.y) / 2 } : null;
  }
  /** What a prompt is about, with the height its words stand at. */
  private thing(p: NonNullable<Prompt>): { x: number; y: number; z: number } | null {
    const { x, z } = this.player.pos, d = this.ride.drive;
    switch (p.kind) {
      case 'ride': return this.home?.inside ? null : d && { x: d.x, y: 1.15, z: d.z };
      case 'parcel': return { x: POST.x, y: 1.3, z: POST.z };
      case 'counter': { const c = counterOf(p.id); return { x: c.x, y: 1.4, z: c.z }; }
      case 'door': return { ...door(p.to), y: 1.5 };
      case 'dealer': case 'garage': { const q = SPOTS[p.kind]; return { x: HALL.x + q.x, y: 1.5, z: HALL.z + q.z }; }
      case 'home': { const h = homeOf(p.id); return h ? { ...streetDoor(h), y: 1.6 } : null; }
      case 'sit': { const b = this.bench.near(x, z, undefined, this.player.yaw); return b && { x: b.x, y: 0.8, z: b.z }; }
      case 'pet': { const a = this.life?.petNear?.(x, z); return a ? { x: a.x, y: 0.7, z: a.z } : null; }
      default: return null;
    }
  }
  town(): TownCard | null {
    if (!this.player || !this.handsFree || this.indoor) return null;
    const j = this.jobs, { x, z } = this.player.pos, way = (p: { x: number; z: number }) => { const t = this.player.yaw - Math.atan2(x - p.x, z - p.z); return { x: p.x, z: p.z, dist: Math.hypot(p.x - x, p.z - z), turn: Math.atan2(Math.sin(t), Math.cos(t)) }; };
    const left = STARS.filter((_, i) => !j.save.stars.includes(i)).map(s => way({ x: s[0], z: s[1] })).sort((a, b) => a.dist - b.dist)[0];
    const f = this.fares, goal = this.ride.busy ? f.goal : null, taken = goal && (f.phase === 'rides' || f.phase === 'boards');
    const lack = lacks(this.state.gear, 'fish'), shop = lack && sellerOf(lack, x, z);
    const rows: TownCard['rows'] = goal ? [{ id: f.phase === 'rides' ? 'drop' : 'fare', ...way(goal) }, ...(taken ? [] : [{ id: 'parcel' as const, ...way(POST) }])] : j.carry ? [{ id: 'door', ...way(door(j.carry.to)) }] : [{ id: 'parcel', ...way(POST) }, { id: 'fish', ...way(shop || FISH_SPOT), ...(lack && { buy: lack }) }];
    rows.push({ id: 'stars', ...(left ?? { x: 0, z: 0, dist: 1e9, turn: 0 }) });
    return { carry: j.carry && { to: j.carry.to, pay: j.carry.pay, tip: j.tipNow }, fare: taken ? { to: STOPS[f.fare!.to].by, pay: f.fare!.pay, tip: f.tipNow } : null, rows, stars: j.save.stars.length, kinds: Object.keys(j.save.fish).length, level: playerLevel(j.save) };
  }
  private scene(): TownScene | null {
    if (!this.started || !this.handsFree || this.indoor) return null; const j = this.jobs, p = this.player;
    return { stars: j.save.stars, pins: this.ride.busy && this.fares.goal ? [this.fares.goal, null, null] : j.carry ? [door(j.carry.to), null, null] : [POST, j.phase === 'off' && this.place() !== 'pier' && !lacks(this.state.gear, 'fish') ? FISH_SPOT : null, null], carrying: !!j.carry, rod: !j.carry && hasRod(this.state.gear) && this.place() === 'pier' && p.pos.z < -172, fish: this.lastFloat && { phase: j.phase, ...this.lastFloat }, step: p.bob, speed: p.speed, hands: this.body && this.settings.view === 'third' ? { parcel: this.body.parcelAt, rod: this.body.rodAt } : null };
  }
  private lastFloat: { x: number; z: number } | null = null;
  /** Tells of every job that went up since the last time. */
  private levels() {
    const s = this.state.town; for (const j of JOBS) { const n = jobLevel(s, j), was = this.known[j]; this.known[j] = n; if (was && n > was) { this.parts.audio.play('clear', 0.6); this.ui.levelUp(j, n, playerLevel(s)); } }
  }
  private known: Partial<Record<Job, number>> = {};
  /** On a motorbike in town, with no helmet for somebody behind: nobody asks for a ride. Said once, after a moment. */
  private bare(dt: number): boolean {
    const g = lacks(this.state.gear, 'taxi'); if (!g) return false; const p = this.player.pos, { ride } = this, on = ride.riding && groupOf(ride.id!) === 'bike' && Math.abs(p.x) < 75 && p.z < -58 && p.z > -141;
    if (on && this.bareFor >= 0 && this.ui.screen === 'play' && (this.bareFor += dt) > 5) { this.bareFor = -1; if (this.pocket.guide.target) this.ui.lacking(g, sellerOf(g, p.x, p.z).id); else this.need(g); } return true;
  }
  private bareFor = 0;
  /** Somebody on the back of the motorbike. */
  private taxiStep(dt: number) {
    const f = this.fares, { ride } = this, d = ride.drive, on = ride.riding && groupOf(ride.id!) === 'bike' && !this.jobs.carry && this.handsFree && !this.bare(dt), e = f.tick(dt, on ? { x: d!.x, z: d!.z, v: d!.v, hit: d!.hit } : null), { audio, fx } = this.parts;
    if (e === 'calls') { audio.play('open', 0.5); this.ui.taxi('calls'); } else if (e === 'lost') { audio.play('denied'); this.ui.taxi('lost'); }
    else if (e === 'off') { const p = f.paid!, at = STOPS[p.to]; eco.earn(this.state, p.pay); this.pocket.bank.note('fare', String(at.by)); audio.play('sell', 0.5); fx.burst('upgrade', at.x, floorAt(at.x, at.z) + 1.6, at.z); this.ui.taxi({ ...p, by: at.by }); this.book.fare(p); this.levels(); this.save(); }
  }
  /** Parcels, fishing and starfish: one tick of life in town. */
  private townStep(dt: number) {
    const j = this.jobs, p = this.player.pos, { audio, fx } = this.parts, e = j.tick(dt, p.x, p.z);
    if (e === 'bite') { audio.play('bite'); this.talk?.event('bite'); } else if (e === 'gone') { audio.play('splash', 0.5); this.ui.missed('late'); this.talk?.event('gone'); }
    if (j.phase !== 'off') this.lastFloat = j.float;
    const i = this.handsFree ? j.star(p.x, p.z) : -1; if (i < 0) return;
    const n = j.save.stars.length, pay = STAR_PAY + (n === STARS.length ? STARS_BONUS : 0); eco.earn(this.state, pay); this.pocket.bank.note('star');
    audio.play(n === STARS.length ? 'clear' : 'buy', 0.7); fx.burst('upgrade', STARS[i][0], p.y + 0.6, STARS[i][1]); this.ui.foundStar(n, pay); this.talk?.event('wow'); this.book.starfish(); this.save();
  }
  private townUse(p: NonNullable<Prompt>): boolean {
    const j = this.jobs, q = this.player.pos, { audio, fx } = this.parts;
    if (p.kind === 'parcel') { j.take(); audio.play('open'); this.save(); }
    else if (p.kind === 'door') { const to = j.carry!.to, r = j.hand()!; eco.earn(this.state, r.pay); this.pocket.bank.note('parcel', String(to)); audio.play('sell', 0.45); const d = door(to); fx.burst('upgrade', d.x, q.y + 1.2, d.z); this.ui.delivered(to, r.pay, r.tip); this.talk?.event(r.tip > 0 ? 'parcel' : 'late', { x: d.x, y: q.y + 1.5, z: d.z + (BUILDINGS[to].face === 's' ? -1 : 1) }, to); this.book.parcel(r); this.levels(); this.save(); }
    else if (p.kind === 'fish') {
      if (j.phase === 'off') { if (lacks(this.state.gear, 'fish')) return true; if (j.throwLine(q.x, q.z, this.player.yaw)) { this.state.gear.bait--; audio.play('splash', 0.6); this.talk?.event('cast'); } return true; }
      const c = j.pull(); audio.play('splash', c ? 1 : 0.4); if (!c) { this.ui.missed('soon'); return true; }
      eco.earn(this.state, c.pay); this.pocket.bank.note('fish', c.id); this.book.weigh(c); audio.play(c.pay > 50 ? 'buy' : 'coin'); fx.burst('upgrade', q.x - Math.sin(this.player.yaw) * 1.6, q.y + 1.4, q.z - Math.cos(this.player.yaw) * 1.6); this.ui.caught(c); if (c.id === 'sandal') this.talk?.event('sandal'); else if (c.kg >= 3 || c.pay > 50) this.talk?.event('big'); this.book.caught(c); this.levels(); this.save();
    } else return false;
    return true;
  }
  resetSave() {
    if (keep.uid) return this.account?.open('reset'); // the online game goes too, so ask once more
    store.set('bennang-save-v1', ''); // empty, not gone: a missing save would fetch the old one again
    this.save = () => {}; // the reload below must not write the old game back
    location.reload();
  }
  interact() {
    const p = this.prompt, s = this.state, { audio, fx, world } = this.parts; if (this.police?.hold) return;
    if (this.ride.busy) return this.ride.exit();
    if (this.bench.at) return this.bench.leave();
    if (!p) return;
    if (p.kind === 'sit') { const q = this.player, at = this.bench.near(q.pos.x, q.pos.z, s => !!this.life?.seatTaken?.(s), q.yaw); if (at) this.bench.sit(at, q.pos.x, q.pos.z, q.body); return; }
    if (p.kind === 'pet') { const q = this.player, a = this.ui.screen === 'play' && q.air === null ? this.life?.pet?.(q.pos.x, q.pos.z) : null; if (a) { q.body = Math.atan2(q.pos.x - a.x, q.pos.z - a.z); this.motion.emote = 'pet'; this.motion.tall = a.tall; this.talk?.event('pet'); if (s.gear.food > 0) { s.gear.food--; this.life!.feed?.(); this.ui.fed(a.kind, s.gear.food); audio.play('coin', 0.4); this.save(); } } return; }
    if (p.kind === 'ride') { if (this.jobs.phase !== 'off') return; if (this.home?.use(p)) this.parts.audio.prepareVehicle(this.ride.id!); else this.ride.enter(this.player.pos.x, this.player.pos.z); return; }
    if (p.kind === 'dive') return this.diving(); if (p.kind === 'shell') return this.pickShell(); if (p.kind === 'need') return this.need(p.gear); if (p.kind === 'counter') { this.ui.gearShop(p.id); return this.open('gear'); }
    if (p.kind === 'dealer' || p.kind === 'garage') return this.open(p.kind);
    if (this.home?.use(p)) { if ((p.kind === 'till' || p.kind === 'fit') && this.pocket.bank.off) this.pocket.bank.note(p.kind === 'till' ? 'cafe' : 'fit'); return; }
    if (this.townUse(p)) return;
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
    if (this.player.swim) { const q = this.water?.reach; if (q) return { kind: 'shell', id: q.id, pay: payOf(q.id) }; if (this.player.dive) return { kind: 'dive', under: true }; if (depthAt(x, z) < 1.7) return null; return s.gear.own.includes('snorkel') ? { kind: 'dive', under: false } : { kind: 'need', gear: 'snorkel', at: sellerOf('snorkel', x, z).id }; }
    const near = (a: { x: number; z: number }, r: number) => Math.hypot(x - a.x, z - a.z) < r;
    if (this.ride?.busy || this.company?.lift()) return null;
    if (this.bench.at) return this.bench.seated ? { kind: 'rise' } : null;
    if (this.hall?.inside) return this.hall.prompt(x, z); const h = this.home?.prompt(x, z); if (this.home?.inside && (!h || h.kind === 'decorate') && this.bench.near(x, z, undefined, this.player.yaw)) return { kind: 'sit', home: true }; if (h || this.home?.inside) return h ?? null;
    if (this.handsFree) {
      const j = this.jobs, ride: Prompt = this.ride.near(x, z) ? { kind: 'ride', id: this.ride.id! } : null;
      if (ride && this.readied !== this.ride.id) { this.readied = this.ride.id; this.parts.audio.prepareVehicle(this.ride.id!); } // its engine is worked out before it is started
      if (j.carry) return j.atDoor(x, z) ? { kind: 'door', to: j.carry.to, pay: j.carry.pay, tip: j.tipNow } : ride;
      const desk = (): Prompt => ({ kind: 'parcel', light: !j.box() && j.save.runs > 2 }), c = j.phase === 'off' ? counterAt(x, z) : null, d = this.ride.drive;
      if (j.phase === 'off' && j.nearPost(x, z)) return desk(); // also with the bike left right beside the desk
      if (c && !(ride && d && Math.hypot(d.x - x, d.z - z) < Math.hypot(c.x - x, c.z - z))) return { kind: 'counter', id: c.id }; // a vehicle left beside it goes first when it is nearer
      if (ride && j.phase === 'off') return ride;
      if (j.phase !== 'off' || j.cast(x, z, this.player.yaw)) { const g = j.phase === 'off' ? lacks(s.gear, 'fish') : null; return g ? { kind: 'need', gear: g, at: sellerOf(g, x, z).id } : { kind: 'fish', phase: j.phase }; }
      if (j.nearPost(x, z)) return desk(); if (this.bench.near(x, z, s => !!this.life?.seatTaken?.(s))) return { kind: 'sit' };
      const a = this.fares.phase === 'none' || this.fares.phase === 'calls' ? this.life?.petNear?.(x, z) : null; return a ? { kind: 'pet', who: a.kind, food: s.gear.food } : null;
    }
    if (near(STATIONS.sell.at, STATIONS.sell.radius)) return { kind: 'sell' };
    if (near(STATIONS.shop.at, STATIONS.shop.radius)) return { kind: 'shop' };
    for (const a of AREAS) if (a.gate && !s.unlocked[a.id] && inRect(YARD, x, z) && near(a.gate, 2.6)) return { kind: 'gate', area: a.id, price: a.price, canAfford: s.money >= a.price };
    if (s.here && s.progress[s.here] >= 1 && this.idle > 1.2 && !this.ctx.mask.isRegrowing(s.here)) return { kind: 'regrow', area: s.here, gain: eco.regrowGain(s, s.here) };
    return null;
  }

  private water: Water | null = null;
  /** Down to the corals or up again; without a mask one is told where to buy it. */
  private diving() { const p = this.player; if (!p.swim) return; if (!this.state.gear.own.includes('snorkel')) return this.need('snorkel'); if (!p.dive && (depthAt(p.pos.x, p.pos.z) < 1.7 || this.water!.breath < 6)) return; p.dive = !p.dive; this.parts.audio.play('splash', 0.5); }
  private pickShell() { const w = this.water!, p = this.player.pos, q = w.beds.take(p.x, p.z); if (!q) return; const s = this.state, n = ((s.town.shells ??= {})[q.id] = (s.town.shells[q.id] ?? 0) + 1), pay = payOf(q.id); eco.earn(s, pay); this.pocket.bank.note('shell', q.id); this.parts.audio.play(pay > 50 ? 'buy' : 'coin'); this.ui.shell(q.id, pay, n); this.save(); }
  private step(dt: number) {
    const { ctx, player, state: s, tool, parts } = this;
    const i = parts.input.read();
    player.look(i.lookX, this.settings.invertY ? -i.lookY : i.lookY); this.looked = Math.abs(i.lookX) + Math.abs(i.lookY);
    if (i.view) this.setSetting('view', this.settings.view === 'third' ? 'first' : 'third');
    const { ride } = this, aboard = ride.busy, lift = aboard ? null : this.company?.lift() ?? null, sitting = !aboard && (!!lift || !!this.bench.at);
    if (lift) { player.pos.x = lift.x; player.pos.z = lift.z; player.ride(lift.y, lift.yaw); if (i.jump || i.interact) { i.interact = false; this.company!.off(); } }
    else if (sitting) {
      if (i.jump || Math.hypot(i.moveX, i.moveY) > 0.3) this.bench.leave();
      const who = { x: player.pos.x, z: player.pos.z, yaw: player.body }; this.bench.update(dt, who); player.pos.x = who.x; player.pos.z = who.z; player.ride(floorAt(who.x, who.z), who.yaw);
    }
    if (aboard) {
      ride.update(dt, this.fares.hold || this.police?.hold ? HELD : i, player.pos); const d = ride.drive!; player.ride(ride.state === 'walk' || ride.state === 'foot' ? floorAt(player.pos.x, player.pos.z) : d.y, d.yaw);
      if (d.hit > 1.2) parts.audio.play('bump', Math.min(1, d.hit / 12));
      if (ISLAND.on && ride.riding && this.rescue.stuck(dt, d, i.gas)) { const q = backOnRoad(d.x, d.z, (x, z) => { const w = { x, z }; this.col.resolve(w, 1.2); return Math.hypot(w.x - x, w.z - z) < 0.01; }); if (q) { d.place(q.x, q.z, q.yaw); player.pos.x = q.x; player.pos.z = q.z; player.yaw = q.yaw; this.view.cut(); } }
      if (ride.riding) { const h = player.pos, town = this.place(); parts.audio.vehicle({ rpm: d.rpm, load: d.load, speed: Math.abs(d.v), slip: d.slip, braking: d.braking, reverse: d.reversing, horn: i.horn, surface: ISLAND.on && town === 'lane' ? out(h.x, h.z) : town === 'beach' ? 'sand' : town === 'pier' ? 'wood' : deckAt(h.x, h.z) > heightAt(h.x, h.z) - 0.02 || town !== 'lane' ? 'stone' : 'gravel' }); }
    }
    this.taxiStep(dt); if (this.pocket.walk(dt, this.indoor)) parts.audio.play('open', 0.4);
    const full = eco.isFull(s), free = this.handsFree;
    tool.running = i.cut && !full && !free; tool.blocked = i.cut && full && !free;
    player.free = free;
    player.swims = !this.jobs.carry && !this.indoor && this.jobs.phase === 'off';
    if (!aboard && !sitting && !this.police?.hold) { if (i.jump && player.swim) { if (player.dive || !player.out()) this.diving(); } else if (i.jump && player.air === null) { player.jump(); parts.audio.play('jump'); } player.move(dt, i.moveX, i.moveY, i.sprint, tool.running, tool.load, s); }
    if (this.water?.step(dt, player)) { player.dive = false; this.ui.surfaced(); }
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
    if ((!aboard || this.jobs.carry) && !this.indoor) this.townStep(dt);
    this.book.tick(dt, aboard || sitting ? 0 : player.speed * dt, ride.riding ? Math.abs(ride.drive!.v) * dt : 0, this.bench.t === 1 ? dt : 0);
    const was = this.prompt; this.prompt = this.findPrompt(); this.horn = i.horn && ride.riding; if (this.prompt && this.prompt.kind !== was?.kind) { const p = player.pos; if (this.prompt.kind === 'dealer') this.talk?.event('dealer'); else if (this.prompt.kind === 'home' && !this.prompt.owned) this.talk?.event('home', { x: p.x - Math.sin(player.yaw) * 1.5, y: p.y + 1.5, z: p.z - Math.cos(player.yaw) * 1.5 }); }
    if (i.interact) this.interact();
    if ((this.saveIn -= dt) <= 0) this.save();
  }
  private clear(id: AreaId) {
    const bonus = eco.clearBonus(this.state, id), p = this.player.pos;
    this.parts.audio.play('clear'); this.parts.fx.burst('clear', p.x, p.y + 1.5, p.z);
    this.ui.clearedArea(id, bonus);
    this.save();
  }

  /** The loading picture's own view, now alive: the promenade between the beach and the town. What the player drives stands there too, just for show. */
  private titleCamera(dt: number) {
    this.titleT += this.calm ? 0 : dt; this.titled = true;
    const a = Math.sin(this.titleT * 0.06), c = this.ctx.camera, tall = innerWidth < innerHeight, fov = tall ? 58 : 47;
    c.position.set(-56.9 + a * 1.1, 1.95 + a * 0.12, (tall ? -141 : -141.75) + a * 0.25);
    if (tall) c.lookAt(-30, 3.2, -138.6); else c.lookAt(-30, 3.75, -144.3);
    if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
    const m = this.ride.busy ? null : this.ride.model, s = m && TITLE_SPOT[VEHICLES[this.ride.id!].kind];
    if (m && s) { m.root.position.set(s.x, floorAt(s.x, s.z), s.z); m.root.rotation.y = s.yaw; }
    this.ctx.uniforms.uPlayer.value.copy(c.position);
    this.ctx.uniforms.uPlayer.value.y = -50;
  }
  private titled = false;

  /** Where the camera of the showroom is on its way from: what it looks at, how far off, which way, how wide. */
  private stood: { at: THREE.Vector3; from: THREE.Vector3; fov: number } | null = null;
  /** The live vehicle behind the dealer and garage screens, kept in the part of the window those leave free. The camera walks over to the next one, and up to the paint. */
  private showCamera(v: VehicleShow, dt: number) {
    const c = this.ctx.camera, k = sizeOf(v.id), on = EXHIBIT[k], look = LOOK[k], w = innerWidth, h = innerHeight, r = this.ui.pictureArea() ?? { x: 0, y: 0, w, h }, d = this.ride.pose(v)!, { reach, top } = d;
    const [fx, fy, fz] = look.from, L = Math.hypot(fx, fy, fz), wide = reach * 0.98 + 0.32, tan = Math.tan((34 * Math.PI) / 360), more = w > h ? Math.max(1, Math.min(k === 'small' ? 1.6 : 1.2, (h * 0.66) / r.h)) : 1; // between the words there is room below it too, most of all for two wheels. `wide`: metres to either side that must fit, and half the height of the picture one metre away
    const need = Math.max((wide * h) / (r.w * 0.94 * tan), ((top * 0.5 + 0.12) * h) / (r.h * more * 0.94 * tan)) + reach * 0.45, dist = Math.min(need, look.far) * (v.close ? 0.62 : 1), fov = (2 * Math.atan((tan * need) / Math.min(need, look.far)) * 180) / Math.PI, near = v.close ? reach * 0.34 : 0;
    const at = AIM.set(on.x + fx / L * near, top * (v.close ? 0.58 : 0.5), on.z + fz / L * near), from = FROM.set(fx, fy, fz).multiplyScalar(dist / L), s = this.stood, e = !s || this.calm ? 1 : 1 - Math.exp(-dt * 5.5);
    if (s) { s.at.lerp(at, e); s.from.lerp(from, e); s.fov += (fov - s.fov) * e; } else this.stood = { at: at.clone(), from: from.clone(), fov }; const q = this.stood!;
    c.fov = Math.min(110, q.fov); c.setViewOffset(w, h, w / 2 - (r.x + r.w / 2), h / 2 - (r.y + (r.h * more) / 2), w, h); c.position.copy(q.at).add(q.from); c.position.y = Math.max(0.5, c.position.y); c.lookAt(q.at); c.updateProjectionMatrix();
  }
  /** The soft shadow under what stands on the ring of the showroom. */
  private exhibits() { this.ride.light(!!this.hall?.inside); const f = this.hall?.hall, d = this.ride.shown(); if (!f || !d || !this.hall!.inside) return; const { position: p, rotation: r } = d.model.root, car = sizeOf(d.id) === 'large'; f.under(0, p.x - HALL.x, p.z - HALL.z, r.y, car ? 0.8 : 0.13, d.reach - 0.12, car ? 1 : 0.7); }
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
    const { player: p, ride, view, motion: m, ctx, settings } = this, cam = ctx.camera, d = ride.drive, sat = ride.busy ? null : this.bench.at, base = innerWidth < innerHeight ? Math.min(88, settings.fov * 1.18) : settings.fov, shot = this.pocket.shot, first = !shot && settings.view === 'first' && !m.emote && !sat && !this.company?.lift(), body = this.body;
    if (this.home?.decor) { this.home.decor.view(this.ui.pictureArea(), dt || 1 / 60); if (body) body.root.visible = false; return; }
    if (this.shown) { this.showCamera(this.shown, dt || 1 / 60); this.exhibits(); if (body) body.root.visible = false; this.life?.ground?.(0, 0, 0, 0); return; }
    this.exhibits(); if (this.mirror && body) { this.mirrorCamera(dt, body); this.home?.clear(cam.position); return; } this.home?.clear(null);
    const lift = ride.busy ? null : this.company?.lift() ?? null, seat = lift?.seat ?? ride.seat(), j = this.jobs, fishing = j.phase !== 'off'; m.seat = seat; m.speed = seat ? 0 : p.along; m.side = seat ? 0 : p.across; m.air = p.air; m.swim = p.swim && !seat ? (p.pos.y < SEA_Y - CHIN - 0.4 ? 'under' : 'top') : null; m.snorkel = !!m.swim && this.state.gear.own.includes('snorkel'); { const c = p.climb; m.climb = c && !seat ? { kind: c.kind, t: c.t, edge: c.top - p.pos.y, ahead: (c.ex - p.pos.x) * c.dx + (c.ez - p.pos.z) * c.dz } : null; } m.helmet = seat?.kind === 'bike' && seat.t > 0.35 && (lift ? lift.helmet : groupOf(ride.id!) !== 'bicycle');
    m.hold = seat ? null : j.carry ? 'parcel' : hasRod(this.state.gear) && this.place() === 'pier' && p.pos.z < -172 ? 'rod' : null;
    if (shot) { m.emote = shot.self && !m.hold && !seat ? shot.pose : null; if (!ride.busy && !sat && !lift) p.body = shot.yaw; }
    else if (p.swim) m.emote = null; else if (this.ui.screen === 'phone' && !ride.busy && !m.hold && settings.view === 'third') m.emote = 'phone';
    if (!ride.busy && !lift) p.turnBody(dt, first || fishing);
    if (lift) {
      const aim = { yaw: p.yaw, pitch: p.pitch }; view.chase(cam, { x: lift.x, y: lift.y, z: lift.z, yaw: lift.yaw, speed: lift.v, turned: lift.turned, car: lift.seat.kind === 'car' }, aim, this.looked, base, calm, dt); p.yaw = aim.yaw; p.pitch = aim.pitch;
    } else if (seat && d) {
      const aim = { yaw: p.yaw, pitch: p.pitch }, y = d.y; view.chase(cam, { x: d.x, y, z: d.z, yaw: d.yaw, speed: d.v, turned: ride.turned, car: seat.kind === 'car' }, aim, this.looked, base, calm, dt); p.yaw = aim.yaw; p.pitch = aim.pitch;
      if (first) { ride.eyes(cam.position); cam.rotation.set(p.pitch + d.pitch + 0.08, p.yaw, seat.kind === 'bike' ? d.roll * 0.5 : d.roll, 'YXZ'); view.eyes(cam, base, dt); }
    } else if (first) { view.eyes(cam, base, dt); p.applyTo(cam, calm); }
    else view.walk(cam, sat ? { x: p.pos.x, y: p.pos.y - 0.32 * this.bench.t, z: p.pos.z } : p.swim ? { x: p.pos.x, y: p.pos.y + (m.swim === 'under' ? 0.05 : 0.42), z: p.pos.z } : p.pos, p.yaw, p.pitch, Math.min(1, Math.max(0, p.speed - 2.4) / 2.8), base, dt);
    if (shot) {
      if (ride.busy) ride.eyes(cam.position); else cam.position.set(p.pos.x, p.pos.y + 1.58 - (sat ? 0.36 * this.bench.t : 0), p.pos.z);
      const e = { x: cam.position.x, y: cam.position.y, z: cam.position.z }; this.pocket.aimCamera(cam, e, (x, z) => !this.col.blocks(x, z, 0.2, e.y)); view.dist = shot.self ? 9 : 0; if (shot.self) this.home?.clear(cam.position);
    }
    if (!body) return;
    if (sat && this.bench.t > 0) { SEATED.t = this.bench.t; SEATED.seat = sat.own?.seat ?? BENCH; m.seat = SEATED; }
    body.root.visible = !first && view.dist > (seat ? 1.4 : 0.75);
    if (seat) { const on = lift?.tilt ?? ride.model!.tilt; if (body.root.parent !== on) { on.add(body.root); body.root.position.set(0, 0, 0); body.root.rotation.set(0, 0, 0); } }
    else { if (body.root.parent !== ctx.scene) { ctx.scene.add(body.root); p.body = ride.busy ? d?.yaw ?? p.body : p.body; } body.root.position.copy(p.pos); if (m.seat && sat) body.root.position.set(sat.x, floorAt(sat.x, sat.z), sat.z); body.root.rotation.set(0, p.body, 0); }
    { const f = sat ? 0.375 : 0, x = (sat ? sat.x : p.pos.x) - Math.sin(p.body) * f, z = (sat ? sat.z : p.pos.z) - Math.cos(p.body) * f; this.life?.ground?.(x, floorAt(x, z), z, seat || p.swim || !body.root.visible ? 0 : 1, p.body, m.speed); }
    body.update(dt, m); if (m.emote && !body.emote) m.emote = null; // over, or cut short by walking
  }

  private frame = (now: number) => {
    if (!this.beats.due(now)) return; const raw = (now - this.last) / 1000; this.last = now;
    const dt = Math.min(0.05, Math.max(0, raw)), { parts, ctx, ui } = this, from = this.speed ? performance.now() : 0;
    ctx.uniforms.uTime.value += dt;
    const playing = ui.screen === 'play' || ui.screen === 'phone', title = ui.screen === 'title' || (ui.screen === 'settings' && !this.started);
    /** Everybody plays together, so no menu stops the world: the player just stands there, and a vehicle rolls to a halt. */
    const live = this.started && !title && ui.screen !== 'loading', on = playing || (live && MENUS.has(ui.screen));
    this.home?.update(dt); this.hall?.update(dt, playing && !this.ride.busy && !this.bench.at && !this.home?.inside); if (this.barefoot !== !!this.home?.inside && !this.mirror) this.dress();
    if (on) { this.home?.trade(dt); if (!this.home?.fading && !this.hall?.fading) this.step(dt); if (playing) this.watchSpeed(raw); }
    else { this.tool.running = this.tool.blocked = false; this.tool.load = this.tool.speed = this.tool.forward = this.tool.lookDX = this.tool.lookDY = 0; this.bar.on = false; ctx.uniforms.uBlade.value.z = 0; }
    if (playing && !this.started) { this.started = true; const d = this.saved; if (d && this.place() && !this.jobs.carry && !this.ride.busy) this.home?.wake?.(); if (!d || d.gift) this.ui.firstRide(!d ? 'square' : this.state.garage.out?.id === FIRST.id ? 'yard' : 'garage'); }
    if (this.body && title) this.body.root.visible = false;
    if (this.titled && !title) { this.titled = false; this.resize(); this.ride.sync(this.state.garage); } // everything back where it belongs
    this.company?.update(dt); if (title) this.titleCamera(dt); else this.camera(on || this.mirror ? dt : 0, this.calm); if (!title && this.started) this.water?.update(dt, this.player, nameOf(ctx.quality), this.body?.root);
    ctx.camera.updateMatrixWorld(true); this.company?.settled();
    this.folk((playing || live || title) && !this.indoor ? dt : 0); if (this.police) { const d = this.ride.riding ? this.ride.drive : null, p = this.player.pos; this.police.update((playing || live || title) && !this.indoor ? dt : 0, { x: d?.x ?? p.x, z: d?.z ?? p.z, yaw: d?.yaw ?? this.player.body, v: d?.v ?? this.player.speed, id: d ? this.ride.id : null, playing: on && !title, menu: !playing, safe: this.indoor || !!this.state.here }); } this.chat(dt);
    ctx.mask.tick(dt);
    if (GARDEN) parts.tools.setState(this.tool);
    this.showTool(!title && !this.handsFree);
    parts.world.setTown(title ? null : this.scene());
    parts.world.update(dt); if (GARDEN) { parts.grass.update(dt); parts.tools.update(dt); } parts.fx.update(dt); this.day(dt, (playing || live) && this.started); parts.env.update(dt);
    const ear = this.street ?? this.player.pos; parts.audio.setPosition(ear.x, ear.z); parts.audio.update(dt, this.tool);
    if (this.started && this.pocket.bank.off) { const n = this.state.home.owned.length; this.pocket.bank.note(n !== this.homesN ? 'home' : this.home?.decor ? 'furniture' : 'other', n !== this.homesN ? this.state.home.owned.at(-1) : undefined); }
    this.homesN = this.state.home.owned.length;
    ui.update(dt, ui.screen === 'play' ? this.prompt : null, on ? this.driving() : null);
    if (!this.pacer.resting) { parts.env.render(dt); this.pocket.drawn(); }
    this.speed?.frame(raw, performance.now() - from);
  };
  private started = false; private homesN = 0;
  private showTool(on: boolean) { for (const c of this.ctx.camera.children) if (!(c as THREE.Light).isLight && !c.userData.town) c.visible = on; }

  /** A phone: a few more or fewer pixels, whatever level was picked. The level itself changes only on 'auto', and never to one that would build the town again. */
  private keepPace(raw: number) {
    const p = this.pacer; this.floor(); if (p.frame(raw)) this.sized(p.scale);
    else if (p.stuck > 8 && this.settings.quality === 'auto' && nameOf(this.ctx.quality) === 'phone') { this.auto = 'medium'; this.setQuality('medium'); }
  }
  private floor() { this.pacer.least = this.strong ? 1.5 / this.level(nameOf(this.ctx.quality)).pixelRatio : 0.6; } // below 1.5 a good phone's picture turns soft and wins nothing
  private sized(k: number) { const r = this.level(nameOf(this.ctx.quality)).pixelRatio * k; if (r === this.ctx.quality.pixelRatio) return; this.ctx.quality = { ...this.ctx.quality, pixelRatio: r }; this.parts.env.setQuality?.(this.ctx.quality); }
  /** On 'auto', step the graphics down if this device cannot hold about 45 frames a second. */
  private watchSpeed(raw: number) {
    const p = this.perf; if (this.isTouch) return this.keepPace(raw);
    if (raw > 0.5) return; // first fewer pixels, at once and without a hitch, whatever level was picked; the level itself only on 'auto'
    this.floor(); if (this.pacer.frame(raw)) this.sized(this.pacer.scale);
    if (this.settings.quality !== 'auto') return;
    if (p.wait > 0) { p.wait -= raw; return; }
    p.t += raw; p.n++;
    if (p.t < 2.5) return;
    const slow = p.t / p.n > 1 / 45;
    p.t = p.n = 0;
    p.bad = slow ? p.bad + 1 : 0;
    if (p.bad < 2) return;
    p.bad = 0;
    const order: Level[] = ['low', 'medium', 'high', 'ultra'], i = order.indexOf(this.auto);
    if (i > 0 && this.pacer.scale > this.pacer.least + 0.01) return;
    if (i > 0) { this.auto = order[i - 1]; store.set(LEVEL, this.auto); this.setQuality(this.auto); return; }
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
