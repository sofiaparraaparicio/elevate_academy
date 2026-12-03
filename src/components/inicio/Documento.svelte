<!-- Documento de progreso: nombre opcional, descarga (.html autónomo con progressHTML) y «Copiar resumen».
     Props: principal (true: «Descargar» es el primario de la pantalla). -->
<script>
  import {A, g, pe, say} from '../../lib/store.svelte.js';
  import {progressHTML} from '../../lib/descargas.js';
  import Card from '../ui/Card.svelte';
  import Button from '../ui/Button.svelte';
  import {datosDocumento, logoSvg, resumenTexto, copiar} from './util.js';

  let {principal = true} = $props();
  let msg = $state('');
  const nombre = $derived(g('name') || '');

  const descargar = async () => {
    const r = await pe.saveFile('mi-progreso-elevate-academy.html', progressHTML(datosDocumento(), logoSvg()), 'text/html;charset=utf-8');
    msg = r && r.msg ? r.msg : 'Documento descargado.'; say(msg);
  };
  const copia = async () => {const ok = await copiar(resumenTexto()); msg = ok ? 'Resumen copiado. Pégalo donde quieras.' : 'No se ha podido copiar. Descarga el documento en su lugar.'; say(msg)};
</script>

<Card as="section" labelledby="doc-t">
  <h2 id="doc-t">Documento de progreso</h2>
  <p class="tx">Un resumen de tu avance para guardar o enseñar. No es un título ni un certificado oficial.</p>
  <label for="doc-nombre">Tu nombre en el documento <span class="opc">(opcional)</span></label>
  <input id="doc-nombre" type="text" maxlength="80" autocomplete="name" value={nombre} oninput={e => A.setName(e.currentTarget.value)} aria-describedby="doc-nombre-d" />
  <p class="fine" id="doc-nombre-d">Solo aparece aquí y en tus descargas. No escribas datos como el DNI.</p>
  <div class="act">
    <Button variant={principal ? 'primary' : 'secondary'} onclick={descargar}>Descargar</Button>
    <Button variant="secondary" onclick={copia}>Copiar resumen</Button>
  </div>
  <p class="fine msg" aria-live="polite">{msg}</p>
</Card>

<style>
  h2{font-size:var(--fs-xl)}
  .tx{font-size:var(--fs-sm);color:var(--ink-2);margin:8px 0 16px}
  label{display:block;font-size:var(--fs-sm);font-weight:600;margin-bottom:4px}
  .opc{font-weight:400;color:var(--muted)}
  .fine{margin-top:4px}
  .act{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}
  .msg:empty{display:none}
  .msg{margin-top:10px}
</style>
