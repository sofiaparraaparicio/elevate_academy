<!-- Proyecto del curso: estado (aprobado o qué falta), los recursos del proyecto de TU RUTA con su casilla, la plantilla del
     proyecto (zip y GitHub), la rúbrica de tu ruta (rubrica.negocio en las rutas sin código, si existe) para autoevaluarte
     (paso previo opcional) y, con cuenta, la entrega para la revisión entre estudiantes (../eval/Entrega.svelte, bajo demanda).
     Props: mi, e (elemento proyecto), ap (apuntes: textos de la rúbrica), fallo, reintentar(). -->
<script>
  import {untrack} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Badge from '../ui/Badge.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {A, cu, g, datos, say, textos, cargarTextos} from '../../lib/store.svelte.js';
  cargarTextos();
  import {fmt, NB, strip} from '../../lib/util.js';
  import {cuenta} from '../../lib/cuenta.svelte.js';
  import {plantillaProyecto, PLANTILLAS} from '../../lib/plantillas.js';
  let {mi, e, ap = null, fallo = '', reintentar} = $props();
  const mid = untrack(() => datos.M[mi].id);
  const p = $derived(cu.projState(mi));
  const items = $derived(e.pjs || cu.structOf(mi).pjs || cu.structOf(mi).proyecto);
  const rb = $derived(cu.rubOf(mi));
  const rub = $derived(ap && ap.rubrica ? (rb && rb.pre === 'rubn' && ap.rubrica.negocio ? ap.rubrica.negocio : ap.rubrica) : null);
  const crit = $derived(rub && Array.isArray(rub.criterios) ? rub.criterios.filter(c => c && typeof c.c === 'string' && Array.isArray(c.niveles)) : []);
  const lv = $derived(crit.map((c, j) => g(`${rb ? rb.pre : 'rub'}:${mid}:${j}`)));
  const pla = $derived(plantillaProyecto(mi + 1, rb ? rb.variante : 'tecnica'));
  const conServidor = $derived(cuenta.disponible && !!cuenta.sesion);
  let Ent = $state(null);
  $effect(() => {if (conServidor && !Ent) import('../eval/Entrega.svelte').then(m => {Ent = m.default})})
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
  <p class="estado"><Badge tone="ok">Aprobado</Badge> <span>{p.revisado ? 'Tu entrega está aprobada por la revisión entre estudiantes.' : p.legacy ? 'Completado antes de la versión actual.' : 'Cumples o destacas en todos los criterios.'}</span></p>
{:else}
  <p class="intro">{conServidor ? 'Entrégalo abajo para que lo revisen otras dos personas que aprobaron el curso; antes, si quieres, autoevalúate con la rúbrica.' : 'Se aprueba con «Cumple» o más en todos los criterios de la rúbrica. La autoevaluación solo la ves tú; con una cuenta, además, puedes entregarlo para que lo revisen otras personas y contar para un certificado.'}</p>
{/if}

{#if pla}
  <section class="sec" aria-labelledby="pj-pl">
    <h2 id="pj-pl">Plantilla del proyecto</h2>
    {#if pla.zip}
      <p class="intro">Un repositorio mínimo listo para copiar{pla.sub ? ` (en tu ruta, la carpeta «${pla.sub}», sin código)` : ''}: instrucciones, código de partida, pruebas automáticas que comprueban el mínimo exigible y la integración continua de GitHub. Las pruebas en verde son la primera evidencia de calidad.</p>
      <div class="pl-acts">
        <Button variant="secondary" href={pla.zip} download>Descargar la plantilla (.zip)</Button>
        <a class="pl-gh" href={pla.github} target="_blank" rel="noopener">Verla en GitHub<span class="sr"> (se abre en otra pestaña)</span></a>
      </div>
      <details class="gh"><summary>Cómo usarla en GitHub</summary>
        <ol>
          <li>Crea un repositorio nuevo en GitHub (público, para tu portafolio) y clónalo en tu ordenador.</li>
          <li>Descomprime la plantilla y copia el contenido de la carpeta dentro de tu repositorio, de modo que <code>README.md</code> y <code>.github/</code> queden en la raíz.</li>
          <li>Instala las dependencias de <code>requirements.txt</code> en un entorno virtual y ejecuta las pruebas con <code>pytest</code>: al principio fallan; tu trabajo es que pasen.</li>
          <li>Sube los cambios (<code>git push</code>): la pestaña «Actions» de GitHub ejecuta las pruebas en cada envío. Entrega el enlace del repositorio con las pruebas en verde.</li>
        </ol>
      </details>
    {:else if pla.plantillas}
      <p class="intro">Plantillas de trabajo para este proyecto, sin código:</p>
      <ul class="pl-list">{#each pla.plantillas as f (f)}<li><a href="plantillas/{f}" download>{PLANTILLAS[f] || f}</a></li>{/each}</ul>
    {/if}
  </section>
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
            {#if textos.cargados && it.note}<p class="note">{it.note}</p>{/if}
          </div>
        </li>
      {/each}
    </ul>
  </section>
{/if}

{#if conServidor}
  <section class="sec" aria-labelledby="pj-ent">
    <h2 id="pj-ent">Entrega y revisiones</h2>
    {#if Ent}<Ent {mi} variante={rb ? rb.variante : 'tecnica'} criterios={crit} />{:else}<div class="sk" aria-hidden="true"><Skeleton variant="block" height="160px" /></div>{/if}
  </section>
{/if}

<section class="sec" aria-labelledby="pj-rub">
  <h2 id="pj-rub">Rúbrica y autoevaluación{conServidor ? ' (opcional)' : ''}</h2>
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
  .pl-acts{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px}
  .pl-gh{font-weight:600}
  .gh summary{cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center}
  .gh ol{margin:0;padding-left:1.3em;display:grid;gap:6px;color:var(--ink-2);max-width:66ch}
  .pl-list{margin:0;padding-left:1.2em;display:grid;gap:4px}
  .sk{display:grid;gap:var(--sp-4)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  @media (forced-colors:active){.crit,.its li{border:1px solid CanvasText}.op.sel{outline:3px solid Highlight}}
</style>
