<!-- Momento de cierre: al aprobar un cuestionario, completar un módulo o un curso, cumplir la semana o ganar un logro.
     Isotipo, una cifra, una frase en la voz de ELEVATE y una sola acción «Seguir». Sin confeti y sin culpa.
     Es un diálogo modal (role=dialog) que se anuncia al abrirse y enfoca «Seguir»; con movimiento reducido no se anima.
     Normalmente no se usa directamente: llama a celebrar(id, {titulo, cifra, frase, href}) de store.svelte.js y lo pinta App.
     Props: open (bindable), titulo, cifra (texto corto: «5 de 5», «100 %»), frase, accion ('Seguir'), href (adónde lleva «Seguir»; si no, solo cierra), onclose. -->
<script>
  import Isotipo from '../Isotipo.svelte';
  let {open = $bindable(false), titulo, cifra = '', frase = '', accion = 'Seguir', href = undefined, onclose = undefined} = $props();
  let dlg = $state(), btn = $state();
  const uid = $props.id();
  const tid = 'cl-t-' + uid, did = 'cl-d-' + uid;
  $effect(() => {if (!dlg) return; if (open && !dlg.open) {dlg.showModal(); queueMicrotask(() => btn?.focus())} else if (!open && dlg.open) dlg.close()});
  const done = () => {open = false};
</script>

<dialog bind:this={dlg} class="closure" aria-labelledby={tid} aria-describedby={did} onclose={() => {open = false; onclose?.()}}>
  <div class="card">
    <div class="mark" aria-hidden="true"><span class="halo"></span><Isotipo size={56} /></div>
    {#if cifra}<p class="cifra">{cifra}</p>{/if}
    <h2 id={tid}>{titulo}</h2>
    <p id={did} class="frase">{frase}</p>
    <p class="sig" lang="en" aria-hidden="true">PROGRESS IS BUILT.</p>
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
  dialog[open] .mark :global(svg){animation:pop .6s var(--ease-out) .08s both}
  dialog[open] .halo{animation:glow 1.6s var(--ease-out) both}
  @keyframes rise{from{opacity:0;transform:translateY(12px) scale(.98)}}
  @keyframes pop{from{opacity:0;transform:translateY(10px) scale(.85)}}
  @keyframes glow{from{opacity:0;transform:scale(.6)}}
  @media (prefers-reduced-motion:reduce){dialog[open] .card,dialog[open] .mark :global(svg),dialog[open] .halo{animation:none}}
  @media (forced-colors:active){.card{border:2px solid CanvasText}.go{border:1px solid ButtonText}}
</style>
