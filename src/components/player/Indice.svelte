<!-- Índice «Material del curso»: avance del curso, enlace a Calificaciones y los módulos plegables. Cada elemento lleva icono,
     título, tipo, duración y marca de completado; el actual va resaltado (aria-current) y se desplaza a la vista dentro de
     su contenedor (no mueve la ventana). En cada módulo: «3 de 8 hechos» o «Completado», y la fecha sugerida si el curso
     está en tu ruta (fuera de la ruta no hay fechas: se avisa de que es optativo).
     Props: mi, actual (elemento), r (lo compartido del reproductor), enHoja (dentro de la hoja: sin título propio), visible (al abrir la hoja, recoloca), onnavega(). -->
<script>
  import {tick, untrack} from 'svelte';
  import Meter from '../ui/Meter.svelte';
  import {cu, datos} from '../../lib/store.svelte.js';
  import {etype} from '../../lib/curso.js';
  import {dur, strip, NB} from '../../lib/util.js';
  import {diaCorto} from './util.js';
  let {mi, actual, r, enHoja = false, visible = true, onnavega = undefined} = $props();
  const {IC, icoKey, modNombre} = $derived(r);

  const c = $derived(cu.courseStat(mi));
  const dl = $derived(c.inR ? cu.deadlines(mi) : {});
  let abiertos = $state({});
  $effect(() => {const id = actual.mod; untrack(() => {abiertos[id] = true})});

  let root = $state();
  /* contenedor desplazable más cercano (el lateral o el cuerpo de la hoja) */
  const scroller = el => {for (let p = el.parentElement; p; p = p.parentElement) {const o = getComputedStyle(p).overflowY; if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p} return null};
  $effect(() => {
    actual; visible; if (!root || !visible) return;
    let raf = requestAnimationFrame(async () => {
      await tick();
      const cur = root.querySelector('[aria-current="page"]'), sc = cur && scroller(cur); if (!sc) return;
      const r = cur.getBoundingClientRect(), s = sc.getBoundingClientRect();
      if (r.top < s.top + 8 || r.bottom > s.bottom - 8) sc.scrollTop += (r.top - s.top) - (s.height - r.height) / 2;
    });
    return () => cancelAnimationFrame(raf);
  });
  const hechos = md => md.els.filter(x => cu.eDone(mi, x)).length;
  const completo = md => md.els.length > 0 && (md.els.some(x => c.scope.includes(x)) ? cu.modDone(mi, md, c) : hechos(md) === md.els.length);
</script>

<div class="ind" class:hoja={enHoja} bind:this={root}>
  <div class="cab">
    {#if !enHoja}<h2 class="t">Material del curso</h2>{/if}
    <p class="cur">Curso {mi + 1} · {datos.M[mi].short}</p>
    <Meter value={c.pct} label="Avance del curso {mi + 1}" showValue size="sm" />
    {#if !c.inR}<p class="fuera">Este curso no está en tu ruta: es optativo y no tiene fechas sugeridas. <a href="#plan/rutas" onclick={onnavega}>Cambiar de ruta</a></p>{/if}
    <a class="calif" href="#modulo-{mi + 1}/calificaciones" onclick={onnavega}>Calificaciones<span class="sr"> del curso {mi + 1}</span></a>
  </div>
  {#each c.st.mods as md, j (md.id)}
    {@const n = md.els.length}
    {@const h = hechos(md)}
    {@const ok = completo(md)}
    <details class="mod" class:actual={md.id === actual.mod} bind:open={abiertos[md.id]}>
      <summary>
        <span class="mk">{modNombre(mi, md)}{#if ok}<span class="mok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={IC.check} /></svg>Completado</span>{/if}</span>
        <span class="mt">{strip(md.t)}</span>
        {#if !ok}<span class="ms">{h} de {n} hechos{#if dl[md.id]}<span>{' · '}Fecha sugerida: {diaCorto(dl[md.id])}</span>{/if}</span>{/if}
      </summary>
      <ol>
        {#each md.els as x (x.key)}
          {@const d = cu.eDone(mi, x)}
          <li>
            <a class="it" class:cur={x === actual} class:done={d} href={cu.elLink(mi, x)} aria-current={x === actual ? 'page' : undefined} onclick={onnavega}>
              <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={IC[icoKey(x)] || IC.lectura} /></svg>
              <span class="tx"><span class="n">{x.title}</span><span class="m">{x.title.startsWith(etype(x)) ? '' : etype(x) + ' · '}{dur(x.min)}</span></span>
              <span class="tk" class:on={d} aria-hidden="true">{#if d}<svg viewBox="0 0 24 24"><path d={IC.check} /></svg>{/if}</span>
              {#if d}<span class="sr">, completado</span>{/if}
            </a>
          </li>
        {/each}
        {#each md.cont || [] as cc (cc.e.key)}
          {@const d = cu.eDone(mi, cc.e)}
          <li>
            <a class="it cont" class:done={d} href={cu.elLink(mi, cc.e)} onclick={onnavega}>
              <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={IC[icoKey(cc.e)]} /></svg>
              <span class="tx"><span class="n">Sigue con: {cc.e.title}</span><span class="m">{cc.parts.length ? `${cc.parts.length === 1 ? 'Parte' : 'Partes'} ${cc.parts.map(p => p + 1).join(', ')} de ${cu.partsOf(cc.e.it).length}` : 'Recurso que acompaña al curso'}</span></span>
              <span class="tk" class:on={d} aria-hidden="true">{#if d}<svg viewBox="0 0 24 24"><path d={IC.check} /></svg>{/if}</span>
            </a>
          </li>
        {/each}
      </ol>
    </details>
  {/each}
  <p class="fine pie">Lo completado lleva <span class="tk on mini" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={IC.check} /></svg></span>{NB}la marca verde.</p>
</div>

<style>
  .ind{padding:var(--sp-5) var(--sp-4) var(--sp-6)}
  .ind.hoja{padding:0 0 var(--sp-5)}
  .cab{display:grid;gap:10px;padding:0 var(--sp-2) var(--sp-4);border-bottom:1px solid var(--rule);margin-bottom:var(--sp-3)}
  .t{font-size:var(--fs-lg)}
  .cur{font-size:var(--fs-xs);color:var(--muted);font-weight:600}
  .fuera{font-size:var(--fs-xs);color:var(--ink-2);background:var(--warn-bg);border-radius:var(--r-s);padding:8px 10px}
  .calif{justify-self:start;font-size:var(--fs-sm);font-weight:700}
  .mod{border-radius:var(--r-m)}
  .mod+.mod{margin-top:4px}
  summary{display:grid;gap:2px;padding:10px 32px 10px var(--sp-2);border-radius:var(--r-m);cursor:pointer;list-style:none;position:relative;min-height:44px}
  summary::-webkit-details-marker{display:none}
  summary::after{content:"";position:absolute;right:12px;top:18px;width:8px;height:8px;border:solid var(--muted);border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform var(--t-fast)}
  .mod[open] > summary::after{transform:rotate(-135deg);top:22px}
  summary:hover{background:color-mix(in srgb,var(--ink) 4%,transparent)}
  .mk{display:flex;align-items:center;gap:8px;font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .mok{display:inline-flex;align-items:center;gap:3px;color:var(--ok);letter-spacing:.03em}
  .mok svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.8;stroke-linecap:round;stroke-linejoin:round}
  .mt{font:700 var(--fs-sm)/1.3 var(--font-disp);color:var(--ink)}
  .ms{font-size:var(--fs-xs);color:var(--muted)}
  ol{list-style:none;margin:2px 0 8px;padding:0}
  .it{display:grid;grid-template-columns:20px minmax(0,1fr) 22px;align-items:start;gap:10px;padding:9px 10px 9px 8px;border-radius:var(--r-m);color:var(--ink-2);text-decoration:none;position:relative;min-height:44px}
  .it:hover{background:color-mix(in srgb,var(--ink) 5%,transparent);color:var(--ink)}
  .it.cur{background:var(--card);color:var(--ink);box-shadow:var(--elev-1);outline:1px solid var(--rule-strong)}
  .it.cur::before{content:"";position:absolute;left:-1px;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--accent-fill)}
  .it.cur .n{font-weight:700}
  .ic{width:18px;height:18px;margin-top:2px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;color:var(--muted)}
  .it.cur .ic{color:var(--link)}
  .tx{display:grid;gap:1px}
  .n{font-size:var(--fs-sm);line-height:1.35}
  .m{font-size:var(--fs-xs);color:var(--muted)}
  .cont .n{font-style:normal;color:var(--ink-2)}
  .tk{width:20px;height:20px;margin-top:1px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center}
  .tk.on{background:var(--ok);border-color:var(--ok);color:var(--bg)}
  .tk svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round}
  .tk.mini{display:inline-grid;width:16px;height:16px;vertical-align:-3px}
  .tk.mini svg{width:10px;height:10px}
  .pie{padding:var(--sp-4) var(--sp-2) 0}
  @media (forced-colors:active){
    .it.cur{outline:2px solid Highlight}
    .tk{border-color:CanvasText}.tk.on{background:CanvasText;color:Canvas;forced-color-adjust:none}
    .it.cur::before{forced-color-adjust:none;background:Highlight}
  }
</style>
