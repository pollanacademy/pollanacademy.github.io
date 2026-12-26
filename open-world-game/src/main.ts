import './ui/styles.css';
import { Game } from './core/game.ts';
import { World, COLLIDERS } from './world/index.ts';
import { townColliders } from './core/town.ts';
import { Environment, BUSH_COLLIDERS } from './env/index.ts';
import { Grass } from './grass/index.ts';
import { Tools } from './tools/index.ts';
import { Fx } from './fx/index.ts';
import { GameAudio } from './audio/index.ts';
import { Input } from './input/index.ts';
import { Account } from './ui/account.ts';
import { enabled } from './net/account.ts';
import { Ui } from './ui/index.ts';
import { paintAccount } from './ui/title.ts';
import { ROOMS } from './room/config.ts';
import { Human } from './people/human.ts';
import { Life } from './life/index.ts';
import { Rooms } from './town/visit.ts';
import { Visit } from './showroom/visit.ts';
import { homeColliders } from './home/home.ts';
import { parkedColliders } from './life/parking.ts';
import { ISLAND } from './core/config.ts';

const $ = (id: string) => document.getElementById(id)!;
const canvas = $('view') as HTMLCanvasElement;
let game: Game | undefined, ui: Ui | undefined;
try {
  game = new Game(canvas);
  const account = Account.make(); if (enabled) game.account = account;
  ui = new Ui($('ui'), game);
  ui.show('loading');
  // signs are painted once: with a letter whose part of the font is still on its way, the browser would put in one of its own
  await Promise.race([Promise.allSettled([...document.fonts].map(f => f.load())), new Promise(r => setTimeout(r, 5000))]);
  const c = game.ctx, world = new World(c);
  const law = ISLAND.on ? await import('./police/index.ts') : null;
  // without the files of the library the old figures stand in
  const people = await Human.open(game.ctx.quality.id !== 'high' && game.ctx.quality.id !== 'ultra').then(() => true, e => { console.warn(e); return false; });
  await game.start(
    { world, env: new Environment(c), grass: new Grass(c), tools: new Tools(c), fx: new Fx(c), audio: new GameAudio(), input: new Input(canvas, $('touch')), human: (d, look) => new Human(look, d), life: (ctx, col) => new Life(ctx, col), home: h => new Rooms(h, world), hall: h => new Visit(h), ...(law && { police: b => new law.Police({ ...b, built: world.built }, document.body) }) },
    ui, [...COLLIDERS, ...BUSH_COLLIDERS.map(b => ({ t: 'c' as const, ...b })), ...townColliders(), ...homeColliders(), ...parkedColliders()],
  );
  if (people) void Human.town().catch(console.warn);
  if (enabled && (ROOMS.live || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) void import('./room/index.ts').then(m => { game!.company = m.together(game!, game!.companion()); paintAccount(game!, document); });
  if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { __game: game });
} catch (e) {
  console.error(e);
  const msg = e instanceof Error ? e.message : String(e);
  document.getElementById('load')?.remove();
  if (ui) ui.fatal(msg);
  else document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:0;margin:auto;height:6em;max-width:26em;padding:1em;text-align:center;font:18px/1.5 system-ui;color:#fff">Trình duyệt này chưa bật đồ hoạ 3D (WebGL 2). Hãy thử Chrome, Edge, Firefox hoặc Safari bản mới.<br><br>This browser has no 3D graphics (WebGL 2). Please try a recent Chrome, Edge, Firefox or Safari.</p>');
}
