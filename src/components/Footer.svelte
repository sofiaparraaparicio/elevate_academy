<!-- Pie global. App lo muestra solo cuando la vista está lista (así no se pinta antes que el contenido). -->
<script>
  import Isotipo from './Isotipo.svelte';
  import Logo from './Logo.svelte';
  import {activo} from '../lib/router.svelte.js';
  const LINKS = [['#inicio', 'Inicio'], ['#estado', 'Estado de la IA'], ['#plan', 'Programa'], ['#laboratorio', 'Laboratorio'], ['#glosario', 'Glosario'], ['#biblioteca', 'Biblioteca'], ['#expediente', 'Mi progreso'], ['#incluye', 'Qué incluye'], ['#verificar', 'Verificar un certificado'], ['#accesibilidad', 'Accesibilidad'], ['#privacidad', 'Privacidad']];
</script>

<footer class="foot on-dark">
  <div class="in">
    <div class="lock"><Isotipo size={64} /><Logo width={190} label="Elevate Academy" /><p class="sig" lang="en">PROGRESS IS BUILT.</p></div>
    <div class="t">
      <p>Elevate Academy es un programa de formación de ELEVATE. No es un centro oficial ni expide títulos oficiales. Los cursos externos pertenecen a sus autores y plataformas; ELEVATE no está afiliada a ellas.</p>
      <p>Itinerario, apuntes y laboratorios elaborados con ayuda de Claude (Anthropic) en diciembre de 2026. Los enlaces llevan a Coursera, YouTube y otros sitios; sus precios, duraciones y condiciones pueden cambiar.</p>
      <nav aria-label="Pie de página">{#each LINKS as [href, t]}<a {href} aria-current={activo(href) ? 'page' : undefined}>{t}</a>{/each}</nav>
    </div>
  </div>
</footer>

<style>
  .foot{background:var(--band);color:#e8eef7;padding:clamp(40px,6vw,72px) var(--gut) 40px;border-top:3px solid;border-image:var(--grad) 1}
  .in{display:grid;grid-template-columns:minmax(200px,280px) minmax(0,1fr);gap:32px 64px;max-width:var(--wrap);margin:0 auto}
  .lock{display:grid;gap:14px;justify-items:start;color:#fff}
  .sig{font:600 var(--fs-xs)/1 var(--font-disp);letter-spacing:.34em;color:#9fb0c8}
  .t{display:grid;gap:12px;font-size:var(--fs-sm);color:#b9c6d8;max-width:72ch}
  nav{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:8px}
  nav a{color:#e8eef7;font-weight:600;min-height:32px;display:inline-flex;align-items:center}
  nav a[aria-current=page]{text-decoration-thickness:3px;text-decoration-color:#00D9FF}
  @media (max-width:800px){.in{grid-template-columns:minmax(0,1fr)}}
</style>
