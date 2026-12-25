type Kid = Node | string | null | false;
type Props = Record<string, string | number | boolean | null | ((e: Event) => void)>;

/** Tiny element helper. `html` is only ever given our own constant SVG strings. `on*` adds a listener. */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === false) continue;
    if (typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = String(v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids) if (c) el.append(c);
  return el;
}
export const svg = (html: string, cls = 'ico') => h('span', { class: cls, html, 'aria-hidden': 'true' });

export const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), summary';
export function focusables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(e => e.offsetParent !== null && (!(e instanceof HTMLInputElement) || e.type !== 'radio' || e.checked));
}
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Restart a CSS animation class. */
export function replay(el: HTMLElement, cls: string): void {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
