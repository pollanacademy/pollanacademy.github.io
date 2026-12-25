// Hand-drawn SVG icons. Small ones: 24 grid, currentColor strokes. Large ones (shop): 48 grid, two or three inks.
const s = (body: string, box = 24) => `<svg viewBox="0 0 ${box} ${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const line = (body: string) => s(`<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);

export const ICON = {
  coin: s('<circle cx="12" cy="12.6" r="9.4" fill="#7a5520"/><circle cx="12" cy="11.6" r="9.4" fill="#d3a24c"/><circle cx="12" cy="11.6" r="7.1" fill="#e6bd6b" stroke="#a87830" stroke-width="1"/><path d="M12 16.6c0-3.4-.5-6.2-2.8-8.6M12 16.6c0-4.4.3-7.2 1-10.2M12 16.6c.3-2.6 1.2-4.7 3.2-6.4" fill="none" stroke="#8a6124" stroke-width="1.5" stroke-linecap="round"/>'),
  up: line('<path d="M12 20V5M5.5 11 12 4.5 18.5 11" stroke-width="2.8"/>'),
  pause: line('<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="2.6"/>'),
  close: line('<path d="M6 6l12 12M18 6 6 18"/>'),
  back: line('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  check: line('<path d="M5 12.8 10 17.5 19 7" stroke-width="2.4"/>'),
  lock: line('<rect x="5.5" y="10.5" width="13" height="9" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14v2.2"/>'),
  hand: line('<path d="M8 12.5V6.2a1.5 1.5 0 0 1 3 0V11m0-.5V4.7a1.5 1.5 0 0 1 3 0V11m0-4.3a1.5 1.5 0 0 1 3 0V14.5c0 3.3-2 5.5-5.2 5.5-2.7 0-4-1.2-5.3-3.5l-1.9-3.3c-.8-1.5 1-2.6 2.1-1.4L8 13"/>'),
  cut: s('<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5.2 16c0-4-.4-6.7-2-9.2M8.7 16c0-5 .2-8.5 1.3-12M12.2 16c.2-3.6 1-6 2.8-8.2"/><path d="M2.5 19.8h19"/><path d="M16.5 16c.1-1.1.4-1.9.9-2.6M20 16v-1.8"/></g>'),
  bike: line('<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h4.5l2.6-9H18M15.9 8.6l2.6 7.9M5.5 13.5c0-2.4 1.7-3.4 4-3.4h3.6M5 10.1h5.5"/>'),
  car: line('<path d="M3 15.8v-2.4c0-.9.6-1.5 1.5-1.7l3.3-.7 3.4-2.9c.6-.5 1.2-.7 2-.7h1.5c.8 0 1.4.3 2 .8l2.6 2.6c1.2.4 1.9 1.2 1.9 2.4v2.6h-1.6M9.4 15.8h5.6M4.8 15.8H3"/><circle cx="7.1" cy="16" r="2.2"/><circle cx="17.3" cy="16" r="2.2"/>'),
  sport: line('<path d="M4.6 16.2H3.2c-.7 0-1-.4-.9-1.1l.3-1.5c.2-.8.7-1.2 1.5-1.4l3.6-.9 3.7-2.2c.6-.3 1.2-.5 1.9-.5h2.2c.7 0 1.3.2 1.9.6l2.7 2 .9.4c.8.4 1.1 1 1 1.8l-.2 1.6c-.1.8-.5 1.2-1.3 1.2M9.6 16.2h5M19.4 10.6h2.2"/><circle cx="7.1" cy="16.1" r="2.3"/><circle cx="17.1" cy="16.1" r="2.3"/>'),
  bicycle: line('<circle cx="5.6" cy="15.6" r="3.9"/><circle cx="18.4" cy="15.6" r="3.9"/><path d="M5.6 15.6 9 9.4h6.4l-3.9 6.2H5.6M11.5 15.6 8.3 7.4M6.8 7.4h3M18.4 15.6 15 6.4h2.6"/>'),
  garage: line('<path d="M4 20V9.5L12 5l8 4.5V20M7.5 20v-7.5h9V20M7.5 15h9M7.5 17.5h9"/>'),
  exit: line('<path d="M13 4.5H6.5v15H13M10.5 12H20M16.5 8.5 20 12l-3.5 3.5"/>'),
  smile: line('<circle cx="12" cy="12" r="8.5"/><path d="M8.4 14c1.8 2.6 5.4 2.6 7.2 0M9 9.4v.3M15 9.4v.3"/>'),
  phone: line('<rect x="6.8" y="2.8" width="10.4" height="18.4" rx="2.6"/><path d="M10.6 18.2h2.8"/>'),
  book: line('<path d="M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.500V5c-3-.4-6 0-8 1.500ZM12 6.500v13M7 9l2.2.4M7 12.500l2.2.4M14.8 9.4 17 9"/>'),
  parcel: line('<path d="M4 8.2 12 4.500l8 3.700v8.300L12 20l-8-3.500ZM4 8.200l8 3.6 8-3.600M12 11.800V20M8 6.400l8 3.600v3"/>'),
  fish: line('<path d="M3.5 12c3-4.5 8.5-5.6 13-1.600L20.5 7c-.7 3.3-.7 6.7 0 10l-4-3.400c-4.5 4-10 2.9-13-1.600ZM7.6 11.200v.2M11 9.500c1 1.6 1 3.4 0 5"/>'),
  home: line('<path d="M4 11.5 12 4.5l8 7M6 10v9.5h12V10M10 19.5v-5.5h4v5.5"/>'),
  steps: line('<path d="M7.5 4.500c2 0 2.8 1.8 2.6 4-.1 1.5-.6 2.4-.8 3.500H6c-.4-1.5-1.2-2.6-1.2-4.3 0-1.9 1-3.2 2.7-3.200ZM6.2 14.200h3c.2 1.6-.3 2.6-1.5 2.600s-1.7-1-1.5-2.600ZM16.5 8c1.7 0 2.7 1.3 2.7 3.2 0 1.7-.8 2.8-1.2 4.300h-3.300c-.2-1.1-.7-2-.8-3.5-.2-2.2.6-4 2.6-4ZM14.8 17.600h3c.2 1.6-.3 2.6-1.5 2.600s-1.7-1-1.5-2.600Z"/>'),
  star: line('<path d="M12 4.200c1 0 1.5 3.9 2.4 4.7 1 .8 4.9.3 5.2 1.3.3 1-3 2.9-3.4 4.1-.4 1.2 1.3 4.6.4 5.3-.9.6-3.4-2.1-4.6-2.100s-3.7 2.7-4.6 2.100c-.9-.7.8-4.1.4-5.3-.4-1.2-3.7-3.1-3.4-4.1.3-1 4.2-.5 5.2-1.3.9-.8 1.4-4.7 2.4-4.700Z"/>'),
  sun: s('<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 2.500v3M12 18.500v3M2.5 12h3M18.5 12h3M5.3 5.300l2.1 2.100M16.6 16.600l2.1 2.100M5.3 18.700l2.1-2.100M16.6 7.400l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  stamp: s('<path d="M4 3.500h1.600a1.2 1.2 0 0 0 2.4 0h2.800a1.2 1.2 0 0 0 2.4 0H16a1.2 1.2 0 0 0 2.4 0H20v17h-1.600a1.2 1.2 0 0 0-2.4 0h-2.800a1.2 1.2 0 0 0-2.4 0H8a1.2 1.2 0 0 0-2.4 0H4v-2.200a1.2 1.2 0 0 0 0-2.400v-2.700a1.2 1.2 0 0 0 0-2.400V8.100a1.2 1.2 0 0 0 0-2.400Z" fill="#f7efd9" stroke="#7a5520" stroke-width="1"/><path d="M6.7 6.300h10.600v11.400H6.700Z" fill="#c9553a"/><circle cx="12" cy="10.6" r="2.3" fill="#f3c65c"/><path d="M6.7 14.200c1.8-1.2 3.5-1.2 5.3 0s3.5 1.2 5.3 0v3.500H6.700Z" fill="#2f7f78"/>'),
  turn: line('<path d="M5 9.5a7.5 7.5 0 1 1-.6 4.6M4.6 4.8v4.9h4.9"/>'),
  arrow: line('<path d="M5 12h13M13 7l5 5-5 5"/>'),
  store: line('<path d="M4 9.5h16V19.5H4ZM4 9.5 6.5 5h11L20 9.5M9.5 13h5M12 5v4.5"/>'),
};

/** Grass sack for the HUD. The grass inside is clipped by CSS (--f, 0..1). */
export const SACK = `<svg viewBox="0 0 48 52" aria-hidden="true" focusable="false">
<path d="M12 13h24c5 9 8 17 7 27-.6 6-4 9-9 9H14c-5 0-8.4-3-9-9-1-10 2-18 7-27Z" fill="#e4d6b6"/>
<g class="sack-fill"><path d="M12 13h24c5 9 8 17 7 27-.6 6-4 9-9 9H14c-5 0-8.4-3-9-9-1-10 2-18 7-27Z" fill="#4f9a53"/><path d="M10 47c0-5-1-9-3-12M16 48c0-8 0-13-3-19M22 48c0-9 .5-16 3-24M28 48c0-7 1-13 4-18M35 48c0-6 1-10 4-14M13 28c0-4-1-7-2-9M24 26c0-4 0-7-1-10M34 27c0-4 1-7 1-10" fill="none" stroke="#a5d47a" stroke-width="1.7" stroke-linecap="round"/></g>
<path d="M12 13h24c5 9 8 17 7 27-.6 6-4 9-9 9H14c-5 0-8.4-3-9-9-1-10 2-18 7-27Z" fill="none" stroke="#33291a" stroke-width="2"/>
<path d="M10.5 13.5 9 6.5c4 2 6-1.5 9 0s4-1.5 7 0 5-1.5 8 0 3 1.5 6 0l-1.5 7Z" fill="#cbb88f" stroke="#33291a" stroke-width="2" stroke-linejoin="round"/>
<path d="M10 14h28" stroke="#9c6b2b" stroke-width="3" stroke-linecap="round"/></svg>`;

const O = 'stroke="#2a2a1c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
export const UPGRADE_ART = {
  speed: s(`<circle cx="24" cy="24" r="17" fill="none" stroke="#b89b62" stroke-width="1.5" stroke-dasharray="3 4"/>
    <g ${O}><path d="M21 21C15 20 9 14 8 7c7 .5 13 5 15.5 11.5Z" fill="#cfd5d2"/><path d="M27 21c1-6 7-12 14-13-.5 7-5 13-11.5 15.5Z" fill="#cfd5d2"/><path d="M27 27c6 1 12 7 13 14-7-.5-13-5-15.5-11.5Z" fill="#cfd5d2"/><path d="M21 27c-1 6-7 12-14 13 .5-7 5-13 11.5-15.5Z" fill="#cfd5d2"/><circle cx="24" cy="24" r="6" fill="#c99b48"/><circle cx="24" cy="24" r="1.8" fill="#5b4016"/></g>`, 48),
  width: s(`<path d="M7 36c0-6-1-9-3-13M12 36c0-7 .3-11 2-16M36 36c0-7-.3-11-2-16M41 36c0-6 1-9 3-13" fill="none" stroke="#3f8c4c" stroke-width="2" stroke-linecap="round"/>
    <g ${O}><path d="M14 27h20l3 8H11Z" fill="#b8472f"/><path d="M18 21h12v6H18Z" fill="#c99b48"/><path d="M9 35h30v3.5H9Z" fill="#cfd5d2"/></g>
    <path d="M7 10h34M7 10l5-4M7 10l5 4M41 10l-5-4M41 10l-5 4" fill="none" stroke="#2a2a1c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, 48),
  storage: s(`<path d="M17 14c0-4-1-7-3-10M22 14c0-5 .3-8 1.5-11M27 14c0-4 1-7 3-10M32 14c.5-3 1.5-5 3-7" fill="none" stroke="#3f8c4c" stroke-width="2.2" stroke-linecap="round"/>
    <g ${O}><path d="M12 15h24c5 7 7 14 6 21-.6 5-4 8-9 8H15c-5 0-8.4-3-9-8-1-7 1-14 6-21Z" fill="#d9c79f"/><path d="M11 15h26" stroke="#9c6b2b" stroke-width="3.4"/></g>
    <path d="M12 33c8 3 16 3 24 0" fill="none" stroke="#9c6b2b" stroke-width="1.5" stroke-dasharray="2.5 3" stroke-linecap="round"/>`, 48),
  efficiency: s(`<g ${O}><path d="M20 40C8 34 6 20 14 7c10 6 14 20 6 33Z" fill="#5dae72"/><path d="M20 40c-1-9-2-17-5-25" fill="none"/><path d="M18 27l-5-3M18.5 32l5.5-5" fill="none"/></g>
    <g ${O}><circle cx="33" cy="33" r="9.5" fill="#d3a24c"/><circle cx="33" cy="33" r="6.3" fill="#ecc777"/></g><path d="M33 36.5v-7M30 32.5l3-3 3 3" fill="none" stroke="#7a5520" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`, 48),
};

export const MOWER = s(`<g ${O}><path d="M33 26 44 8M42 7h5" fill="none" stroke-width="2.4"/><path d="M29 20h9l2 11h-9Z" fill="#2f7a45"/><path d="M8 24c1-3 3-4 6-4h13l4 12H6Z" fill="#b8472f"/><path d="M14 14h9v6h-9Z" fill="#c99b48"/><circle cx="12" cy="33" r="5" fill="#33382f"/><circle cx="32" cy="33" r="5" fill="#33382f"/><circle cx="12" cy="33" r="1.6" fill="#e9ddc2"/><circle cx="32" cy="33" r="1.6" fill="#e9ddc2"/></g>`, 48);

/** A strip of grass blades, 600 x 60. `h` scales blade height. */
export function grassStrip(h: number, seed: number, cls = ''): string {
  let r = seed;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const layer = (n: number, k: number) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const x = ((i + rnd()) / n) * 600, H = 60 * h * k * (0.55 + rnd() * 0.45), lean = (rnd() - 0.45) * H * 0.55, w = 1.5 + rnd() * 1.6;
      const f = (v: number) => v.toFixed(1);
      d += `M${f(x - w)} 61Q${f(x - w * 0.4)} ${f(61 - H * 0.6)} ${f(x + lean)} ${f(60 - H)}Q${f(x + w)} ${f(61 - H * 0.5)} ${f(x + w)} 61Z`;
    }
    return d;
  };
  return `<svg class="${cls}" viewBox="0 0 600 60" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="g1" d="${layer(150, 1)}"/><path class="g2" d="${layer(130, 0.8)}"/><path class="g3" d="${layer(90, 0.55)}"/></svg>`;
}
