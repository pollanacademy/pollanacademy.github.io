import type { Ctx, FxModule, Quality } from '../core/types.ts';
import { heightAt } from '../core/ground.ts';
import { Coins, Glints } from './glints.ts';
import { Life } from './life.ts';
import { BLADE, CLUMP, LEAF, PETAL, Pieces } from './pieces.ts';
import { SoftSprites } from './sprites.ts';

const R = Math.random, S = () => Math.random() * 2 - 1;

/** Flying clippings, haze, celebration bursts and ambient life. */
export class Fx implements FxModule {
  private ctx: Ctx;
  private pieces?: Pieces; private haze?: SoftSprites; private glints?: Glints; private coins?: Coins; private life?: Life;
  private amount = 1; private owed = 0; private dust = 0;
  constructor(ctx: Ctx) { this.ctx = ctx; }

  init(progress?: (p: number) => void) { this.build(this.ctx.quality.particles); progress?.(1); }
  private build(p: number) {
    this.amount = p;
    this.pieces = new Pieces(this.ctx, Math.round(100 + 1300 * p));
    this.haze = new SoftSprites(this.ctx, Math.round(24 + 60 * p), 4);
    this.glints = new Glints(this.ctx, Math.round(60 + 120 * p));
    this.coins ??= new Coins(this.ctx);
    this.life = new Life(this.ctx, p);
  }
  setQuality(q: Quality) {
    if (q.particles === this.amount || !this.pieces) return;
    this.pieces.dispose(); this.haze!.dispose(); this.glints!.dispose(); this.life!.dispose();
    this.build(q.particles);
  }

  clippings(x: number, y: number, z: number, yaw: number, halfWidth: number, amount: number) {
    const P = this.pieces; if (!P || amount <= 0) return;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = -fz, rz = fx;
    // mouth of the bag: behind the bar, about knee height
    P.bag.set(x - fx * 0.5, y + 0.42, z - fz * 0.5);
    this.owed = Math.min(this.owed + (12 + 17 * Math.sqrt(amount)) * amount ** 0.35 * (0.25 + 0.75 * this.amount), 60);
    const n = Math.floor(this.owed); this.owed -= n;
    const settle = Math.min(0.3, 4 / n);
    for (let i = 0; i < n; i++) {
      const u = S(), f = S() * 0.24 + 0.08, side = Math.sign(u) * (0.3 + Math.abs(u) * 0.7), lay = R() < settle;
      const px = x + rx * u * halfWidth + fx * f, pz = z + rz * u * halfWidth + fz * f;
      const out = side * (0.7 + 1.9 * R()) + S() * 0.4, fw = 0.5 + 1.3 * R() - (lay ? 0.6 : 0), up = 1.7 + 2.9 * R() * R() + 0.9 * R();
      const type = R() < 0.24 ? CLUMP : BLADE, size = type === CLUMP ? 0.03 + 0.03 * R() : 0.035 + 0.065 * R();
      const vx = rx * out + fx * fw, vz = rz * out + fz * fw;
      if (lay) { const fl = heightAt(px + vx * 0.35, pz + vz * 0.35); P.spawn(type, px, y + 0.08 + R() * 0.2, pz, vx, up, vz, 9, fl + 0.02, -1, size, 2.1, 3); }
      else { const d = 0.16 + 0.26 * R(); P.spawn(type, px, y + 0.06 + R() * 0.24, pz, vx, up, vz, d + 0.26 + 0.16 * R(), y, d, size, 2.1, 3); }
    }
    this.dust += amount * 0.9 + 0.05;
    if (this.dust >= 1) {
      this.dust = Math.min(this.dust - 1, 1.5);
      const u = S() * halfWidth, g = 0.85 + 0.3 * R();
      this.haze!.spawn(x + rx * u + fx * 0.15, y + 0.2 + 0.25 * R(), z + rz * u + fz * 0.15, rx * S() * 0.6 + fx * 0.5, 0.3 + 0.4 * R(), rz * S() * 0.6 + fz * 0.5, 1.5 + 1.3 * R(), 0.30 * g, 0.31 * g, 0.12 * g, 0.075 + 0.05 * Math.min(1, amount), 0.12, 0.55 + 0.35 * R(), 2.4, 0.06);
    }
  }

  burst(kind: 'sell' | 'upgrade' | 'unlock' | 'clear', x: number, y: number, z: number) {
    const P = this.pieces, G = this.glints; if (!P || !G) return;
    const q = 0.35 + 0.65 * this.amount, floor = heightAt(x, z);
    if (kind === 'sell') {
      for (let i = 0; i < 330 * q; i++) { // a sackful tipped out in one stream
        const d = R() * 0.95, a = R() * 6.283, r = 0.13 * Math.sqrt(R());
        P.spawn(R() < 0.5 ? CLUMP : BLADE, x + Math.cos(a) * r, y + 0.55 + 0.1 * R(), z + Math.sin(a) * r, S() * 0.42, 0.2 + 0.5 * R(), S() * 0.42, 9, floor + 0.05 * R(), -1, 0.035 + 0.05 * R(), 2.6, 2.2, d);
      }
      for (let i = 0; i < 6 * q; i++) this.haze!.spawn(x + S() * 0.2, floor + 0.15, z + S() * 0.2, S() * 0.7, 0.25, S() * 0.7, 1.6 + R(), 0.32, 0.32, 0.14, 0.09, 0.15, 0.7, 2.2, 0.05);
      this.coins!.throw(x, y + 0.25, z, floor);
      for (let i = 0; i < 12 * q; i++) G.spawn(x + S() * 0.35, y + 0.3 + R() * 0.45, z + S() * 0.35, 0, 0.12, 0, 0.35 + 0.3 * R(), 0.022 + 0.014 * R(), 0, 1, 1, 0.4 + R() * 0.8);
    } else if (kind === 'upgrade') {
      for (let i = 0; i < 46 * q; i++) { const a = R() * 6.283, v = 0.8 + 1.9 * R(); G.spawn(x + Math.cos(a) * 0.05, y, z + Math.sin(a) * 0.05, Math.cos(a) * v, 0.9 + 2.2 * R(), Math.sin(a) * v, 0.45 + 0.55 * R(), 0.0036 + 0.0022 * R(), 6.5, 1.6, 0, R() * 0.16); }
      for (let i = 0; i < 22 * q; i++) { const a = i / (22 * q) * 6.283; G.spawn(x + Math.cos(a) * 0.45, y - 0.35 + 0.5 * R(), z + Math.sin(a) * 0.45, -Math.sin(a) * 0.35, 0.45 + 0.4 * R(), Math.cos(a) * 0.35, 1 + 0.7 * R(), 0.013 + 0.01 * R(), 0, 1.1, 1, 0.1 + 0.4 * R()); }
    } else {
      const big = kind === 'clear', n = (big ? 210 : 80) * q, rad = big ? 6.5 : 1.9;
      for (let i = 0; i < n; i++) {
        const a = R() * 6.283, r = rad * Math.sqrt(R()), px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, up = big ? 0.6 + 1.5 * R() : 1.2 + 1.6 * R();
        P.spawn(R() < 0.68 ? PETAL : LEAF, px, y + (big ? 0.6 + 3 * R() : 0.4 + R()), pz, S() * 0.9 + Math.cos(a) * 0.6, up, S() * 0.9 + Math.sin(a) * 0.6, 14, heightAt(px, pz) + 0.03, -1, 0.017 + 0.016 * R(), 0.42 + 0.3 * R(), 1.7, R() * (big ? 2.4 : 0.7));
      }
      for (let i = 0; i < (big ? 60 : 34) * q; i++) { const a = R() * 6.283, r = rad * 0.8 * Math.sqrt(R()); G.spawn(x + Math.cos(a) * r, y + 0.1 + R() * 1.2, z + Math.sin(a) * r, 0, 0.3 + 0.35 * R(), 0, 1.8 + 2 * R(), 0.012 + 0.012 * R(), 0, 0.6, 1, R() * (big ? 2.2 : 0.8)); }
    }
  }

  update(dt: number) {
    dt = Math.min(dt, 0.1);
    this.pieces?.update(dt); this.haze?.update(dt); this.glints?.update(dt); this.coins?.update(dt); this.life?.update(dt);
  }
}
