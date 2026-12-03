#!/usr/bin/env node
/* Medición del arranque: peso del JS y CSS iniciales (gzip), CLS y LCP con 3G lento y CPU ×4 (Chromium, Playwright).
   Uso: npm run build && npm run preview (en otra terminal) && npm run medir  [url base, por defecto http://127.0.0.1:4173/] */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {chromium} from 'playwright';

const BASE = (process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '') || 'http://127.0.0.1:4173/';
/* «3G» de Chrome DevTools (Fast 3G): 1,44 Mbps de bajada, 675 kbps de subida, 562,5 ms de latencia. Con --lento: Slow 3G (400 kbps, 2 s). */
const NET = process.argv.includes('--lento') ? {offline: false, latency: 2000, downloadThroughput: 400 * 1024 / 8, uploadThroughput: 400 * 1024 / 8} : {offline: false, latency: 562.5, downloadThroughput: 1.44 * 1024 * 1024 / 8, uploadThroughput: 675 * 1024 / 8};
const DIST = path.resolve('dist');
const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const gz = f => zlib.gzipSync(fs.readFileSync(path.join(DIST, f))).length;
/* JS inicial: el módulo de entrada y sus importaciones estáticas (modulepreload) */
const entry = [...html.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1]);
const seen = new Set(), queue = entry.filter(f => f.endsWith('.js'));
while (queue.length) {const f = queue.shift(); if (seen.has(f)) continue; seen.add(f); const src = fs.readFileSync(path.join(DIST, f), 'utf8'); for (const m of src.matchAll(/(?:^|[;\n])\s*import\s*(?:[\w{},*\s$]+from\s*)?["']\.\/([^"']+\.js)["']/g)) queue.push('assets/' + m[1])}
const jsInicial = [...seen].reduce((s, f) => s + gz(f), 0), cssInicial = entry.filter(f => f.endsWith('.css')).reduce((s, f) => s + gz(f), 0);

const browser = await chromium.launch();
const run = async (hash, mobile) => {
  const ctx = await browser.newContext(mobile ? {viewport: {width: 390, height: 844}, deviceScaleFactor: 2, isMobile: true} : {viewport: {width: 1280, height: 900}});
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', NET); /* perfil de red elegido */
  await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
  await page.addInitScript(() => {
    window.__cls = 0; window.__lcp = 0;
    new PerformanceObserver(l => {for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value}).observe({type: 'layout-shift', buffered: true});
    new PerformanceObserver(l => {const e = l.getEntries(); window.__lcp = e[e.length - 1].startTime}).observe({type: 'largest-contentful-paint', buffered: true});
  });
  await page.goto(BASE + hash, {waitUntil: 'load', timeout: 120000});
  await page.waitForSelector('main h1', {timeout: 60000}); await page.waitForTimeout(2500);
  const r = await page.evaluate(() => ({cls: window.__cls, lcp: window.__lcp}));
  await ctx.close(); return r;
};
const rows = [];
for (const [hash, mobile] of [['#inicio', true], ['#inicio', false], ['#plan', true], ['#plan', false], ['#modulo-3', true], ['#modulo-3', false], ['#modulo-3/m3-s1/tema-m3-repaso', true], ['#modulo-3/m3-s1/tema-m3-repaso', false]]) rows.push({ruta: hash, disp: mobile ? 'móvil 390' : 'escritorio 1280', ...(await run(hash, mobile))});
await browser.close();
console.log(`JS inicial (gzip): ${(jsInicial / 1024).toFixed(1)} KB en ${seen.size} archivo(s) · CSS inicial (gzip): ${(cssInicial / 1024).toFixed(1)} KB`);
for (const r of rows) console.log(`${r.ruta.padEnd(34)} ${r.disp.padEnd(16)} CLS ${r.cls.toFixed(3)}  LCP ${(r.lcp / 1000).toFixed(2)} s`);
