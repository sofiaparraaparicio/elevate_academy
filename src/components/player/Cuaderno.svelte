<!-- Cuaderno ejecutable del módulo (cuadernos/<id-módulo>.ipynb): se abre en Google Colab, cada ejercicio tiene una celda
     «Tu código» y otra «Comprobar» que dice qué falla sin dar la solución. Enlace a las soluciones, minutos estimados y casilla
     «Hecho». Solo aparece si el cuaderno existe (índice generado en el build: scripts/cuadernos.mjs).
     Props: mi, e (elemento cuaderno: e.nb = {id, t, min, n, sol}). -->
<script>
  import Button from '../ui/Button.svelte';
  import {A, cu, say} from '../../lib/store.svelte.js';
  import {colabUrl, REPO} from '../../lib/curso.js';
  import {dur} from '../../lib/util.js';
  let {mi, e} = $props();
  const nb = $derived(e.nb);
  const hecho = $derived(cu.eDone(mi, e));
  const c = $derived(cu.courseStat(mi));
  const opcional = $derived(c.inR && !c.scope.includes(e));
  const ruta = $derived(cu.ROUTE());
  /* en la ruta «Actualización 2026», algunos cuadernos solo con los ejercicios escogidos (handoff c56) */
  const PARCIAL = {actualizacion: {'m5-s4': 'los ejercicios 4 a 6', 'm6-s5': 'los ejercicios 1, 2, 6 y 7', 'm6-s6': 'los ejercicios 1 a 3, 6 y 7'}};
  const parcial = $derived((PARCIAL[ruta.id] || {})[nb.id] || '');
  const CLAVE = {'m7-s1': 'opcional', 'm7-s2': 'opcional', 'm7-s3': 'opcional'};
  const marcar = ev => {const on = ev.currentTarget.checked; A.markNotebook(mi, e.mod, on); say(on ? 'Cuaderno marcado como hecho.' : 'Cuaderno marcado como pendiente.')};
</script>

<p class="intro">{nb.n ? `${nb.n} ejercicios` : 'Ejercicios'} con código que se comprueban solos: escribes tu solución en la celda «Tu código» y la celda «Comprobar» te dice si funciona y, si no, qué falla, sin darte la solución. Unos {dur(e.min)}{parcial ? `, con ${parcial}` : ''}.</p>
{#if opcional}<p class="nota">En tu ruta este cuaderno es opcional: no cuenta en tus horas ni para completar el curso.</p>{/if}
{#if nb.id === 'm4-s6'}<p class="nota"><b>Proyecto guiado de retail.</b> Este cuaderno es un proyecto completo de previsión de demanda: puedes usarlo como base del proyecto del curso.</p>{/if}
{#if CLAVE[nb.id]}<p class="nota">No necesitas clave de API: las celdas que llaman a un modelo son opcionales y el cuaderno funciona sin ellas.</p>{/if}

<div class="acts">
  <Button href={colabUrl(nb.id)} target="_blank" rel="noopener">Abrir en Colab<span class="sr"> (se abre en otra pestaña)</span></Button>
  {#if nb.sol}<Button variant="tertiary" href={colabUrl(nb.id, true)} target="_blank" rel="noopener">Ver las soluciones<span class="sr"> (se abre en otra pestaña)</span></Button>{/if}
</div>

<ol class="pasos">
  <li>Ábrelo en Google Colab (necesitas una cuenta de Google; no hay que instalar nada) y guarda una copia en tu Drive con «Archivo → Guardar una copia en Drive», para que tus cambios no se pierdan.</li>
  <li>Ejecuta la celda de preparación y después cada ejercicio en orden: primero tu código, después «Comprobar».</li>
  <li>Si te atascas, vuelve a la lectura del tema. Las soluciones están para comparar cuando ya lo has intentado.</li>
</ol>

<label class="hecho ck ea-check">
  <input type="checkbox" checked={hecho} onchange={marcar} />
  <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  <span>Hecho: he terminado el cuaderno</span>
</label>
<p class="fine pie">También puedes descargarlo desde <a href="https://github.com/{REPO}/blob/main/cuadernos/{nb.id}.ipynb" target="_blank" rel="noopener">el repositorio del curso<span class="sr"> (se abre en otra pestaña)</span></a> y abrirlo con Jupyter en tu ordenador.</p>

<style>
  .intro{color:var(--ink-2);max-width:64ch}
  .nota{margin-top:var(--sp-3);padding:12px 14px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule);font-size:var(--fs-sm);max-width:64ch}
  .acts{display:flex;flex-wrap:wrap;gap:10px;margin:var(--sp-5) 0}
  .pasos{margin:0 0 var(--sp-5);padding-left:1.25em;display:grid;gap:6px;max-width:64ch;color:var(--ink-2)}
  .hecho{display:inline-flex;align-items:center;gap:10px;min-height:44px;font-weight:600;cursor:pointer}
  .hecho input{width:20px;height:20px;accent-color:var(--ok)}
  .pie{margin-top:var(--sp-4)}
  @media (forced-colors:active){.nota{border:1px solid CanvasText}}
</style>
