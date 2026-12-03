<!-- Proyecto del curso: estado (aprobado o qué falta), los recursos del proyecto con su casilla, y la rúbrica para
     autoevaluarte (se aprueba con «Cumple» o más en todos los criterios) con el enlace a tu proyecto.
     Props: mi, e (elemento proyecto), ap (apuntes: textos de la rúbrica), fallo, reintentar(). -->
<script>
  import {untrack} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Badge from '../ui/Badge.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {A, cu, g, datos, say} from '../../lib/store.svelte.js';
  import {fmt, NB, strip} from '../../lib/util.js';
  let {mi, e, ap = null, fallo = '', reintentar} = $props();
  const mid = untrack(() => datos.M[mi].id);
  const p = $derived(cu.projState(mi));
  const items = $derived(cu.structOf(mi).proyecto);
  const rub = $derived(ap && ap.rubrica ? ap.rubrica : null);
  const crit = $derived(rub && Array.isArray(rub.criterios) ? rub.criterios.filter(c => c && typeof c.c === 'string' && Array.isArray(c.niveles)) : []);
  const lv = $derived(crit.map((c, j) => g(`rub:${mid}:${j}`)));
  const val = $derived(lv.filter(x => x != null).length);
  const okW = $derived(crit.reduce((s0, c, j) => s0 + (lv[j] >= 1 ? +c.peso || 0 : 0), 0));
  const topW = $derived(crit.reduce((s0, c, j) => s0 + (lv[j] === 2 ? +c.peso || 0 : 0), 0));
  const NIV = ['Por mejorar', 'Cumple', 'Destaca'];
  const url0 = $derived(g('rubu:' + mid) || '');
  let url = $state(g('rubu:' + mid) || ''), urlMsg = $state('');
  const guardar = () => {if (A.setRubricUrl(mid, url)) {urlMsg = ''; say(url.trim() ? 'Enlace guardado.' : 'Enlace borrado.')} else {urlMsg = 'El enlace debe empezar por https:// (o http://).'; say(urlMsg)}};
  const nivel = (j, k) => {A.setRubric(mid, j, k)};
</script>

{#if p.pass}
  <p class="estado"><Badge tone="ok">Aprobado</Badge> <span>{p.legacy ? 'Completado antes de la versión actual.' : 'Cumples o destacas en todos los criterios.'}</span></p>
{:else}
  <p class="intro">Se aprueba con «Cumple» o más en todos los criterios de la rúbrica. Es una autoevaluación: nadie más la ve.</p>
{/if}

{#if items.length}
  <section class="sec" aria-labelledby="pj-r">
    <h2 id="pj-r">Lo que necesitas</h2>
    <ul class="its">
      {#each items as it (it.id)}
        {@const d = cu.isDone(it.id)}
        <li>
          <label class="ck ea-check"><input type="checkbox" checked={d} onchange={ev => {A.markItem(it.id, ev.currentTarget.checked); say(ev.currentTarget.checked ? 'Marcado como hecho.' : 'Marcado como pendiente.')}} /><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg><span class="sr">Marcar «{it.title}» como hecho</span></label>
          <div>
            {#if it.url}<a href={it.url} target="_blank" rel="noopener" class="t">{it.title}<span class="sr"> (se abre en otra pestaña)</span></a>{:else}<span class="t">{it.title}</span>{/if}
            <p class="fine">{it.by}{it.by ? ' · ' : ''}≈{NB}{fmt(it.h, 1)}{NB}h</p>
            {#if it.note}<p class="note">{it.note}</p>{/if}
          </div>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<section class="sec" aria-labelledby="pj-rub">
  <h2 id="pj-rub">Rúbrica y autoevaluación</h2>
  {#if fallo}
    <div class="aviso" role="alert"><p>{fallo}</p><p><button type="button" onclick={reintentar}>Volver a intentarlo</button></p></div>
  {:else if !ap}
    <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="160px" /><Skeleton variant="block" height="160px" /></div>
  {:else if !crit.length}
    <p>La rúbrica de este proyecto estará disponible pronto. Mientras, usa la descripción del proyecto en «Recursos».</p>
  {:else}
    {#if rub.proyecto}<p class="intro"><b>{strip(rub.proyecto)}.</b> Autoevalúa tu proyecto con estos criterios antes de darlo por terminado.</p>{/if}
    <div class="crits">
      {#each crit as c, j}
        <fieldset class="crit">
          <legend>{@html c.c} <span class="peso">{+c.peso || 0}{NB}%</span></legend>
          <div class="niv">
            {#each c.niveles.slice(0, 3) as t, k}
              <label class="op" class:sel={lv[j] === k} class:ok={lv[j] === k && k >= 1}>
                <input type="radio" name="rub-{mid}-{j}" value={k} checked={lv[j] === k} onchange={() => nivel(j, k)} />
                <span><b>{NIV[k]}.</b> {@html t.replace(/^(Por mejorar|Cumple|Destaca):\s*/, '')}</span>
              </label>
            {/each}
          </div>
        </fieldset>
      {/each}
    </div>
    <p class="resumen" aria-live="polite">{val ? `Has valorado ${val} de ${crit.length} criterios. Cumples o destacas en criterios que suman ${okW} de 100${topW ? `, y destacas en ${topW}` : ''}.` : 'Todavía no has valorado ningún criterio.'}</p>
  {/if}
  <div class="url">
    <label for="pj-url">Enlace a tu proyecto (repositorio o documento)</label>
    <div class="f1">
      <input id="pj-url" type="url" inputmode="url" maxlength="300" placeholder="https://github.com/…" bind:value={url} aria-describedby="pj-url-h" />
      <Button variant="secondary" onclick={guardar}>Guardar enlace</Button>
    </div>
    <p class="fine" id="pj-url-h">{#if urlMsg}<span class="err">{urlMsg}</span>{:else if url0}Guardado: <a href={url0} target="_blank" rel="noopener">{url0}</a>{:else}Debe empezar por https://{/if}</p>
  </div>
</section>

<style>
  .estado{display:flex;flex-wrap:wrap;align-items:center;gap:10px;color:var(--ink-2)}
  .intro{color:var(--ink-2);max-width:64ch}
  .sec{margin-top:var(--sp-6);display:grid;gap:var(--sp-4)}
  .sec h2{font-size:var(--fs-xl)}
  .its{list-style:none;margin:0;padding:0;display:grid;gap:10px}
  .its li{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;padding:12px;border:1px solid var(--rule);border-radius:var(--r-m);background:var(--card)}
  .ck{display:grid;place-items:center;width:44px;height:44px;cursor:pointer}
  .ck input{width:20px;height:20px;accent-color:var(--ok)}
  .t{font-weight:700}
  .note{font-size:var(--fs-sm);color:var(--ink-2);margin-top:4px}
  .crits{display:grid;gap:var(--sp-5)}
  .crit{margin:0;padding:var(--sp-4);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card)}
  legend{padding:0 6px;font:700 var(--fs-md)/1.3 var(--font-disp)}
  .peso{font:600 var(--fs-xs)/1 var(--font-mono);color:var(--muted);margin-left:6px}
  .niv{display:grid;gap:8px;margin-top:8px}
  .op{display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start;padding:10px 12px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);cursor:pointer;font-size:var(--fs-sm);line-height:1.45}
  .op input{margin:2px 0 0;accent-color:var(--sel)}
  .op.sel{border-color:var(--sel);background:var(--sel-bg)}
  .op:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
  .resumen{padding:12px 14px;border-radius:var(--r-m);background:var(--surf);font-size:var(--fs-sm)}
  .url{display:grid;gap:6px;margin-top:var(--sp-3)}
  .url label{font-weight:700;font-size:var(--fs-sm)}
  .f1{display:flex;flex-wrap:wrap;gap:8px}
  .f1 input{flex:1 1 240px}
  .err{color:var(--err);font-weight:600}
  .sk{display:grid;gap:var(--sp-4)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  @media (forced-colors:active){.crit,.its li{border:1px solid CanvasText}.op.sel{outline:3px solid Highlight}}
</style>
