<!-- Un laboratorio a pantalla completa (#lab-<nombre>). Cabecera compacta (≈ 180 px a 1440: miga, h1, una línea y dos acciones),
     el laboratorio montado bajo demanda (marca solo «probado»: curso -1) y la navegación al anterior y al siguiente por curso.
     «Pantalla completa» pone el laboratorio en primer plano para proyectarlo; Escape o «Salir» vuelven. Sin ilustración: es
     una vista de herramienta y el propio laboratorio es la imagen. -->
<script>
  import {tick} from 'svelte';
  import {datos, cu, say} from '../lib/store.svelte.js';
  import {lab, preloadLab} from '../lib/lab.js';
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Button from '../components/ui/Button.svelte';
  let {ruta} = $props();
  const info = $derived(datos.LABINFO[ruta.lab]);
  const mi = $derived(info[2]);
  const orden = cu.labsSorted().map(x => x[0]);
  const pos = $derived(orden.indexOf(ruta.lab));
  const ant = $derived(pos > 0 ? orden[pos - 1] : null), sig = $derived(pos < orden.length - 1 ? orden[pos + 1] : null);
  const cursos = $derived(cu.coursesOfLab(ruta.lab));

  let caja = $state(), fs = $state(false);
  const puedeFs = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;
  const entrar = async () => {try {await caja.requestFullscreen(); say('Laboratorio a pantalla completa. Escape para salir.')} catch (e) {say('Este navegador no permite la pantalla completa aquí.')}};
  const salir = () => {if (document.fullscreenElement) document.exitFullscreen()};
  $effect(() => {const f = async () => {fs = document.fullscreenElement === caja; const dentro = caja.contains(document.activeElement) || document.activeElement === document.body; await tick(); if (fs) caja.querySelector('.sal')?.focus(); else if (dentro) document.querySelector('main .acc button')?.focus()}; document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f)});
</script>

<Cabecera titulo={info[0]} lead={info[1]}>
  {#snippet kicker()}<nav aria-label="Miga de pan"><a href="#laboratorio">Laboratorio</a> <span aria-hidden="true">/</span> <a href="#modulo-{mi + 1}">Curso {mi + 1} · {datos.M[mi].short}</a></nav>{/snippet}
  <div class="acc">
    {#if puedeFs}<Button variant="secondary" onclick={entrar}>{#snippet icon()}<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4" /></svg>{/snippet}Pantalla completa</Button>{/if}
    {#if cursos.length}<span class="en">Dentro de {cursos.length === 1 ? 'la lectura del' : 'las lecturas de los'} {#each cursos as c, i}{i ? (i === cursos.length - 1 ? ' y ' : ', ') : ''}<a href="#modulo-{c + 1}">curso {c + 1}</a>{/each}</span>{/if}
  </div>
</Cabecera>

<section class="band tight">
  <div class="wrap caja" bind:this={caja} class:fs>
    {#if fs}<div class="fs-bar"><b>{info[0]}</b><Button variant="secondary" size="sm" class="sal" onclick={salir}>Salir de pantalla completa</Button></div>{/if}
    {#key ruta.lab}<div class="lab-host" use:lab={{nombre: ruta.lab, grande: true}}></div>{/key}
  </div>
</section>

<section class="band tight alt">
  <nav class="wrap nav" aria-label="Otros laboratorios">
    {#if ant}<a class="pn" href="#lab-{ant}" onpointerenter={() => preloadLab(ant)}><span class="k">← Anterior · Curso {datos.LABINFO[ant][2] + 1}</span><b>{datos.LABINFO[ant][0]}</b></a>{:else}<span></span>{/if}
    <a class="todos" href="#laboratorio">Todos los laboratorios</a>
    {#if sig}<a class="pn sg" href="#lab-{sig}" onpointerenter={() => preloadLab(sig)}><span class="k">Siguiente · Curso {datos.LABINFO[sig][2] + 1} →</span><b>{datos.LABINFO[sig][0]}</b></a>{:else}<span></span>{/if}
  </nav>
</section>

<style>
  .acc{display:flex;flex-wrap:wrap;align-items:center;gap:10px 20px;margin-top:calc(-1 * var(--sp-2))}
  .acc :global(.btn.secondary){color:#fff;border-color:rgba(255,255,255,.5)}
  .acc :global(.btn.secondary:hover){background:rgba(255,255,255,.08);border-color:#fff}
  .en{font-size:var(--fs-sm);color:#c7d2e2}
  .en a{color:#7fd8ff}
  .lab-host{min-height:420px}
  /* el título del laboratorio ya es el h1: dentro solo queda la nota (el h2 sigue para lectores de pantalla) */
  .caja :global(.lab-xl .lab-h .lab-k){display:none}
  .caja :global(.lab-xl .lab-h :is(h2,h4)){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
  .caja :global(.lab-xl .lab-h .lab-n){margin-top:0}
  .fs{background:var(--bg);overflow:auto;padding:var(--sp-5);max-width:none}
  .fs-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:var(--sp-4);font:700 var(--fs-lg) var(--font-disp)}
  .nav{display:grid;grid-template-columns:1fr auto 1fr;gap:var(--sp-4);align-items:center}
  .pn{display:grid;gap:2px;padding:var(--sp-3) var(--sp-4);border-radius:var(--r-m);border:1px solid var(--rule);background:var(--card);text-decoration:none;color:var(--ink);min-height:44px}
  .pn:hover{border-color:var(--link)}
  .pn b{font:700 var(--fs-md)/1.3 var(--font-disp)}
  .sg{text-align:right}
  .k{font-size:var(--fs-xs);color:var(--muted);font-weight:600}
  .todos{font-weight:600;font-size:var(--fs-sm);min-height:44px;display:inline-flex;align-items:center}
  @media (max-width:640px){.nav{grid-template-columns:1fr}.todos{order:3;justify-self:center}.sg{text-align:left}}
</style>
