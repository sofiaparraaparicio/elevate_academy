<!-- Bloques de los apuntes dentro del reproductor (todo lo que no pinta Texto: fórmulas, tablas, código, figuras,
     laboratorios…). Hace lo mismo que components/Blocks.svelte (renderBlocks y FIGS de la v5, laboratorios bajo demanda,
     copiar código), con una diferencia: los subtítulos (h4.ap-h) pasan a h2, para no saltar niveles bajo el h1 del elemento.
     Se carga aparte (import() desde Lectura): figs.js y content.css no están en el camino del primer pintado.
     Props: blocks, curso (índice 0–7), class, listo (bindable: true cuando ya está pintado). -->
<script>
  import '../../styles/content.css';
  import {renderBlocks, FIGS, stkLabels, scrollRegions} from '../../vendor/figs.js';
  import {mountLab} from '../../lib/lab.js';
  import {A, say} from '../../lib/store.svelte.js';
  let {blocks = [], curso = -1, class: cls = '', listo = $bindable(false)} = $props();
  let root = $state();
  const html = $derived(renderBlocks(blocks).replace(/<h4 class="ap-h">([\s\S]*?)<\/h4>/g, '<h2 class="ap-h">$1</h2>'));
  $effect(() => {
    html; if (!root) return;
    stkLabels(root);
    const raf = requestAnimationFrame(() => scrollRegions(root));
    root.querySelectorAll('.fig-m[data-fig]').forEach(el => {const f = FIGS[el.dataset.fig]; if (f && !el.dataset.on) {el.dataset.on = 1; try {f(el)} catch (e) {el.textContent = 'No se pudo dibujar esta figura.'}}});
    root.querySelectorAll('.lab[data-lab]').forEach(el => mountLab(el, el.dataset.lab));
    listo = true;
    return () => cancelAnimationFrame(raf);
  });
  const touchLab = e => {const l = e.target.closest?.('.lab[data-lab]'); if (l && (e.type === 'pointerdown' || e.key === 'Enter' || e.key === ' ')) A.touchLab(l.dataset.lab, curso)};
  const click = async e => {
    const b = e.target.closest?.('.copy'); if (!b) return;
    const code = b.closest('.code')?.querySelector('code')?.textContent || '';
    try {await navigator.clipboard.writeText(code); const o = b.textContent; b.textContent = 'Copiado'; say('Código copiado.'); setTimeout(() => (b.textContent = o), 1600)} catch (err) {b.textContent = 'No se pudo copiar'}
  };
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="blocks {cls}" bind:this={root} onpointerdown={touchLab} onkeydown={touchLab} onclick={click}>{@html html}</div>

<style>
  .blocks :global(h2.ap-h){font-size:var(--fs-xl);line-height:var(--lh-snug);letter-spacing:-.01em;scroll-margin-top:64px}
</style>
