/** The direct way between two players of a room: one quick channel that may lose things, for where one is, and one sure channel for clothes and phrases. No sound, no picture. */
export interface Link { readonly open: boolean; /** the one with the lower seat begins */ offer(): Promise<string>; answer(sdp: string): Promise<string>; accept(sdp: string): Promise<void>; move(b: ArrayBuffer): void; tell(s: string): void; close(): void }
export interface LinkSide { opened(): void; frame(b: unknown): void; told(s: unknown): void; /** it broke, or never came up */ lost(): void }

/** Asked only for one's own address as the other side sees it. On this computer nobody is asked. */
const STUN = ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'], local = () => /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const GATHER = 1500, CONNECT = 14000, HICCUP = 5000;
export const canLink = () => typeof RTCPeerConnection === 'function';

export function openLink(on: LinkSide): Link {
  const pc = new RTCPeerConnection({ iceServers: local() ? [] : [{ urls: STUN }], bundlePolicy: 'max-bundle' }); let shut = false, was = false, hiccup = 0;
  const quick = pc.createDataChannel('m', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }), sure = pc.createDataChannel('e', { negotiated: true, id: 1 }); quick.binaryType = sure.binaryType = 'arraybuffer';
  const lost = () => { if (shut) return; l.close(); on.lost(); }, up = () => { if (!was && quick.readyState === 'open' && sure.readyState === 'open') { was = true; clearTimeout(slow); on.opened(); } }, slow = setTimeout(() => { if (!was) lost(); }, CONNECT);
  quick.onopen = sure.onopen = up; quick.onclose = sure.onclose = () => { if (was) lost(); }; quick.onmessage = e => on.frame(e.data); sure.onmessage = e => on.told(e.data);
  pc.onconnectionstatechange = () => { const s = pc.connectionState; clearTimeout(hiccup); if (s === 'failed' || s === 'closed') lost(); else if (s === 'disconnected') hiccup = window.setTimeout(lost, HICCUP); };
  /** All addresses in one letter: one message instead of ten. */
  const whole = () => new Promise<string>(ok => { const done = () => { pc.removeEventListener('icegatheringstatechange', look); clearTimeout(t); ok(pc.localDescription?.sdp ?? ''); }, look = () => { if (pc.iceGatheringState === 'complete') done(); }, t = setTimeout(done, GATHER); pc.addEventListener('icegatheringstatechange', look); look(); });
  const l: Link = {
    get open() { return was && !shut; },
    async offer() { await pc.setLocalDescription(await pc.createOffer()); return whole(); },
    async answer(sdp) { await pc.setRemoteDescription({ type: 'offer', sdp }); await pc.setLocalDescription(await pc.createAnswer()); return whole(); },
    async accept(sdp) { if (pc.signalingState === 'have-local-offer') await pc.setRemoteDescription({ type: 'answer', sdp }); },
    move(b) { if (l.open && quick.readyState === 'open' && quick.bufferedAmount < 2000) quick.send(b); },
    tell(s) { if (l.open && sure.readyState === 'open' && sure.bufferedAmount < 60000) sure.send(s); },
    close() { if (shut) return; shut = true; clearTimeout(slow); clearTimeout(hiccup); quick.onclose = sure.onclose = quick.onmessage = sure.onmessage = null; pc.onconnectionstatechange = null; pc.close(); },
  };
  return l;
}
