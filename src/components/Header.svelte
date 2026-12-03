<!-- Cabecera global: marca, menú (compacto en móvil), cambio de tema y cuenta (solo fuera de claude.ai: «Entrar» sin sesión;
     con sesión, iniciales y nombre con su menú: Mi progreso, Tu cuenta, Salir). Altura fija (--nav-h) para que la carga no salte. -->
<script>
  import Isotipo from './Isotipo.svelte';
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import {activo, ruta} from '../lib/router.svelte.js';
  import {cuenta, iniciales} from '../lib/cuenta.svelte.js';
  const LINKS = [['#inicio', 'Inicio'], ['#estado', 'Estado de la IA'], ['#plan', 'Programa'], ['#laboratorio', 'Laboratorio'], ['#glosario', 'Glosario'], ['#biblioteca', 'Biblioteca'], ['#expediente', 'Mi progreso']];
  let open = $state(false), tg = $state(), nav = $state(), cta = $state(false), ctaBt = $state(), ctaBox = $state();
  $effect(() => {ruta.seq; open = false; cta = false});
  const key = e => {if (e.key !== 'Escape') return; if (cta) {cta = false; ctaBt?.focus()} else if (open) {open = false; tg?.focus()}};
  const outside = e => {if (open && nav && !nav.contains(e.target)) open = false; if (cta && ctaBox && !ctaBox.contains(e.target)) cta = false};
  const corto = s => {const n = (s.nombre || s.email.replace(/@.*/, '')).trim().split(/\s+/)[0]; return n.length > 14 ? n.slice(0, 13) + '…' : n};
</script>

<svelte:window onkeydown={key} onclick={outside} />
<header class="hdr" bind:this={nav} data-open={open || undefined}>
  <div class="in">
    <a class="brand" href="#inicio" aria-label="Elevate Academy, inicio"><Isotipo size={34} /><Logo width={132} /></a>
    <nav id="menu" class="links" aria-label="Secciones">
      {#each LINKS as [href, t]}<a {href} aria-current={activo(href) ? 'page' : undefined}>{t}</a>{/each}
    </nav>
    <div class="tools">
      <ThemeToggle />
      {#if cuenta.disponible}
        {#if cuenta.sesion}
          <div class="cta" bind:this={ctaBox}>
            <button type="button" class="cbt" bind:this={ctaBt} aria-expanded={cta} aria-controls="menu-cuenta" onclick={() => {cta = !cta; open = false}}>
              <span class="ini" aria-hidden="true">{iniciales(cuenta.sesion)}</span><span class="nm"><span class="sr">Tu cuenta: </span>{corto(cuenta.sesion)}</span>
            </button>
            {#if cta}
              <ul class="cmenu" id="menu-cuenta">
                <li class="quien" aria-hidden="true">{cuenta.sesion.email}</li>
                <li><a href="#expediente">Mi progreso</a></li>
                <li><a href="#cuenta">Tu cuenta</a></li>
                <li><a href="#cuenta/salir">Salir</a></li>
              </ul>
            {/if}
          </div>
        {:else if cuenta.comprobando}
          <span class="cbt hueco" aria-hidden="true"></span>
        {:else}
          <a class="cbt entrar" href="#cuenta/entrar" aria-current={ruta.name === 'cuenta' ? 'page' : undefined}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg><span class="nm">Entrar</span></a>
        {/if}
      {/if}
      <button type="button" class="tg" bind:this={tg} aria-expanded={open} aria-controls="menu" onclick={() => (open = !open)}><span class="bars" aria-hidden="true"></span><span class="tgt">Menú</span></button>
    </div>
  </div>
</header>

<style>
  .hdr{position:sticky;top:0;z-index:40;height:var(--nav-h);background:color-mix(in srgb,var(--bg) 86%,transparent);backdrop-filter:saturate(1.4) blur(14px);-webkit-backdrop-filter:saturate(1.4) blur(14px);border-bottom:1px solid var(--rule)}
  .in{display:flex;align-items:center;gap:20px;height:calc(var(--nav-h) - 1px);max-width:calc(var(--wrap) + 2 * var(--gut));margin:0 auto;padding-inline:var(--gut)}
  .brand{display:flex;align-items:center;gap:10px;color:var(--ink);text-decoration:none;flex:none;border-radius:var(--r-s)}
  .links{display:flex;gap:2px;margin-left:auto}
  .links a{display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:var(--r-m);color:var(--ink-2);font:600 var(--fs-sm)/1 var(--font-text);text-decoration:none;white-space:nowrap;transition:background-color var(--t-fast),color var(--t-fast)}
  .links a:hover{background:color-mix(in srgb,var(--ink) 6%,transparent);color:var(--ink)}
  .links a[aria-current=page]{color:var(--ink);background:color-mix(in srgb,var(--accent-fill) 12%,transparent);box-shadow:inset 0 -2px 0 var(--accent-fill)}
  .tools{display:flex;align-items:center;gap:8px;flex:none}
  .tg{display:none;align-items:center;gap:8px;min-height:40px;padding:6px 12px;background:transparent;border:1px solid var(--rule-strong)}
  .bars,.bars::before,.bars::after{display:block;width:16px;height:2px;background:currentColor;border-radius:2px;position:relative;transition:transform var(--t-fast)}
  .bars::before,.bars::after{content:"";position:absolute;left:0}.bars::before{top:-5px}.bars::after{top:5px}
  [data-open] .bars{background:transparent}[data-open] .bars::before{transform:translateY(5px) rotate(45deg)}[data-open] .bars::after{transform:translateY(-5px) rotate(-45deg)}
  @media (max-width:1080px){
    .links{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;gap:2px;padding:10px var(--gut) 16px;background:var(--card);border-bottom:1px solid var(--rule);box-shadow:var(--elev-2)}
    [data-open] .links{display:flex}
    .links a{min-height:48px;font-size:var(--fs-md)}
    .tools{margin-left:auto}
    .tg{display:inline-flex}
  }
  @media (max-width:400px){.brand :global(.logo){width:108px;height:auto}.tg{padding-inline:10px}}
  /* cuenta */
  .cta{position:relative}
  .cbt{display:inline-flex;align-items:center;gap:8px;min-height:40px;height:40px;padding:0 12px 0 4px;border-radius:var(--r-pill);border:1px solid var(--rule-strong);background:transparent;color:var(--ink);font:600 var(--fs-sm)/1 var(--font-text);text-decoration:none;white-space:nowrap;cursor:pointer}
  .cbt:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
  .entrar{padding:0 14px 0 10px}
  .entrar svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round}
  .entrar[aria-current=page]{box-shadow:inset 0 0 0 1px var(--accent-fill)}
  .hueco{width:40px;padding:0;border-color:transparent;cursor:default}
  .ini{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--accent-fill);color:var(--on-accent);font:700 var(--fs-xs)/1 var(--font-text);letter-spacing:.02em}
  .cmenu{position:absolute;right:0;top:calc(100% + 8px);min-width:220px;max-width:calc(100vw - 24px);margin:0;padding:8px;list-style:none;background:var(--card);border:1px solid var(--rule);border-radius:var(--r-m);box-shadow:var(--elev-2);z-index:45}
  .cmenu a{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:var(--r-s);color:var(--ink);font-weight:600;text-decoration:none}
  .cmenu a:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
  .quien{padding:6px 12px 10px;margin-bottom:4px;border-bottom:1px solid var(--rule);font-size:var(--fs-xs);color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  /* en pantallas estrechas, solo el icono o las iniciales (40 px) y «Menú» sin texto visible */
  @media (max-width:1280px) and (min-width:1081px){.cbt .nm{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.cbt{padding:0 4px}.entrar{width:40px;justify-content:center;padding:0}}
  @media (max-width:560px){.cbt .nm{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.cbt{padding:0 4px}.entrar{width:40px;justify-content:center;padding:0}.tools{gap:6px}}
  @media (max-width:420px){.in{gap:12px}.tg .tgt{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}.tg{width:40px;padding:0;justify-content:center}}
  @media (forced-colors:active){.links a[aria-current=page]{outline:2px solid Highlight}.ini{border:1px solid CanvasText}}
</style>
