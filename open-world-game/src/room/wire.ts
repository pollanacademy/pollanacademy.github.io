/** The room's six lines at the school's server: everybody hears all of them and writes only on their own, which the server sees to. Only for meeting, and for what little is told when there is no direct way. */
import type { RealtimeChannel, RealtimeClient } from '@supabase/realtime-js';
import { lines } from '../net/account.ts';
import { SEATS } from './proto.ts';

export interface Wire { /** may write now */ readonly up: boolean; send(o: object): boolean; close(): void }
export interface WireSide { heard(seat: number, o: unknown): void; /** up: all six are open, also again after a break */ turned(up: boolean): void }

export async function openWire(id: string, seat: number, on: WireSide): Promise<Wire> {
  const { RealtimeClient } = await import('@supabase/realtime-js'); const at = lines!, c: RealtimeClient = new RealtimeClient(at.url, { params: { apikey: at.key }, accessToken: at.token });
  await c.setAuth(); let shut = false, was = false; const open = new Set<number>(), all: RealtimeChannel[] = [];
  const w: Wire = {
    get up() { return !shut && open.size === SEATS; },
    send(o) { if (!w.up) return false; void all[seat - 1].send({ type: 'broadcast', event: 'r', payload: o }); return true; },
    close() { shut = true; void c.removeAllChannels(); void c.disconnect(); },
  };
  for (let s = 1; s <= SEATS; s++) {
    const l = c.channel(`pw:room:${id}:${s}`, { config: { private: true, broadcast: { self: false, ack: false } } }); all.push(l);
    if (s !== seat) l.on('broadcast', { event: 'r' }, m => { if (!shut) on.heard(s, m.payload); });
    l.subscribe(st => { if (shut) return; if (st === 'SUBSCRIBED') open.add(s); else open.delete(s); if (w.up !== was) { was = w.up; on.turned(was); } });
  }
  return w;
}
