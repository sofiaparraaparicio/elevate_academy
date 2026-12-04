<!-- Pestaña Información: primero el temario (módulos desplegables), después «Acerca de», lo que aprenderás, habilidades y el test
     de diagnóstico (plegado); al lado, los detalles del curso. Props: mi. -->
<script>
  import {datos, cu, qz, apuntes, cargarApuntes, say} from '../../lib/store.svelte.js';
  import {list} from '../../lib/util.js';
  import Temario from './Temario.svelte';
  import Pregunta from './Pregunta.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {hS, nMods} from './util.js';
  let {mi} = $props();
  const m = $derived(datos.M[mi]);
  const st = $derived(cu.structOf(mi));
  const diagIds = $derived(datos.IDX[m.id]?.diag || null);
  let diagOpen = $state(false);
  const ap = $derived(apuntes(m.id));
  $effect(() => {if (diagOpen) cargarApuntes(m.id)});
  const S = $derived(diagOpen && ap ? qz.diagSession(m.id) : null);
  const qids = $derived(S ? S.qids.slice() : []);
  const hechas = $derived(S ? qz.answered(S) : 0);
  const ok = $derived(S ? qz.scoreOf(S) : 0);
  const T = $derived(cu.temasOf(m.id));
  const lec = x => x ? st.els.find(e => e.type === 'lectura' && e.T === x) : null;
  const rep = $derived(lec(T.find(x => /repaso/i.test(x.t.t)) || T[0]));
  const vec = $derived(lec(T.find(x => /vector/i.test(x.t.t)) || T[1] || T[0]));
  const examen = $derived(st.els.find(e => e.type === 'examen'));
</script>

<div class="info">
  <div class="main">
    <Temario {mi} />

    <section class="about" aria-labelledby="abT">
      <h2 id="abT">Acerca de este curso</h2>
      <p class="why">{@html m.why}</p>
      {#if list(m.learn).length}
        <h3>Lo que aprenderás</h3>
        <ul class="learn">{#each m.learn as l}<li>{@html l}</li>{/each}</ul>
      {/if}
      {#if st.habilidades.length}
        <h3>Habilidades que obtendrás</h3>
        <ul class="chips">{#each st.habilidades as h}<li>{h}</li>{/each}</ul>
      {/if}
    </section>

    {#if diagIds}
      <details class="diag" bind:open={diagOpen}>
        <summary><span class="dt">Test de diagnóstico</span><span class="fine">{diagIds.length} preguntas sobre las matemáticas previas: te dice si te conviene empezar por el repaso exprés.</span></summary>
        {#if !ap}<Skeleton lines={5} />{:else if S}
          <div class="qs">{#each qids as q, i (q)}<Pregunta clave={'diag:' + m.id} qid={q} n={i + 1} />{/each}</div>
          <p class="res" aria-live="polite">
            {#if hechas === qids.length && qids.length}
              {#if ok >= Math.ceil(qids.length * 5 / 6)}{ok} de {qids.length}: tienes la base. Puedes saltarte el repaso exprés{#if vec} e ir a <a href={cu.elLink(mi, vec)}>{vec.title}</a>{/if}.
              {:else if ok >= Math.ceil(qids.length / 2)}{ok} de {qids.length}: empieza por {#if rep}<a href={cu.elLink(mi, rep)}>{rep.title}</a>{:else}el repaso exprés{/if} y vuelve a hacer el test después.
              {:else}{ok} de {qids.length}: dedica una o dos semanas a {#if rep}<a href={cu.elLink(mi, rep)}>{rep.title}</a>{:else}el repaso exprés{/if} y a Khan Academy en español (en los recursos) antes de seguir. Es un paso normal, no un fracaso.{/if}
            {/if}
          </p>
        {/if}
      </details>
    {/if}
  </div>

  <aside class="side" aria-labelledby="detT">
    <h2 id="detT">Detalles</h2>
    <dl>
      <div><dt>Nivel</dt><dd>{st.nivel}</dd></div>
      <div><dt>Duración</dt><dd>unas {hS(cu.horasCurso(mi))}</dd></div>
      <div><dt>Módulos</dt><dd>{nMods(mi)}{st.mods.some(x => x.final) ? ' y evaluación final' : ''}</dd></div>
      <div><dt>Antes de empezar</dt><dd>{#if cu.ROUTE().id !== 'completo' && cu.courseStat(mi).inR}{@const prev = cu.routeMods().filter(i => i < mi)}En tu ruta, {prev.length ? (prev.length === 1 ? 'el curso ' : 'los cursos ') + prev.map(i => i + 1).join(', ').replace(/, (\d+)$/, ' y $1') : 'nada: puedes empezar por aquí'}. <span class="fine">En el programa completo: {@html m.pre}</span>{:else}{@html m.pre}{/if}</dd></div>
    </dl>
    {#if examen}
      <p class="fine dom">¿Ya dominas este curso? Preséntate al <a href={cu.elLink(mi, examen)}>examen final</a> con «Ya lo domino»: con 9 de 10 se acreditan los cuestionarios de módulo y los recursos de tu ruta, salvo el proyecto.</p>
    {/if}
  </aside>
</div>

<style>
  .info{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:var(--sp-7);align-items:start}
  .about{margin-top:var(--sp-7);max-width:72ch}
  .about h2{font-size:var(--fs-2xl)}
  .why{margin-top:var(--sp-3);color:var(--ink-2)}
  .about h3{font-size:var(--fs-lg);margin-top:var(--sp-5)}
  .learn{margin:var(--sp-2) 0 0;padding:0;list-style:none;display:grid;gap:8px}
  .learn li{position:relative;padding-left:28px;color:var(--ink-2)}
  .learn li::before{content:"";position:absolute;left:4px;top:.45em;width:12px;height:7px;border-left:2px solid var(--ok);border-bottom:2px solid var(--ok);transform:rotate(-45deg)}
  .chips{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:var(--sp-2) 0 0;padding:0}
  .chips li{padding:4px 12px;border-radius:var(--r-pill);background:var(--tint);font-size:var(--fs-xs);font-weight:600;color:var(--ink)}
  .diag{margin-top:var(--sp-6);padding:var(--sp-4) var(--sp-5);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--surf)}
  .diag summary{cursor:pointer;display:flex;flex-direction:column;gap:2px}
  .dt{font:700 var(--fs-lg)/1.3 var(--font-disp);color:var(--link)}
  .qs{margin-top:var(--sp-4)}
  .res{font-weight:600}
  .side{position:sticky;top:calc(var(--nav-h) + 72px);padding:var(--sp-5);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1)}
  .side h2{font-size:var(--fs-lg)}
  dl{margin:var(--sp-3) 0 0;display:grid;gap:12px}
  dt{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  dd{margin:2px 0 0;font-size:var(--fs-sm)}
  .dom{margin-top:var(--sp-4);padding-top:var(--sp-3);border-top:1px solid var(--rule)}
  @media (max-width:1023px){.info{grid-template-columns:1fr;gap:var(--sp-6)}.side{position:static}}
</style>
