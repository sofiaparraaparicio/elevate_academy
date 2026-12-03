<!-- Tabla de cursos de Mi progreso: n.º y curso, estado, medidor (columna fija: todas las barras miden lo mismo), % y nota
     provisional (media ponderada de lo entregado; «–» si no hay nada entregado). Se apila en móvil (DataTable). -->
<script>
  import {cu, datos} from '../../lib/store.svelte.js';
  import {strip, pctS} from '../../lib/util.js';
  import DataTable from '../ui/DataTable.svelte';
  import Badge from '../ui/Badge.svelte';
  import Meter from '../ui/Meter.svelte';

  const M = datos.M;
  const COLS = [{key: 'curso', label: 'Curso'}, {key: 'estado', label: 'Estado'}, {key: 'prog', label: 'Progreso', width: '24%'}, {key: 'pct', label: '%', num: true}, {key: 'nota', label: 'Nota provisional', num: true}];
  const filas = $derived(M.map((m, i) => {const c = cu.courseStat(i); return {id: m.id, i, c, retraso: c.inR && c.started && !c.sup && cu.behind(i)}}));
</script>

<div class="tbc">
<DataTable columns={COLS} rows={filas} caption="Tus cursos, con su estado, avance y nota provisional" captionHidden class="ea-tb-cursos">
  {#snippet cell(r, col)}
    {#if col.key === 'curso'}
      <span class="cn"><span class="n" class:on={r.c.started && !r.c.sup} class:done={r.c.sup} aria-hidden="true">{r.i + 1}</span><a href="#modulo-{r.i + 1}"><span class="sr">Curso {r.i + 1}: </span>{strip(M[r.i].short)}</a></span>
    {:else if col.key === 'estado'}
      {#if !r.c.inR}<Badge tone="provisional">Fuera de tu ruta</Badge>
      {:else if r.c.sup}<Badge tone="ok" />
      {:else if r.retraso}<Badge tone="warn">Reajusta fechas</Badge>
      {:else if r.c.started}<Badge tone="info">En curso</Badge>
      {:else}<Badge tone="neutral">Sin empezar</Badge>{/if}
    {:else if col.key === 'prog'}
      {#if r.c.inR}<Meter value={r.c.pct} label="Progreso del curso {r.i + 1}" size="sm" tone={r.c.sup ? 'ok' : 'accent'} />{:else}<span class="muted">–</span>{/if}
    {:else if col.key === 'pct'}
      <span class="num-v">{r.c.inR ? r.c.pct + ' %' : '–'}</span>
    {:else}
      {#if r.c.inR && r.c.delivered}<span class="num-v">{pctS(r.c.grade)}</span>{#if r.c.gradeProvisional}<span class="prov">{r.c.delivered} de {r.c.graded.length} entregados</span>{:else}<span class="prov">final</span>{/if}{:else}<span class="muted">–</span>{/if}
    {/if}
  {/snippet}
</DataTable>
</div>

<style>
  .cn{display:inline-flex;align-items:center;gap:10px}
  .cn a{color:var(--ink);text-decoration:none;font-weight:600}
  .cn a:hover{color:var(--link);text-decoration:underline}
  .n{display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:var(--r-s);background:var(--surf);border:1px solid var(--rule);color:var(--muted);font:600 var(--fs-xs)/1 var(--font-disp);font-variant-numeric:tabular-nums}
  .n.on{background:var(--ink);color:var(--bg);border-color:transparent}
  .n.done{background:var(--ok-bg);color:var(--ok);border-color:transparent}
  .num-v{font-variant-numeric:tabular-nums;font-weight:600;color:var(--ink)}
  .prov{display:block;font-size:11px;color:var(--muted);font-weight:500;margin-top:2px}
  .muted{color:var(--muted)}
  :global(.ea-tb-cursos) :global(td){vertical-align:middle}
  :global(.ea-tb-cursos) :global(tbody th){vertical-align:middle}
  /* móvil: dos líneas por curso (curso y estado; barra y %) y la nota debajo, con su etiqueta */
  @media (max-width:600px){
    .tbc :global(.stack tr){display:grid;grid-template-columns:minmax(0,1fr) 8.5em;gap:8px 14px;align-items:center;padding-block:12px}
    .tbc :global(.stack th),.tbc :global(.stack td){padding:0;min-height:0}
    .tbc :global(.stack td::before){display:none}
    .tbc :global(.stack td:nth-child(5)){grid-column:1/-1;font-size:var(--fs-xs);white-space:normal}
    .tbc :global(.stack td:nth-child(5)::before){display:inline;position:static;margin-right:10px}
    .tbc :global(.stack td:nth-child(5) .prov){display:inline;margin-left:6px}
    .tbc :global(.stack td:nth-child(5):has(.muted)){display:none}
    .tbc :global(.stack td:nth-child(2)),.tbc :global(.stack td:nth-child(4)){justify-self:end;text-align:right}
  }
  @media (forced-colors:active){.n.on,.n.done{border:1px solid CanvasText}}
</style>
