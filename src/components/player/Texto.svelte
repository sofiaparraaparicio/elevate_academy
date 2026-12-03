<!-- Primer tramo de una lectura, pintado sin esperar a figs.js ni a content.css (LCP del reproductor).
     Solo bloques de texto sencillos (p, h, ul, ol, nota), con el MISMO marcado que renderBlocks de la v5 (los subtítulos
     como h2) y los MISMOS valores de estilo que content-v5.css + content.css para esos selectores: cuando llega la hoja
     de los apuntes no cambia nada (sin saltos). Si cambian esos estilos en styles/, hay que copiarlos aquí.
     El resto de la lectura (fórmulas, tablas, código, figuras, laboratorios) lo pinta Apuntes, que se carga aparte.
     Props: blocks (solo de esos tipos). -->
<svelte:options css="injected" />
<script module>
  export const SENCILLOS = new Set(['p', 'h', 'ul', 'ol', 'nota']);
  /* cuántos bloques del principio pinta Texto: sencillos y hasta unos 1800 caracteres (más de una pantalla) */
  export const corteTexto = bl => {let k = 0, n = 0; while (k < bl.length && SENCILLOS.has(bl[k][0]) && n <= 1800) {const b = bl[k++]; n += JSON.stringify(b[1]).length} return k};
  const R = {
    p: b => `<p>${b[1]}</p>`,
    h: b => `<h2 class="ap-h">${b[1]}</h2>`,
    ul: b => `<ul class="ap-l">${b[1].map(x => `<li>${x}</li>`).join('')}</ul>`,
    ol: b => `<ol class="ap-l">${b[1].map(x => `<li>${x}</li>`).join('')}</ol>`,
    nota: b => `<aside class="nota"><p class="nota-k">${b[2] || 'Idea clave'}</p><p>${b[1]}</p></aside>`
  };
</script>

<script>
  let {blocks = []} = $props();
  const html = $derived(blocks.map(b => R[b[0]] ? R[b[0]](b) : '').join(''));
</script>

<div class="texto blocks v6-read">{@html html}</div>

<style>
  /* = content.css (.v6-read) */
  .texto{font-size:1.0625rem;line-height:1.7}
  .texto > :global(p),.texto > :global(.ap-l){margin:0 0 1.1em;max-width:68ch}
  /* = content-v5.css .ap-h + content.css .v6-read .ap-h + Apuntes (h2.ap-h) */
  .texto :global(h2.ap-h){margin:1.8em 0 10px;font-size:var(--fs-xl);line-height:var(--lh-snug);letter-spacing:-.01em;scroll-margin-top:64px}
  /* = content-v5.css .ap-l */
  .texto :global(.ap-l){padding-left:22px}
  .texto :global(.ap-l li){margin:6px 0}
  .texto :global(.ap-l li::marker){color:var(--accent)}
  /* = content-v5.css .nota + content.css (.nota margin-block 1.5em, borde de 3 px) */
  .texto :global(.nota){margin:1.5em 0;padding:16px 20px;background:var(--tint);border-radius:var(--r-m);border-left:3px solid var(--blue)}
  .texto :global(.nota-k){display:block;font:700 var(--fs-xs)/1.4 var(--font-text);letter-spacing:.06em;text-transform:uppercase;color:var(--link-strong);margin-bottom:4px}
  .texto :global(.nota p){color:var(--ink)}
  @media (forced-colors:active){.texto :global(.nota){border:1px solid CanvasText}}
</style>
