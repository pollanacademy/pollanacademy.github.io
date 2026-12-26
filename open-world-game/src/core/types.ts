import type { Feat } from './feats.ts';
import type { PoliceSave } from '../police/rules.ts';
import type { BankSave } from './bank.ts';
import type { App, PhoneLink } from './link.ts';
import type { Route, Target } from './route.ts';
import type { Station } from '../audio/music.ts';
import type { Paid } from './fares.ts';
import type { Job } from './levels.ts';
import type { BookSave } from './book.ts';
import type { Gift, Mission } from './missions.ts';
import type { HomeState } from '../home/home.ts';
import type { Decor } from '../home/decor.ts';
import type { Motion, Emote, Look } from '../people/types.ts';
import type { Slot, WardrobeState } from '../people/wardrobe.ts';
import type { PlaceId, TravelId } from './town.ts';
import type { Catch, FishPhase, TownSave } from './jobs.ts';
import type { CounterId, GearId, GearSave } from './gear.ts';
import type { ShellId } from './swim.ts';
import type * as THREE from 'three';
import type { CutMask } from './cutmask.ts';
import type { AreaId } from './layout.ts';
import type { Collision } from './collide.ts';
import type { ToolId, UpgradeId } from './config.ts';
import type { GarageState } from '../vehicles/garage.ts';
import type { VehicleId } from '../vehicles/types.ts';

export type QualityId = 'low' | 'medium' | 'high' | 'ultra';
/** What can be picked. `phone` is the best a good phone gets: built like `medium`, drawn sharper. */
export type Level = QualityId | 'phone';
export interface Quality {
  id: QualityId; /** only when it differs from `id` */ name?: Level;
  pixelRatio: number;      // cap on devicePixelRatio
  /** What stands still is drawn into the sharp shadow map only every so many pictures; whoever moves, in each. `beat` does the same on a phone, and more. */ rest?: number;
  grassDensity: number;    // 0..1 multiplier on blades per square metre
  grassDistance: number;   // metres
  shadowMap: number;       // px, 0 = no shadow map
  ao: boolean; bloom: boolean; antialias: 'none' | 'msaa' | 'smaa';
  foliage: number;         // 0..1 leaf and decoration density
  particles: number;       // 0..1
  textureSize: 512 | 1024 | 2048;
  /** Phones: the sharp shadow map is drawn again every so many frames (1 when left out), and the wide one keeps to what stands still. */
  beat?: number;
}

/** Shared by every rendering module. Uniform objects are shared by reference: never replace them. */
export interface Ctx {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  quality: Quality;
  mask: CutMask;
  uniforms: {
    uTime: { value: number };
    /** xz direction * strength (about 0..1), gusts are up to the shader. */
    uWind: { value: THREE.Vector2 };
    /** Direction TOWARD the sun, normalised. */
    uSunDir: { value: THREE.Vector3 };
    /** Linear sun colour * intensity, for translucency terms. */
    uSunColor: { value: THREE.Color };
    uPlayer: { value: THREE.Vector3 };
    /** Cutting bar centre xz, and how hard it is running (0..1) in z. */
    uBlade: { value: THREE.Vector3 };
  };
}

export interface GameModule {
  /** Build meshes and textures. May take a while; report 0..1. */
  init(progress?: (p: number) => void): Promise<void> | void;
  update(dt: number): void;
  setQuality?(q: Quality): void;
}

/** src/world/index.ts -> class World */
export interface WorldModule extends GameModule {
  /** Swing the gate open (animated) or set it open at once when loading a save. */
  openGate(id: AreaId, instant?: boolean): void;
  /** Pins, parcel, rod and starfish. Null when not playing in town. */
  setTown(v: TownScene | null): void;
  /** Where the island adds and takes away what is solid. */
  solids?(col: Collision): void;
  /** Waits until the land round the camera is there. */
  settle?(): Promise<void>;
  /** Builds the island; may go on while the game runs. */
  begin?(adopt: (o: THREE.Object3D) => Promise<void>): Promise<void>;
}
/** src/env/index.ts -> class Environment. Owns sun, sky, fog, trees, bushes and the final render. */
export interface EnvironmentModule extends GameModule {
  /** Waits until the woods round the camera are planted. */
  settle?(): Promise<void>;
  /** Builds the woods of the island; may go on while the game runs. */
  begin?(): Promise<void>;
  /** Makes the materials of something new ready, then lets it into the picture. */
  adopt?(o: THREE.Object3D): Promise<void>;
  /** Shadows and exposure for one room, or null for the open air. */
  /** `live`: under the open sky, so the hour counts there as outside; `lamps`: by night this room is lit by its lamps. Any other room keeps its own light. */
  indoors?(room: { x: number; z: number; half: number; exposure: number; live?: boolean; lamps?: boolean } | null): void;
  /** Hour of the day, 0 to 24; null is the late afternoon. */ hour?: number | null;
  /** Glows and pools of light after dark (src/env/lights.ts). */ readonly lights?: { beams: ((add: (x: number, y: number, z: number, yaw: number, wide: boolean) => void) => void) | null };
  /** Draws the frame, post-processing included. */
  render(dt: number): void;
  /** Prepare every material before the first frame needs it. */
  warm(progress: (p: number) => void): Promise<void>;
  /** Phones: take, or find out, the quickest way to keep the picture. */
  recall?(shelf: { get(k: string): string | null; set(k: string, v: string): void }): void; tune?(shelf: { get(k: string): string | null; set(k: string, v: string): void }): Promise<void>;
  resize(w: number, h: number): void;
}
/** src/grass/index.ts -> class Grass */
export type GrassModule = GameModule;

export interface ToolState {
  /** Trigger held and the engine allowed to run. */
  running: boolean;
  /** 0..1 thickness of the grass being cut right now. */
  load: number;
  /** Player speed in m/s, and sideways/forward parts in view space. */
  speed: number;
  /** Metres per second along the way the player faces. Negative when backing up. */
  forward: number;
  /** Camera turn this frame in radians, for sway. */
  lookDX: number; lookDY: number;
  /** 0..1 bag fill. */
  fill: number;
  /** Bag is full: engine sputters. */
  blocked: boolean;
}
/** src/tools/index.ts -> class Tools. First-person machine and arms, attached to ctx.camera. */
export interface ToolsModule extends GameModule {
  setTool(id: ToolId, widthMetres: number, instant?: boolean): void;
  setState(s: ToolState): void;
}
/** src/fx/index.ts -> class Fx. Flying clippings, dust, pollen, butterflies. */
export interface FxModule extends GameModule {
  /** Called every frame grass is cut. `amount` = units cut this frame. */
  clippings(x: number, y: number, z: number, yaw: number, halfWidth: number, amount: number): void;
  /** Short burst at a world position. */
  burst(kind: 'sell' | 'upgrade' | 'unlock' | 'clear', x: number, y: number, z: number): void;
}
export type Sfx = 'splash' | 'bite' | 'coin' | 'sell' | 'buy' | 'denied' | 'gate' | 'full' | 'click' | 'clear' | 'open' | 'close'
  | 'engineStart' | 'engineStop' | 'doorOpen' | 'doorShut' | /** side stand */ 'stand' | /** a knock, by strength */ 'bump' | 'jump' | 'land';
/** What the vehicle being ridden is doing, for its sound. rpm 0..1 from idle to the limiter, load is the gas 0..1, speed in m/s, slip 0..1. */
export interface VehicleSound { rpm: number; load: number; speed: number; slip: number; braking: boolean; reverse: boolean; horn: boolean; surface: Surface; /** leave out if rpm does not come from gears: bikes that have them then get their own */ gear?: number }
/** Somebody else's vehicle as the listener has it: dx to the right and dz ahead, metres, in the camera's frame; v in m/s; load is the gas 0..1. `key` tells two of a kind apart (Mover.i). */
export interface TrafficSound { id: VehicleId; key?: number; dx: number; dz: number; v: number; load: number }
/** One line of audio/lines.ts being said: dx to the right and dz ahead in the camera's frame, d from the player, all in metres; `inside`: the player is in a house and hears it from the street. */
export interface TalkSound { line: number; dx: number; dz: number; d: number; inside?: boolean }
/** src/audio/index.ts -> class GameAudio. All sound is synthesised, but for the voices of people. */
export interface AudioModule {
  /** Must be called from a user gesture. Safe to call again. */
  unlock(): void;
  /** Where other parts may let their own tones out: the channel of the effects. */
  channel?(): { ac: BaseAudioContext; out: AudioNode } | null;
  setVolume(master: number, music: number, voices?: number): void;
  play(s: Sfx, strength?: number): void;
  footstep(surface: Surface): void;
  setTool(id: ToolId): void;
  update(dt: number, s: ToolState): void;
  setPaused(p: boolean): void;
  /** The piece that plays; null is silence. `radio`: chosen on the phone, so it goes on without long rests. */
  tune(id: Station | null, radio: boolean): void;
  /** Where the player stands, for sounds that belong to a place. */
  setPosition(x: number, z: number): void;
  /** Getting on or in, and off (null). Then play 'engineStart'; the engine waits for the starter. When leaving play 'engineStop', just before or after this. */
  setVehicle(id: VehicleId | null): void;
  /** Optional: somebody is about to get on, so its engine is worked out in time. Otherwise it may come in half a second late. */
  prepareVehicle(id: VehicleId): void;
  /** Every frame while riding or driving. */
  vehicle(s: VehicleSound): void;
  /** Every frame: the nearest vehicles of others, three at most are heard. The array may be used again. */
  traffic(list: readonly TrafficSound[]): void;
  /** A driver sounds the horn at the player. */
  honk(id: VehicleId, dx: number, dz: number): void;
  /** Fetch the recorded voices, once the game has begun. */
  loadVoices(thrifty?: boolean): void;
  /** Its recording is here. */
  hasVoice(line: number): boolean;
  /** Every frame: the lines being said now. What is new begins, what is missing stops. */
  talk(list: readonly TalkSound[], /** people about further off, 0 to 1: their chatter */ crowd?: number): void;
  /** How loud this line is right now, 0 to 1, for the mouth; -1 when it is not heard yet or cannot be. */
  voiceLevel(line: number): number;
}

/** src/input/index.ts -> class Input */
export interface InputModule {
  /** Read once per frame. look* are radians since the last read. move is -1..1, y = forward. */
  read(): { moveX: number; moveY: number; lookX: number; lookY: number; cut: boolean; interact: boolean; sprint: boolean; jump: boolean; /** first or third person */ view: boolean; /** pedals and wheel while driving: right and forward are positive */ steer: number; gas: number; hand: boolean; horn: boolean };
  setDriving(on: boolean): void;
  readonly isTouch: boolean;
  /** Pointer lock (desktop) or on-screen controls (touch) on or off. */
  setActive(on: boolean): void;
  setSensitivity(v: number): void;
  setAutoCut(on: boolean): void;
  /** Fired when the browser releases the pointer, so the game can pause. */
  onRelease?: () => void;
}

export interface Settings {
  quality: Level | 'auto';
  volume: number; music: number; sensitivity: number;
  /** Loudness of what people say, and whether it is written on the screen too. */ voice: number; subs: boolean;
  autoCut: boolean; invertY: boolean; lang: 'vi' | 'en'; fov: number;
  /** Camera behind the player or in their eyes. */
  view: 'third' | 'first';
  /** What the phone plays. 'soft' is the quiet music of the town, now and then, as long as nobody chose. */
  station: Station | 'soft' | 'off';
}
export interface GameState {
  money: number;
  /** Units in the bag, what they will sell for, and the bag size. */
  bag: number; bagValue: number; capacity: number;
  levels: Record<UpgradeId, number>;
  unlocked: Record<AreaId, boolean>;
  /** 0..1, already scaled so 1 means finished. */
  progress: Record<AreaId, number>;
  cleared: Record<AreaId, boolean>;
  /** How many times each area has been grown back. Makes its grass worth more. */
  rounds: Record<AreaId, number>;
  /** Area the player stands in, or null in the yard. */
  here: AreaId | null;
  tool: ToolId;
  totalEarned: number; totalCut: number;
  /** Homes owned and what stands in them. */
  home: HomeState;
  /** Clothes owned, and the look the player has now. */
  wardrobe: WardrobeState;
  /** Missions, collections and stamps. */
  book: BookSave;
  town: TownSave;
  garage: GarageState;
  /** What came in and went out, for the bank on the phone. */
  bank: BankSave;
  /** Tickets of the traffic police. */
  police: PoliceSave;
  /** Rod, bait, helmet and box: src/core/gear.ts. */
  gear: GearSave;
}
export interface TownScene {
  stars: readonly number[]; pins: ({ x: number; z: number } | null)[]; carrying: boolean; rod: boolean;
  fish: { phase: FishPhase; x: number; z: number } | null;
  /** Walk cycle and speed, for things held in the arms. */
  step: number; speed: number;
  /** Where the player's own hands hold things, or null when seen through their eyes. */
  hands: { parcel: THREE.Object3D; rod: THREE.Object3D } | null;
}
/** The to-do card in town. `turn` is clockwise from straight ahead, in radians. */
export interface TownCard {
  /** Building the parcel is for, with pay and what is left of the tip. */
  carry: { to: number; pay: number; tip: number } | null;
  /** somebody on the back of the bike: the house they want to go to */
  fare: { to: number; pay: number; tip: number } | null;
  rows: { id: 'parcel' | 'door' | 'fish' | 'stars' | 'fare' | 'drop'; /** where it is */ x: number; z: number; dist: number; turn: number; /** to be bought first: then the row leads to the shop */ buy?: GearId }[];
  stars: number; kinds: number; /** the player's */ level: number;
}
export type Prompt =
  | { kind: 'parcel'; /** no box on the bike yet, only the light ones: worth saying by now */ light?: boolean } | { kind: 'door'; to: number; pay: number; tip: number } | { kind: 'fish'; phase: FishPhase }
  | { kind: 'sell' } | { kind: 'shop' }
  | { kind: 'home'; id: string; price: number; owned: boolean } | { kind: 'leaveHome' } | /** the door of Pollan Academy */ { kind: 'school' } | { kind: 'decorate' } | { kind: 'closet' } | { kind: 'buyHome'; id: string; price: number; /** the level it takes, when the player is not there yet */ need: number; /** the player's own */ level: number; canAfford: boolean; /** pressed once, waiting for the second press */ sure: boolean }
  | { kind: 'stairs'; /** a further room of this home */ to: string } | { kind: 'till'; sum: number } | { kind: 'fit'; /** something for the shop below one's home */ id: string; price: number; canAfford: boolean; sure: boolean } | { kind: 'stand'; /** place in the showroom garage */ n: number; /** what comes there next */ id: VehicleId }
  | { kind: 'sit'; /** on one's own furniture */ home?: boolean } | { kind: 'rise' }
  | { kind: 'pet'; who: 'cat' | 'dog'; /** meals in the bag */ food: number }
  | { kind: 'dive'; /** already below */ under: boolean } | { kind: 'shell'; id: ShellId; pay: number }
  | { kind: 'counter'; id: CounterId } | { kind: 'need'; gear: GearId; at: CounterId }
  | { kind: 'dealer' } | { kind: 'garage' } | { kind: 'ride'; id: VehicleId }
  | { kind: 'gate'; area: AreaId; price: number; canAfford: boolean }
  | { kind: 'regrow'; area: AreaId; /** value after regrowing, against now, e.g. 1.35 */ gain: number } | null;

/** The vehicle to show behind the dealer and garage screens. `turn` is how far the player has dragged it round, in radians. */
export interface VehicleShow { id: VehicleId; paint: string; turn: number; /** near enough to look at the paint */ close?: boolean }
/** For the readout while driving. `speed` is in m/s, never negative. */
export interface DriveHud { id: VehicleId; speed: number; reverse: boolean }

/** What the interface may ask of the game. Implemented in src/core/game.ts. */
export type Surface = 'grass' | 'gravel' | 'mown' | 'stone' | 'sand' | 'wood';
export interface GameApi {
  readonly state: Readonly<GameState>;
  readonly settings: Readonly<Settings>;
  buy(id: UpgradeId): boolean;
  setSetting<K extends keyof Settings>(key: K, value: Settings[K]): void;
  /** Close menus and give control back to the player. Call from a click. */
  resume(): void;
  interact(): void;
  resetSave(): void;
  /** Part of town the player stands in, or null at home in the gardens. */
  place(): PlaceId | null;
  /** The home the player is inside of (src/home), or null. */
  indoors(): string | null;
  /** What the clock in town shows, such as 18:40, and whether it is night. */
  clock?(): { text: string; dark: boolean };
  /** The decorating screen: what is in hand and what to do with it. Null while it is closed. */
  readonly decor: Decor | null;
  /** Opens and closes the view from above behind that screen. */
  arrange(on: boolean): void;
  /** A small picture of a piece of furniture, or null outside. */
  picture(id: string): HTMLCanvasElement | null;
  /** Put the player at a known spot and carry on playing. Call from a click. */
  travel(to: TravelId): void;
  /** From the title: pick up where the player was if they are already there. */
  enter(to: 'town' | 'garden'): void;
  /** What there is to do, or null at home in the gardens. */
  town(): TownCard | null;
  /** For the round map: where the player is, where the camera and the body look, and the vehicle while it stands somewhere. */
  /** `in`: inside the school that stands there. */
  at(): { x: number; z: number; yaw: number; face: number; car: { x: number; z: number } | null; in?: boolean } | null;
  /** Where on the screen (0 to 1) the thing stands that the prompt is about, or null. */
  spot(): { x: number; y: number } | null;
  /** The school account, set by whoever builds its panel: the words of its line in the menus, and what opens it. Without it the line is hidden. */
  account?: { line(): string; open(what?: 'reset'): void; /** nobody is logged in, and without that nobody plays */ locked(): boolean } | null;
  /** Friends of the same room (src/room), or null: then nothing of it is shown. */
  company?: Company | null;
  /** The traffic police (src/police): who follows the player, where they look, and a ticket paid on the phone. */
  police?: { dots(): readonly { x: number; z: number }[]; readonly search: { x: number; z: number; r: number } | null; settle(i: number): void } | null;
  /** Buy, paint again, take out and put away. True if it happened; if not, the game calls Ui.denied when money was short. */
  buyVehicle(id: VehicleId, paint: string): boolean; buyGear(id: GearId): boolean;
  /** the number of a vehicle one owns, drawn now if it has none yet; null for a bicycle */ plateOf(id: VehicleId): string | null; sound(s: Sfx, strength?: number): void;
  repaintVehicle(id: VehicleId, paint: string): boolean;
  /** Stands the vehicle at SHOWROOM.spawn. The screen closes itself afterwards with resume(). */
  takeOutVehicle(id: VehicleId): boolean;
  storeVehicle(): boolean;
  /** What to draw in the free part of the screen (Ui.pictureArea), or null when neither screen is open. */
  showVehicle(v: VehicleShow | null): void;
  /** A small picture of a vehicle, once there is one. */ vehiclePicture?(id: VehicleId): string | null;
  /** Get off or out. Called by the button on the speed readout. */
  leaveVehicle(): void;
  /** The wardrobe: opens on foot only. `showLook` tries something on in front of the mirror; null puts the real clothes back. True if it was bought or changed. */
  openCloset(): void;
  /** The notebook: opens at any time, also while riding. */
  openBook(): void;
  /** Collect one reward or spend stamps; the keys are in core/book.ts. */
  claim(key: string): Gift | null;
  stamp(key: string): boolean;
  /** Go by the title of this achievement, or by none. */
  goBy(feat: string | null): boolean;
  showLook(look: Look | null, turn: number): void;
  buyItem(slot: Slot, id: string): boolean; /** standing before a shop that sells clothes */ atClothes(): boolean;
  wearItem(slot: Slot, id: string, colour?: number, trim?: number): boolean;
  setBody(build: Look['build'], skin: number): boolean;
  emote(id: Emote): void;
  /** The way to the target, from the player on: the same array until it changes. Null without a target. */
  route(): Route | null;
  /** Where one is going, and the metres still to go. */
  target(): (Target & { left: number }) | null;
  aim(t: Target | null): void;
  /** Takes the phone out, with one app open. Not while driving. */
  openPhone(app?: App | null): void;
  readonly link: PhoneLink;
  readonly hasSave: boolean;
  readonly isTouch: boolean;
}
/** A friend on the maps; `seat` picks the colour (--rm-1 to --rm-6). */
export interface Dot { seat: number; name: string; x: number; z: number }
export interface Company { /** the words of its line in the menus */ line(): string; /** name of its app */ name(): string; open(): void; dots(): readonly Dot[]; /** the way to a friend, by seat; asked again, it goes */ aim(seat: number): void; /** before the camera moves, and once it stands */ update(dt: number): void; settled(): void; /** true: the key was meant for it */ key(e: KeyboardEvent): boolean;
  /** the vehicle of a friend the player rides along on */ lift(): Lift | null; /** get off it; and the same for somebody who is put elsewhere anyway */ off(): void; drop(): void; /** engines of friends */ sounds(): readonly { id: VehicleId; key: number; x: number; z: number; v: number }[] }
export interface Lift { tilt: THREE.Object3D; seat: NonNullable<Motion['seat']>; helmet: boolean; x: number; y: number; z: number; yaw: number; v: number; turned: number }
export type UiScreen = 'loading' | 'title' | 'play' | 'pause' | 'shop' | 'settings' | 'dealer' | 'garage' | 'closet' | 'decor' | 'book' | 'phone' | 'gear';
/** src/ui/index.ts -> class Ui */
/** What the game is busy with while it starts. */
export type LoadStep = 'town' | 'trees' | 'light' | 'ready';
export interface UiModule {
  setLoading(p: number, step?: LoadStep): void;
  show(screen: UiScreen): void;
  readonly screen: UiScreen;
  /** Every frame. Must only touch the DOM when a value changed. `drive` while the player is driving. */
  update(dt: number, prompt: Prompt, drive?: DriveHud | null): void;
  /** Part of the window left free for the live vehicle, in CSS pixels. Null when neither vehicle screen is open. */
  pictureArea(): { x: number; y: number; w: number; h: number } | null;
  /** Which app the phone opens with the next time it is shown. */
  phoneApp(app: App | null): void;
  /** Which counter the gear shop shows the next time. */
  gearShop(id: CounterId): void;
  /** Something has to be bought first, and the way there is on the map. */
  /** A cat or dog got a meal; so many are left. */ fed(who: 'cat' | 'dog', left: number): void;
  lacking(g: GearId, at: CounterId): void;
  /** The phone stays in the pocket while the vehicle moves. */
  pocket(): void;
  /** Event feedback. */
  sold(units: number, money: number): void;
  unlockedArea(id: AreaId): void;
  clearedArea(id: AreaId, bonus: number): void;
  bagFull(): void;
  delivered(to: number, pay: number, tip: number): void;
  /** A job went up a level; `level` is the player's own now. */
  levelUp(job: Job, to: number, level: number): void;
  /** The bicycle everybody has, and where it is. */
  firstRide(where: 'square' | 'yard' | 'garage'): void;
  /** Motorbike taxi: somebody calls, was brought there, or was left on the way. */
  taxi(e: 'calls' | 'lost' | (Paid & { by: number })): void;
  caught(c: Catch): void; shell(id: ShellId, pay: number, n: number): void; surfaced(): void;
  /** The fish got away: too soon, or too late. */
  missed(why: 'soon' | 'late'): void;
  foundStar(count: number, pay: number): void;
  /** A mission is finished and its reward waits in the notebook. */
  missionDone(m: Mission, week: boolean): void; featDone(q: Feat): void;
  denied(reason: 'money' | 'max'): void;
  /** What is being said now, written small at the bottom. Every frame. */
  speech(said: readonly TalkSound[], /** words without a recording */ plain?: string | null): void;
  fatal(message: string): void;
}
