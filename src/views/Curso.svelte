<!-- Página del curso (#modulo-N y #modulo-N/calificaciones|notas|recursos): cabecera compacta con el progreso y una sola acción,
     pestañas con pista de desplazamiento en móvil y, en Información, el temario en la primera pantalla. -->
<script>
  import {untrack} from 'svelte';
  import {datos, cu, celebrar} from '../lib/store.svelte.js';
  import {setTab} from '../lib/router.svelte.js';
  import {etype} from '../lib/curso.js';
  import {dur, pctS} from '../lib/util.js';
  import Tabs from '../components/ui/Tabs.svelte';
  import Meter from '../components/ui/Meter.svelte';
  import Button from '../components/ui/Button.svelte';
  import Badge from '../components/ui/Badge.svelte';
  import Info from '../components/curso/Info.svelte';
  import Calificaciones from '../components/curso/Calificaciones.svelte';
  import Notas from '../components/curso/Notas.svelte';
  import Recursos from '../components/curso/Recursos.svelte';
  import Icono from '../components/curso/Icono.svelte';
  import {hS, nMods, calificadosTxt} from '../components/curso/util.js';
  import FondoVivo from '../components/ui/FondoVivo.svelte';
  import Palabras from '../components/ui/Palabras.svelte';
  import {contar} from '../components/ui/movimiento.js';
  let {ruta} = $props();

  const mi = $derived(ruta.mi);
  const m = $derived(datos.M[mi]);
  const c = $derived(cu.courseStat(mi));
  const sig = $derived(cu.resumeEl(mi));
  const N = datos.M.length;
  const TABS = [{id: 'info', label: 'Información'}, {id: 'calificaciones', label: 'Calificaciones'}, {id: 'notas', label: 'Notas'}, {id: 'recursos', label: 'Recursos'}];

  let tab = $state(untrack(() => ruta.tab || 'info'));
  /* si la ruta cambia de pestaña desde fuera (un enlace a #modulo-N/recursos), la sigue */
  $effect(() => {const t = ruta.tab || 'info'; untrack(() => {if (t !== tab) tab = t})});
  /* Cambia la URL sin entrada nueva en el historial (setTab del router: no vuelve a montar la vista). */
  const cambia = id => setTab(id);

  const accion = $derived(c.sup ? 'Repasar el curso' : c.started ? 'Reanudar' : 'Empezar el curso');
  const accionHref = $derived(c.sup ? `#modulo-${mi + 1}` : cu.resumeOf(mi));

  /* momento de cierre: el curso se completa mientras estás aquí (p. ej. al marcar el último recurso del proyecto) */
  let antes = untrack(() => cu.courseStat(ruta.mi).sup);
  $effect(() => {
    const ahora = c.sup;
    if (ahora && !antes) celebrar('curso:' + m.id, {titulo: `Curso ${mi + 1} completado`, cifra: c.grade != null ? pctS(c.grade) : '100 %', frase: `${m.short}: todo lo calificado, aprobado. PROGRESS IS BUILT.`, href: mi < N - 1 ? `#modulo-${mi + 2}` : '#expediente'});
    antes = ahora;
  });
</script>

<section class="band on-dark cab" class:ok={c.sup}>
  <FondoVivo tono="compacto" red={false} />
  <div class="wrap in">
    <nav class="miga" aria-label="Miga de pan"><a href="#plan">Programa</a><span aria-hidden="true">›</span><span>Curso {mi + 1} de {N}</span></nav>
    <div class="g">
      <div class="t">
        <p class="kicker">Curso {mi + 1} · {c.st.nivel} · unas {hS(cu.horasCurso(mi))} · {nMods(mi)} módulos</p>
        <h1>{#if /[<&]/.test(m.title)}{@html m.title}{:else}<Palabras texto={m.title} />{/if}</h1>
        <p class="lead2">{@html m.lead}</p>
      </div>
      <div class="p">
        {#if c.inR}
          <div class="pr">
            <Meter value={c.pct} label="Progreso del curso" size="md" />
            <span class="pct" use:contar={c.pct}>{c.pct} %</span>
          </div>
          <p class="est">
            {#if c.sup}<Badge tone="ok">Curso completado</Badge>{:else}{calificadosTxt(c)}{/if}
            {#if c.grade != null}<span class="sep" aria-hidden="true">·</span><span class="nota">{c.gradeProvisional ? 'Nota provisional' : 'Nota'}: <b>{pctS(c.grade)}</b></span>{/if}
          </p>
        {:else}
          <p class="est">Fuera de tu ruta · optativo. <a href="#plan/rutas">Cambiar de ruta</a></p>
        {/if}
        <div class="acc">
          <Button href={accionHref}>{accion}</Button>
          {#if sig && !c.sup}
            <a class="sig" href={cu.elLink(mi, sig)}><Icono e={sig} size={18} /><span><span class="sr">{c.started ? 'Te toca' : 'Primero'}: </span>{sig.title} <span class="sm">· {etype(sig)} · {dur(sig.min)}</span></span></a>
          {/if}
        </div>
      </div>
    </div>
  </div>
</section>

<div class="band tabs-b">
  <div class="wrap">
    <Tabs tabs={TABS} bind:selected={tab} label="Apartados del curso" idPrefix="ct" sticky onchange={cambia}>
      {#snippet children(id)}
        {#if id === 'info'}<Info {mi} />
        {:else if id === 'calificaciones'}<Calificaciones {mi} />
        {:else if id === 'notas'}<Notas {mi} />
        {:else}<Recursos {mi} anchor={ruta.anchor} />{/if}
      {/snippet}
    </Tabs>
  </div>
</div>

<nav class="band alt pager" aria-label="Curso anterior y siguiente">
  <div class="wrap pg">
    {#if mi > 0}<a href="#modulo-{mi}"><span>Curso anterior</span><b>{mi}. {datos.M[mi - 1].short}</b></a>{:else}<span></span>{/if}
    {#if mi < N - 1}<a class="nx" href="#modulo-{mi + 2}"><span>Curso siguiente</span><b>{mi + 2}. {datos.M[mi + 1].short}</b></a>
    {:else}<a class="nx" href="#expediente"><span>Al terminar</span><b>Mi progreso</b></a>{/if}
  </div>
</nav>

<style>
  .cab{background:var(--band);border-bottom:1px solid color-mix(in srgb,#00D9FF 18%,transparent);color:#fff;padding-block:clamp(20px,3vw,36px) clamp(20px,3vw,32px);position:relative;overflow:hidden}
  .cab::after{content:"";position:absolute;inset:auto 0 0 0;height:3px;background:var(--grad);transform-origin:left;animation:traza 1.4s var(--ease-rise) .2s backwards}
  @keyframes traza{from{transform:scaleX(0)}}
  @media (prefers-reduced-motion:reduce){.cab::after{animation:none}}
  .in{position:relative}
  .miga{display:flex;flex-wrap:wrap;gap:6px;font-size:var(--fs-xs);color:var(--muted)}
  .miga a{color:#fff}
  .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,380px);gap:var(--sp-4) var(--sp-7);align-items:end;margin-top:var(--sp-3)}
  .kicker{color:var(--cyan)}
  h1{color:#fff;margin-top:6px;font-size:clamp(1.75rem,1.2rem + 2.4vw,2.75rem)}
  .lead2{margin-top:8px;color:#cbd5e1;max-width:62ch}
  .pr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px}
  .pct{font-weight:700;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}
  .est{margin-top:6px;font-size:var(--fs-sm);color:#dbe4f0;display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center}
  .est b{color:#fff}
  @media (max-width:520px){.sep{display:none}.est{flex-direction:column;align-items:flex-start}}
  .tabs-b :global([role=tab]){padding-inline:14px}
  @media (max-width:440px){.tabs-b :global([role=tab]){padding-inline:10px;font-size:var(--fs-xs)}}
  .acc{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px;margin-top:var(--sp-4)}
  .sig{display:flex;align-items:flex-start;gap:8px;max-width:100%;font-size:var(--fs-sm);color:#fff;text-decoration:none;line-height:1.35}
  .sig:hover span{text-decoration:underline}
  .sig :global(.ico){margin-top:1px;color:var(--cyan)}
  .sm{color:var(--muted)}
  .tabs-b{padding-top:var(--sp-2)}
  .pg{display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4)}
  .pg a{display:flex;flex-direction:column;gap:2px;padding:var(--sp-4);border-radius:var(--r-l);border:1px solid var(--rule);background:var(--card);text-decoration:none;color:var(--ink)}
  .pg a:hover{border-color:var(--rule-strong);box-shadow:var(--elev-1)}
  .pg span{font-size:var(--fs-xs);color:var(--muted)}
  .pg .nx{text-align:right}
  .pager{padding-block:var(--sp-6)}
  @media (max-width:900px){.g{grid-template-columns:1fr;align-items:start}.lead2{display:none}}
  @media (max-width:520px){.pg{grid-template-columns:1fr}.pg .nx{text-align:left}}
</style>
