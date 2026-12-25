import type { App } from '../../core/link.ts';
const s = (b: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${b}</svg>`, l = (b: string) => s(`<g fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${b}</g>`);
/** The glyph on each app, white on its own colour. */
export const APP_ICON: Record<App, string> = {
  map: s('<path d="M12 2.8a6.700 6.700 0 0 0-6.700 6.700c0 4.700 6.700 11.700 6.700 11.700s6.700-7 6.700-11.700A6.700 6.700 0 0 0 12 2.800Zm0 9.200a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5Z" fill="currentColor"/>'),
  bank: s('<g fill="currentColor"><path d="M12 3 3.500 7.600v1.700h17V7.600Z"/><path d="M5.500 10.900h2.300v5.700H5.500zM10.850 10.900h2.300v5.700h-2.300zM16.200 10.900h2.300v5.700h-2.300zM3.800 18h16.400v2.300H3.800z"/></g>'),
  jobs: l('<rect x="3.800" y="7.800" width="16.400" height="11.400" rx="2.200" fill="currentColor" stroke="none"/><path d="M8.800 7.500V6.200c0-.9.6-1.500 1.500-1.500h3.400c.9 0 1.500.6 1.500 1.500v1.300"/>'),
  book: s('<path d="M11.200 6.300C9.200 5 6.400 4.600 3.500 5v13.200c2.900-.4 5.700 0 7.700 1.400ZM12.800 6.300c2-1.300 4.800-1.700 7.700-1.300v13.200c-2.900-.4-5.700 0-7.700 1.400Z" fill="currentColor"/>'),
  garage: s('<path d="M5.300 10.300 7 6.400c.3-.8 1-1.200 1.800-1.200h6.400c.8 0 1.500.4 1.800 1.200l1.700 3.900c1 .3 1.600 1 1.600 2v5.300c0 .6-.4 1-1 1h-1.200c-.6 0-1-.4-1-1v-.9H6.900v.9c0 .6-.4 1-1 1H4.700c-.6 0-1-.4-1-1v-5.300c0-1 .6-1.700 1.600-2Zm2.100-.3h9.200l-1.200-2.800H8.600Zm-.1 4.300a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400Zm9.400 0a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400Z" fill="currentColor"/>'),
  camera: s('<path d="M8.200 6.800 9.300 5c.2-.4.600-.6 1-.6h3.400c.4 0 .8.2 1 .6l1.100 1.800h2.700c1.100 0 2 .9 2 2v8.400c0 1.100-.9 2-2 2h-13c-1.100 0-2-.9-2-2V8.800c0-1.100.9-2 2-2Zm3.800 9.900a3.900 3.900 0 1 0 0-7.800 3.900 3.900 0 0 0 0 7.800Zm0-1.800a2.100 2.100 0 1 0 0-4.200 2.100 2.100 0 0 0 0 4.200Z" fill="currentColor"/>'),
  music: s('<path d="M9 5.600 19 3.500v12a2.900 2.900 0 1 1-1.900-2.700V8L10.900 9.400v8.300A2.900 2.900 0 1 1 9 15Z" fill="currentColor"/>'),
  moves: l('<circle cx="12" cy="5.200" r="2.300" fill="currentColor" stroke="none"/><path d="M12 9.500v5.300M12 10.500 7.200 12M12 10.500l4.700-3.900M12 14.800 9 20.200M12 14.800l3.200 5.400" stroke-width="2.300"/>'),
  settings: s('<path d="M10.300 3h3.400l.5 2.500 1.500.8 2.400-.9 1.700 3-1.900 1.700v1.800l1.900 1.700-1.700 3-2.400-.9-1.500.8-.5 2.500h-3.400l-.5-2.500-1.500-.8-2.400.9-1.700-3 1.900-1.700v-1.800L4.200 8.400l1.700-3 2.400.9 1.500-.8ZM12 14.200a2.900 2.900 0 1 0 0-5.800 2.900 2.900 0 0 0 0 5.800Z" fill="currentColor" transform="translate(0 .7)"/>'),
};
export const I = {
  flip: l('<path d="M4.500 11a7.600 7.600 0 0 1 13.300-4.300L20 9M20 4.500V9h-4.500M19.500 13a7.600 7.600 0 0 1-13.300 4.300L4 15M4 19.500V15h4.500"/>'), plus: l('<path d="M12 5v14M5 12h14"/>'), minus: l('<path d="M5 12h14"/>'), centre: s('<path d="M20.500 3.500 3.500 10.600l7 2.900 2.900 7Z" fill="currentColor"/>'),
  play: s('<path d="M7.500 4.800v14.400L19.500 12Z" fill="currentColor"/>'), stop: s('<path d="M7 5h3.400v14H7zM13.600 5H17v14h-3.400z" fill="currentColor"/>'), next: s('<path d="M5.500 5.500v13L14.500 12ZM16 5.500h2.600v13H16z" fill="currentColor"/>'), prev: s('<path d="M18.500 5.500v13L9.500 12ZM5.400 5.500H8v13H5.400z" fill="currentColor"/>'),
  back: l('<path d="M14.500 5 8 12l6.500 7" stroke-width="2.300"/>'), way: s('<path d="M12 2.500 21.500 12 12 21.500 2.500 12Zm1.300 5.700v2.300H9.200v4.600h1.900v-2.700h2.200v2.300L17 11.500Z" fill="currentColor"/>'), save: l('<path d="M12 4v11M7.500 10.800 12 15.300l4.500-4.500M5 19.500h14"/>'),
};
/** Seen from the side, in the colour of the paint. */
export const SIDE_VIEW = {
  bicycle: s('<g fill="none" stroke="#c9d1cc" stroke-width="1.300"><circle cx="5.500" cy="15.500" r="4"/><circle cx="18.500" cy="15.500" r="4"/></g><path d="M5.500 15.500 8.900 9h6.600l-4 6.500h-6M11.500 15.500 8.200 7.200M18.500 15.500 15.200 6.300h2.500M6.600 7.200h3.200" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"/>'),
  bike: s('<g fill="none" stroke="#c9d1cc" stroke-width="1.700"><circle cx="5.200" cy="16.700" r="2.900"/><circle cx="18.900" cy="16.700" r="2.900"/></g><path d="M2.600 12.200c.3-1.900 1.500-3 3.500-3.200l5.200-.3c.5 1.900 1.200 3.700 2.700 4.400l1-6.300 1.900-.4 2.200 6.200c-1.700.5-2.800 1.900-3 3.900H9.300c-.4-2.500-2-4.100-4.300-4.100-.9 0-1.700.1-2.400-.2Z" fill="currentColor"/><path d="M14.800 5.600h3M4.500 8.300h6.300" stroke="#c9d1cc" stroke-width="1.500" stroke-linecap="round"/>'),
  car: s('<path d="M1.700 15.900v-2.600c0-1 .6-1.600 1.500-1.800l3.200-.7 3.200-2.900c.6-.5 1.200-.7 2-.7h2.700c.8 0 1.400.2 2 .7l2.900 2.700 1.900.5c.9.3 1.300.9 1.300 1.800v3Z" fill="currentColor"/><path d="M8.300 10.700 10.500 8.800c.3-.3.700-.4 1.100-.4h.8v2.300ZM13.600 8.400h.8c.4 0 .8.100 1.100.4l2.200 1.900h-4.100Z" fill="#1b2421"/><g fill="#1b2421" stroke="#c9d1cc" stroke-width="1.400"><circle cx="6.500" cy="16" r="2.200"/><circle cx="17.600" cy="16" r="2.200"/></g>'),
  sport: s('<path d="M1.500 16v-1.900c0-.8.5-1.400 1.300-1.600l4.800-1.200 3.700-2.100c.6-.3 1.200-.5 1.900-.5h1.800c.8 0 1.500.2 2.100.6l2.900 2 1.500.5c.8.3 1.200.9 1.100 1.700l-.2 2.500Z" fill="currentColor"/><path d="m9.500 11.300 2.500-1.500c.4-.2.800-.3 1.200-.3h1.600c.6 0 1.100.2 1.600.5l1.500 1.100Z" fill="#1b2421"/><g fill="#1b2421" stroke="#c9d1cc" stroke-width="1.400"><circle cx="6.300" cy="16" r="2.200"/><circle cx="18" cy="16" r="2.200"/></g>'),
};
/** The picture behind the apps: dusk over the bay, the mountain with a penguin's shape, a string of lanterns. */
/** A bay in the even light of no hour in particular: it fits morning and night. Calm and dark below, where the icons stand. */
export const WALLPAPER = `<svg class="ph-paper" viewBox="0 0 320 660" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="ph-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#143a45"/><stop offset=".36" stop-color="#3d7a80"/><stop offset=".52" stop-color="#7fb0a8"/></linearGradient>
<linearGradient id="ph-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f8a8a"/><stop offset=".16" stop-color="#275a62"/><stop offset=".42" stop-color="#143a43"/><stop offset="1" stop-color="#0b242b"/></linearGradient></defs>
<path d="M0 0h320v660H0z" fill="url(#ph-a)"/>
<path d="M0 352V300c14-8 22-34 40-36 16-1 20 24 34 30 12 5 20 2 27 14 8 14 16 28 40 44Zm196 0c14-10 18-40 34-60 9-11 20-12 28 0 9 14 14 22 28 26 14 5 24 16 34 34Z" fill="#69a09b"/>
<path d="M0 356c20-6 44-10 62-30 14-15 14-52 32-58 17-5 24 14 28 34 5 22 18 42 46 54Zm214 0c18-8 22-26 30-52 7-22 18-34 32-30 15 5 14 28 22 42 7 12 14 16 22 20v20Z" fill="#3b7276"/>
<path d="M0 353h320v307H0z" fill="url(#ph-b)"/><path d="M168 350h30l-5 7h-20Zm12-1v-25c9 5 14 14 15 25Z" fill="#e9dcc0"/></svg>`;
