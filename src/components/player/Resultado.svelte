<!-- Resultado de un cuestionario calificado o del examen final, con peso visual y una sola acción principal:
     - Aprobado: cifra grande, «Seguir: <siguiente>» como principal y «Subir nota» en segundo plano (solo si no es la
       nota máxima). Debajo, el último intento y su corrección.
     - Todavía no: cifra frente a lo necesario, «Qué repasar» con enlaces a las lecturas («Repasar …» es el principal),
       y después la espera hasta poder repetir (o «Volver a intentarlo» si ya se puede). Sin culpa.
     La corrección pregunta a pregunta marca la correcta en verde con icono, distinta de tu respuesta.
     Props: id (prefijo), pass, best ({ok,n}|null), viaEx, nota (texto del aprobado), l (último intento), need, lock (ms),
            seguir ({href,title}|null), reintentar(), mejorar (bool), ahora (ms), IC (iconos). -->
<script>
  import Button from '../ui/Button.svelte';
  import {qz} from '../../lib/store.svelte.js';
  import {enunciado, lecturaDe, cuando, falta} from './util.js';
  import {dateTime} from '../../lib/fechas.js';
  import {NB} from '../../lib/util.js';
  let {id = 'rs', pass = false, best = null, viaEx = false, nota = '', l = null, need = 0, lock = 0, seguir = null, reintentar = undefined, mejorar = false, ahora = Date.now(), IC} = $props();

  const rep = $derived(l ? qz.repasar(l.q, l.r) : {fails: [], temas: []});
  const temas = $derived(rep.temas.map(x => ({...lecturaDe(x), tk: x.T.tk})));
  const corr = $derived(l ? qz.correccion(l.q, l.r) : []);
  const pct = x => Math.round(100 * x.ok / x.n);
  const bloqueado = $derived(lock > ahora);
</script>

{#snippet ico(d)}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path {d} /></svg>{/snippet}

{#snippet correccion()}
  {#if corr.length}
    <details class="corr">
      <summary>Ver la corrección pregunta a pregunta</summary>
      <ol>
        {#each corr as c, i (c.qid)}
          <li class:bien={c.ok}>
            <div class="enun"><span class="num">{i + 1}</span><span>{@html enunciado(c.q.q)}</span></div>
            <p class="tu" class:ok={c.ok} class:ko={!c.ok}>{@render ico(c.ok ? IC.check : IC.cross)}<span><b>{c.ok ? 'Correcta' : 'Tu respuesta'}:</b> {#if c.answer != null}{@html c.answer}{:else}sin responder{/if}</span></p>
            {#if !c.ok}<p class="tu ok">{@render ico(IC.check)}<span><b>Correcta:</b> {@html c.right}</span></p>{/if}
            {#if c.q.e}<p class="exp">{@html c.q.e}</p>{/if}
          </li>
        {/each}
      </ol>
    </details>
  {/if}
{/snippet}

{#if pass}
  <section class="res si" aria-labelledby="{id}-h" id={id}>
    <div class="top">
      {#if best}<p class="cifra" aria-hidden="true"><b>{best.ok}</b><span>de {best.n}</span></p>{/if}
      <div>
        <h2 id="{id}-h" tabindex="-1">Aprobado{#if best}<span class="sr">: {best.ok} de {best.n}</span>{/if}</h2>
        <p>{nota || (viaEx ? 'Acreditado al aprobar el examen final del curso.' : best ? `Tu mejor nota: ${best.ok} de ${best.n} (${pct(best)}${NB}%). Se guarda la mejor.` : '')}</p>
      </div>
    </div>
    <div class="acts">
      {#if seguir}<Button href={seguir.href}>Seguir: {seguir.title}</Button>{/if}
      {#if mejorar && reintentar}<Button variant="secondary" onclick={reintentar}>Subir nota</Button>{/if}
    </div>
  </section>
  {#if l}
    <section class="ult" aria-labelledby="{id}-u">
      <h3 id="{id}-u">Tu último intento: {l.ok} de {l.n}{l.pass ? '' : ' (por debajo de lo necesario)'}</h3>
      <p class="fine">{dateTime(l.d)}.</p>
      {#if temas.length}<p class="rp"><b>Para afianzar:</b> {#each temas as t, i (t.tk)}{#if i}{' · '}{/if}<a href={t.href}>{t.title}</a>{/each}</p>{/if}
      {@render correccion()}
    </section>
  {/if}
{:else if l}
  <section class="res no" aria-labelledby="{id}-h" id={id}>
    <div class="top">
      <p class="cifra" aria-hidden="true"><b>{l.ok}</b><span>de {l.n}</span></p>
      <div>
        <h2 id="{id}-h" tabindex="-1">Todavía no: {l.ok} de {l.n}</h2>
        <p>Necesitas {need} de {l.n}. Es parte de aprender: repasa lo que te indicamos y vuelve con otras preguntas.</p>
      </div>
    </div>
    <div class="rep">
      <h3>Qué repasar</h3>
      {#if temas.length}
        <ul>{#each temas as t (t.tk)}<li><a href={t.href}>{t.title}</a></li>{/each}</ul>
      {:else if rep.fails.length}
        <p>Repasa las preguntas que has fallado: están en la corrección, más abajo.</p>
      {/if}
    </div>
    <div class="acts">
      {#if temas.length}<Button href={temas[0].href}>Repasar «{temas[0].title}»</Button>{/if}
      {#if !bloqueado && reintentar}<Button variant={temas.length ? 'secondary' : 'primary'} onclick={reintentar}>Volver a intentarlo</Button>{/if}
    </div>
    {#if bloqueado}
      <p class="espera">{@render ico(IC.reloj)}<span>Podrás volver a intentarlo el {cuando(lock)} (dentro de {falta(lock - ahora)}), con otras preguntas. Dejar pasar unas horas ayuda a fijar lo repasado.</span></p>
    {/if}
    <p class="fine">{dateTime(l.d)}.</p>
    {@render correccion()}
  </section>
{/if}

<style>
  .res{display:grid;gap:var(--sp-4);padding:clamp(20px,3vw,28px);border-radius:var(--r-l);border:1px solid var(--rule);background:var(--card);box-shadow:var(--elev-1);scroll-margin-top:64px;position:relative;overflow:hidden}
  .res::before{content:"";position:absolute;inset:0 0 auto;height:4px}
  .si::before{background:var(--ok)}
  .no::before{background:var(--warn)}
  .top{display:flex;gap:var(--sp-5);align-items:center}
  .cifra{flex:none;display:grid;justify-items:center;min-width:96px;padding:10px 12px;border-radius:var(--r-l);background:var(--surf)}
  .si .cifra{background:var(--ok-bg);color:var(--ok)}
  .cifra b{font:700 var(--fs-num)/1 var(--font-disp);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
  .cifra span{font-size:var(--fs-xs);color:var(--muted);font-weight:600}
  h2{font-size:var(--fs-2xl);margin-bottom:6px}
  .top p{color:var(--ink-2);max-width:56ch}
  .acts{display:flex;flex-wrap:wrap;gap:10px}
  /* textos largos («Repasar «…»»): que se partan en vez de cortarse */
  .acts :global(.btn){white-space:normal;text-align:left;height:auto}
  .acts :global(.btn .t){overflow:visible}
  .rep h3,.ult h3{font-size:var(--fs-lg);margin-bottom:6px}
  .rep ul{margin:0;padding-left:1.2em;display:grid;gap:4px}
  .espera{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:var(--r-m);background:var(--surf);color:var(--ink-2);font-size:var(--fs-sm)}
  .i{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .ult{margin-top:var(--sp-6);display:grid;gap:8px}
  .rp{font-size:var(--fs-sm)}
  .corr summary{cursor:pointer;font-weight:700;color:var(--link);min-height:44px;display:flex;align-items:center}
  .corr ol{list-style:none;margin:var(--sp-3) 0 0;padding:0;display:grid;gap:var(--sp-5)}
  .corr li{padding:var(--sp-4);border-radius:var(--r-m);border:1px solid var(--rule);background:var(--card)}
  .enun{display:flex;gap:10px;font-weight:600;margin-bottom:10px}
  .num{flex:none;display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--surf);font:700 var(--fs-xs)/1 var(--font-disp)}
  .enun :global(pre.q-code){margin:8px 0 0;padding:10px 12px;border-radius:var(--r-m);background:var(--code-bg);color:var(--code-ink);font:400 .8125rem/1.5 var(--font-mono);overflow-x:auto;white-space:pre}
  .enun :global(pre.q-code code){background:none;color:inherit;padding:0}
  .tu{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:var(--r-s);margin-top:6px;font-size:var(--fs-sm)}
  .tu.ok{background:var(--ok-bg);color:var(--ink);box-shadow:inset 3px 0 0 var(--ok)}
  .tu.ok .i{color:var(--ok)}
  .tu.ko{background:var(--err-bg);box-shadow:inset 3px 0 0 var(--err)}
  .tu.ko .i{color:var(--err)}
  .exp{margin-top:8px;font-size:var(--fs-xs);color:var(--muted)}
  @media (max-width:520px){.top{flex-direction:column;align-items:flex-start;gap:var(--sp-3)}.cifra{grid-auto-flow:column;align-items:baseline;gap:8px;min-width:0}}
  @media (forced-colors:active){.res{border:2px solid CanvasText}.tu.ok{border:2px solid Highlight}.tu.ko{border:1px dashed CanvasText}}
</style>
