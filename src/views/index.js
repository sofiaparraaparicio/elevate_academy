/* Vistas, cargadas bajo demanda con import() dinámico (un fragmento por vista).
   Nombre de ruta (router.svelte.js → ruta.name) → cargador. Para crear una vista nueva, añádela aquí y en VISTAS del router. */
export const VIEWS = {
  inicio: () => import('./Inicio.svelte'),
  estado: () => import('./Estado.svelte'),
  plan: () => import('./Plan.svelte'),
  laboratorio: () => import('./Laboratorio.svelte'),
  lab: () => import('./Lab.svelte'),
  glosario: () => import('./Glosario.svelte'),
  biblioteca: () => import('./Biblioteca.svelte'),
  expediente: () => import('./Expediente.svelte'),
  accesibilidad: () => import('./Accesibilidad.svelte'),
  curso: () => import('./Curso.svelte'),
  player: () => import('./Player.svelte'),
  cuenta: () => import('./Cuenta.svelte'),
  privacidad: () => import('./Privacidad.svelte'),
  ui: () => import('./UI.svelte'),
  incluye: () => import('./Incluye.svelte'),
  revisar: () => import('./Revisar.svelte'),
  verificar: () => import('./Verificar.svelte'),
  admin: () => import('./Admin.svelte')
};
