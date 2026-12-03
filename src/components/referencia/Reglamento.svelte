<!-- Calendario del Reglamento europeo de IA (Estado de la IA): puntos sobre un eje de 2024 a 2028 con «Hoy» marcado.
     Es una lista ordenada (se lee igual con lector de pantalla): en ancho, los hitos se colocan a escala sobre el eje,
     alternando arriba y abajo para no pisarse; por debajo de 720 px, la lista es vertical.
     Los hitos ya cumplidos llevan el punto relleno; los próximos, hueco. Props: hoy ('AAAA-MM-DD'). -->
<script>
  import {fechaLarga, mesCorto} from './util.js';
  let {hoy} = $props();
  const H = [
    ['2025-02-02', 'Prácticas prohibidas y alfabetización en IA', 'Puntuación social, reconocimiento de emociones en el trabajo y la escuela, manipulación…'],
    ['2025-08-02', 'Modelos de propósito general', 'Obligaciones para quien proporciona modelos fundacionales.'],
    ['2026-08-02', 'Transparencia y aplicación general', 'Avisar de que hablas con una IA, marcar el contenido sintético y etiquetar los deepfakes.'],
    ['2026-12-02', 'Nuevas prohibiciones y fin del plazo del marcado', 'Imágenes íntimas sin consentimiento y material de abuso infantil.'],
    ['2027-12-02', 'Alto riesgo del anexo III', 'Empleo, crédito, educación y otros usos sensibles.'],
    ['2028-08-02', 'Alto riesgo en productos regulados', 'IA dentro de productos con su propia normativa europea.']
  ];
  const A = new Date(2024, 9, 1).getTime(), B = new Date(2028, 11, 31).getTime();
  const t = s => {const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime()};
  const pos = s => Math.max(0, Math.min(100, (t(s) - A) / (B - A) * 100));
  const hoyPos = $derived(pos(hoy));
  const hecho = s => s <= hoy;
  const proximo = $derived(H.findIndex(([d]) => d > hoy));
</script>

<div class="rg">
  <p class="ley" aria-hidden="true"><span><i class="k ll"></i>Ya se aplica</span><span><i class="k hu"></i>Próximamente</span></p>
  <div class="lz">
  <ol class="ej" aria-label="Fechas de aplicación del Reglamento de IA">
    {#each H as [d, t1, t2], i}
      <li class:hecho={hecho(d)} class:prox={i === proximo} class:abajo={i % 2 === 1} style="--x:{pos(d)}%">
        <span class="pto" aria-hidden="true"></span>
        <span class="c">
          <time datetime={d}><span class="sr">{fechaLarga(d)}</span><span aria-hidden="true">{mesCorto(d)}</span></time>
          <b>{t1}</b>
          <span class="dd">{t2}</span>
          <span class="sr">{hecho(d) ? '(ya se aplica)' : '(próximamente)'}</span>
        </span>
      </li>
    {/each}
  </ol>
  <div class="hoy" style="--x:{hoyPos}%" aria-hidden="true"><span>Hoy</span></div>
  <div class="anios" aria-hidden="true">{#each [2025, 2026, 2027, 2028] as y}<span style="--x:{pos(y + '-01-01')}%">{y}</span>{/each}</div>
  </div>
</div>

<style>
  .rg{--rail:2px}.lz{position:relative}
  .ej{list-style:none;margin:0;padding:0;display:grid;gap:0}
  li{display:grid;grid-template-columns:20px minmax(0,1fr);gap:12px;position:relative;padding-bottom:var(--sp-4)}
  li::before{content:"";position:absolute;left:9px;top:12px;bottom:-4px;width:var(--rail);background:var(--rule-strong)}
  li:last-child::before{display:none}
  .pto{width:14px;height:14px;margin:5px 0 0 3px;border-radius:50%;border:2.5px solid var(--accent-fill);background:var(--bg);position:relative;z-index:1}
  .hecho .pto{background:var(--accent-fill)}
  .prox .pto{box-shadow:0 0 0 4px color-mix(in srgb,var(--accent-fill) 22%,transparent)}
  .c{display:grid;gap:2px}
  time{font:600 var(--fs-sm)/1.4 var(--font-mono);color:var(--ink)}
  b{font:700 var(--fs-md)/1.3 var(--font-disp)}
  .dd{font-size:var(--fs-sm);color:var(--muted)}
  .hoy,.anios{display:none}
  .ley{display:flex;gap:6px 20px;font-size:var(--fs-xs);color:var(--muted);margin:var(--sp-4) 0}
  .ley span{display:inline-flex;align-items:center;gap:8px}
  .k{width:12px;height:12px;border-radius:50%;border:2.5px solid var(--accent-fill)}.ll{background:var(--accent-fill)}

  /* ancho: eje a escala con los hitos alternando arriba y abajo */
  @media (min-width:720px){
    .lz{height:470px;margin-bottom:var(--sp-4)}
    .ej{position:absolute;inset:0}
    .ej::before{content:"";position:absolute;left:0;right:0;top:50%;height:2px;background:var(--rule-strong)}
    li{position:absolute;left:var(--x);top:0;height:50%;width:0;padding:0;display:block}
    li::before{left:-1px;top:auto;bottom:0;height:22px;width:2px;display:block!important}
    li.abajo{top:50%}
    li.abajo::before{top:0;bottom:auto}
    .pto{position:absolute;left:-8px;bottom:-8px;margin:0}
    li.abajo .pto{top:-8px;bottom:auto}
    .c{position:absolute;bottom:28px;left:-10px;width:clamp(150px,17vw,200px)}
    li.abajo .c{top:28px;bottom:auto}
    li:nth-last-child(-n+2) .c{left:auto;right:-10px;text-align:right}
    .hoy{display:block;position:absolute;left:var(--x);top:calc(50% - 12px);height:24px;border-left:1.5px dashed var(--ink)}
    .hoy span{position:absolute;top:-22px;left:-14px;font:700 var(--fs-xs) var(--font-text);color:var(--ink);background:var(--bg);padding:0 4px;border-radius:4px}
    .anios{display:block;position:absolute;left:0;right:0;top:50%;height:0}
    .anios span{position:absolute;left:var(--x);top:-4px;padding:6px 0 0 5px;font:500 var(--fs-xs)/1 var(--font-mono);color:var(--muted);border-left:1px solid var(--line)}
  }
  @media (forced-colors:active){.pto{border-color:CanvasText}.hecho .pto{background:Highlight;forced-color-adjust:none}.ej::before,li::before{background:CanvasText}}
</style>
