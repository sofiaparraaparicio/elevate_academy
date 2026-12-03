<!-- Calendario de la ruta: lo que queda, curso a curso y en orden, a tu ritmo (se.calendar()).
     Escritorio: diagrama de barras en el tiempo con rejilla, línea «Hoy», años destacados y tooltip en cada barra (también con el teclado).
     Móvil (< 640 px): forma propia vertical, una fila por curso con su periodo y una barra de su duración.
     Siempre: «Ver los datos en una tabla» (tabla alternativa). -->
<script>
  import {datos, se, cu} from '../../lib/store.svelte.js';
  import {now} from '../../lib/fechas.js';
  import Tooltip from '../ui/Tooltip.svelte';
  import DataTable from '../ui/DataTable.svelte';
  import {mesAnio, hS} from './util.js';

  const cal = $derived(se.calendar());
  const hoy = $derived.by(() => {cal; const d = now(); return new Date(d.getFullYear(), d.getMonth(), d.getDate())});
  const dias = $derived(cal.weeks * 7);
  const fecha = w => {const d = new Date(hoy); d.setDate(d.getDate() + Math.round(w * 7)); return d};
  const pos = d => ((d - hoy) / 864e5) / dias * 100;

  /* marcas del eje: meses, trimestres, semestres o años según la duración */
  const ticks = $derived.by(() => {
    const fin = fecha(cal.weeks), meses = (fin.getFullYear() - hoy.getFullYear()) * 12 + fin.getMonth() - hoy.getMonth();
    const paso = meses <= 8 ? 1 : meses <= 26 ? 3 : meses <= 54 ? 6 : 12, out = [];
    const d = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
    while (d <= fin) {
      if (d.getMonth() % paso === 0) {const p = pos(d); if (p > 7 && p < 96) out.push({p, anio: d.getMonth() === 0, t: d.getMonth() === 0 ? String(d.getFullYear()) : d.toLocaleDateString('es-ES', {month: 'short'}).replace('.', '')})}
      d.setMonth(d.getMonth() + 1);
    }
    return out;
  });

  const filas = $derived(cal.rows.map(r => {
    const m = datos.M[r.mi], c = cu.courseStat(r.mi), ini = fecha(r.start), fin = fecha(r.start + r.len);
    const periodo = r.ok ? 'Hecho' : mesAnio(ini) === mesAnio(fin) ? mesAnio(fin) : `${mesAnio(ini)} → ${mesAnio(fin)}`;
    return {id: r.mi, mi: r.mi, n: r.mi + 1, corto: m.short, ok: r.ok, pct: c.pct, rem: c.rem, left: r.start / cal.weeks * 100, w: Math.max(r.len / cal.weeks * 100, .9),
      ini, fin, periodo, tip: r.ok ? `Curso ${r.mi + 1}. ${m.short}: hecho.` : `Curso ${r.mi + 1}. ${m.short}: de ${mesAnio(ini)} a ${mesAnio(fin)} · te quedan unas ${hS(c.rem)}${c.pct ? ` · llevas el ${c.pct} %` : ''}.`};
  }));
  const cols = [{key: 'curso', label: 'Curso'}, {key: 'empieza', label: 'Empieza'}, {key: 'termina', label: 'Terminarías'}, {key: 'quedan', label: 'Te quedan', num: true}];
  const tabla = $derived(filas.map(f => ({id: f.id, curso: `${f.n}. ${f.corto}`, empieza: f.ok ? '–' : mesAnio(f.ini), termina: f.ok ? 'Hecho' : mesAnio(f.fin), quedan: f.ok ? '–' : hS(f.rem)})));
</script>

<div class="cal">
  {#if !filas.length}
    <p class="muted">Tu ruta no tiene cursos.</p>
  {:else}
    <!-- escritorio: diagrama en el tiempo -->
    <div class="gantt">
      <div class="eje" aria-hidden="true">
        <span class="lbl"></span>
        <div class="pista">
          <span class="hoy-t">Hoy</span>
          {#each ticks as t}<span class="tk" class:anio={t.anio} style="left:{t.p}%">{t.t}</span>{/each}
        </div>
      </div>
      <ul class="filas">
        {#each filas as f (f.id)}
          <li class="fila" class:ok={f.ok}>
            <a class="lbl" href="#modulo-{f.n}"><span class="num-f">{f.n}.</span> {f.corto}</a>
            <div class="pista">
              {#each ticks as t}<span class="rej" class:anio={t.anio} style="left:{t.p}%" aria-hidden="true"></span>{/each}
              <span class="hoy" aria-hidden="true"></span>
              {#if f.ok}
                <span class="hecho">Hecho</span>
              {:else}
                <span class="barra-h" style="left:{f.left}%;width:{f.w}%">
                  <Tooltip text={f.tip}><button type="button" class="barra" aria-label="Curso {f.n}. {f.corto}"></button></Tooltip>
                </span>
              {/if}
            </div>
            <span class="fin">{f.ok ? '' : mesAnio(f.fin)}</span>
          </li>
        {/each}
      </ul>
    </div>

    <!-- móvil: forma vertical -->
    <ol class="vert">
      {#each filas as f (f.id)}
        <li class:ok={f.ok}>
          <span class="punto" aria-hidden="true"></span>
          <div class="v-c">
            <a href="#modulo-{f.n}"><span class="num-f">{f.n}.</span> {f.corto}</a>
            <span class="per">{f.periodo}{#if !f.ok}<span class="sr">. Te quedan unas {hS(f.rem)}</span>{/if}</span>
            {#if !f.ok}<span class="mini" aria-hidden="true"><i style="margin-left:{f.left}%;width:{f.w}%"></i></span>{/if}
          </div>
        </li>
      {/each}
    </ol>

    <details class="datos">
      <summary>Ver los datos en una tabla</summary>
      <DataTable columns={cols} rows={tabla} caption="Calendario de tu ruta, a tu ritmo" captionHidden />
    </details>
  {/if}
</div>

<style>
  .cal{container-type:inline-size}
  .gantt{--lbl:180px;--fin:84px}
  .eje,.fila{display:grid;grid-template-columns:var(--lbl) minmax(0,1fr) var(--fin);align-items:center;gap:12px}
  .eje{height:28px;font-size:var(--fs-xs);color:var(--muted)}
  .pista{position:relative;height:100%}
  .eje .pista{border-bottom:1px solid var(--rule-strong)}
  .tk{position:absolute;bottom:6px;transform:translateX(-50%);white-space:nowrap}
  .tk.anio{font-weight:700;color:var(--ink)}
  .hoy-t{position:absolute;left:0;bottom:6px;font-weight:700;color:var(--ink)}
  .filas{list-style:none;margin:0;padding:0}
  .fila{height:44px;border-bottom:1px solid var(--rule)}
  .lbl{font-size:var(--fs-sm);font-weight:600;color:var(--ink);text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  a.lbl:hover{text-decoration:underline}
  .lbl .num-f{color:var(--muted);font-weight:500}
  .fila .pista{height:44px}
  .rej{position:absolute;top:0;bottom:0;width:1px;background:var(--rule)}
  .rej.anio{background:var(--rule-strong)}
  .hoy{position:absolute;left:0;top:0;bottom:0;width:2px;background:var(--ink)}
  .barra-h{position:absolute;top:12px;height:20px;display:flex}
  .barra-h :global(.tt){display:flex;width:100%}
  .barra{display:block;width:100%;min-width:6px;height:20px;min-height:0;padding:0;border:0;border-radius:4px;background:var(--data-fill);cursor:default}
  .barra:hover,.barra:focus-visible{background:var(--link-strong)}
  .hecho{position:absolute;left:10px;top:50%;transform:translateY(-50%);font-size:var(--fs-xs);font-weight:700;color:var(--ok)}
  .hecho::before{content:"✓ "}
  .ok .lbl{color:var(--muted)}
  .fin{font-size:var(--fs-xs);color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums}
  .vert{display:none;list-style:none;margin:0;padding:0}
  .datos{margin-top:var(--sp-4)}
  .datos summary{cursor:pointer;color:var(--link);font-weight:600;font-size:var(--fs-sm);min-height:44px;display:flex;align-items:center}
  @container (max-width:640px){
    .gantt{display:none}
    .vert{display:block;position:relative;padding-left:22px}
    .vert::before{content:"";position:absolute;left:6px;top:8px;bottom:8px;width:2px;background:var(--rule-strong)}
    .vert li{position:relative;padding:10px 0 12px;border-bottom:1px solid var(--rule)}
    .punto{position:absolute;left:-21px;top:16px;width:12px;height:12px;border-radius:50%;background:var(--card);border:2px solid var(--data-fill)}
    .vert li.ok .punto{background:var(--ok);border-color:var(--ok)}
    .v-c{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:baseline}
    .v-c a{font-weight:600;color:var(--ink);text-decoration:none;font-size:var(--fs-sm)}
    .v-c a .num-f{color:var(--muted);font-weight:500}
    .per{font-size:var(--fs-xs);color:var(--ink-2);text-align:right}
    .ok .per{color:var(--ok);font-weight:700}
    .mini{grid-column:1/-1;display:block;height:6px;border-radius:3px;background:var(--data-track);margin-top:6px;overflow:hidden}
    .mini i{display:block;height:100%;border-radius:3px;background:var(--data-fill);min-width:4px}
  }
  @media (forced-colors:active){.barra,.mini i{background:Highlight;forced-color-adjust:none}.hoy,.rej{background:CanvasText;forced-color-adjust:none}}
</style>
