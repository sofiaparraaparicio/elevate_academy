<!-- Cuestionario calificado del módulo: 5 preguntas de sus temas, sin corrección hasta enviar, 80 %, 8 h entre intentos.
     Antes de empezar: reglas en tres cifras y «Empezar el cuestionario» (principal). Durante el intento: el formulario y,
     en la barra, «3 de 5 respondidas · Enviar». Tras enviar: el resultado arriba, con el foco en su título; al aprobar,
     momento de cierre (cuestionario, módulo o curso, el mayor) y «Seguir» como principal.
     Props: mi, e (elemento quiz), r (lo compartido del reproductor: pl, cierreAprobado, IC), ap, fallo, reintentar(). -->
<script>
  import {onMount, tick, untrack} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import Formulario from './Formulario.svelte';
  import Resultado from './Resultado.svelte';
  import {A, cu, qz, datos, say} from '../../lib/store.svelte.js';
  import {MQNEED} from '../../lib/curso.js';
  import {strip, NB} from '../../lib/util.js';
  let {mi, e, r, ap = null, fallo = '', reintentar} = $props();
  const {pl, cierreAprobado} = $derived(r);
  /* el componente se monta de nuevo con cada elemento ({#key e} en el reproductor): mi y e no cambian aquí */
  const {mid, md, mo, clave} = untrack(() => ({mid: datos.M[mi].id, md: e.mod, mo: cu.modOf(mi, e.mod), clave: `mq:${datos.M[mi].id}|${e.mod}`}));
  const n = Math.min(5, mo ? mo.pool.length : 0), need = MQNEED(n);

  const s0 = $derived(cu.mqStatus(mi, md));
  let draft = $state(qz.mqDraft(mid, md)), warn = $state(qz.mqWarned(mid, md)), ahora = $state(Date.now());
  onMount(() => {const t = setInterval(() => (ahora = Date.now()), 30000); return () => clearInterval(t)});

  const sig = $derived.by(() => {const els = cu.structOf(mi).els, k = els.indexOf(e), c = cu.courseStat(mi); const x = els.slice(k + 1).find(y => c.scope.includes(y) && !cu.eDone(mi, y)) || els[k + 1]; return x ? {href: cu.elLink(mi, x), title: x.title} : {href: `#modulo-${mi + 1}/calificaciones`, title: 'Calificaciones'}});
  const mejorar = $derived(s0.pass && !s0.viaEx && s0.best && s0.best.ok < s0.best.n);

  const enfocar = async sel => {await tick(); await new Promise(r => requestAnimationFrame(r)); const h = document.querySelector(sel); if (h) {h.scrollIntoView({block: 'start'}); h.focus({preventScroll: true})}};
  const empezar = () => {if (A.mqStart(mi, md)) {draft = {}; warn = false; say(`Cuestionario empezado: ${n} preguntas.`); enfocar('#mq-form')}};
  const elegir = (qid, k) => {A.setMqDraft(mid, md, qid, k); draft = {...draft, [qid]: k}};
  const enviar = () => {
    const r = A.mqSend(mi, md);
    if (r === 'warn') {warn = true; enfocar(`#${clave.replace(/[^\w-]/g, '-')}-w`); return}
    if (!r) return;
    warn = false; draft = {};
    const l = cu.mqStatus(mi, md).last;
    say(r === 'pass' ? `Aprobado: ${l.ok} de ${l.n}.` : `Todavía no: ${l.ok} de ${l.n}. Necesitas ${MQNEED(l.n)}.`);
    enfocar('#mq-res-h');
    if (r === 'pass') cierreAprobado(mi, e, 'quiz', l.ok, l.n);
  };

  /* barra inferior: intento en curso → «N de 5 respondidas · Enviar»; si hay principal propio, «Siguiente» secundario */
  $effect(() => {
    const cur = s0.cur;
    pl.intento = cur && ap ? {respondidas: cur.q.filter(q => draft[q] != null).length, total: cur.q.length, enviar, aviso: warn} : null;
    pl.propio = !cur && (!s0.last || s0.pass || !(s0.lock > ahora) || qz.repasar(s0.last.q, s0.last.r).temas.length > 0);
  });
  $effect(() => () => {pl.intento = null; pl.propio = false});
</script>

{#if !mo || !n}
  <p>Este módulo aún no tiene cuestionario calificado.</p>
{:else if fallo}
  <div class="aviso" role="alert"><p>{fallo}</p><p><button type="button" onclick={reintentar}>Volver a intentarlo</button></p></div>
{:else if s0.cur}
  {#if !ap}
    <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="240px" /></div>
  {:else}
    <h2 id="mq-form" class="sr" tabindex="-1">Preguntas del cuestionario</h2>
    <Formulario qids={s0.cur.q} {clave} {draft} need={MQNEED(s0.cur.q.length)} {warn} onelegir={elegir} />
  {/if}
{:else}
  {#if s0.last || s0.pass}
    {#if !ap && s0.last}
      <div class="sk" aria-hidden="true"><Skeleton variant="block" height="220px" /></div>
    {:else}
      <Resultado IC={r.IC} id="mq-res" pass={s0.pass} best={s0.best} viaEx={s0.viaEx} l={s0.last} need={MQNEED(s0.last ? s0.last.n : n)} lock={s0.lock} seguir={sig} reintentar={empezar} {mejorar} {ahora} />
    {/if}
  {:else}
    <p class="intro">Preguntas de los temas de «{strip(mo.t)}», sin corrección hasta que envías. Se guarda tu mejor nota.</p>
    <ul class="reglas">
      <li><b>{n}</b><span>preguntas</span></li>
      <li><b>{need} de {n}</b><span>para aprobar (80{NB}%)</span></li>
      <li><b>8 h</b><span>de espera si no llegas{mo.pool.length > n ? ', con otras preguntas' : ''}</span></li>
    </ul>
    <div class="acts"><Button onclick={empezar}>Empezar el cuestionario</Button></div>
  {/if}
{/if}

<style>
  .intro{color:var(--ink-2);max-width:62ch}
  .reglas{list-style:none;margin:var(--sp-5) 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:10px}
  .reglas li{display:grid;gap:2px;min-width:0;overflow-wrap:anywhere;padding:14px 16px;border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .reglas b{font:700 var(--fs-xl)/1.1 var(--font-disp)}
  .reglas span{font-size:var(--fs-xs);color:var(--muted)}
  .acts{display:flex;flex-wrap:wrap;gap:10px}
  .sk{display:grid;gap:var(--sp-5)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  @media (forced-colors:active){.reglas li{border:1px solid CanvasText}}
</style>
