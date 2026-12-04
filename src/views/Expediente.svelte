<!-- Mi progreso (#expediente, #expediente/s-datos, v7: #expediente/certificados y #expediente/alfabetizacion). Sigue la maqueta de visual-02 (vista 2):
     cabecera compacta con 4 cifras (Stat), tabla de cursos (estado, Meter, %, nota provisional) y, al lado, los logros y el
     documento de progreso; «Tus datos» al final en una banda secundaria. Sin avance: estado vacío con «Empezar el curso N».
     Momentos de cierre: logro nuevo, curso completado y semana cumplida (revisarMomentos). -->
<script>
  import {cu, se, estado, esNuevo, g} from '../lib/store.svelte.js';
  import {longDate, parseD} from '../lib/fechas.js';
  import {pl, fmt} from '../lib/util.js';
  import Stat from '../components/ui/Stat.svelte';
  import Meter from '../components/ui/Meter.svelte';
  import Empty from '../components/ui/Empty.svelte';
  import Button from '../components/ui/Button.svelte';
  import TablaCursos from '../components/inicio/TablaCursos.svelte';
  import Logros from '../components/inicio/Logros.svelte';
  import Documento from '../components/inicio/Documento.svelte';
  import TusDatos from '../components/inicio/TusDatos.svelte';
  import Certificados from '../components/eval/Certificados.svelte';
  import Alfabetizacion from '../components/inicio/Alfabetizacion.svelte';
  import {revisarMomentos} from '../components/inicio/util.js';
  let {ruta} = $props();

  const tt = $derived(cu.totals());
  const ws = $derived(se.weekStats());
  const nuevo = $derived(esNuevo());
  const algo = $derived(cu.routeMods().some(i => cu.courseStat(i).started));
  const inicio = $derived(g('start'));
  const primero = $derived(cu.routeMods()[0] ?? 0);

  $effect(() => {
    estado.rev;
    if (nuevo) return;
    let t = setTimeout(() => {t = 0; revisarMomentos()}, 500);
    return () => {if (t) clearTimeout(t)};
  });
</script>

<section class="band cab" aria-labelledby="mp-t">
  <div class="wrap">
    <p class="kicker">{cu.ROUTE().name}{inicio ? ` · desde el ${longDate(parseD(inicio))}` : ''}</p>
    <h1 id="mp-t">Mi progreso</h1>
    <dl class="cifras">
      <div class="c1"><dt class="sr">Avance de tu ruta</dt><dd><Stat value={tt.pct} unit="%" label="de tu ruta" size="lg" /><Meter value={tt.pct} label="Avance de tu ruta" /></dd></div>
      <div><dt class="sr">Cursos completados</dt><dd><Stat value={tt.sup} unit="de {tt.nmods}" label={pl(tt.sup, 'curso completado', 'cursos completados')} size="lg" /></dd></div>
      <div><dt class="sr">Horas cursadas</dt><dd><Stat value={Math.round(tt.cur)} unit="h" label="de {fmt(tt.H, 0)} h de tu ruta" size="lg" /></dd></div>
      <div><dt class="sr">Constancia</dt><dd><Stat value={ws.total} label={pl(ws.total, 'semana cumplida', 'semanas cumplidas')} sub={`racha de ${ws.streak} · ${ws.joker ? 'comodín disponible' : 'comodín usado'}`} size="lg" /></dd></div>
    </dl>
  </div>
</section>

<section class="band cuerpo" aria-label="Cursos, logros y documento">
  <div class="wrap grid">
    <div class="izq">
      <div class="sec-h"><h2>Cursos</h2><p class="fine">Nota provisional: media ponderada de lo entregado. Lo no entregado no cuenta como cero.</p></div>
      {#if !algo}
        <Empty titulo="Aún no has empezado ningún curso">
          Cuando empieces, aquí verás cada curso con su estado, su avance y su nota provisional. Tu primer paso está a un clic.
          {#snippet action()}<Button href={cu.resumeOf(primero)}>Empezar el curso {primero + 1}</Button><Button variant="tertiary" href="#plan">Ver el programa</Button>{/snippet}
        </Empty>
      {:else}
        <TablaCursos />
      {/if}
    </div>
    <div class="der">
      <Logros />
      <Documento principal={algo} />
    </div>
  </div>
</section>

<Certificados />
<Alfabetizacion />
<TusDatos />

<style>
  .cab{padding-bottom:clamp(24px,3vw,40px)}
  h1{font-size:var(--fs-4xl);margin-top:8px}
  .cifras{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin:var(--sp-5) 0 0;border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1);overflow:hidden}
  .cifras>div{padding:clamp(16px,2vw,24px)}
  .cifras>div+div{border-left:1px solid var(--rule)}
  .cifras dd{margin:0;display:grid;gap:14px}
  .cifras :global(.l){font-weight:500}
  .cuerpo{border-top:1px solid var(--rule);padding-top:clamp(28px,4vw,56px)}
  .grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(300px,1fr);gap:clamp(20px,3vw,40px);align-items:start}
  .sec-h h2{font-size:var(--fs-2xl)}
  .sec-h .fine{max-width:40ch}
  .izq{display:grid;gap:var(--sp-4);align-content:start}
  .izq .sec-h{margin-bottom:0}
  .der{display:grid;gap:clamp(16px,2.4vw,24px)}
  @media (max-width:1024px){.grid{grid-template-columns:1fr}.der{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}}
  @media (max-width:820px){.cifras{grid-template-columns:repeat(2,minmax(0,1fr))}.cifras>div:nth-child(3){border-left:0}.cifras>div:nth-child(n+3){border-top:1px solid var(--rule)}}
  @media (max-width:700px){.der{grid-template-columns:1fr}}
  @media (max-width:380px){.cifras{grid-template-columns:1fr}.cifras>div+div{border-left:0;border-top:1px solid var(--rule)}}
  @media (forced-colors:active){.cifras{border:1px solid CanvasText}}
</style>
