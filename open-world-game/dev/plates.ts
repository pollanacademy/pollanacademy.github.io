// The plate machine on its own: ?lang=en
import { PlateMachine } from '../src/ui/spin.ts';
import { STRINGS } from '../src/ui/strings.ts';
const m = new PlateMachine(STRINGS[new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'vi'], () => {}); document.body.append(m.el);
Object.assign(window, { __open: () => m.open('Honda Vario 160', '64-K5 12345', () => {}) });
