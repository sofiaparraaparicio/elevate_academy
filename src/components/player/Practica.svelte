<!-- Cuestionario de práctica de una lectura: 2 preguntas del tema con corrección al momento, sin nota.
     Sin h2 repetido bajo el h1 (hallazgo visual-02 #6). Al terminar: puntos de avance «●●○», un mensaje honesto
     («Tema comprobado» solo con todo bien; si no, «Hecho» y qué releer, con enlace) y «Otras preguntas de este tema».
     Props: mi, e (elemento práctica), r (lo compartido del reproductor), ap (apuntes o null), fallo, reintentar(). -->
<script>
  import {tick, untrack} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import Pregunta from './Pregunta.svelte';
  import {A, cu, qz, datos, say} from '../../lib/store.svelte.js';
  import {lecturaDe} from './util.js';
  let {mi, e, r, ap = null, fallo = '', reintentar} = $props();
  const {mid, T} = untrack(() => ({mid: datos.M[mi].id, T: e.T})), clave = `chk:${mid}:${T.tk}`;

  /* copia de la sesión (la del motor se muta en su sitio): así la vista ve cada respuesta */
  const S = $derived.by(() => {if (!ap) return null; const s = qz.chkSession(mid, T); return {qids: [...s.qids], ans: {...s.ans}, round: s.round}});
  const qs = $derived(S ? S.qids.map(id => ({id, q: qz.qById(id)})).filter(x => x.q) : []);
  const ok = $derived(S ? qs.filter(x => S.ans[x.id] === x.q.a).length : 0);
  const todas = $derived(S && qs.length > 0 && qs.every(x => S.ans[x.id] != null));
  const st = $derived(cu.temaState(mid, T));
  const total = $derived(cu.poolOf(mid).filter(x => x.t === T.k).length);
  const lec = $derived(lecturaDe({mi, T}));
  let lista = $state();
  const otras = async () => {A.chkMore(mid, T); await tick(); lista?.querySelector('button')?.focus(); say('Preguntas nuevas de este tema.')};
</script>

{#if fallo}
  <div class="aviso" role="alert"><p>{fallo}</p><p><button type="button" onclick={reintentar}>Volver a intentarlo</button></p></div>
{:else if !S}
  <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="200px" /><Skeleton variant="block" height="200px" /></div>
{:else}
  <p class="meta">{qs.length} {qs.length === 1 ? 'pregunta' : 'preguntas'} sin mirar el texto, con corrección al momento.{#if st && !st.read && st.n && !todas}{' '}La última vez acertaste {st.ok} de {st.n}.{/if}</p>
  <div class="lista" bind:this={lista}>
    {#each qs as x, i (x.id + ':' + S.round)}
      <Pregunta {clave} IC={r.IC} qid={x.id} n={i + 1} ans={S.ans[x.id]} q={x.q} />
    {/each}
  </div>
  {#if todas}
    <section class="res" class:bien={ok === qs.length} aria-labelledby="pr-h">
      <p class="dots" aria-hidden="true">{#each qs as x}<span class:on={S.ans[x.id] === x.q.a}></span>{/each}</p>
      <h2 id="pr-h" tabindex="-1">{ok} de {qs.length}. {ok === qs.length ? 'Tema comprobado.' : 'Hecho.'}</h2>
      {#if ok === qs.length}
        <p>Lo has entendido. Sigue con el siguiente elemento cuando quieras.</p>
      {:else if ok * 2 >= qs.length}
        <p>Repasa la parte que has fallado en <a href={lec.href}>«{lec.title}»</a>; la explicación de cada opción te dice por dónde.</p>
      {:else}
        <p>Te recomendamos releer <a href={lec.href}>«{lec.title}»</a> antes de seguir. Es normal: a la segunda se fija mejor.</p>
      {/if}
      <div class="acts"><Button variant="secondary" onclick={otras}>{total > qs.length ? 'Otras preguntas de este tema' : 'Repetir'}</Button></div>
    </section>
  {/if}
{/if}

<style>
  .meta{color:var(--muted);font-size:var(--fs-sm);margin-bottom:var(--sp-5)}
  .lista{display:grid;gap:var(--sp-6)}
  .sk{display:grid;gap:var(--sp-5)}
  .res{margin-top:var(--sp-6);padding:var(--sp-5);border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule);display:grid;gap:var(--sp-3)}
  .res.bien{background:var(--ok-bg);border-color:color-mix(in srgb,var(--ok) 35%,transparent)}
  .res h2{font-size:var(--fs-xl)}
  .dots{display:flex;gap:6px}
  .dots span{width:12px;height:12px;border-radius:50%;border:2px solid var(--line)}
  .dots span.on{background:var(--ok);border-color:var(--ok)}
  .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:4px}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  @media (forced-colors:active){.res{border:1px solid CanvasText}.dots span.on{background:CanvasText;forced-color-adjust:none}}
</style>
