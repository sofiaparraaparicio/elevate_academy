<!-- Pestaña Calificaciones: nota provisional sobre lo entregado, pesos enteros que suman 100, un gráfico de bala por elemento
     calificado (nota frente al aprobado), estado, fecha límite sugerida y «Reajustar mis fechas». En móvil, tarjeta de 2 líneas.
     Debajo, la práctica libre (sin nota). Props: mi. -->
<script>
  import {datos, cu, qz, g, A, say, cargarApuntes, apuntes} from '../../lib/store.svelte.js';
  import {etype} from '../../lib/curso.js';
  import {strip, pctS} from '../../lib/util.js';
  import {TODAY, dateTime} from '../../lib/fechas.js';
  import Bullet from '../ui/Bullet.svelte';
  import Stat from '../ui/Stat.svelte';
  import Badge from '../ui/Badge.svelte';
  import Button from '../ui/Button.svelte';
  import Empty from '../ui/Empty.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import Pregunta from './Pregunta.svelte';
  import {fechaCorta, calificadosTxt} from './util.js';
  let {mi} = $props();
  const mid = $derived(datos.M[mi].id);
  const c = $derived(cu.courseStat(mi));
  const dl = $derived(c.inR ? cu.deadlines(mi) : {});
  const hoy = $derived(TODAY());
  const atras = $derived(c.inR && cu.behind(mi));
  const aprobados = $derived(c.graded.filter(x => x.pass).length);

  const estadoDe = x => {
    if (x.pass) return {t: x.s0 && x.s0.viaEx ? 'Aprobado con el examen final' : x.p && x.p.legacy ? 'Aprobado antes de la versión actual' : 'Aprobado', k: 'ok'};
    const ahora = Date.now();
    if (x.e.type === 'quiz') {const s0 = x.s0; return s0.cur ? {t: 'En curso', k: 'cur'} : s0.lock > ahora ? {t: `Nuevo intento desde el ${dateTime(s0.lock)}`, k: 'no'} : s0.last ? {t: 'Puedes volver a intentarlo', k: 'no'} : {t: 'Sin empezar', k: 'pend'}}
    if (x.e.type === 'examen') {const l = cu.lastAtt(mid), lk = cu.lockUntil(mid); return g('cur:' + mid) ? {t: 'En curso', k: 'cur'} : lk > ahora ? {t: `Nuevo intento desde el ${dateTime(lk)}`, k: 'no'} : l ? {t: 'Puedes volver a intentarlo', k: 'no'} : {t: 'Sin empezar', k: 'pend'}}
    if (x.e.type === 'proyecto') return x.p.revisado ? {t: 'Aprobado en la revisión', k: 'ok'} : x.p.rated ? {t: `Autoevaluado en ${x.p.rated} de ${x.p.crit.length} criterios`, k: 'cur'} : {t: 'Sin entregar', k: 'pend'};
    return {t: '', k: 'pend'};
  };
  const nombre = x => x.e.type === 'quiz' ? strip(cu.modOf(mi, x.e.mod)?.t || x.e.title) : x.e.title;

  let adj = $state('');
  const reajustar = () => {A.readjust(mi); adj = 'Fechas reajustadas desde hoy. Sigue a tu ritmo.'; say(adj)};

  /* práctica libre (necesita los apuntes para el texto de las preguntas) */
  $effect(() => {cargarApuntes(mid)});
  const ap = $derived(apuntes(mid));
  const pool = $derived(cu.poolOf(mid));
  const fallos = $derived(pool.filter(x => g('wrong:' + x.qid)).length);
  const S = $derived(qz.session('prac:' + mid));
  const sq = $derived(S ? S.qids.slice() : []);
  const hechas = $derived(S ? qz.answered(S) : 0);
  const aciertos = $derived(S ? qz.scoreOf(S) : 0);
  const practicar = f => {A.pracStart(mid, f); say(f ? 'Tus preguntas falladas.' : 'Nueva tanda de preguntas.')};
</script>

<div class="cal">
  <div class="resumen">
    <div class="nota">
      {#if c.grade != null}
        <Stat value={Math.round(100 * c.grade)} unit="%" label={c.gradeProvisional ? 'Nota provisional' : 'Nota final'} size="lg" />
        {#if c.gradeProvisional}<Badge tone="provisional">Sobre lo entregado</Badge>{/if}
      {:else}
        <Stat value="–" label="Nota provisional" size="lg" />
      {/if}
    </div>
    <div class="txt">
      <p class="a"><b>{calificadosTxt(c)}</b>{#if c.delivered}<span class="muted">&nbsp;({c.delivered} {c.delivered === 1 ? 'entregado' : 'entregados'})</span>{/if}</p>
      <p class="fine">El curso se completa al aprobar todos los elementos calificados, con un 80 % o más en cada uno. La nota provisional es la media ponderada de lo que has entregado: lo pendiente no cuenta como cero.{c.inR ? '' : ' Este curso está fuera de tu ruta: puedes hacerlo igualmente.'}</p>
      {#if c.graded.length}
        <div class="pesos" role="img" aria-label="Peso aprobado: {c.graded.filter(x => x.pass).reduce((s0, x) => s0 + x.wInt, 0)} de 100">
          {#each c.graded as x}<span class="seg {estadoDe(x).k}" style="flex-grow:{x.wInt}" title="{nombre(x)} · {x.wInt} %"></span>{/each}
        </div>
        <p class="ley fine" aria-hidden="true"><span class="sw ok"></span>Aprobado <span class="sw no"></span>Por superar <span class="sw pend"></span>Pendiente</p>
      {/if}
    </div>
  </div>

  {#if !c.graded.length}
    <Empty titulo="Sin elementos calificados">Este curso todavía no tiene cuestionarios, examen ni proyecto.</Empty>
  {:else}
    <div class="cab-l" aria-hidden="true"><span>Elemento</span><span>Peso</span><span>Nota frente al aprobado</span><span>Fecha sugerida</span></div>
    <ul class="lista">
      {#each c.graded as x (x.e.key + x.e.mod)}
        {@const st = estadoDe(x)}
        {@const f = dl[x.e.mod]}
        <li class="fila {st.k}">
          <div class="el">
            <a href={cu.elLink(mi, x.e)}>{nombre(x)}</a>
            <span class="meta">{etype(x.e)}<span class="mov"> · {x.wInt} %{#if f} · vence {fechaCorta(f)}{/if}</span></span>
            <span class="est {st.k}">{#if st.k === 'ok'}✓ {/if}{st.t}</span>
          </div>
          <span class="peso"><span class="sr">Peso: </span>{x.wInt} %</span>
          <div class="bala"><Bullet value={x.score} target={.8} label="Nota de {nombre(x)}" compact /></div>
          <span class="fecha">{#if f}<span class="sr">Fecha límite sugerida: </span>{fechaCorta(f)}{#if f < hoy && !x.pass}<span class="pas"> · ya pasó</span>{/if}{:else}–{/if}</span>
        </li>
      {/each}
    </ul>
    <p class="suma fine">Los pesos suman 100: cuestionarios de módulo 40, examen final 35 y proyecto 25, repartidos entre los elementos de tu ruta.</p>
    <p class="fine rv">Con cuenta, el examen final se corrige en el servidor y tu proyecto lo revisan otras personas. Si ya aprobaste el examen de este curso, <a href="#revisar/{mid}">revisa proyectos de otras personas</a>: es una buena forma de aprender.</p>
  {/if}

  {#if c.inR}
    <div class="adj" class:late={atras}>
      <p>{atras ? 'Tienes algún módulo con la fecha sugerida pasada. ' : ''}Las fechas son una guía, no un examen. Si te has quedado atrás, reajústalas desde hoy y sigue.</p>
      <Button variant="secondary" onclick={reajustar}>Reajustar mis fechas</Button>
      <p class="fine" role="status">{adj}</p>
    </div>
  {/if}

  <section class="prac" aria-labelledby="pracT">
    <h2 id="pracT">Práctica libre</h2>
    {#if !pool.length}
      <p class="muted">La práctica de este curso aún no está disponible.</p>
    {:else}
      <p class="intro2">{pool.length} preguntas del curso. Sin nota: no cuenta para completar el curso. Se corrige al momento y las que falles se guardan para volver a ellas.</p>
      {#if S}
        <p class="prog" aria-live="polite">{S.fallos ? 'Tus preguntas falladas. ' : ''}{hechas === sq.length ? `Has acertado ${aciertos} de ${sq.length}.` : `Llevas ${hechas} de ${sq.length}.`}</p>
        {#if !ap}<Skeleton lines={6} />{:else}
          <div class="qs">{#each sq as q, i (q)}<Pregunta clave={'prac:' + mid} qid={q} n={i + 1} />{/each}</div>
        {/if}
      {/if}
      {#if !S || hechas === sq.length}
        <div class="acts">
          <Button variant="secondary" onclick={() => practicar(false)}>{S ? 'Otra tanda de' : 'Empezar:'} {Math.min(8, pool.length)} preguntas al azar</Button>
          {#if fallos}<Button variant="tertiary" onclick={() => practicar(true)}>Repasar mis fallos ({fallos})</Button>{/if}
        </div>
      {/if}
    {/if}
  </section>
</div>

<style>
  .cal{container-type:inline-size}
  .resumen{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--sp-4) var(--sp-6);align-items:start;padding:var(--sp-5);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1);margin-bottom:var(--sp-5)}
  .nota{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:150px}
  .txt .a{font-size:var(--fs-md)}
  .txt .fine{margin-top:4px;max-width:70ch}
  .pesos{display:flex;gap:3px;height:12px;margin-top:var(--sp-3)}
  .seg{flex-basis:0;border-radius:3px;background:repeating-linear-gradient(135deg,var(--data-track) 0 4px,transparent 4px 7px);border:1px solid var(--line)}
  .seg.ok{background:var(--data-fill);border-color:var(--data-fill)}
  .seg.no,.seg.cur{background:var(--card);border:1.5px solid var(--warn)}
  .ley{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:6px}
  .sw{display:inline-block;width:14px;height:10px;border-radius:2px;margin-left:6px}
  .sw:first-child{margin-left:0}
  .sw.ok{background:var(--data-fill)}.sw.no{border:1.5px solid var(--warn)}.sw.pend{border:1px solid var(--line);background:repeating-linear-gradient(135deg,var(--data-track) 0 3px,transparent 3px 5px)}
  .cab-l,.fila{display:grid;grid-template-columns:minmax(0,1fr) 56px minmax(160px,240px) 116px;gap:var(--sp-4);align-items:center}
  .cab-l{padding:0 var(--sp-4) 8px;font-size:var(--fs-xs);font-weight:700;color:var(--muted);border-bottom:1px solid var(--rule-strong)}
  .cab-l span:nth-child(2){text-align:right}
  .lista{list-style:none;margin:0;padding:0}
  .fila{padding:12px var(--sp-4);border-bottom:1px solid var(--rule)}
  .el{display:flex;flex-direction:column;gap:2px}
  .el a{font-weight:600;color:var(--ink);text-decoration-color:var(--rule-strong);padding-block:2px}
  .el a:hover{color:var(--link)}
  .meta{font-size:var(--fs-xs);color:var(--muted)}
  .mov{display:none}
  .est{font-size:var(--fs-xs);font-weight:600;color:var(--ink-2)}
  .est.ok{color:var(--ok)}.est.no{color:var(--warn)}
  .peso{text-align:right;font-size:var(--fs-sm);font-variant-numeric:tabular-nums;white-space:nowrap}
  .bala :global(.v){min-width:5.4em}
  .fecha{font-size:var(--fs-sm);color:var(--ink-2);font-variant-numeric:tabular-nums}
  .pas{color:var(--warn);font-size:var(--fs-xs)}
  .suma{margin-top:var(--sp-3)}
  .adj{display:flex;flex-wrap:wrap;align-items:center;gap:var(--sp-3) var(--sp-5);margin-top:var(--sp-5);padding:var(--sp-4) var(--sp-5);border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .adj>p:first-child{flex:1 1 320px;font-size:var(--fs-sm);color:var(--ink-2)}
  .adj.late{background:var(--warn-bg);border-color:color-mix(in srgb,var(--warn) 35%,transparent)}
  .adj .fine{flex-basis:100%}
  .adj .fine:empty{display:none}
  .prac{margin-top:var(--sp-7)}
  .prac h2{font-size:var(--fs-2xl)}
  .prog{margin:var(--sp-4) 0;font-weight:600}
  .qs{margin-top:var(--sp-4);max-width:760px}
  .acts{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:var(--sp-4)}
  @container (max-width:640px){
    .resumen{grid-template-columns:1fr;padding:var(--sp-4)}
    .cab-l{display:none}
    .fila{grid-template-columns:minmax(0,1fr);gap:6px;padding:12px 4px}
    .peso,.fecha{display:none}
    .mov{display:inline}
    .el{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px}
    .el a{grid-column:1/-1}
    .est{text-align:right;align-self:end}
  }
  @media (forced-colors:active){.seg.ok,.sw.ok{background:Highlight;forced-color-adjust:none}.seg{border:1px solid CanvasText}}
</style>
