<!-- Tabla de datos (también la «tabla alternativa» de los gráficos). Se apila en móvil con la etiqueta de cada columna.
     Props: columns [{key, label, num?, width?}], rows [objetos], caption (visible o .sr con captionHidden), captionHidden,
            stack (true: se apila por debajo de 600 px), cell (snippet opcional (row, col) para celdas con marcado), empty ('Sin datos'), class. -->
<script>
  let {columns, rows, caption = '', captionHidden = false, stack = true, cell = undefined, empty = 'Sin datos.', class: cls = ''} = $props();
</script>

<div class="scroll dt {cls}" class:stack>
  <table class="tbl">
    {#if caption}<caption class:sr={captionHidden}>{caption}</caption>{/if}
    <thead><tr>{#each columns as c}<th scope="col" class:num={c.num} style={c.width ? `width:${c.width}` : undefined}>{c.label}</th>{/each}</tr></thead>
    <tbody>
      {#each rows as r, i (r.id ?? i)}
        <tr>{#each columns as c, j}
          {#if j === 0}<th scope="row" data-l={c.label}>{#if cell}{@render cell(r, c)}{:else}{r[c.key]}{/if}</th>
          {:else}<td class:num={c.num} data-l={c.label}>{#if cell}{@render cell(r, c)}{:else}{r[c.key] ?? '–'}{/if}</td>{/if}
        {/each}</tr>
      {:else}
        <tr><td colspan={columns.length}>{empty}</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  caption{text-align:left;font:700 var(--fs-sm)/1.3 var(--font-text);color:var(--ink-2);padding-bottom:8px}
  tbody th{font-weight:600;text-align:left;padding:12px;color:var(--ink);letter-spacing:0;border-bottom:1px solid var(--rule);vertical-align:top;font-size:var(--fs-sm)}
  tbody tr:hover>*{background:color-mix(in srgb,var(--ink) 3%,transparent)}
  @media (max-width:600px){
    .stack thead{display:none}
    .stack tr{display:block;padding-block:10px;border-bottom:1px solid var(--rule)}
    .stack th,.stack td{display:block;border:0;padding:3px 0;text-align:left;min-height:1.6em}
    .stack tbody th{font-size:var(--fs-md)}
    /* etiqueta y valor en rejilla: el valor nunca se monta sobre una etiqueta larga */
    .stack td{display:grid;grid-template-columns:8.5em minmax(0,1fr);gap:0 .75em;align-items:baseline}
    .stack td::before{content:attr(data-l);font-size:var(--fs-xs);color:var(--muted);font-weight:600;overflow-wrap:anywhere}
    .stack td.num{text-align:left}
    .stack td[colspan]{display:block}.stack td[colspan]::before{content:none}
  }
</style>
