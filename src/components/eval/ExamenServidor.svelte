<!-- Examen final corregido en el servidor (con cuenta, fuera de claude.ai). Las preguntas salen del banco privado del
     servidor (nunca llegan las respuestas): 10 de los temas de tu ruta, distintas de las que ya viste mientras queden.
     60 minutos con contador visible; 8 de 10 para aprobar (9 de 10 en «Ya lo domino»); si no llegas, 24 h de espera.
     El resultado dice qué temas repasar, no qué respuestas eran las correctas (para no filtrar el banco).
     Al aprobar se guarda también en tu avance (nota del curso y «Completado»). Enviar va en la barra (pl.intento).
     Props: mi, e (elemento examen), r (lo compartido del reproductor: pl, cierreAprobado, IC). -->
<script>
  import {onMount, tick, untrack} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {A, cu, datos, g, say} from '../../lib/store.svelte.js';
  import {api, necesarias, MINUTOS, fechaLarga} from '../../lib/evaluacion.js';
  import {enunciado, lecturaDe, cuando, falta} from '../player/util.js';
  let {mi, e, r} = $props();
  const {pl, cierreAprobado} = $derived(r);
  const mid = untrack(() => datos.M[mi].id);
  const ruta = untrack(() => cu.ROUTE());
  const variante = untrack(() => ruta.variante === 'negocio' ? 'negocio' : 'tecnica');

  let fase = $state('cargando'), error = $state(''), est = $state(null), intento = $state(null), res = $state(null), espera = $state(0), ahora = $state(Date.now());
  let resp = $state({}), warn = $state(false), enviando = $state(false);
  const SK = id => 'elevate-examen-' + id;
  const guardarBorrador = () => {try {sessionStorage.setItem(SK(intento.intento), JSON.stringify(resp))} catch (x) {}};
  const leerBorrador = id => {try {return JSON.parse(sessionStorage.getItem(SK(id)) || '{}') || {}} catch (x) {return {}}};

  const enfocar = async sel => {await tick(); await new Promise(f => requestAnimationFrame(f)); const h = document.querySelector(sel); if (h) {h.scrollIntoView({block: 'start'}); h.focus({preventScroll: true})}};
  const cargar = async () => {
    fase = 'cargando'; error = '';
    try {
      est = await api.estado();
      const x = est.examenes && est.examenes[mid];
      if (x && x.abierto) return empezar(x.abierto ? 'examen' : 'examen', true);
      if (x && x.espera && new Date(x.espera).getTime() > Date.now()) {espera = new Date(x.espera).getTime(); res = x.ultimo; fase = 'espera'; return}
      if (x && x.ultimo && !x.aprobado) res = x.ultimo;
      fase = x && x.aprobado ? 'aprobado' : 'inicio';
    } catch (err) {error = err.message; fase = 'error'}
  };
  onMount(() => {cargar(); const t = setInterval(() => {ahora = Date.now()}, 1000); return () => clearInterval(t)});

  const empezar = async (modo = 'examen', reanudar = false) => {
    error = ''; fase = 'cargando';
    try {
      intento = await api.empezarExamen(mid, variante, ruta.id, modo);
      resp = leerBorrador(intento.intento); warn = false; fase = 'intento';
      say(reanudar ? 'Tienes un examen empezado: sigue donde lo dejaste.' : modo === 'domino' ? 'Ya lo domino: examen empezado. Tienes 60 minutos.' : 'Examen final empezado. Tienes 60 minutos.');
      enfocar('#exs-form');
    } catch (err) {
      if (err.clave === 'espera') {espera = new Date(err.dato).getTime(); fase = 'espera'; say(err.message)}
      else {error = err.message; fase = 'error'}
    }
  };
  const restante = $derived(intento ? new Date(intento.limite).getTime() - ahora : 0);
  const mmss = ms => {const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`};
  let avisado = {};
  $effect(() => {
    if (fase !== 'intento' || !intento) return;
    const m = Math.ceil(restante / 60000);
    for (const k of [10, 1]) if (m <= k && !avisado[k]) {avisado[k] = 1; say(k === 1 ? 'Queda menos de un minuto: el examen se enviará solo.' : 'Quedan 10 minutos.')}
    if (restante <= 0 && !enviando) untrack(() => enviar(true));
  });

  const elegir = (qid, k) => {resp = {...resp, [qid]: k}; guardarBorrador()};
  const respondidas = $derived(intento ? intento.preguntas.filter(q => resp[q.id] != null).length : 0);
  const enviar = async (forzar = false) => {
    if (!intento || enviando) return;
    if (!forzar && respondidas < intento.preguntas.length && !warn) {warn = true; enfocar('#exs-w'); return}
    enviando = true;
    try {
      const x = await api.enviarExamen(intento.intento, intento.preguntas.map(q => Number.isInteger(resp[q.id]) ? resp[q.id] : -1));
      try {sessionStorage.removeItem(SK(intento.intento))} catch (y) {}
      A.examenServidor(mid, x);
      res = x; intento = null; warn = false;
      fase = x.aprobado ? 'resultado' : 'espera'; espera = x.repetir_desde ? new Date(x.repetir_desde).getTime() : 0;
      say(x.aprobado ? `Aprobado: ${x.aciertos} de ${x.total}.` : `Todavía no: ${x.aciertos} de ${x.total}. Necesitas ${necesarias(x.total, x.modo)}.`);
      enfocar('#exs-res-h');
      if (x.aprobado) cierreAprobado(mi, e, 'examen', x.aciertos, x.total);
    } catch (err) {
      error = err.message;
      if (err.clave === 'plazo' || err.clave === 'ya_enviado') {intento = null; await cargar()}
    } finally {enviando = false}
  };

  $effect(() => {
    pl.intento = fase === 'intento' && intento ? {respondidas, total: intento.preguntas.length, enviar: () => enviar(), aviso: warn} : null;
    pl.propio = fase !== 'intento';
  });
  $effect(() => () => {pl.intento = null; pl.propio = false});

  const temasRepasar = $derived((res && res.repasar || []).map(id => cu.temasOf(mid).find(x => x.t.id === id)).filter(Boolean).map(T => ({...lecturaDe({mi, T}), id: T.tk})));
  const sig = $derived.by(() => {const els = cu.structOf(mi).els, k = els.indexOf(e), c = cu.courseStat(mi); const x = els.slice(k + 1).find(y => c.scope.includes(y) && !cu.eDone(mi, y)) || els[k + 1]; return x ? {href: cu.elLink(mi, x), title: x.title} : null});
  const ps = $derived(g('pass:' + mid));
  const xs = $derived(est && est.examenes ? est.examenes[mid] : null);
</script>

<p class="srv"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 4v5c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V7z M8.5 12l2.5 2.5 4.5-4.5" /></svg><span>Examen corregido en el servidor con tu cuenta: cuenta para el certificado del curso.</span></p>

{#if error && fase !== 'error'}<p class="aviso" role="alert">{error}</p>{/if}

{#if fase === 'cargando'}
  <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="180px" /></div>
  <p class="sr" role="status">Cargando el examen…</p>
{:else if fase === 'error'}
  <div class="aviso" role="alert"><p>{error}</p><p><button type="button" onclick={cargar}>Volver a intentarlo</button></p></div>
{:else if fase === 'intento' && intento}
  <div class="reloj" class:poco={restante < 10 * 60000}>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z" /></svg>
    <span role="timer" aria-live="off" aria-atomic="true">Tiempo restante: <b>{mmss(restante)}</b></span>
    <span class="fine">· termina a las {new Date(intento.limite).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})}</span>
  </div>
  <h2 id="exs-form" class="sr" tabindex="-1">{intento.modo === 'domino' ? 'Ya lo domino: preguntas' : 'Preguntas del examen final'}</h2>
  <p class="reglas">{intento.preguntas.length} preguntas. No se corrige hasta que envíes. Necesitas {intento.necesarias} de {intento.preguntas.length}. Si sales de la página, lo que lleves se conserva en esta pestaña y el reloj sigue corriendo.</p>
  <ol class="qs">
    {#each intento.preguntas as q, i (q.id)}
      <li>
        <fieldset class="dq" class:resp={resp[q.id] != null}>
          <legend><span class="num">{i + 1}</span><span class="enun">{@html enunciado(q.q)}</span></legend>
          <div class="ops">
            {#each q.o as o, k (k)}
              <label class="op" class:sel={resp[q.id] === k}>
                <input type="radio" name="exs-{q.id}" value={k} checked={resp[q.id] === k} onchange={() => elegir(q.id, k)} />
                <span>{@html o}</span>
              </label>
            {/each}
          </div>
        </fieldset>
      </li>
    {/each}
  </ol>
  <p class="cuenta" aria-live="polite">{respondidas} de {intento.preguntas.length} respondidas</p>
  {#if warn}<p class="warn" id="exs-w" tabindex="-1" role="alert">Te {intento.preguntas.length - respondidas === 1 ? 'falta' : 'faltan'} {intento.preguntas.length - respondidas} sin responder: contarán como fallo. Si quieres, respóndelas; si no, vuelve a pulsar «Enviar» y se envía igualmente.</p>{/if}
{:else}
  {#if res}
    <section class="res" class:ok={res.aprobado} aria-labelledby="exs-res-h">
      <h2 id="exs-res-h" tabindex="-1">{res.aprobado ? 'Aprobado' : 'Todavía no'}</h2>
      <p class="cifra"><b>{res.aciertos}</b> de {res.total} <span class="fine">· necesitabas {necesarias(res.total, res.modo)}</span></p>
      {#if temasRepasar.length}
        <h3>Qué repasar</h3>
        <p class="fine">Las lecturas de las preguntas que fallaste. No te decimos cuáles eran las respuestas correctas: así el examen sigue siendo fiable para todo el mundo.</p>
        <ul class="rep">{#each temasRepasar as t (t.id)}<li><a href={t.href}>{t.title}</a></li>{/each}</ul>
      {/if}
      {#if res.aprobado && sig}<div class="acts"><Button href={sig.href}>Seguir: {sig.title}</Button></div>{/if}
    </section>
  {/if}
  {#if fase === 'espera'}
    <p class="espera">{espera > ahora ? `Podrás repetirlo ${cuando(espera)} (dentro de ${falta(espera - ahora)}), con otras preguntas.` : 'Ya puedes repetirlo, con otras preguntas.'} Mientras, repasa los temas de arriba.</p>
    {#if espera <= ahora}<div class="acts"><Button onclick={() => empezar('examen')}>Volver a intentarlo</Button></div>{/if}
  {:else if fase === 'aprobado' || fase === 'resultado' || ps}
    {#if fase === 'aprobado' && xs}<p class="estado">Examen final aprobado en el servidor con {xs.mejor} de {xs.total} el {fechaLarga(xs.fecha)}.</p>{/if}
    <p class="fine">Con el examen aprobado puedes <a href="#revisar/{mid}">revisar proyectos de este curso</a> y, cuando tu proyecto esté aprobado, emitir el certificado en <a href="#expediente/certificados">Mi progreso</a>.</p>
  {:else}
    <p class="intro">{MINUTOS} minutos para 10 preguntas de los temas de tu ruta, distintas de las de práctica y de los cuestionarios. Con 8 de 10 apruebas; al enviarlo te decimos qué temas repasar. Si no llegas, puedes repetirlo pasadas 24 horas, con otras preguntas.</p>
    <ul class="reglas2">
      <li><b>10</b><span>preguntas</span></li>
      <li><b>8 de 10</b><span>para aprobar</span></li>
      <li><b>{MINUTOS} min</b><span>con contador</span></li>
      <li><b>24 h</b><span>de espera si no llegas</span></li>
    </ul>
    <div class="acts"><Button onclick={() => empezar('examen')}>Empezar el examen final</Button></div>
    <div class="domino">
      <h2 class="dh">¿Llegas con experiencia?</h2>
      <p>«Ya lo domino» es el mismo examen, corregido en el servidor, pero pide 9 de 10. Si lo apruebas, el curso queda acreditado salvo el proyecto, que se entrega y lo revisan otras personas.</p>
      <div class="acts"><Button variant="secondary" onclick={() => empezar('domino')}>Ya lo domino: acreditarlo (9 de 10)</Button></div>
    </div>
  {/if}
{/if}

<style>
  .srv{display:flex;gap:8px;align-items:flex-start;margin-bottom:var(--sp-5);padding:10px 14px;border-radius:var(--r-m);background:var(--ok-bg);color:var(--ink);font-size:var(--fs-sm);max-width:66ch}
  .srv svg{flex:none;width:20px;height:20px;fill:none;stroke:var(--ok);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .reloj{position:sticky;top:56px;z-index:2;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-bottom:var(--sp-4);padding:10px 14px;border-radius:var(--r-m);background:var(--card);border:1px solid var(--rule-strong);box-shadow:var(--elev-1);font-size:var(--fs-sm)}
  .reloj svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
  .reloj b{font:700 var(--fs-md)/1 var(--font-mono)}
  .reloj.poco{border-color:var(--warn);background:var(--warn-bg)}
  .reglas{color:var(--muted);font-size:var(--fs-sm);max-width:66ch;margin-bottom:var(--sp-5)}
  .qs{list-style:none;margin:0;padding:0;display:grid;gap:var(--sp-6)}
  .dq{border:0;margin:0;padding:0;min-width:0}
  legend{display:flex;gap:12px;align-items:flex-start;padding:0;margin-bottom:var(--sp-3);font-weight:600;line-height:1.5;width:100%}
  .num{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--surf);border:1px solid var(--rule-strong);color:var(--ink-2);font:700 var(--fs-xs)/1 var(--font-disp)}
  .resp .num{background:var(--sel);border-color:var(--sel);color:var(--bg)}
  .enun{min-width:0}
  .enun :global(pre.q-code){margin:10px 0 0;padding:12px 14px;border-radius:var(--r-m);background:var(--code-bg);color:var(--code-ink);font:400 .875rem/1.55 var(--font-mono);overflow-x:auto;white-space:pre}
  .enun :global(pre.q-code code){background:none;color:inherit;padding:0;font-size:inherit}
  .ops{display:grid;gap:8px;padding-left:40px}
  .op{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:start;min-height:48px;padding:11px 14px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);background:var(--card);cursor:pointer;line-height:1.45}
  .op:hover{border-color:var(--sel)}
  .op input{margin:2px 0 0;width:18px;height:18px;accent-color:var(--sel)}
  .op.sel{border:2px solid var(--sel);background:var(--sel-bg)}
  .op:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
  .cuenta{margin-top:var(--sp-5);font-size:var(--fs-sm);color:var(--muted)}
  .warn{margin-top:var(--sp-3);padding:12px 14px;border-radius:var(--r-m);background:var(--warn-bg);border:1px solid color-mix(in srgb,var(--warn) 45%,transparent)}
  .res{margin-bottom:var(--sp-5);padding:var(--sp-5);border-radius:var(--r-l);border:1px solid var(--rule);background:var(--card);display:grid;gap:10px}
  .res.ok{border-color:var(--ok);background:var(--ok-bg)}
  .res h2{font-size:var(--fs-xl)}
  .res h3{font-size:var(--fs-md);margin-top:var(--sp-3)}
  .cifra b{font:700 var(--fs-3xl)/1 var(--font-disp)}
  .rep{margin:0;padding-left:1.2em;display:grid;gap:4px}
  .espera,.estado{color:var(--ink-2);max-width:64ch;margin-bottom:var(--sp-3)}
  .intro{color:var(--ink-2);max-width:62ch}
  .reglas2{list-style:none;margin:var(--sp-5) 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,110px),1fr));gap:10px}
  .reglas2 li{display:grid;gap:2px;padding:14px 16px;border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .reglas2 b{font:700 var(--fs-xl)/1.1 var(--font-disp)}
  .reglas2 span{font-size:var(--fs-xs);color:var(--muted)}
  .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:var(--sp-3)}
  .domino{margin-top:var(--sp-7);padding-top:var(--sp-5);border-top:1px solid var(--rule);display:grid;gap:10px;max-width:66ch}
  .dh{font-size:var(--fs-lg)}
  .domino p{color:var(--muted);font-size:var(--fs-sm)}
  .sk{display:grid;gap:var(--sp-5)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m);margin-bottom:var(--sp-4)}
  @media (max-width:520px){.ops{padding-left:0}}
  @media (forced-colors:active){.op{border:1px solid ButtonText}.op.sel{outline:3px solid Highlight}.reloj,.res,.reglas2 li{border:1px solid CanvasText}}
</style>
