// The game's own set-up without live reload, so a picture in progress is never cut off by someone saving a file.
import { mergeConfig } from 'vite';
import base from '../vite.config.ts';
export default mergeConfig(base, { server: { hmr: false } });
