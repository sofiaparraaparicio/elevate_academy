<!-- Esqueleto de carga: reserva el espacio exacto para no provocar saltos de diseño.
     Props: variant 'text' | 'block' | 'circle' | 'view' (página entera), lines (3), height ('1em' o px), width ('100%'), class.
     Brillo animado que se apaga con movimiento reducido. aria-hidden: el estado se anuncia aparte («Cargando…»). -->
<script>
  let {variant = 'text', lines = 3, height = undefined, width = '100%', class: cls = ''} = $props();
</script>

{#if variant === 'view'}
  <div class="view {cls}" aria-hidden="true">
    <div class="band head"><div class="wrap"><i class="sk" style="width:120px;height:14px"></i><i class="sk h1"></i><i class="sk" style="width:min(560px,90%);height:18px"></i></div></div>
    <div class="band"><div class="wrap grid">{#each Array(3) as _}<i class="sk card"></i>{/each}</div></div>
  </div>
{:else if variant === 'text'}
  <span class="txt {cls}" aria-hidden="true">{#each Array(lines) as _, i}<i class="sk" style="width:{i === lines - 1 && lines > 1 ? '62%' : width};height:{height || '.9em'}"></i>{/each}</span>
{:else}
  <i class="sk {variant} {cls}" aria-hidden="true" style="width:{variant === 'circle' ? height || '48px' : width};height:{height || (variant === 'circle' ? '48px' : '120px')}"></i>
{/if}

<style>
  .sk{display:block;border-radius:var(--r-s);background:linear-gradient(90deg,var(--data-track) 0 40%,color-mix(in srgb,var(--data-track) 55%,var(--bg)) 50%,var(--data-track) 60% 100%) 0 0/300% 100%;animation:sh 1.4s linear infinite}
  .circle{border-radius:50%}
  .block{border-radius:var(--r-l)}
  .txt{display:grid;gap:.55em}
  .view{min-height:calc(100vh - var(--nav-h))}
  .head{background:var(--surf)}
  .head .wrap{display:grid;gap:16px}
  .h1{width:min(720px,92%);height:clamp(2rem,1.3rem + 3vw,3.25rem)}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
  .card{height:180px;border-radius:var(--r-l)}
  @keyframes sh{from{background-position:100% 0}to{background-position:-200% 0}}
  @media (prefers-reduced-motion:reduce){.sk{animation:none}}
  @media (forced-colors:active){.sk{border:1px solid GrayText}}
</style>
