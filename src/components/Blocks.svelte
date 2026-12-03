<!-- Bloques de los apuntes (p, h, f, code, ul, ol, nota, ej, ex, flow, loop, stack, compare, table, fig, lab).
     Reutiliza renderBlocks y FIGS de la v5 (src/vendor/figs.js): resaltado de Python, tablas apiladas, regiones desplazables
     con nombre, figuras dibujadas y laboratorios montados bajo demanda (la marca cuenta para `curso`).
     Props: blocks (array de bloques), curso (índice 0–7 del curso, o -1), class. -->
<script>
  import '../styles/content.css';
  import {renderBlocks, FIGS, stkLabels, scrollRegions} from '../vendor/figs.js';
  import {mountLab} from '../lib/lab.js';
  import {A, say} from '../lib/store.svelte.js';
  let {blocks = [], curso = -1, class: cls = ''} = $props();
  let root = $state();
  const html = $derived(renderBlocks(blocks));
  $effect(() => {
    html; if (!root) return;
    stkLabels(root);
    const raf = requestAnimationFrame(() => scrollRegions(root));
    root.querySelectorAll('.fig-m[data-fig]').forEach(el => {const f = FIGS[el.dataset.fig]; if (f && !el.dataset.on) {el.dataset.on = 1; try {f(el)} catch (e) {el.textContent = 'No se pudo dibujar esta figura.'}}});
    root.querySelectorAll('.lab[data-lab]').forEach(el => mountLab(el, el.dataset.lab));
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
