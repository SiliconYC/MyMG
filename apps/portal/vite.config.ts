import {readHistory} from '../../tooling/project-dates.mjs';
import {defineConfig} from 'vite';

/** GitHub Pages project site is /MyMG/, in both development and production. */
export default defineConfig({
  base: '/MyMG/',
  define: {__MG_HISTORY__: JSON.stringify(readHistory())},
  build: {outDir: 'dist', emptyOutDir: true, sourcemap: false},
});
