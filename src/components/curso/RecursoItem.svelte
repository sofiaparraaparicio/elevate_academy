<!-- Un recurso externo del curso: casilla de hecho, título (se abre en otra pestaña), etiquetas (tipo, De pago, obligatorio u
     optativo, horas), «Ya lo domino» y, si es largo, sus partes plegadas. Props: it (recurso de datos.M[i].items). -->
<script>
  import {cu, g, A, say, textos, cargarTextos} from '../../lib/store.svelte.js';
  cargarTextos();
  import {TL} from '../../lib/curso.js';
  import {NB, fmt} from '../../lib/util.js';
  import {esCoursera} from './util.js';
  let {it} = $props();
  const inR = $derived(cu.RS().has(it.id));
  const sd = $derived(cu.studied(it));
  const k = $derived(g('known:' + it.id));
  const kn = $derived(!!k && sd < 1);
  const ps = $derived(cu.partsOf(it));
  const pd = $derived(cu.partsDone(it));
  const cs = $derived(esCoursera(it));
  const hecho = $derived(sd >= 1);
  const er = $derived(cu.estadoRecurso(it));
  const marcar = e => {const on = e.currentTarget.checked; A.markItem(it.id, on); say(on ? `«${it.title}» marcado como hecho.` : `«${it.title}» desmarcado.`)};
  const parte = (j, e) => {A.markPart(it.id, j, e.currentTarget.checked); say(`Partes: ${cu.partsDone(it)} de ${ps.length} hechas.`)};
  const domino = () => {A.toggleKnown(it.id); say(g('known:' + it.id) ? `«${it.title}»: ya lo dominas. Cuenta para tu progreso, no como horas cursadas.` : `«${it.title}»: quitado «Ya lo domino».`)};
</script>

<li class="it" class:hecho class:kn id="i-{it.id}">
  <label class="ck ea-check"><input type="checkbox" checked={hecho} onchange={marcar} /><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg><span class="sr">Marcar «{it.title}» como hecho{ps ? ' entero' : ''}</span></label>
  <div class="c">
    <h4 class="t" id="it-{it.id}">{#if it.url}<a href={it.url} target="_blank" rel="noopener">{it.title}<span class="sr"> (se abre en otra pestaña)</span></a>{:else}{it.title}{/if}</h4>
    <p class="tags">
      <span class="tag" class:cs>{cs ? 'Curso en Coursera' : TL[it.t] || 'Recurso'}</span>
      {#if it.pago}<span class="tag pago">De pago</span>{/if}
      <span class="tag" class:op={!er.req}>{er.etq}</span>
      <span class="h num-f">≈{NB}{fmt(it.h, 1)}{NB}h</span>
      {#if kn}<span class="tag okk">{k === 'dom' ? 'Acreditado con «Ya lo domino»' : 'Ya lo dominas'}</span>{/if}
    </p>
    {#if er.alt}<p class="alt">{er.alt}</p>{/if}
    <p class="by">{it.by}</p>
    {#if textos.cargados && it.note}<p class="note">{it.note}</p>{/if}
    {#if textos.cargados && it.links}<p class="xl">{#each it.links as [l, u]}<a href={u} target="_blank" rel="noopener">{l}</a>{/each}</p>{/if}
    <div class="acts">
      {#if ps}
        <details class="partes">
          <summary>Partes: {pd} de {ps.length} hechas</summary>
          <ul>{#each ps as p, j}<li><label><input type="checkbox" checked={!!g(`part:${it.id}:${j}`) || !!g('done:' + it.id)} onchange={e => parte(j, e)} /> <span>{p}</span></label></li>{/each}</ul>
        </details>
      {/if}
      <button type="button" class="known" aria-pressed={kn} aria-describedby="it-{it.id}" onclick={domino}>Ya lo domino</button>
    </div>
  </div>
</li>

<style>
  .alt{font-size:var(--fs-sm);color:var(--ink-2);margin:2px 0 4px}
  .it{display:grid;grid-template-columns:44px minmax(0,1fr);gap:4px 8px;padding:14px 0;border-top:1px solid var(--rule)}
  .ck{display:grid;place-items:center;width:44px;height:44px;cursor:pointer}
  .ck input{width:22px;height:22px}
  .t{font:700 var(--fs-md)/var(--lh-snug) var(--font-text);letter-spacing:0;padding-top:10px}
  .t a{color:var(--ink)}
  .t a:hover{color:var(--link)}
  .hecho .t a{color:var(--ink-2)}
  .tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px}
  .tag{font-size:12px;font-weight:700;padding:2px 8px;border-radius:var(--r-s);background:var(--surf);color:var(--ink-2);border:1px solid var(--rule)}
  .tag.cs{background:var(--info-bg);color:var(--info);border-color:transparent}
  .tag.pago{background:var(--warn-bg);color:var(--warn);border-color:transparent}
  .tag.op{border-style:dashed;background:transparent;color:var(--muted)}
  .tag.okk{background:var(--ok-bg);color:var(--ok);border-color:transparent}
  .h{font-size:var(--fs-xs);color:var(--muted)}
  .by{margin-top:4px;font-size:var(--fs-xs);color:var(--muted)}
  .note{margin-top:4px;font-size:var(--fs-sm);color:var(--ink-2);max-width:72ch}
  .xl{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:4px;font-size:var(--fs-sm)}
  .acts{display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 16px;margin-top:8px}
  .partes{flex:1 1 260px;font-size:var(--fs-sm)}
  .partes summary{cursor:pointer;color:var(--link);font-weight:600;min-height:40px;display:flex;align-items:center}
  .partes ul{list-style:none;margin:0;padding:0}
  .partes li label{display:flex;gap:10px;align-items:flex-start;padding:6px 0;cursor:pointer}
  .partes input{margin-top:4px;flex:none}
  .known{min-height:36px;padding:4px 12px;font-size:var(--fs-xs);font-weight:700;border-radius:var(--r-pill);background:transparent;border:1px solid var(--line);color:var(--ink-2)}
  .known[aria-pressed=true]{background:var(--ok-bg);border-color:var(--ok);color:var(--ok)}
  .known[aria-pressed=true]::before{content:"✓ "}
</style>
