import type { GoTrueClient, Session } from '@supabase/auth-js';
import { loginFor } from './sync.ts';

// The account of the school's site: the session, and calls to the functions of the game. The same address, public key and place in localStorage
// as portal.js, so who is logged in there is logged in here. No DOM. Never write down or print what was typed, or a phone number.
interface Where { url: string; key: string }
/** The live site uses the school's project. On this computer a test server can be named with ?account=http://localhost:port. Anywhere else there is no login. */
function find(): Where | null {
  if (typeof location === 'undefined') return null;
  if (location.hostname === 'pollanacademy.github.io') return { url: 'https://tdnhmpcyfnhgbnfgengk.supabase.co', key: 'sb_publishable__AwIQp-2I9ihm8pLJ3Lakg_e8Yplq0x' };
  const local = (h: string) => h === 'localhost' || h === '127.0.0.1';
  if (!local(location.hostname)) return null;
  try { const u = new URL(new URLSearchParams(location.search).get('account') ?? ''); return local(u.hostname) ? { url: u.origin, key: 'test' } : null; } catch { return null; }
}
const at = find(), KEY = at ? `sb-${new URL(at.url).hostname.split('.')[0]}-auth-token` : '';
export const enabled = !!at;

/** Who is logged in according to this browser. Known at once, before anything is loaded. */
export function storedUid(): string | null {
  if (!at) return null;
  try { const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Session | null; return s?.refresh_token && typeof s.user?.id === 'string' ? s.user.id : null; } catch { return null; }
}

let client: Promise<GoTrueClient> | null = null, now: Session | null = null;
/** Called with who is logged in when that changes, also from another tab: null when nobody is. */
export const onUser: { call?: (uid: string | null) => void } = {};
function auth(): Promise<GoTrueClient> {
  return client ??= import('@supabase/auth-js').then(({ AuthClient }) => {
    const c = new AuthClient({ url: `${at!.url}/auth/v1`, headers: { Authorization: `Bearer ${at!.key}`, apikey: at!.key }, storageKey: KEY, detectSessionInUrl: false, hasCustomAuthorizationHeader: false });
    c.onAuthStateChange((e, s) => { now = s; if (e !== 'INITIAL_SESSION') onUser.call?.(s?.user.id ?? null); });
    return c;
  }).catch(e => { client = null; throw e; });
}

export type SignedIn = { uid: string } | { why: 'who' | 'bad' | 'often' | 'offline' };
export async function signIn(typed: string, password: string, staff: boolean): Promise<SignedIn> {
  const email = loginFor(typed, staff); if (!email) return { why: 'who' };
  try {
    const { data, error } = await (await auth()).signInWithPassword({ email, password });
    if (error) return { why: error.status === 429 ? 'often' : error.status && error.status >= 400 && error.status < 500 ? 'bad' : 'offline' };
    now = data.session; return { uid: data.user.id };
  } catch { return { why: 'offline' }; }
}
/** Out of this browser: the site's pages as well. Other devices stay logged in. */
export async function signOut(): Promise<void> {
  try { localStorage.removeItem('pollan-me'); await (await auth()).signOut({ scope: 'local' }); } catch { /* the lines below do the same without a network */ }
  now = null; try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
}

/** What the server says when it refuses: its own words, or 'login' (nobody is, or somebody else), or 'offline' (no usable answer). */
export type Answer<T> = ({ ok: true } & T) | { ok: false; why: string };
const post = (fn: string, body: string, token: string, more: RequestInit) => fetch(`${at!.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: at!.key, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body, ...more });
/** Call one of the game's functions as `uid`, and as nobody else. */
export async function rpc<T>(uid: string, fn: 'pw_load' | 'pw_rename' | 'pw_save' | `pw_room_${string}`, body: string, ms = 15000, keepalive = false): Promise<Answer<T>> {
  if (!at) return { ok: false, why: 'offline' };
  try {
    const { data, error } = await (await auth()).getSession(); now = data.session;
    if (!data.session) return { ok: false, why: error && storedUid() === uid ? 'offline' : 'login' };
    if (data.session.user.id !== uid) return { ok: false, why: 'login' };
    const r = await post(fn, body, data.session.access_token, { signal: AbortSignal.timeout(ms), keepalive });
    if (r.status === 401) return { ok: false, why: 'login' };
    const d = r.ok ? await r.json() as Answer<T> : null;
    return d && typeof d.ok === 'boolean' ? d : { ok: false, why: 'offline' };
  } catch { return { ok: false, why: 'offline' }; }
}
/** Where the lines of a room (src/room) are, and what opens them. */
export const lines = at && { url: `${at.url.replace(/^http/, 'ws')}/realtime/v1`, key: at.key, token: async () => { const { data } = await (await auth()).getSession(); now = data.session; return now?.access_token ?? null; } };
/** While the page closes there is no time to ask for anything: send with what is at hand, and nobody hears the answer. */
export function sendLast(uid: string, body: string, keepalive: boolean): void {
  if (!at || !now || now.user.id !== uid || (now.expires_at ?? 0) * 1000 < Date.now()) return;
  try { post('pw_save', body, now.access_token, { keepalive }).catch(() => {}); } catch { /* too large, or gone already */ }
}
