import type { LoadStep } from '../../core/types.ts';
import type { Lang } from '../strings.ts';

const STEP: Record<Lang, Record<LoadStep, string>> = {
  vi: { town: 'Đang dựng thị trấn', trees: 'Đang trồng cây', light: 'Đang đón nắng', ready: 'Sắp xong rồi' },
  en: { town: 'Building the town', trees: 'Planting the trees', light: 'Letting the sun in', ready: 'Almost there' },
};

/** Drives the opening picture that index.html already shows. Without that markup (the test pages) it does nothing. */
export class Loading {
  private el = document.getElementById('load');
  private shown = -1;

  /** `p` is work really finished, 0 to 1. The last percent waits for the first finished frame of the town. */
  set(p: number, step: LoadStep, lang: Lang) {
    if (!this.el) return;
    const n = Math.floor(Math.min(1, Math.max(0, p)) * 100 + 1e-6), $ = (s: string) => this.el!.querySelector<HTMLElement>(s)!;
    $('.ld-step').textContent = STEP[lang][step];
    if (n <= this.shown) return;
    this.shown = n; this.el.style.setProperty('--p', String(n / 100));
    $('.ld-n').textContent = `${n}%`; $('.ld-bar').setAttribute('aria-valuenow', String(n));
  }

  /** Melt into the title screen: the name moves onto the title's own, which stays hidden until it lands. */
  leave(title: HTMLElement) {
    const el = this.el; if (!el) return; this.el = null;
    const from = el.querySelector<HTMLElement>('.ld-mark')!, to = title.querySelector<HTMLElement>('.ld-mark');
    title.classList.add('arriving');
    if (to) { const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(); el.style.setProperty('--to', `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})`); }
    // let the full bar be seen before it goes
    setTimeout(() => { el.classList.add('off'); title.classList.add('landing'); }, 450);
    setTimeout(() => { title.classList.remove('arriving', 'landing'); el.remove(); }, 2000);
  }
  remove() { this.el?.remove(); this.el = null; }
}
