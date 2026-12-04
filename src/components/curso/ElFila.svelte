<!-- Fila de un elemento del temario: icono, título, tipo · duración y marca de completado. Enlaza al reproductor.
     Props: mi, e (elemento de cu.structOf), siguiente (es el elemento de «Reanudar»), cont ({e, parts}: recurso largo que sigue en este módulo). -->
<script>
  import {cu} from '../../lib/store.svelte.js';
  import {etype} from '../../lib/curso.js';
  import {dur} from '../../lib/util.js';
  import Icono from './Icono.svelte';
  let {mi, e, siguiente = false, cont = null, opcional = false} = $props();
  const d = $derived(cu.eDone(mi, e));
  const contTxt = $derived(cont ? (cont.parts.length ? `${cont.parts.length === 1 ? 'parte' : 'partes'} ${cont.parts.map(p => p + 1).join(', ')} de ${cu.partsOf(e.it).length}` : 'recurso que acompaña al curso') : '');
</script>

<li>
  <a class="el" class:done={d} class:sig={siguiente} class:cont href={cu.elLink(mi, e)}>
    <span class="ic"><Icono {e} /></span>
    <span class="tx">
      <span class="n">{cont ? 'Sigue con: ' : ''}{e.title}</span>
      <span class="m">{cont ? contTxt : `${etype(e)} · ${dur(e.min)}`}{#if opcional}<span class="opc"> · Opcional en tu ruta</span>{/if}{#if siguiente}<span class="ya"> · Te toca</span>{/if}</span>
    </span>
    <span class="tick" class:on={d} aria-hidden="true"></span>
    {#if d}<span class="sr">, completado</span>{/if}
  </a>
</li>

<style>
  li{list-style:none}
  .el{display:grid;grid-template-columns:32px minmax(0,1fr) 22px;align-items:center;gap:10px;padding:10px 12px;margin:0 -12px;border-radius:var(--r-m);color:var(--ink);text-decoration:none;min-height:48px}
  .el:hover{background:var(--surf)}
  .ic{display:grid;place-items:center;width:32px;height:32px;border-radius:8px;background:var(--surf);color:var(--ink-2)}
  .done .ic{background:var(--ok-bg);color:var(--ok)}
  .sig{background:var(--sel-bg)}
  .sig .ic{background:var(--accent-fill);color:var(--on-accent)}
  .tx{display:flex;flex-direction:column}
  .n{font-weight:600;font-size:var(--fs-sm);line-height:var(--lh-snug)}
  .el:hover .n{text-decoration:underline}
  .m{font-size:var(--fs-xs);color:var(--muted)}
  .ya{color:var(--link);font-weight:700}
  .opc{font-style:italic}
  .cont .n{font-weight:500;color:var(--ink-2)}
  .tick{width:20px;height:20px;border-radius:50%;border:1.5px solid var(--line)}
  .tick.on{border-color:var(--ok);background:var(--ok) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M5 10.5l3 3 7-7' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/100% no-repeat}
  @media (forced-colors:active){.sig{outline:2px solid Highlight}.tick.on{background:Highlight;forced-color-adjust:none}}
</style>
