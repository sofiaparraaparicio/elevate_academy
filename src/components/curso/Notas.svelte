<!-- Pestaña Notas: texto libre del curso que se guarda solo (A.setNote) y solo ves tú. Props: mi. -->
<script>
  import {untrack} from 'svelte';
  import {datos, nota, A, estado, say} from '../../lib/store.svelte.js';
  import Button from '../ui/Button.svelte';
  let {mi} = $props();
  const mid = $derived(datos.M[mi].id);
  let txt = $state(untrack(() => nota(datos.M[mi].id)));
  /* si cambian desde otra pestaña o la nube y no estás escribiendo, se actualizan */
  let escribiendo = false, wT = 0;
  $effect(() => {const n = nota(mid); if (!escribiendo && n !== txt) txt = n});
  const input = e => {txt = e.currentTarget.value; escribiendo = true; clearTimeout(wT); wT = setTimeout(() => {escribiendo = false}, 1500); A.setNote(mid, txt)};
  const palabras = $derived(txt.trim() ? txt.trim().split(/\s+/).length : 0);
  let msg = $state('');
  const copiar = async () => {try {await navigator.clipboard.writeText(txt); msg = 'Notas copiadas.'} catch (e) {msg = 'No se han podido copiar: selecciona el texto y cópialo a mano.'} say(msg)};
</script>

<div class="notas read">
  <h2>Tus notas</h2>
  <p class="intro2">Resume con tus palabras, apunta dudas y enlaza tus proyectos. Se guardan solas y solo las ves tú.</p>
  <label for="notas-{mid}">Tus notas del curso {mi + 1}</label>
  <textarea id="notas-{mid}" rows="14" value={txt} oninput={input} placeholder="Por ejemplo: qué he entendido del módulo 1, qué me cuesta, enlace a mi cuaderno…" aria-describedby="nst-{mid}"></textarea>
  <div class="pie">
    <span id="nst-{mid}" class="fine">{estado.noteState}{estado.noteState && palabras ? ' · ' : ''}{palabras ? `${palabras} ${palabras === 1 ? 'palabra' : 'palabras'}` : ''}</span>
    <Button variant="secondary" size="sm" onclick={copiar} disabled={!txt.trim()}>Copiar notas</Button>
  </div>
  <p class="fine" role="status">{msg}</p>
</div>

<style>
  h2{font-size:var(--fs-2xl)}
  label{display:block;margin-top:var(--sp-5);margin-bottom:6px;font-weight:700;font-size:var(--fs-sm)}
  textarea{min-height:280px;line-height:var(--lh-text)}
  .pie{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;margin-top:var(--sp-3)}
</style>
