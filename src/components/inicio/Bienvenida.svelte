<!-- Inicio para quien empieza: tres pantallas como máximo.
     1) Propuesta de valor y un único primer paso (el primario «Empezar por el curso N»).
     2) Cómo funciona: los 8 cursos como recorrido (sin tarjetas: el listado está en Programa) y el método DECIDIR → CUMPLIR → REVISAR → REPETIR.
     3) Elige tu ruta (id="ruta"): cuatro rutas con tres datos grandes cada una. Elegir no cuenta como avance. -->
<script>
  import {cu, A, datos, say, elegirRuta, textos, cargarTextos} from '../../lib/store.svelte.js';
  import {pl, strip, fmt} from '../../lib/util.js';
  import Button from '../ui/Button.svelte';
  import Isotipo from '../Isotipo.svelte';
  import IconoElemento from './IconoElemento.svelte';
  import {tipoDe} from './util.js';
  import {cuenta} from '../../lib/cuenta.svelte.js';
  import FondoVivo from '../ui/FondoVivo.svelte';
  import Palabras from '../ui/Palabras.svelte';
  import {revelar, contar, brillo} from '../ui/movimiento.js';

  const M = datos.M;
  const ruta = $derived(cu.ROUTE());
  const primero = $derived(cu.routeMods()[0] ?? 0);
  const e0 = $derived(cu.courseStat(primero).next);
  const h0 = $derived(Math.round(cu.horasCurso(primero)));
  const enRuta = $derived(new Set(cu.routeMods()));
  const labs = Object.keys(datos.LABINFO).length;
  const gratis = $derived(cu.GRATIS());
  const rutas = $derived(datos.ROUTES.map(r => {const d = cu.horasDesglose(r), p0 = cu.horasDesglose(r, false); return {r, h: Math.round(d.total), sem: Math.ceil(d.total / cu.pace()), cursos: cu.routeModsOf(r).length, propias: Math.round(d.propias), ext: Math.round(d.gratis + d.pago), pago: Math.round(d.pago), pago0: Math.round(p0.pago)}}));
  const dd = $derived(cu.horasDesglose());
  const eur = c => c && c.max ? (c.min === c.max ? `${c.min}\u00a0€` : `${c.min}–${c.max}\u00a0€`) : '0\u00a0€';
  const hito = $derived(Math.max(1, Math.round(cu.horasCurso(primero) / cu.pace())));

  const METODO = [
    ['Decidir', 'El lunes eliges el nivel de tu semana: Completo, Medio o Mínimo. Una semana difícil también cuenta.'],
    ['Cumplir', 'Inicio te dice los tres próximos pasos. Avanzas a tu ritmo, con fechas sugeridas que puedes reajustar.'],
    ['Revisar', 'El domingo cierras la semana en dos minutos: qué has hecho, qué te ha costado y qué ajustas.'],
    ['Repetir', 'Repasos de memoria a los 2 días, a la semana y al mes de cada examen final. Así se queda.']
  ];
  const elegir = r => elegirRuta(r.id);
  /* textos de las rutas (promesa, coste aparte): bajo demanda, cuando el navegador está libre (no compiten con el LCP) */
  $effect(() => {const idle = window.requestIdleCallback || (f => setTimeout(f, 1500)); const id = idle(() => cargarTextos()); return () => (window.cancelIdleCallback || clearTimeout)(id)});
</script>

<section class="band hero on-dark" aria-labelledby="bv-t">
  <FondoVivo isotipo />
  <div class="wrap grid">
    <div>
      <p class="kicker">Elevate Academy · Te damos la bienvenida</p>
      <h1 id="bv-t"><Palabras texto="Programa de Inteligencia Artificial y Machine Learning" /></h1>
      <p class="lead">{textos.cargados && ruta.id !== 'completo' && ruta.promesa ? ruta.promesa : 'Ocho cursos para pasar de cero a construir, evaluar y desplegar sistemas de IA. Lecturas, cuadernos, laboratorios, cuestionarios y un proyecto por curso, a tu ritmo y sin culpa.'} Primer hito: el curso {primero + 1} en unas {hito} {hito === 1 ? 'semana' : 'semanas'}.</p>
      <div class="act">
        <Button href={e0 ? cu.elLink(primero, e0) : `#modulo-${primero + 1}`}>Empezar por el curso {primero + 1} · {h0}&nbsp;h<span class="arr" aria-hidden="true">→</span></Button>
        <a class="sec" href="#inicio/ruta">¿Ya sabes algo? Elige tu ruta</a>
      </div>
      <p class="fine nota">Tu avance se guarda en este navegador. No necesitas registrarte para empezar. <a href="#incluye">Qué incluye y qué cuesta</a>.</p>
      {#if cuenta.disponible && !cuenta.sesion && !cuenta.comprobando}<p class="fine nota cta-cuenta"><a href="#cuenta/crear">Crea una cuenta</a> para que tu avance te siga en cualquier dispositivo.</p>{/if}
    </div>
    <aside class="paso ea-sube" aria-labelledby="pp-t">
      <p class="kicker">Tu primer paso</p>
      {#if e0}
        <div class="pp">
          <span class="ic" aria-hidden="true"><IconoElemento tipo={e0.type} size={22} /></span>
          <div><h2 id="pp-t" class="ppt">{e0.title}</h2><p class="ppm">Curso {primero + 1}, {strip(M[primero].short)} · {tipoDe(e0)} · {e0.min} min</p></div>
        </div>
      {:else}<h2 id="pp-t" class="ppt">Curso {primero + 1}: {strip(M[primero].short)}</h2>{/if}
      <dl class="datos">
        <div><dt>cursos</dt><dd><span use:contar>{M.length}</span></dd></div>
        <div><dt>propias en tu ruta</dt><dd><span use:contar={dd.propias}>{fmt(Math.round(dd.propias), 0)}</span><small>&nbsp;h</small></dd></div>
        <div><dt>de recursos externos</dt><dd><span use:contar={dd.gratis + dd.pago}>{fmt(Math.round(dd.gratis + dd.pago), 0)}</span><small>&nbsp;h</small></dd></div>
      </dl>
    </aside>
  </div>
</section>

<section class="band como" aria-labelledby="como-t">
  <div class="wrap">
    <div class="sec-h"><h2 id="como-t">Cómo funciona</h2><a href="#plan">Ver el programa completo</a></div>
    <h3 class="kick">Ocho cursos, de cero a producción</h3>
    <ol class="camino" use:revelar={{hijos: ':scope > li'}}>
      {#each M as m, i (m.id)}
        <li class:fuera={!enRuta.has(i)}><span class="n" aria-hidden="true">{i + 1}</span><span class="t"><span class="sr">Curso {i + 1}: </span>{strip(m.short)}</span><span class="hh">{Math.round(cu.horasCurso(i))}&nbsp;h{enRuta.has(i) ? '' : ' · fuera de tu ruta'}</span></li>
      {/each}
    </ol>
    <h3 class="kick mt">Tu semana, con el método ELEVATE</h3>
    <ol class="metodo" use:revelar={{hijos: ':scope > li'}}>
      {#each METODO as [t, d], i (t)}
        <li><span class="mn" aria-hidden="true">{i + 1}</span><b>{t.toUpperCase()}</b><span>{d}</span></li>
      {/each}
    </ol>
  </div>
</section>

<section class="band alt" id="ruta" aria-labelledby="ruta-t">
  <div class="wrap">
    <div class="sec-h"><h2 id="ruta-t">Elige tu ruta</h2><p class="fine">Semanas a tu ritmo de {cu.pace()}&nbsp;h por semana. Puedes cambiar de ruta cuando quieras en Programa: no borra nada.</p></div>
    <div class="rutas" role="group" aria-labelledby="ruta-t" use:revelar={{hijos: ':scope > .rt'}}>
      {#each rutas as x (x.r.id)}
        <button type="button" class="rt" class:ea-destacada={ruta.id === x.r.id} aria-pressed={ruta.id === x.r.id} onclick={() => elegir(x.r)} use:brillo>
          <span class="rn">{x.r.name}{#if ruta.id === x.r.id}<span class="sel" aria-hidden="true">Tu ruta</span>{/if}</span>
          <span class="rw">{x.r.who}</span>
          <span class="rd">
            <span><b>{fmt(x.h, 0)}<small>&nbsp;h</small></b>en total</span>
            <span><b>{x.sem}</b>{pl(x.sem, 'semana', 'semanas')}</span>
            <span><b>{x.cursos}</b>{pl(x.cursos, 'curso', 'cursos')}</span>
          </span>
          <span class="fine rp">{x.propias}&nbsp;h de Elevate Academy y {x.ext}&nbsp;h de recursos externos.</span>
          {#if x.pago}<span class="fine rp">{x.pago}&nbsp;h de cursos externos de pago {textos.cargados ? `(aparte: ${eur(x.r.costeEuros)})` : ''}, o 0&nbsp;€ con «Solo recursos gratuitos»</span>{:else if x.pago0}<span class="fine rp">Sin costes aparte con «Solo recursos gratuitos» (si no: {x.pago0}&nbsp;h de pago{textos.cargados ? `, ${eur(x.r.costeEuros)}` : ''})</span>{/if}
        </button>
      {/each}
    </div>
    <label class="gratis ck ea-check">
      <input type="checkbox" checked={gratis} onchange={e => {A.setGratis(e.currentTarget.checked); say(e.currentTarget.checked ? 'Solo recursos gratuitos: los cursos de pago se cambian por alternativas gratuitas.' : 'Incluyes los cursos externos de pago de tu ruta.')}} />
      <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      <span><b>Solo recursos gratuitos</b>: cambia los cursos externos de pago por alternativas gratuitas. No pierdes nada del temario de Elevate Academy. <a href="#incluye">Qué incluye</a></span>
    </label>
    <div class="fin">
      <Isotipo size={28} />
      <p>Con <b>{ruta.name}</b> empiezas por el curso {primero + 1}, {strip(M[primero].short)}: unas {h0}&nbsp;h.</p>
      <Button variant="secondary" href={e0 ? cu.elLink(primero, e0) : `#modulo-${primero + 1}`}>Empezar el curso {primero + 1}</Button>
    </div>
  </div>
</section>

<style>
  .gratis{display:flex;gap:10px;align-items:flex-start;margin-top:var(--sp-5);max-width:72ch;cursor:pointer}
  .gratis input{flex:none;width:20px;height:20px;margin-top:2px;accent-color:var(--ok)}
  .hero{background:var(--band);position:relative;overflow:hidden;--ink-2:#d5deea;--iso-top:clamp(12px,3vw,40px);--iso-right:clamp(24px,9vw,170px)}
  .grid{position:relative;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:clamp(24px,5vw,72px);align-items:center}
  .kicker{color:#7fd8ff}
  h1{color:#fff;margin-top:10px;max-width:18ch}
  .lead{color:var(--muted);margin-top:16px}
  .act{display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;margin-top:var(--sp-6)}
  .arr{margin-left:6px}
  .sec{font-weight:700;color:var(--link);min-height:44px;display:inline-flex;align-items:center}
  .nota{margin-top:var(--sp-4)}
  .paso{--rv-i:4;position:relative;padding:clamp(18px,2.4vw,28px);border-radius:var(--r-l);background:color-mix(in srgb,#0f1a2d 80%,transparent);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 24px 60px -30px rgba(0,0,0,.8)}
  .paso::before{content:"";position:absolute;inset:-1px;border-radius:inherit;padding:1px;background:linear-gradient(160deg,color-mix(in srgb,#00D9FF 60%,transparent),transparent 40%,transparent 70%,color-mix(in srgb,#0066FF 50%,transparent));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
  .pp{display:flex;gap:14px;align-items:flex-start;margin-top:12px}
  .ic{display:grid;place-items:center;width:44px;height:44px;flex:none;border-radius:var(--r-m);background:rgba(0,217,255,.12);color:#00D9FF}
  .ppt{font-size:var(--fs-lg);line-height:var(--lh-snug);color:#fff;letter-spacing:-.01em}
  .ppm{font-size:var(--fs-xs);color:var(--muted);margin-top:4px}
  .datos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:var(--sp-5) 0 0;border-top:1px solid var(--rule)}
  .datos div{padding-top:14px;display:flex;flex-direction:column-reverse}
  .datos div+div{border-left:1px solid var(--rule);padding-left:14px}
  .datos dt{font-size:var(--fs-xs);color:var(--muted)}
  .datos dd{margin:0;font:700 var(--fs-2xl)/1 var(--font-disp);color:#fff;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
  .datos small{font-size:.55em;color:var(--muted)}
  .kick{font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 14px}
  .mt{margin-top:var(--sp-7)}
  .camino{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px;counter-reset:c}
  .camino li{position:relative;display:grid;gap:4px;padding:14px 12px 12px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule)}
  .camino li::after{content:"";position:absolute;top:28px;right:-9px;width:10px;height:2px;background:var(--rule-strong)}
  .camino li:last-child::after{display:none}
  .camino .n{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--card);border:1.5px solid var(--accent-fill);color:var(--link);font:700 var(--fs-sm)/1 var(--font-disp)}
  .camino li:first-child .n{background:var(--accent-fill);color:var(--on-accent)}
  .camino .t{hyphens:auto;overflow-wrap:anywhere;font-weight:700;font-size:var(--fs-sm);line-height:1.3;margin-top:6px}
  .camino .hh{font-size:var(--fs-xs);color:var(--muted)}
  .camino .fuera{opacity:.62}
  .metodo{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,2vw,20px)}
  .metodo li{display:grid;gap:6px;align-content:start;padding:20px;border-radius:var(--r-l);background:var(--card);border:1px solid var(--rule);box-shadow:var(--elev-1);position:relative}
  .metodo li+li::before{content:"→";position:absolute;left:calc(-1 * clamp(12px,2vw,20px));top:22px;width:clamp(12px,2vw,20px);text-align:center;color:var(--line)}
  .mn{font:700 var(--fs-xs)/1 var(--font-mono);color:var(--muted)}
  .metodo b{font:700 var(--fs-lg)/1.2 var(--font-disp);letter-spacing:.04em;background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
  .metodo span:last-child{font-size:var(--fs-sm);color:var(--ink-2)}
  .rutas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:clamp(12px,2vw,20px)}
  .rt{position:relative;display:flex;flex-direction:column;gap:10px;text-align:left;padding:20px;border-radius:var(--r-l);background:var(--card);border:1.5px solid var(--rule);box-shadow:var(--elev-1);font-weight:400;white-space:normal;transition:border-color var(--t-fast),box-shadow var(--t-med) var(--ease),transform var(--t-med) var(--ease)}
  .rt:hover{border-color:var(--rule-strong);box-shadow:var(--elev-2);transform:translateY(-3px)}
  .rt:active{transform:translateY(-1px) scale(.99)}
  .rt[aria-pressed=true].ea-destacada{box-shadow:var(--glow)}
  .rt[aria-pressed=true]{border:2px solid var(--sel);background:var(--sel-bg)}
  .rn{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;font:700 var(--fs-lg)/1.25 var(--font-disp);color:var(--ink)}
  .sel{font:700 var(--fs-xs)/1 var(--font-text);color:var(--on-accent);background:var(--sel);padding:4px 8px;border-radius:var(--r-pill)}
  .rw{font-size:var(--fs-sm);color:var(--ink-2)}
  .rd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding-top:12px;border-top:1px solid var(--rule);margin-top:auto}
  .rd>span{display:grid;font-size:var(--fs-xs);color:var(--muted);line-height:1.3}
  .rd b{font:700 var(--fs-xl)/1.1 var(--font-disp);color:var(--ink);font-variant-numeric:tabular-nums}
  .rd small{font-size:.6em;color:var(--ink-2)}
  .fin{display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px;margin-top:var(--sp-6);padding-top:var(--sp-5);border-top:1px solid var(--rule)}
  .fin p{flex:1 1 280px}
  @media (max-width:1100px){.camino{grid-template-columns:repeat(4,minmax(0,1fr))}.camino li:nth-child(4)::after{display:none}.rutas{grid-template-columns:repeat(2,minmax(0,1fr))}.metodo{grid-template-columns:repeat(2,minmax(0,1fr))}.metodo li:nth-child(3)::before{display:none}}
  @media (max-width:820px){.grid{grid-template-columns:1fr}}
  @media (max-width:560px){
    .camino{grid-template-columns:repeat(2,minmax(0,1fr))}.camino li::after{display:none}
    .metodo,.rutas{grid-template-columns:1fr}.metodo li::before{display:none!important}
    .act :global(.btn){width:100%;white-space:normal;text-align:center}
  }
  @media (forced-colors:active){.paso,.camino li,.metodo li{border:1px solid CanvasText}.metodo b{color:CanvasText;background:none}.rt[aria-pressed=true]{outline:3px solid Highlight}}
</style>
