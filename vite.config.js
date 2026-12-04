import {defineConfig} from 'vite';
import {svelte} from '@sveltejs/vite-plugin-svelte';
import precargaVista from './scripts/precarga-vista.js';
import plantillasZip from './scripts/plantillas-zip.mjs';

/* Sitio estático con rutas relativas (se sirve dentro de un iframe, sin servidor). */
export default defineConfig({
  base: './',
  plugins: [svelte(), precargaVista(), plantillasZip()],
  build: {
    outDir: 'dist',
    target: 'es2022',
    assetsInlineLimit: 0,
    cssCodeSplit: true,
    modulePreload: {polyfill: false},
    reportCompressedSize: true,
    rollupOptions: {
      output: {
        /* los componentes del sistema y los trozos internos de Svelte que comparten las vistas van juntos en un fragmento:
           sin esto, cada vista pedía 10–15 archivos pequeños en cascada (malo en 3G) */
        manualChunks(id) {
          if (/src\/components\/ui\//.test(id) || /node_modules\/svelte\/src\/internal\/client\/dom\/blocks\//.test(id)) return 'ui';
        }
      }
    }
  },
  test: {
    include: ['tests/**/*.test.js'],
    environment: 'node'
  }
});
