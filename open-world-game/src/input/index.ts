import './touch.css';
import './drive.css';
import type { InputModule } from '../core/types.ts';
import { ICON } from '../ui/icons.ts';
import { STRINGS } from '../ui/strings.ts';

const MOUSE = 0.0021;   // radians per pixel at sensitivity 1
const TOUCH = 0.0052;
const PAD = 2.6;        // radians per second at full stick
const STICK = 52;       // joystick radius in px

const svg = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ARROW = svg('<path d="M6 13l6-6 6 6M6 18l6-6 6 6"/>');
const PEDAL = {
  gas: svg('<circle cx="9" cy="9.500" r="5.500"/><circle cx="9" cy="9.500" r="1.200"/><path d="M9.900 10.400 16.500 17.500M12.500 19h8.500" stroke-width="2.400"/>'),
  brake: svg('<circle cx="12" cy="12" r="5.500"/><path d="M5.200 5.200a9.600 9.600 0 0 0 0 13.600M18.800 5.200a9.600 9.600 0 0 1 0 13.600M12 9.500v2.800M12 14.600v.1"/>'),
  horn: svg('<path d="M4 10v4h3l6 4V6l-6 4z"/><path d="M16.5 9.5a4 4 0 010 5M19 7a8 8 0 010 10"/>'),
};
const GAME_KEYS = /^(Key[WASDEFHPV]|Arrow(Up|Down|Left|Right)|Space|Shift(Left|Right))$/;

/**
 * lookX > 0 = turn right, lookY > 0 = look down (invertY is left to the game).
 * Sets body.dataset.look to 'lock' | 'drag' | 'touch', and shows the touch "use" button while body.dataset.prompt is set by Ui.
 * Also listens for the window event 'catco:pause' (the pause button of Ui).
 */
export class Input implements InputModule {
  isTouch: boolean;
  onRelease?: () => void;

  private active = false;
  private sens = 1;
  private autoCut = false;
  private autoOff = false;
  private keys = new Set<string>();
  private held = false;       // left mouse
  private toggled = false;
  private use = false; private jump = false; private swap = false; private driving = false;
  private pedal = { gas: false, brake: false, horn: false };
  private lx = 0; private ly = 0;

  private locked = false;
  private asking = false;
  private lockAt = 0;
  private lockFails = 0;
  private retry = 0;
  private prevStep = 0;
  private dragId = -1;

  private stick = { id: -1, ox: 0, oy: 0, x: 0, y: 0, sprint: false };
  private look = { id: -1, x: 0, y: 0 };
  private padAt = 0;
  private padHeld = new Set<number>();

  private base: HTMLElement; private knob: HTMLElement;
  private cutBtn: HTMLButtonElement; private useBtn: HTMLButtonElement;
  private jumpBtn: HTMLButtonElement; private pedals: HTMLElement;
  private canvas: HTMLElement; private touchRoot: HTMLElement;

  constructor(canvas: HTMLElement, touchRoot: HTMLElement) {
    this.canvas = canvas; this.touchRoot = touchRoot;
    this.isTouch = matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 0;
    touchRoot.classList.add('tc');
    touchRoot.hidden = true;
    const btn = (cls: string, icon: string) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.innerHTML = icon; b.tabIndex = -1;
      return b;
    };
    this.base = document.createElement('div');
    this.base.className = 'stick'; this.base.setAttribute('aria-hidden', 'true');
    this.knob = document.createElement('i');
    this.base.append(this.knob);
    this.cutBtn = btn('t-btn t-cut', ICON.cut);
    this.useBtn = btn('t-btn t-use', ICON.hand);
    this.jumpBtn = btn('t-btn t-jump', ARROW);
    this.pedals = document.createElement('div'); this.pedals.className = 't-pedals';
    for (const k of ['horn', 'brake', 'gas'] as const) {
      const b = btn(`t-btn t-${k}`, PEDAL[k]); this.pedals.append(b); let id = -1;
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.seeTouch(e); id = e.pointerId; this.pedal[k] = true; try { b.setPointerCapture(id); } catch { /* the finger is already gone; its release still comes */ } });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) b.addEventListener(n, e => { if (e.pointerId === id) { this.pedal[k] = false; id = -1; } });
    }
    touchRoot.append(this.base, this.useBtn, this.cutBtn, this.jumpBtn, this.pedals);
    this.jumpBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.seeTouch(e); this.jump = true; });

    this.cutBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.seeTouch(e); this.flipCut(); });
    this.useBtn.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.seeTouch(e); this.use = true; });
    // Screen readers and switch controls send a click without a pointer.
    this.cutBtn.addEventListener('click', e => { if (e.detail === 0) this.flipCut(); });
    this.useBtn.addEventListener('click', e => { if (e.detail === 0) this.use = true; });

    for (const el of [canvas, touchRoot]) {
      el.addEventListener('pointerdown', e => this.down(e));
      el.addEventListener('contextmenu', e => e.preventDefault());
    }
    // In menus the pointer lands on Ui, so note there which kind of device is in use.
    addEventListener('pointerdown', e => { if (!this.active) this.setTouch(e.pointerType !== 'mouse'); }, true);
    addEventListener('pointermove', e => this.move(e));
    addEventListener('pointerup', e => this.up(e));
    addEventListener('pointercancel', e => this.up(e));
    addEventListener('mousemove', e => this.mouse(e));
    addEventListener('mouseup', e => { if (e.button === 0) this.held = false; });
    addEventListener('keydown', e => this.key(e, true));
    addEventListener('keyup', e => this.key(e, false));
    addEventListener('blur', () => this.letGo());
    addEventListener('catco:pause', () => this.release());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.release(); });
    document.addEventListener('pointerlockchange', () => this.lockChange());
    document.addEventListener('pointerlockerror', () => this.lockFailed());
    // No page scroll, pinch zoom or double-tap zoom. Panels that scroll opt out.
    const stop = (e: Event) => { if (e.cancelable && !(e.target instanceof Element && e.target.closest('.sheet, .fatal') && (e as TouchEvent).touches?.length === 1)) e.preventDefault(); };
    document.addEventListener('touchmove', stop, { passive: false });
    for (const g of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(g, e => e.preventDefault());
    addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
    this.paint();
  }

  // ---------- contract ----------
  read() {
    const pad = this.active ? this.gamepad() : null;
    const k = this.keys, on = (...c: string[]) => c.some(x => k.has(x)) ? 1 : 0;
    let moveX = on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + this.stick.x + (pad?.x ?? 0);
    let moveY = on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') + this.stick.y + (pad?.y ?? 0);
    const len = Math.hypot(moveX, moveY);
    if (len > 1) { moveX /= len; moveY /= len; }
    const out = {
      moveX, moveY, lookX: this.lx + (pad?.lx ?? 0) * this.sens, lookY: this.ly + (pad?.ly ?? 0) * this.sens,
      cut: this.active && (this.held || this.cutOn || !!pad?.cut),
      interact: this.active && this.use,
      sprint: on('ShiftLeft', 'ShiftRight') > 0 || this.stick.sprint || !!pad?.sprint,
      jump: this.active && this.jump, view: this.active && this.swap,
      steer: 0, gas: 0, hand: on('Space') > 0 || !!pad?.hand, horn: on('KeyH') > 0 || this.pedal.horn || !!pad?.horn,
    };
    if (this.driving) {
      out.steer = Math.max(-1, Math.min(1, on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + this.stick.x * Math.abs(this.stick.x) ** 0.4 + (pad?.x ?? 0)));
      out.gas = Math.max(-1, Math.min(1, on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') + (this.pedal.gas ? 1 : 0) - (this.pedal.brake ? 1 : 0) + (pad?.gas ?? 0)));
    }
    this.jump = this.swap = false;
    this.lx = this.ly = 0;
    this.use = false;
    if (!this.active) { out.moveX = out.moveY = out.lookX = out.lookY = 0; out.steer = out.gas = 0; out.sprint = out.hand = out.horn = false; }
    return out;
  }
  setActive(on: boolean): void {
    if (on === this.active) { if (on) this.wantLock(); return; }
    this.active = on;
    this.letGo();
    this.lx = this.ly = 0;
    this.use = false;
    if (on) { this.lockFails = 0; this.wantLock(); } else {
      clearTimeout(this.retry);
      if (document.pointerLockElement === this.canvas) document.exitPointerLock();
    }
    this.paint();
  }
  /** Swaps walking controls for pedals. */
  setDriving(on: boolean): void { if (on === this.driving) return; this.driving = on; this.pedal.gas = this.pedal.brake = this.pedal.horn = false; this.touchRoot.classList.toggle('pedals-on', on); }
  setSensitivity(v: number): void { this.sens = v; }
  setAutoCut(on: boolean): void {
    if (on === this.autoCut) return;
    this.autoCut = on;
    this.autoOff = false; this.toggled = false;
    this.paint();
  }

  // ---------- cutting ----------
  private get cutOn(): boolean { return this.autoCut ? !this.autoOff : this.toggled; }
  private flipCut(): void {
    if (!this.active) return;
    if (this.autoCut) this.autoOff = !this.autoOff; else this.toggled = !this.toggled;
    this.paint();
  }
  /** Drop every held key, button and finger (blur, pause, menu). */
  private letGo(): void {
    this.keys.clear();
    this.held = false;
    this.dragId = this.look.id = -1;
    this.padHeld.clear(); this.pedal.gas = this.pedal.brake = this.pedal.horn = false;
    this.endStick();
  }
  private release(): void {
    if (!this.active) return;
    this.setActive(false);
    this.onRelease?.();
  }
  private paint(): void {
    this.touchRoot.hidden = !(this.active && this.isTouch);
    this.cutBtn.setAttribute('aria-pressed', String(this.cutOn));
    const t = STRINGS[document.documentElement.lang === 'en' ? 'en' : 'vi'];
    this.cutBtn.setAttribute('aria-label', t.cut);
    this.useBtn.setAttribute('aria-label', t.use);
    const vi = document.documentElement.lang !== 'en', name = (b: Element | null, v: string, e: string) => b?.setAttribute('aria-label', vi ? v : e);
    name(this.jumpBtn, 'Nhảy', 'Jump'); name(this.pedals.children[0], 'Còi', 'Horn'); name(this.pedals.children[1], 'Phanh, lùi', 'Brake, reverse'); name(this.pedals.children[2], 'Ga', 'Gas');
    document.body.dataset.look = this.isTouch ? 'touch' : this.active && !this.locked && this.lockFails > 0 ? 'drag' : 'lock';
  }
  private setTouch(on: boolean): void {
    if (on === this.isTouch) return;
    this.isTouch = on;
    this.letGo();
    if (on && document.pointerLockElement === this.canvas) { this.locked = false; document.exitPointerLock(); }
    this.paint();
  }
  private seeTouch(e: PointerEvent): void { if (e.pointerType !== 'mouse') this.setTouch(true); }

  // ---------- pointer lock ----------
  private wantLock(): void {
    if (this.isTouch || this.locked || this.asking || !this.active) return;
    const ask = this.canvas.requestPointerLock as unknown as ((o?: object) => Promise<void> | undefined) | undefined;
    if (!ask) { this.lockFails = 9; this.paint(); return; }
    this.asking = true;
    const plain = () => { try { Promise.resolve(ask.call(this.canvas)).catch(() => this.lockFailed()); } catch { this.lockFailed(); } };
    try {
      // Raw deltas where supported. The plain request is the fallback, e.g. on macOS or Safari.
      Promise.resolve(ask.call(this.canvas, { unadjustedMovement: true })).catch((e: unknown) => {
        if ((e as DOMException)?.name === 'NotSupportedError') plain(); else this.lockFailed();
      });
    } catch { plain(); }
  }
  private lockFailed(): void {
    if (!this.asking) return;
    this.asking = false;
    this.lockFails++;
    // Chrome refuses for about a second after Esc: try once more by itself, later only on a click.
    if (this.lockFails === 1) { clearTimeout(this.retry); this.retry = window.setTimeout(() => this.wantLock(), 1300); }
    this.paint();
  }
  private lockChange(): void {
    const now = document.pointerLockElement === this.canvas, was = this.locked;
    this.locked = now;
    this.asking = false;
    if (now) {
      this.lockFails = 0; this.lockAt = performance.now(); this.prevStep = 0; this.dragId = -1;
      if (!this.active || this.isTouch) { document.exitPointerLock(); return; }
      this.paint();
    } else if (was && this.active && !this.isTouch) this.release();
  }

  private mouse(e: MouseEvent): void {
    if (!this.active || !this.locked) return;
    // Movement right after locking is the cursor being recentred, not the player.
    if (performance.now() - this.lockAt < 60) return;
    this.turn(e.movementX, e.movementY, MOUSE);
  }
  private turn(dx: number, dy: number, k: number): void {
    // Some browsers now and then report one absurd jump. A real flick builds up over several events.
    const step = Math.max(Math.abs(dx), Math.abs(dy));
    if (step > 220 && step > this.prevStep * 6 + 40) { this.prevStep = 60; return; }
    this.prevStep = step;
    this.lx += dx * k * this.sens;
    this.ly += dy * k * this.sens;
  }

  // ---------- pointers ----------
  private down(e: PointerEvent): void {
    if (!this.active) return;
    if (e.pointerType === 'mouse') {
      if (this.isTouch) this.setTouch(false);
      if (!this.locked) {
        if (this.lockFails < 4) this.wantLock();
        this.dragId = e.pointerId; this.look.x = e.clientX; this.look.y = e.clientY; this.prevStep = 0;
        this.canvas.setPointerCapture?.(e.pointerId);
      } else if (e.button === 0) this.held = true;
      return;
    }
    e.preventDefault();
    this.setTouch(true);
    if (e.clientX < innerWidth * 0.46 && this.stick.id < 0) {
      Object.assign(this.stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 });
      this.base.classList.add('on');
      this.drawStick(0, 0);
    } else if (this.look.id < 0) this.look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  private move(e: PointerEvent): void {
    if (!this.active) return;
    if (e.pointerId === this.stick.id) {
      const s = this.stick;
      let dx = e.clientX - s.ox, dy = e.clientY - s.oy, d = Math.hypot(dx, dy);
      // The base follows a thumb that wanders off, but only past the sprint ring.
      const far = STICK * 1.7;
      if (d > far) { s.ox += dx * (1 - far / d); s.oy += dy * (1 - far / d); dx *= far / d; dy *= far / d; d = far; }
      const m = Math.min(1, d / STICK), live = Math.max(0, (m - 0.14) / 0.86);
      s.x = d ? (dx / d) * live : 0;
      s.y = d ? (-dy / d) * live : 0;
      s.sprint = d > STICK * (s.sprint ? 0.9 : 1.08) && dy < d * 0.5; // pushed to the edge
      const c = Math.min(d, STICK);
      this.drawStick(d ? (dx / d) * c : 0, d ? (dy / d) * c : 0);
    } else if (e.pointerId === this.look.id && e.pointerType !== 'mouse') {
      const dx = e.clientX - this.look.x, dy = e.clientY - this.look.y;
      this.look.x = e.clientX; this.look.y = e.clientY;
      this.lx += dx * TOUCH * this.sens; this.ly += dy * TOUCH * this.sens;
    } else if (e.pointerType === 'mouse') {
      if (this.isTouch && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) this.setTouch(false);
      if (e.pointerId === this.dragId && !this.locked) {
        this.turn(e.clientX - this.look.x, e.clientY - this.look.y, MOUSE * 1.6);
        this.look.x = e.clientX; this.look.y = e.clientY;
      }
    }
  }
  private up(e: PointerEvent): void {
    if (e.pointerId === this.stick.id) this.endStick();
    if (e.pointerId === this.look.id) this.look.id = -1;
    if (e.pointerId === this.dragId) this.dragId = -1;
  }
  private drawStick(x: number, y: number): void {
    const s = this.stick;
    this.base.style.transform = `translate(${s.ox}px,${s.oy}px)`;
    this.knob.style.transform = `translate(${x}px,${y}px)`;
    this.base.classList.toggle('run', s.sprint);
  }
  private endStick(): void {
    Object.assign(this.stick, { id: -1, x: 0, y: 0, sprint: false });
    this.base.classList.remove('on', 'run');
    this.base.style.transform = this.knob.style.transform = '';
  }

  // ---------- keys. e.code, so it works on any layout and with Vietnamese typing (Telex) switched on ----------
  private key(e: KeyboardEvent, down: boolean): void {
    if (!this.active) return;
    if (!down) { this.keys.delete(e.code); return; }
    if (e.code === 'Escape') { if (!this.locked) this.release(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || !GAME_KEYS.test(e.code)) return;
    e.preventDefault();
    if (e.repeat) return;
    if (this.isTouch) { this.setTouch(false); this.wantLock(); }
    if (e.code === 'KeyE') this.use = true;
    else if (e.code === 'KeyF') this.flipCut();
    else if (e.code === 'KeyV') this.swap = true;
    else if (e.code === 'Space') { this.jump = true; this.keys.add(e.code); }
    else if (e.code === 'KeyP') this.release();
    else this.keys.add(e.code);
  }

  // ---------- gamepad (standard mapping). Menus still need a mouse, touch or keys. ----------
  private gamepad() {
    const now = performance.now(), dt = Math.min(0.1, (now - this.padAt) / 1000);
    this.padAt = now;
    const g = navigator.getGamepads?.().find(p => p && p.mapping === 'standard');
    if (!g) return null;
    const ax = (i: number) => { const v = g.axes[i] ?? 0, a = Math.abs(v); return a < 0.16 ? 0 : Math.sign(v) * ((a - 0.16) / 0.84); };
    const press = (i: number) => {
      const d = !!g.buttons[i]?.pressed, was = this.padHeld.has(i);
      if (d) this.padHeld.add(i); else this.padHeld.delete(i);
      return d && !was;
    };
    if (press(0)) this.use = true;
    if (press(2)) this.flipCut();
    if (press(1)) this.jump = true;
    if (press(3)) this.swap = true;
    if (press(9)) { this.release(); return null; }
    const curve = (v: number) => v * Math.abs(v);
    return { x: ax(0), y: -ax(1), lx: curve(ax(2)) * PAD * dt, ly: curve(ax(3)) * PAD * 0.7 * dt, cut: (g.buttons[7]?.value ?? 0) > 0.3, sprint: !!(g.buttons[10]?.pressed || g.buttons[4]?.pressed), gas: (g.buttons[7]?.value ?? 0) - (g.buttons[6]?.value ?? 0), hand: !!g.buttons[1]?.pressed, horn: !!g.buttons[11]?.pressed };
  }
}
