<!-- Momento de cierre: al aprobar un cuestionario, completar un módulo o un curso, cumplir la semana o ganar un logro.
     Isotipo, una cifra, una frase en la voz de ELEVATE y una sola acción «Seguir». Sin confeti y sin culpa.
     Es un diálogo modal (role=dialog) que se anuncia al abrirse y enfoca «Seguir»; con movimiento reducido no se anima.
     Animación de marca: el isotipo sube dejando una estela cian, dos ondas se abren detrás, la cifra se construye desde 0
     y la firma «PROGRESS IS BUILT.» se escribe letra a letra (1,4 s en total, una sola vez, sin parpadeos).
     Normalmente no se usa directamente: llama a celebrar(id, {titulo, cifra, frase, href}) de store.svelte.js y lo pinta App.
     Props: open (bindable), titulo, cifra (texto corto: «5 de 5», «100 %»), frase, accion ('Seguir'), href (adónde lleva «Seguir»; si no, solo cierra), onclose. -->
<script>
  import Isotipo from '../Isotipo.svelte';
  import {contar} from './movimiento.js';
  const FIRMA = 'PROGRESS IS BUILT.';
  let {open = $bindable(false), titulo, cifra = '', frase = '', accion = 'Seguir', href = undefined, onclose = undefined} = $props();
  let dlg = $state(), btn = $state();
  const uid = $props.id();
  const tid = 'cl-t-' + uid, did = 'cl-d-' + uid;
  $effect(() => {if (!dlg) return; if (open && !dlg.open) {dlg.showModal(); queueMicrotask(() => btn?.focus())} else if (!open && dlg.open) dlg.close()});
  const done = () => {open = false};
</script>

<dialog bind:this={dlg} class="closure" aria-labelledby={tid} aria-describedby={did} onclose={() => {open = false; onclose?.()}}>
  <div class="card">
    <div class="mark" aria-hidden="true"><span class="halo"></span><span class="onda"></span><span class="onda o2"></span><span class="estela"></span><Isotipo size={56} /></div>
    {#if cifra}{#key open}<p class="cifra"><span use:contar>{cifra}</span></p>{/key}{/if}
    <h2 id={tid}>{titulo}</h2>
    <p id={did} class="frase">{frase}</p>
    <p class="sig" lang="en" aria-hidden="true">{#each FIRMA as ch, i}<span style="animation-delay:{600 + i * 28}ms">{ch}</span>{/each}</p>
    {#if href}<a bind:this={btn} class="go" {href} onclick={done}>{accion}</a>{:else}<button bind:this={btn} type="button" class="go" onclick={done}>{accion}</button>{/if}
  </div>
</dialog>

<style>
  dialog{border:0;padding:0;background:transparent;max-width:min(440px,92vw);color:var(--ink)}
  dialog::backdrop{background:radial-gradient(600px 400px at 50% 40%,color-mix(in srgb,#0066FF 22%,transparent),rgba(3,7,14,.62));backdrop-filter:blur(3px)}
  .card{display:grid;justify-items:center;text-align:center;gap:10px;padding:36px 28px 28px;border-radius:var(--r-xl);background:var(--card);border:1px solid var(--rule);box-shadow:var(--elev-3);position:relative;overflow:hidden}
  .card::before{content:"";position:absolute;inset:0 0 auto;height:4px;background:var(--grad)}
  .mark{position:relative;display:grid;place-items:center;width:96px;height:96px;margin-bottom:4px}
  .halo{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,#00D9FF 26%,transparent),transparent 70%)}
  .cifra{font:700 var(--fs-num)/1 var(--font-disp);letter-spacing:-.04em;font-variant-numeric:tabular-nums}
  h2{font-size:var(--fs-2xl)}
  .frase{color:var(--ink-2);max-width:34ch}
  .sig{font:600 var(--fs-xs)/1 var(--font-disp);letter-spacing:.3em;color:var(--muted);margin-top:4px}
  .go{display:inline-flex;align-items:center;justify-content:center;min-height:48px;min-width:160px;margin-top:12px;padding:12px 28px;border-radius:var(--r-m);background:var(--btn-bg);color:var(--btn-ink);border:0;font:700 var(--fs-md)/1 var(--font-text);text-decoration:none;cursor:pointer}
  .go:hover{background:var(--btn-hover)}
  dialog[open] .card{animation:rise var(--t-slow) var(--ease-out)}
  .mark :global(svg){position:relative}
  .onda{position:absolute;inset:14px;border-radius:50%;border:1.5px solid color-mix(in srgb,#00D9FF 60%,transparent);opacity:0}
  .estela{position:absolute;left:50%;top:58%;width:4px;height:70px;margin-left:-2px;border-radius:4px;background:linear-gradient(color-mix(in srgb,#00D9FF 80%,transparent),transparent);transform-origin:top;opacity:0}
  .sig span{display:inline-block;white-space:pre}
  dialog[open] .mark :global(svg){animation:iso-sube .9s var(--ease-rise) .08s both}
  dialog[open] .halo{animation:glow 1.6s var(--ease-out) both}
  dialog[open] .estela{animation:estela 1.1s var(--ease-out) .1s both}
  dialog[open] .onda{animation:onda 1.3s var(--ease-out) .55s both}
  dialog[open] .onda.o2{animation-delay:.8s}
  dialog[open] .sig span{animation:letra .4s var(--ease-rise) both}
  @keyframes rise{from{opacity:0;transform:translateY(12px) scale(.98)}}
  @keyframes iso-sube{0%{opacity:0;transform:translateY(46px) scale(.8)}60%{opacity:1}100%{transform:none}}
  @keyframes estela{0%{opacity:0;transform:translateY(30px) scaleY(.2)}35%{opacity:1}100%{opacity:0;transform:translateY(-6px) scaleY(1)}}
  @keyframes onda{0%{opacity:.9;transform:scale(.6)}100%{opacity:0;transform:scale(1.6)}}
  @keyframes glow{from{opacity:0;transform:scale(.6)}}
  @keyframes letra{from{opacity:0;transform:translateY(6px)}}
  @media (prefers-reduced-motion:reduce){dialog[open] .card,dialog[open] .mark :global(svg),dialog[open] .halo,dialog[open] .estela,dialog[open] .onda,dialog[open] .sig span{animation:none}.estela,.onda{display:none}}
  @media (forced-colors:active){.card{border:2px solid CanvasText}.go{border:1px solid ButtonText}}
</style>
