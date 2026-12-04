<!-- Temario del curso: módulos desplegables con sus elementos, duración, avance y fecha sugerida.
     Abre el módulo del elemento de «Reanudar» (o el primero sin terminar). Props: mi. -->
<script>
  import {cu} from '../../lib/store.svelte.js';
  import {strip, dur} from '../../lib/util.js';
  import ElFila from './ElFila.svelte';
  import {fechaCorta} from './util.js';
  import {TODAY} from '../../lib/fechas.js';
  import {plantillasDe} from '../../lib/plantillas.js';
  let {mi} = $props();
  const c = $derived(cu.courseStat(mi));
  const dl = $derived(c.inR ? cu.deadlines(mi) : {});
  const sig = $derived(cu.resumeEl(mi));
  const nm = $derived(c.st.mods.filter(x => !x.final).length);
  /* qué módulos están abiertos: el de «Reanudar» al empezar; luego, lo que elijas */
  const ini = () => {const s0 = cu.resumeEl(mi); return new Set([s0 ? s0.mod : cu.structOf(mi).mods[0]?.id])};
  let abiertos = $state(ini());
  const toggle = (id, ev) => {const n = new Set(abiertos); ev.currentTarget.open ? n.add(id) : n.delete(id); abiertos = n};
  const resumen = md => {const r = cu.modCounts(md); return [...r.parts, dur(r.min)].join(' · ') + (r.opt ? ` · ${r.opt} ${r.opt === 1 ? 'opcional' : 'opcionales'}` : '')};
</script>

<h2 class="h">Programa del curso <span class="fine">{nm} {nm === 1 ? 'módulo' : 'módulos'}{c.st.mods.some(x => x.final) ? ' y evaluación final' : ''}</span></h2>
<div class="mods">
  {#each c.st.mods as md, j (md.id)}
    {@const enAl = md.els.filter(e => c.scope.includes(e))}
    {@const dn = md.els.filter(e => cu.eDone(mi, e)).length}
    {@const hecho = enAl.length > 0 && cu.modDone(mi, md)}
    {@const f = dl[md.id]}
    <details class="mod" class:hecho id="md-{md.id}" open={abiertos.has(md.id)} ontoggle={e => toggle(md.id, e)}>
      <summary>
        <span class="k">{md.final ? 'Evaluación final' : `Módulo ${j + 1}`}</span>
        <span class="t">{strip(md.t)}</span>
        <span class="m">{resumen(md)}</span>
        <span class="s">
          {#if hecho}<span class="ok">✓ Completado</span>{:else}{dn} de {md.els.length} completados{/if}
          {#if f && !hecho}<span class:pas={f < TODAY()}> · fecha sugerida: {fechaCorta(f)}</span>{/if}
        </span>
        <span class="chev" aria-hidden="true"></span>
      </summary>
      <div class="cuerpo">
        {#if md.desc}<p class="desc">{md.desc}</p>{/if}
        {#if md.aprenderas.length}
          <details class="apr"><summary>Lo que aprenderás en este módulo</summary><ul>{#each md.aprenderas as x}<li>{@html x}</li>{/each}</ul></details>
        {/if}
        <ol class="els">
          {#each md.els as e (e.key)}<ElFila {mi} {e} siguiente={e === sig} opcional={c.inR && !c.scope.includes(e)} />{/each}
          {#each md.cont || [] as x}<ElFila {mi} e={x.e} cont={x} />{/each}
        </ol>
        {#if plantillasDe(md).length}
          <div class="plant"><p class="ph">Plantillas de trabajo</p>
            <ul>{#each plantillasDe(md) as [f, t] (f)}<li><a href="plantillas/{f}" download>{t}</a> <span class="fine">({f.endsWith('.csv') ? 'hoja de cálculo' : 'Markdown'})</span></li>{/each}</ul>
          </div>
        {/if}
      </div>
    </details>
  {/each}
</div>

<style>
  .plant{margin-top:var(--sp-4);padding:12px 14px;border-radius:var(--r-m);background:var(--surf)}
  .ph{font-weight:700;font-size:var(--fs-sm)}
  .plant ul{margin:6px 0 0;padding-left:1.2em;display:grid;gap:4px;font-size:var(--fs-sm)}
  .h{font-size:var(--fs-2xl);display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-bottom:var(--sp-4)}
  .h .fine{font-family:var(--font-text);font-weight:500;letter-spacing:0}
  .mods{border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1);overflow:hidden}
  .mod+.mod{border-top:1px solid var(--rule)}
  summary{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 24px;gap:2px 12px;padding:16px 20px;cursor:pointer;list-style:none}
  summary::-webkit-details-marker{display:none}
  summary:hover{background:var(--surf)}
  summary>span:not(.chev){grid-column:1}
  .k{font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
  .t{font:700 var(--fs-lg)/var(--lh-snug) var(--font-disp);color:var(--ink)}
  .m{font-size:var(--fs-xs);color:var(--muted)}
  .s{font-size:var(--fs-xs);color:var(--ink-2);margin-top:2px}
  .ok{color:var(--ok);font-weight:700}
  .pas{color:var(--warn)}
  .chev{grid-column:2;grid-row:1/span 4;align-self:center;width:10px;height:10px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);transition:transform var(--t-fast)}
  details[open]>summary .chev{transform:rotate(-135deg)}
  .hecho .k::after{content:" ✓";color:var(--ok)}
  .cuerpo{padding:0 20px 16px}
  .desc{font-size:var(--fs-sm);color:var(--ink-2);max-width:70ch}
  .apr{margin-top:6px;font-size:var(--fs-sm)}
  .apr summary{display:inline-flex;padding:8px 0;color:var(--link);font-weight:600;min-height:40px;align-items:center}
  .apr summary:hover{background:none;text-decoration:underline}
  .apr ul{margin:0 0 8px;padding-left:1.2em;color:var(--ink-2)}
  .els{margin:8px 0 0;padding:0}
  @media (max-width:640px){summary{padding:14px 16px}.cuerpo{padding:0 16px 12px}}
</style>
