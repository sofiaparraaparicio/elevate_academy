/* Pruebas de navegador de la v6 contra dist/ servido como archivos estáticos bajo una subruta (como en el iframe publicado).
   npm run build && npm run e2e
   - tests/v5/: las 77 pruebas de la v5, portadas.
   - tests/e2e/: las suites de cada área de vistas (inicio, curso, player, referencia).
   - tests/cuentas/: cuentas propias con un doble de Supabase (nunca el Supabase real). */
import {defineConfig} from '@playwright/test';

/* Las pruebas generan estados con fechas en Node (TODAY(), semanas ISO) y el navegador corre en hora de Madrid: Node también,
   para que no dependan de la hora a la que se lancen (entre las 23:00 y las 24:00 UTC el día no coincidía). Los procesos de
   las pruebas heredan esta variable. */
process.env.TZ = 'Europe/Madrid';
const PORT = 4174, PRE = '/publicado/elevate/';
process.env.BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}${PRE}`;
export default defineConfig({
  testDir: './tests', testMatch: ['v5/**/*.spec.js', 'e2e/**/*.spec.js', 'cuentas/**/*.spec.js'],
  timeout: 60_000, workers: 4, reporter: [['list']],
  use: {baseURL: process.env.BASE_URL, timezoneId: 'Europe/Madrid', locale: 'es-ES', viewport: {width: 1280, height: 900}},
  webServer: {command: `node scripts/servir.mjs ${PORT} ${PRE}`, url: process.env.BASE_URL + 'index.html', reuseExistingServer: true}
});
