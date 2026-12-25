import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Normal build -> ../cat-co (served by GitHub Pages at /cat-co/).
// SINGLE=1 build -> dist/index.html with everything inlined, for sharing one file.
const single = process.env.SINGLE === '1';
export default defineConfig({
  base: './',
  plugins: single ? [viteSingleFile()] : [],
  build: {
    outDir: single ? 'dist' : '../cat-co',
    emptyOutDir: false,
    target: 'es2022',
    chunkSizeWarningLimit: 4000,
    assetsInlineLimit: single ? 1e9 : 4096,
  },
});
