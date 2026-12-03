<!-- Fondo vivo de las portadas navy (Inicio, Programa, curso y vistas de referencia). Decorativo (aria-hidden) y detrás del
     contenido: ponlo como PRIMER hijo de una sección con position:relative y overflow:hidden; el contenido que va después
     necesita position:relative para quedar encima.
     Capas: malla de luz azul y cian que deriva muy despacio · rejilla de puntos que sube (los datos suben: «todo sube») ·
     una red neuronal a la derecha por la que viajan pulsos de izquierda a derecha y de abajo arriba · el isotipo que sube
     al cargar con su estela (opcional).
     Solo transform y opacity; se pausa fuera de pantalla y con la pestaña oculta (use:enVista); con movimiento reducido
     queda quieto (un fondo estático con la misma luz). El contraste del texto se mide sobre el punto más claro de la malla.
     Posición del isotipo: variables --iso-top y --iso-right en la sección.
     Props: red (true), isotipo (false: la marca grande que sube), tono 'hero' (portadas) | 'compacto' (cabeceras bajas). -->
<script module>
  /* red de 4 capas (4-5-4-2 neuronas) dibujada a la derecha del lienzo 640×360; la salida está arriba: sube */
  const CAPAS = [[330, [70, 140, 210, 280]], [420, [50, 115, 180, 245, 310]], [510, [80, 150, 220, 290]], [600, [70, 150]]];
  const NODOS = CAPAS.flatMap(([x, ys], c) => ys.map((y, k) => ({x, y, c, k})));
  const ARISTAS = [];
  for (let c = 0; c < CAPAS.length - 1; c++) for (const a of NODOS.filter(n => n.c === c)) for (const b of NODOS.filter(n => n.c === c + 1)) ARISTAS.push([a, b]);
  /* tres recorridos de una pasada hacia delante; cada salto dura 1,1 s y empieza cuando acaba el anterior */
  const RECORRIDOS = [[3, 2, 1, 0], [1, 3, 2, 0], [0, 1, 3, 1]];
  const PULSOS = RECORRIDOS.flatMap((r, j) => r.slice(0, -1).map((k, c) => {
    const a = NODOS.find(n => n.c === c && n.k === k), b = NODOS.find(n => n.c === c + 1 && n.k === r[c + 1]);
    return {a, b, d: j * 2.2 + c * 1.1};
  }));
</script>

<script>
  import {onMount} from 'svelte';
  import {enVista} from './movimiento.js';
  import Isotipo from '../Isotipo.svelte';
  let {red = true, isotipo = false, tono = 'hero'} = $props();
  /* primero se pinta la luz quieta (barata); la red, los pulsos y la deriva llegan cuando el navegador está libre, después
     del primer pintado: así el fondo no compite con el texto de la portada (LCP) */
  let vivo = $state(false);
  onMount(() => {
    const ric = window.requestIdleCallback, id = ric ? ric(() => (vivo = true), {timeout: 1200}) : setTimeout(() => (vivo = true), 500);
    return () => (ric ? cancelIdleCallback(id) : clearTimeout(id));
  });
</script>

<div class="fv {tono}" class:vivo aria-hidden="true" use:enVista>
  {#if vivo}
    <div class="capas">
      <span class="m m1"></span><span class="m m2"></span><span class="m m3"></span>
      <span class="rej"></span>
      {#if red}
        <svg class="red" viewBox="0 0 640 360" preserveAspectRatio="xMaxYMid slice" focusable="false">
          <g class="ar">{#each ARISTAS as [a, b]}<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />{/each}</g>
          {#each PULSOS as p}<circle class="pulso" r="3" style="--x1:{p.a.x}px;--y1:{p.a.y}px;--x2:{p.b.x}px;--y2:{p.b.y}px;animation-delay:{p.d}s" />{/each}
          {#each NODOS as n, i}<circle class="nodo" class:sal={n.c === 3} cx={n.x} cy={n.y} r={n.c === 3 ? 6 : 4} style="animation-delay:{(i * 0.53) % 6.6}s" />{/each}
        </svg>
      {/if}
      {#if isotipo}<div class="iso"><span class="estela"></span><Isotipo size={200} /></div>{/if}
    </div>
  {/if}
</div>

<style>
  /* primer pintado: solo esta luz quieta (lo mismo que costaba la portada antes); las capas llegan después y se funden */
  .fv{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:0;contain:strict;
    background:radial-gradient(60% 90% at 100% 0%,color-mix(in srgb,#0066FF 30%,transparent),transparent 70%),radial-gradient(40% 60% at 0% 100%,color-mix(in srgb,#00D9FF 10%,transparent),transparent 70%)}
  .capas{position:absolute;inset:0;animation:aparece 1.4s var(--ease-out) backwards}
  .m{position:absolute;border-radius:50%}
  .m{will-change:transform;animation:deriva var(--t-ambient) ease-in-out infinite alternate}
  .m1{width:70%;height:150%;right:-18%;top:-70%;background:radial-gradient(closest-side,color-mix(in srgb,#0066FF 46%,transparent),transparent)}
  .m2{width:55%;height:120%;left:-20%;bottom:-75%;background:radial-gradient(closest-side,color-mix(in srgb,#00D9FF 16%,transparent),transparent)}
  .m2{animation-duration:calc(var(--t-ambient) * 1.3);animation-direction:alternate-reverse}
  .m3{width:40%;height:90%;right:18%;bottom:-60%;background:radial-gradient(closest-side,color-mix(in srgb,#00D9FF 14%,transparent),transparent)}
  .m3{animation-duration:calc(var(--t-ambient) * .8)}
  @keyframes deriva{
    0%{transform:translate3d(0,0,0) scale(1)}
    50%{transform:translate3d(-6%,8%,0) scale(1.08)}
    100%{transform:translate3d(4%,-4%,0) scale(.96)}
  }
  /* rejilla de puntos (22 px) que sube en bucle sin costura */
  .rej{position:absolute;inset:0 0 -22px 0;background:var(--grid);opacity:.9;
    -webkit-mask-image:linear-gradient(100deg,transparent 15%,#000 75%);mask-image:linear-gradient(100deg,transparent 15%,#000 75%)}
  .rej{animation:sube 5.5s linear infinite}
  @keyframes sube{to{transform:translate3d(0,-22px,0)}}
  .red{position:absolute;right:0;top:0;height:100%;width:min(100%,980px);opacity:.75;
    -webkit-mask-image:linear-gradient(90deg,transparent 34%,#000 70%);mask-image:linear-gradient(90deg,transparent 34%,#000 70%)}
  @keyframes aparece{from{opacity:0}}
  .ar line{stroke:#7fd8ff;stroke-opacity:.13;stroke-width:1}
  .nodo{fill:#0B1320;stroke:#00D9FF;stroke-width:1.5;opacity:.55;animation:latido 6.6s ease-in-out infinite}
  .nodo.sal{fill:#00D9FF;fill-opacity:.25}
  @keyframes latido{0%,100%{opacity:.45}45%{opacity:.45}55%{opacity:1}65%{opacity:.6}}
  .pulso{fill:#00D9FF;opacity:0;animation:viaje 6.6s var(--ease) infinite;filter:drop-shadow(0 0 4px #00D9FF)}
  @keyframes viaje{
    0%{transform:translate(var(--x1),var(--y1));opacity:0}
    3%{opacity:1}
    15%{opacity:1}
    17%{transform:translate(var(--x2),var(--y2));opacity:0}
    100%{transform:translate(var(--x2),var(--y2));opacity:0}
  }
  /* el isotipo sube una vez al cargar y deja una estela; luego respira muy despacio */
  /* posición ajustable desde la portada: --iso-top, --iso-right */
  .iso{position:absolute;right:var(--iso-right,clamp(16px,6vw,96px));top:var(--iso-top,calc(50% - 100px));opacity:.16;animation:iso-sube 1.6s var(--ease-rise) .15s both}
  .iso :global(svg){position:relative;animation:respira 9s ease-in-out 1.8s infinite alternate}
  .estela{position:absolute;left:50%;top:62%;width:3px;height:260px;margin-left:-1.5px;border-radius:3px;background:linear-gradient(#00D9FF,transparent);transform-origin:top;animation:estela 1.6s var(--ease-out) .15s both}
  @keyframes iso-sube{from{opacity:0;transform:translate3d(0,120px,0)}}
  @keyframes estela{0%{transform:scaleY(0);opacity:0}30%{opacity:1}100%{transform:scaleY(1);opacity:.5}}
  @keyframes respira{to{transform:translate3d(0,-10px,0)}}
  .compacto .m1{height:220%;top:-120%}
  .compacto .red{opacity:.55}
  .compacto .iso{display:none}
  /* pausado fuera de pantalla o con la pestaña oculta */
  .fv:global([data-pausa]) :global(*){animation-play-state:paused!important}
  /* en móvil el texto ocupa todo el ancho: sin red y con la luz más baja (contraste AA en cualquier instante) */
  @media (max-width:820px){.red{display:none}.m1{opacity:.6}.m3{opacity:.5}.iso{opacity:.08;right:-40px;top:calc(50% - 100px)}}
  @media (prefers-reduced-motion:reduce){.fv *,.fv :global(*){animation:none!important}.pulso{display:none}.iso{opacity:.16}}
  @media (max-width:820px) and (prefers-reduced-motion:reduce){.iso{opacity:.08}}
  @media (forced-colors:active){.fv{display:none}}
  @media print{.fv{display:none}}
</style>
