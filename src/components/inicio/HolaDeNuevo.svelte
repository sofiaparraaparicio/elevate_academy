<!-- «Hola de nuevo»: banda navy con la tarjeta de Reanudar (el único primario de la pantalla) y, al lado, el anillo
     de tu ruta con tres cifras y la fecha estimada en una línea. Sigue la maqueta de visual-02 (vista 1). -->
<script>
  import {cu, se, A, datos, say} from '../../lib/store.svelte.js';
  import {monthYear} from '../../lib/fechas.js';
  import {pl, strip, fmt} from '../../lib/util.js';
  import Button from '../ui/Button.svelte';
  import Meter from '../ui/Meter.svelte';
  import Ring from '../ui/Ring.svelte';
  import Stat from '../ui/Stat.svelte';
  import IconoElemento from './IconoElemento.svelte';
  import Isotipo from '../Isotipo.svelte';
  import FondoVivo from '../ui/FondoVivo.svelte';
  import Palabras from '../ui/Palabras.svelte';
  import {brillo} from '../ui/movimiento.js';
  import {tipoDe, semanaDelPlan, moduloPendiente, nombreModulo, fechaCorta} from './util.js';

  const M = datos.M;
  const ci = $derived(cu.activeIdx());
  const c = $derived(ci >= 0 ? cu.courseStat(ci) : null);
  const e = $derived(ci >= 0 ? cu.resumeEl(ci) : null);
  const md = $derived(ci >= 0 && e ? moduloPendiente(ci, e) : null);
  const tt = $derived(cu.totals());
  const dd = $derived(cu.horasDesglose());
  const ws = $derived(se.weekStats());
  const eta = $derived(se.eta());
  const semana = $derived(semanaDelPlan());
  const otros = $derived(cu.routeMods().filter(i => i !== ci && cu.courseStat(i).started && !cu.courseStat(i).sup).slice(0, 2));

  const reajustar = () => {A.readjust(ci); say('Fechas reajustadas desde hoy. Sin culpa: el plan se adapta a ti.')};
</script>

<section class="band hola on-dark" aria-labelledby="hola-t">
  <FondoVivo red={false} />
  <div class="wrap grid">
    <div class="main">
      <p class="kicker">Hola de nuevo · Semana {semana} de tu plan</p>
      <h1 id="hola-t"><Palabras texto={c && c.started ? 'Sigue donde lo dejaste' : c ? 'Tu siguiente paso' : 'Ruta completada'} /></h1>
      {#if md && md.faltan > 0}
        <p class="sub">
          {#if md.pasada}
            La fecha sugerida para {nombreModulo(md.md, md.n)} era el {fechaCorta(md.fecha)}. Sin problema: <button type="button" class="lnk" onclick={reajustar}>reajusta tus fechas</button> y sigue a tu ritmo.
          {:else}
            Te {pl(md.faltan, 'queda', 'quedan')} {md.faltan} {pl(md.faltan, 'paso', 'pasos')} para cerrar {nombreModulo(md.md, md.n)} de {strip(M[ci].short)}{#if md.fecha}<span class="fs">, con fecha sugerida el {fechaCorta(md.fecha)}</span>{/if}.
          {/if}
        </p>
      {/if}

      {#if c && e}
        <article class="resume" aria-labelledby="res-t" use:brillo>
          <span class="ic" aria-hidden="true"><IconoElemento tipo={e.type} size={22} /></span>
          <div class="rb">
            <p class="meta">Curso {ci + 1} · {md?.md.final ? 'Evaluación final' : `Módulo ${md?.n}`} · {tipoDe(e)} · {e.min} min</p>
            <h2 id="res-t" class="rt">{e.title}</h2>
            <div class="rp"><Meter value={c.pct} label="Progreso del curso {ci + 1}" size="sm" /><span class="rpv"><b>{c.pct}&nbsp;%</b> de {strip(M[ci].short)}</span></div>
          </div>
          <div class="ra">
            <Button href={cu.resumeOf(ci)} aria-describedby="res-t">{c.started ? 'Reanudar' : 'Empezar el curso'}<span class="arr" aria-hidden="true">→</span></Button>
          </div>
        </article>
        {#if otros.length}
          <p class="otros">También en curso:
            {#each otros as i, k}{k ? ' · ' : ' '}<a href={cu.resumeOf(i)}>Curso {i + 1}, {strip(M[i].short)} ({cu.courseStat(i).pct}&nbsp;%)</a>{/each}
          </p>
        {/if}
      {:else}
        <article class="resume done" aria-labelledby="res-t">
          <div class="rb"><h2 id="res-t" class="rt">Has completado todos los cursos de tu ruta</h2><p class="meta">Tu documento de progreso lo recoge todo.</p></div>
          <div class="ra"><Button href="#expediente">Ver Mi progreso</Button></div>
        </article>
      {/if}
    </div>

    <aside class="side" aria-label="Tu avance">
      <div class="ring-row">
        <Ring value={tt.pct} size={112} stroke={9} label="Tu ruta, {cu.ROUTE().name}">{#snippet children()}<Isotipo size={30} />{/snippet}</Ring>
        <Stat value={tt.pct} unit="%" label="de tu ruta" sub={cu.ROUTE().name} size="lg" />
      </div>
      <dl class="tres">
        <div><dt class="sr">Cursos completados</dt><dd><Stat value="{tt.sup}/{tt.nmods}" label="cursos" /></dd></div>
        <div><dt class="sr">Horas cursadas</dt><dd><Stat value={Math.round(tt.cur)} unit="h" label="de {fmt(tt.H, 0)} h" sub="{fmt(Math.round(dd.propias), 0)} h propias · {fmt(Math.round(dd.gratis + dd.pago), 0)} h externas" /></dd></div>
        <div><dt class="sr">Racha</dt><dd><Stat value={ws.streak} label={pl(ws.streak, 'semana de racha', 'semanas de racha')} /></dd></div>
      </dl>
      <p class="eta">
        {#if eta.done}Has completado todo lo de tu ruta.{:else}A {cu.pace()}&nbsp;h por semana terminas hacia <b>{monthYear(eta.end)}</b>. <a href="#plan/calendario">Cambiar ritmo</a>{/if}
      </p>
    </aside>
  </div>
</section>

<style>
  .hola{background:var(--band);position:relative;overflow:hidden;--ink-2:#d5deea;color:var(--ink)}
  .grid{position:relative;display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:clamp(24px,4vw,64px);align-items:start}
  .kicker{color:#7fd8ff}
  h1{font-size:var(--fs-3xl);margin-top:8px;color:#fff}
  .sub{margin-top:10px;color:var(--muted);max-width:56ch}
  .lnk{all:unset;cursor:pointer;color:var(--link);text-decoration:underline;text-underline-offset:3px}
  .lnk:focus-visible{outline:3px solid var(--focus);outline-offset:2px;border-radius:2px}
  .resume{margin-top:var(--sp-5);display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:16px 20px;align-items:center;padding:clamp(16px,2.2vw,24px);
    position:relative;border-radius:var(--r-l);background:color-mix(in srgb,#0f1a2d 80%,transparent);border:1px solid color-mix(in srgb,#00D9FF 30%,rgba(255,255,255,.12));
    box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 0 0 4px color-mix(in srgb,#00D9FF 5%,transparent),0 24px 60px -28px color-mix(in srgb,#00D9FF 45%,transparent);
    overflow:hidden}
  /* primera pantalla: la tarjeta se pinta ya, sin moverse; solo una luz recorre su borde superior al llegar */
  .resume::after{content:"";position:absolute;left:0;top:0;width:45%;height:1px;background:linear-gradient(90deg,transparent,#00D9FF,transparent);pointer-events:none;animation:luz 2.4s var(--ease-out) .3s backwards;transform:translateX(60%)}
  @keyframes luz{from{transform:translateX(-100%)}}
  .resume.done{grid-template-columns:minmax(0,1fr) auto}
  .ic{display:grid;place-items:center;width:48px;height:48px;border-radius:var(--r-m);background:rgba(0,217,255,.12);color:#00D9FF;align-self:start}
  .meta{font:700 var(--fs-xs)/1.35 var(--font-text);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .rt{font-size:var(--fs-xl);line-height:var(--lh-snug);margin-top:6px;color:#fff;letter-spacing:-.01em}
  .rp{display:flex;align-items:center;gap:12px;margin-top:12px;max-width:340px}
  .rp :global(.meter){flex:1}
  .rpv{font-size:var(--fs-xs);color:var(--muted);white-space:nowrap}
  .rpv b{color:var(--ink);font-variant-numeric:tabular-nums}
  .arr{margin-left:6px;font-weight:700;transition:transform var(--t-fast) var(--ease)}
  .ra:hover .arr{transform:translateX(3px)}
  .otros{margin-top:12px;font-size:var(--fs-sm);color:var(--muted)}
  .side{border-left:1px solid var(--rule);padding-left:clamp(20px,3vw,40px);animation:sube var(--t-enter) var(--ease-rise) .3s backwards}
  .ring-row{display:flex;align-items:center;gap:20px}
  .ring-row :global(.stat .s){color:var(--muted)}
  .tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:var(--sp-5) 0 0;border-top:1px solid var(--rule)}
  .tres>div{padding:16px 12px 0 0}
  .tres>div+div{border-left:1px solid var(--rule);padding-left:16px}
  .tres dd{margin:0}
  .tres :global(.v){font-size:var(--fs-2xl)}
  .tres :global(.l){font-weight:500;color:var(--muted);font-size:var(--fs-xs)}
  .eta{margin-top:var(--sp-4);font-size:var(--fs-sm);color:var(--muted)}
  .eta b{color:var(--ink)}
  @keyframes sube{from{opacity:0;transform:translateY(var(--rise))}}
  @media (prefers-reduced-motion:reduce){.resume::after,.side{animation:none}}
  @media (max-width:1100px){
    .grid{grid-template-columns:1fr}
    .side{border-left:0;padding-left:0;border-top:1px solid var(--rule);padding-top:var(--sp-5);display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 32px;align-items:center}
    .side .tres{margin-top:0;border-top:0}
    .side .eta{grid-column:1/-1}
  }
  @media (max-width:700px){.side{display:block}.side .tres{margin-top:var(--sp-5);border-top:1px solid var(--rule)}}
  @media (max-width:560px){
    .resume{grid-template-columns:auto minmax(0,1fr)}
    .ra{grid-column:1/-1}
    .ra :global(.btn){width:100%}
    .hola{padding-top:20px}
    .ic{width:40px;height:40px}
    h1{margin-top:4px}
    .sub{font-size:var(--fs-sm);margin-top:6px}
    .resume{margin-top:14px;gap:12px 14px;padding:14px}
    .rt{font-size:var(--fs-lg);margin-top:4px}
    .rp{margin-top:8px}
  }
  @media (max-width:420px){.fs{display:none}}
  @media (prefers-reduced-motion:reduce){.resume{animation:none}}
  @media (forced-colors:active){.resume{border:1px solid CanvasText}}
</style>
