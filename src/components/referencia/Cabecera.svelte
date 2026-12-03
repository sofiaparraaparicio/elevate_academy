<!-- Cabecera de las vistas de referencia (Estado de la IA, Laboratorio, laboratorio a pantalla completa, Glosario, Biblioteca
     y Accesibilidad). Banda navy compacta: miga o antetítulo, el único h1, una línea de entrada y, si se pasa, una ilustración
     propia a la derecha (se oculta en móvil) y contenido extra debajo (el buscador del glosario, cifras…).
     Movimiento: fondo vivo (FondoVivo, compacto en las de herramienta), titular palabra a palabra y la ilustración que sube
     y flota despacio.
     Props: kicker (snippet o texto: miga o antetítulo), titulo (texto del h1), lead (texto), size 'tool' (≈160 px, vistas de
            herramienta) | 'lesson' (lección, con ilustración), ilus (snippet: SVG decorativo), children (debajo del lead), id. -->
<script>
  import FondoVivo from '../ui/FondoVivo.svelte';
  import Palabras from '../ui/Palabras.svelte';
  let {kicker = undefined, titulo, lead = '', size = 'tool', ilus = undefined, children = undefined, id = undefined} = $props();
</script>

<section class="band cab {size} on-dark" {id}>
  <FondoVivo tono={size === 'lesson' ? 'hero' : 'compacto'} red={!ilus} />
  <div class="wrap in" class:con-ilus={!!ilus}>
    <div class="txt">
      {#if kicker}<div class="kick">{#if typeof kicker === 'string'}{kicker}{:else}{@render kicker()}{/if}</div>{/if}
      <h1><Palabras texto={titulo} /></h1>
      {#if lead}<p class="ld">{lead}</p>{/if}
      {#if children}<div class="extra">{@render children()}</div>{/if}
    </div>
    {#if ilus}<div class="ilu" aria-hidden="true">{@render ilus()}</div>{/if}
  </div>
</section>

<style>
  .cab{position:relative;overflow:hidden;background:var(--band);
    color:var(--ink);border-bottom:1px solid color-mix(in srgb,#00D9FF 22%,transparent)}
  .tool{padding-block:clamp(24px,3.4vw,40px)}
  .lesson{padding-block:clamp(32px,5vw,64px)}
  .in{position:relative;display:grid;gap:var(--sp-5);align-items:center}
  .in.con-ilus{grid-template-columns:minmax(0,1fr) minmax(0,auto)}
  .kick{font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:#7fd8ff;margin-bottom:var(--sp-2)}
  .kick :global(a){color:#7fd8ff;text-underline-offset:3px}
  .kick :global(a:hover){color:#fff}
  h1{color:#fff;max-width:22ch}
  .tool h1{font-size:clamp(1.875rem,1.4rem + 2vw,2.625rem)}
  .lesson h1{font-size:clamp(1.875rem,1.25rem + 2.6vw,3rem);max-width:24ch}
  .ld{margin-top:var(--sp-3);color:#c7d2e2;font-size:var(--fs-lg);max-width:62ch;line-height:1.55}
  .tool .ld{font-size:var(--fs-md)}
  .extra{margin-top:var(--sp-5)}
  .ilu{width:clamp(180px,24vw,300px);justify-self:end;animation:ilu-sube 1.1s var(--ease-rise) .2s backwards}
  .ilu :global(svg){animation:flota 8s ease-in-out 1.4s infinite alternate}
  @keyframes ilu-sube{from{opacity:0;transform:translate3d(0,40px,0) scale(.96)}}
  @keyframes flota{to{transform:translate3d(0,-8px,0)}}
  @media (prefers-reduced-motion:reduce){.ilu,.ilu :global(svg){animation:none}}
  .ilu :global(svg){display:block;width:100%;height:auto;overflow:visible}
  @media (max-width:760px){.in.con-ilus{grid-template-columns:minmax(0,1fr)}.ilu{display:none}}
  @media (forced-colors:active){.cab{border-bottom:1px solid CanvasText}h1,.ld,.kick{color:CanvasText}}
</style>
