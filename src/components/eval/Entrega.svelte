<!-- Entrega del proyecto para la revisión entre estudiantes (con cuenta). Estado de la entrega, revisiones recibidas
     (anónimas: nunca sabes quién te revisó, ni quien te revisa sabe quién eres) y formulario para entregar o reenviar una
     versión nueva. Aprobada con dos revisiones que no dejan ningún criterio en «Aún no», o con la del equipo.
     Props: mi, variante ('tecnica'|'negocio'), criterios (de la rúbrica de tu ruta, con su texto). -->
<script>
  import {onMount, untrack, tick} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Badge from '../ui/Badge.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {A, datos, say} from '../../lib/store.svelte.js';
  import {api, validarEntrega, ESTADO_ENTREGA, NIVELES, MEMORIA_MAX, fechaLarga} from '../../lib/evaluacion.js';
  import {strip} from '../../lib/util.js';
  let {mi, variante = 'tecnica', criterios = []} = $props();
  const mid = untrack(() => datos.M[mi].id);

  let cargando = $state(true), error = $state(''), ent = $state(null), aprobo = $state(false);
  let url_repo = $state(''), url_demo = $state(''), memoria = $state(''), errores = $state({}), enviando = $state(false), msg = $state('');
  const cargar = async () => {
    cargando = true; error = '';
    try {
      const [e, est] = await Promise.all([api.miEntrega(mid), api.estado()]);
      ent = e; aprobo = !!(est.examenes && est.examenes[mid] && est.examenes[mid].aprobado);
      if (e) {url_repo = e.url_repo; url_demo = e.url_demo || ''; memoria = e.memoria || ''}
      A.entregaAprobada(mid, !!(e && e.estado === 'aprobada'));
    } catch (x) {error = x.message}
    cargando = false;
  };
  onMount(cargar);

  const puedeEnviar = $derived(!ent || ent.estado !== 'aprobada' || ent.variante !== variante);
  const enviar = async ev => {
    ev.preventDefault(); msg = '';
    const k = validarEntrega({url_repo, url_demo, memoria});
    errores = k === 'url' ? (/^https:\/\/\S{3,}$/.test(url_repo.trim()) ? {url_demo: 'El enlace de la demo debe empezar por https://.'} : {url_repo: 'Escribe el enlace de tu repositorio o documento; debe empezar por https://.'}) : k === 'memoria' ? {memoria: `La memoria puede tener como mucho ${MEMORIA_MAX} caracteres.`} : {};
    if (k) {await tick(); document.getElementById(errores.url_repo ? 'en-repo' : errores.url_demo ? 'en-demo' : 'en-mem')?.focus(); say(Object.values(errores)[0]); return}
    enviando = true;
    try {
      const r = await api.enviarEntrega(mid, variante, {url_repo: url_repo.trim(), url_demo: url_demo.trim(), memoria});
      msg = r.version > 1 ? `Versión ${r.version} entregada. Vuelve a la cola de revisión.` : 'Entregado. Dos personas que aprobaron el curso lo revisarán con la rúbrica.';
      say(msg); await cargar();
    } catch (x) {error = x.message; say(x.message)}
    enviando = false;
  };
  const tono = e => e === 'aprobada' ? 'ok' : e === 'a_mejorar' ? 'warn' : 'info';
</script>

{#if cargando}
  <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="120px" /></div>
{:else}
  {#if error}<p class="aviso" role="alert">{error} <button type="button" onclick={cargar}>Volver a intentarlo</button></p>{/if}
  {#if ent}
    <div class="est">
      <p class="l1"><Badge tone={tono(ent.estado)}>{ESTADO_ENTREGA[ent.estado]}</Badge> <span>Versión {ent.version}, entregada el {fechaLarga(ent.creado)}{ent.variante === 'negocio' ? ', variante sin código' : ''}.</span></p>
      <p class="fine">{ent.estado === 'pendiente' ? `${ent.revisiones.length} de 2 revisiones. Te avisamos aquí cuando lleguen; mientras, puedes seguir con el curso.` : ent.estado === 'a_mejorar' ? 'Alguna revisión deja un criterio en «Aún no». Lee los comentarios, mejora tu proyecto y entrega una versión nueva.' : 'Tu proyecto cumple la rúbrica. Si también has aprobado el examen final en el servidor, ya puedes emitir el certificado en Mi progreso.'}</p>
      <p class="fine">Repositorio: <a href={ent.url_repo} target="_blank" rel="noopener">{ent.url_repo}</a>{#if ent.url_demo} · Demo: <a href={ent.url_demo} target="_blank" rel="noopener">{ent.url_demo}</a>{/if}</p>
    </div>
    {#if ent.revisiones.length}
      <h3 class="h3">Revisiones recibidas</h3>
      <ol class="revs">
        {#each ent.revisiones as r, i}
          <li class="rev">
            <p class="rh">{r.admin ? 'Revisión del equipo de Elevate Academy' : `Revisión ${i + 1}`} <span class="fine">· {fechaLarga(r.fecha)}</span></p>
            <ul class="nivs">{#each r.niveles as n, j}<li class:cero={n === 0}><span>{criterios[j] ? strip(criterios[j].c) : `Criterio ${j + 1}`}</span><b>{NIVELES[n]}</b></li>{/each}</ul>
            <blockquote>{r.comentario}</blockquote>
          </li>
        {/each}
      </ol>
    {/if}
  {:else}
    <p class="intro">Entrega el enlace a tu proyecto y una memoria breve. Lo revisarán dos personas que ya aprobaron el examen final de este curso, con la rúbrica de abajo; la revisión es anónima en los dos sentidos.</p>
  {/if}

  {#if puedeEnviar}
    <form class="frm" onsubmit={enviar} aria-label="Entrega del proyecto" novalidate>
      <div class="f">
        <label for="en-repo">Enlace al repositorio o documento</label>
        <input id="en-repo" type="url" inputmode="url" maxlength="300" placeholder="https://github.com/…" bind:value={url_repo} aria-invalid={!!errores.url_repo} aria-describedby="en-repo-h" required />
        <p class="fine" id="en-repo-h">{#if errores.url_repo}<span class="err">{errores.url_repo}</span>{:else}Público, para que puedan revisarlo. Debe empezar por https://.{/if}</p>
      </div>
      <div class="f">
        <label for="en-demo">Demo (opcional)</label>
        <input id="en-demo" type="url" inputmode="url" maxlength="300" placeholder="https://…" bind:value={url_demo} aria-invalid={!!errores.url_demo} aria-describedby="en-demo-h" />
        <p class="fine" id="en-demo-h">{#if errores.url_demo}<span class="err">{errores.url_demo}</span>{:else}Una aplicación desplegada, un vídeo o una presentación.{/if}</p>
      </div>
      <div class="f">
        <label for="en-mem">Memoria</label>
        <textarea id="en-mem" rows="6" maxlength={MEMORIA_MAX} bind:value={memoria} aria-invalid={!!errores.memoria} aria-describedby="en-mem-h"></textarea>
        <p class="fine" id="en-mem-h">{#if errores.memoria}<span class="err">{errores.memoria}</span>{:else}Qué has hecho, con qué datos, qué resultado has obtenido y qué harías después. {memoria.length} de {MEMORIA_MAX} caracteres. No incluyas datos personales de nadie.{/if}</p>
      </div>
      <div><Button type="submit" variant="secondary" disabled={enviando}>{ent ? 'Entregar una versión nueva' : 'Entregar el proyecto'}</Button></div>
      {#if msg}<p class="ok" role="status">{msg}</p>{/if}
    </form>
  {/if}
  <p class="fine pie">¿Ya aprobaste el examen final de este curso? {#if aprobo}<a href="#revisar/{mid}">Revisa proyectos de otras personas</a>: revisar con una rúbrica es una de las mejores formas de aprender.{:else}Cuando lo apruebes con tu cuenta, podrás revisar proyectos de otras personas.{/if}</p>
{/if}

<style>
  .intro{color:var(--ink-2);max-width:64ch}
  .est{display:grid;gap:6px;padding:var(--sp-4);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card)}
  .l1{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .h3{font-size:var(--fs-lg);margin-top:var(--sp-5)}
  .revs{list-style:none;margin:var(--sp-3) 0 0;padding:0;display:grid;gap:var(--sp-4)}
  .rev{padding:var(--sp-4);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--surf);display:grid;gap:8px}
  .rh{font-weight:700}
  .nivs{list-style:none;margin:0;padding:0;display:grid;gap:4px;font-size:var(--fs-sm)}
  .nivs li{display:flex;justify-content:space-between;gap:12px;border-bottom:1px dashed var(--rule);padding:4px 0}
  .nivs li.cero b{color:var(--err)}
  blockquote{margin:0;padding:8px 12px;border-left:3px solid var(--rule-strong);color:var(--ink-2);white-space:pre-wrap}
  .frm{display:grid;gap:var(--sp-4);margin-top:var(--sp-5);max-width:66ch}
  .f{display:grid;gap:6px}
  .f label{font-weight:700;font-size:var(--fs-sm)}
  input,textarea{width:100%;font:inherit;padding:10px 12px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);background:var(--card);color:var(--ink)}
  [aria-invalid=true]{border-color:var(--err)}
  .err{color:var(--err);font-weight:600}
  .ok{color:var(--ok);font-weight:600}
  .pie{margin-top:var(--sp-5)}
  .sk{display:grid;gap:var(--sp-4)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  @media (forced-colors:active){.est,.rev{border:1px solid CanvasText}}
</style>
