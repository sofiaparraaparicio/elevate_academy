# Contrato de la base de Elevate Academy v6 (Svelte 5 + Vite)

Lee esto y el código. La base ya resuelve estado, guardado, rutas, maquetación, sistema de diseño, apuntes y laboratorios.
Tu trabajo como agente de vistas es **sustituir una vista provisional de `src/views/` sin tocar lo demás**. Si necesitas algo
de la base que no existe, añádelo en tu vista o pídelo; no cambies `src/lib/`, `src/components/ui/`, `src/styles/tokens.css`
ni `src/data/` (los datos se generan).

Comportamiento de referencia: `/home/user/universitas-machina/js/app.js` (v5). Especificación: `scratchpad/SPEC_V6.md`
e informe `/home/user/informe-visual/index.html`. Español de España, de tú, sin exclamaciones ni culpa.

## 1. Órdenes

| Orden | Qué hace |
|---|---|
| `npm run dev` | servidor de desarrollo (http://localhost:5173/#inicio) |
| `npm run build` | build estático en `dist/` con rutas relativas (`base: './'`); antes regenera el índice de cuadernos y, al terminar, empaqueta `plantillas-proyecto/c<N>/` en `dist/plantillas-proyecto/c<N>.zip` (`scripts/plantillas-zip.mjs`) |
| `npm run preview` | sirve `dist/` en http://127.0.0.1:4173 |
| `npm test` | Vitest (lógica pura, 100 pruebas en la v7) |
| `npm run convertir` | regenera `src/data/`, `src/vendor/` y `src/styles/content-v5.css` desde la v5, y el índice de cuadernos (`scripts/cuadernos.mjs` → `src/data/cuadernos.js`) |
| `npm run medir` | con `preview` (o `servir`) en marcha: peso del JS inicial, CLS y LCP (Chromium, 3G y CPU ×4; `-- --lento` para Slow 3G); admite la URL base como argumento |
| `npm run servir` | sirve `dist/` con gzip bajo una subruta (`http://127.0.0.1:4174/publicado/elevate/`), como el iframe publicado |
| `npm run e2e` | Playwright (`playwright.config.js`): sirve `dist/` bajo la subruta y pasa `tests/v5/` y `tests/e2e/` (haz `npm run build` antes) |
| `node scripts/barrido.mjs <carpeta>` | con `servir` en marcha: todas las rutas × 6 anchos × 2 temas × (nuevo, con avance), más texto al 200 % y `forced-colors`; capturas en la carpeta |

Página interna con **todos los componentes en claro y en oscuro**: `#ui`.

## 2. Estructura

```
src/
  main.js, App.svelte          arranque y maquetación (cabecera / barra de foco, vista, pie, región viva, cierre)
  views/                        UNA VISTA POR ARCHIVO, cargada bajo demanda (views/index.js)
  components/                   Header, FocusBar, Footer, Logo, Isotipo, ThemeToggle, Blocks
  components/ui/                Button, Card, Chip, Badge, Tabs, Meter, Stat, Bullet, Ring, Closure, Empty, Tooltip, Sheet, Skeleton, DataTable
  lib/                          lógica pura portada de app.js (sin DOM) + store.svelte.js y router.svelte.js
  data/                         GENERADO: programa.js, estructura.js, indice.js (núcleo); estado.js, biblioteca.js,
                                glosario.js, apuntes/mN.js (bajo demanda)
  vendor/                       GENERADO: figs.js, illus.js, labs1.js, labs2.js (código imperativo de la v5 envuelto)
  styles/                       tokens.css, base.css (núcleo); content.css + content-v5.css (apuntes y laboratorios, bajo demanda)
scripts/convertir.mjs, scripts/medir.mjs, scripts/precarga-vista.js, scripts/minutos.json
tests/                          Vitest
```

## 3. Cómo crear (sustituir) una vista

Rutas → archivo (`router.svelte.js` → `ruta.name`):

| Hash | `ruta.name` | Archivo | Notas |
|---|---|---|---|
| `#inicio`, `#inicio/semana`, `#semana` | `inicio` | `Inicio.svelte` | `ruta.anchor === 'semana'` → ir a «Tu semana» (`id="semana"`) |
| `#estado` | `estado` | `Estado.svelte` | datos: `import('../data/estado.js')` |
| `#plan`, `#plan/rutas`, `#plan/calendario` | `plan` | `Plan.svelte` | anclas `id="rutas"`, `id="calendario"` |
| `#laboratorio` | `laboratorio` | `Laboratorio.svelte` | |
| `#lab-<nombre>` | `lab` | `Lab.svelte` | `ruta.lab` |
| `#glosario` | `glosario` | `Glosario.svelte` | datos: `import('../data/glosario.js')` → `[término, definición HTML, curso]` |
| `#biblioteca` | `biblioteca` | `Biblioteca.svelte` | datos: `import('../data/biblioteca.js')` |
| `#expediente`, `#expediente/s-datos` | `expediente` | `Expediente.svelte` | ancla `id="s-datos"` |
| `#accesibilidad` | `accesibilidad` | `Accesibilidad.svelte` | |
| `#modulo-N`, `#modulo-N/calificaciones\|notas\|recursos` | `curso` | `Curso.svelte` | `ruta.mi` (0–7), `ruta.tab`, `ruta.anchor` (p. ej. `i-m1a`, `s-entre`, `t-res`) |
| `#modulo-N/<módulo>/<elemento>` | `player` | `Player.svelte` | `ruta.el` (elemento de `cu.structOf`), **modo foco** |
| `#ui` | `ui` | `UI.svelte` | catálogo interno |
| `#incluye` | `incluye` | `Incluye.svelte` | v7: qué incluye y qué cuesta (precio de referencia, horas propias y externas, coste por ruta) |
| `#revisar`, `#revisar/<curso>`, `#revisar/<curso>/<entrega>` | `revisar` | `Revisar.svelte` | v7: revisión entre estudiantes (la subruta es parte de la clave: cambiarla vuelve a montar) |
| `#verificar`, `#verificar/<código>` | `verificar` | `Verificar.svelte` | v7: verificación pública de un certificado (también sin cuenta) |
| `#admin` | `admin` | `Admin.svelte` | v7: panel de gestión (solo `admins`) |

Una vista es un componente Svelte 5 (runes) que recibe **una prop: `ruta`** (copia fija de la ruta; `ruta.el` es el
mismo objeto que `cu.structOf(mi).els[k]`, compárala con `===`). Reglas:

1. **Un `<h1>`** por vista. App lo enfoca al llegar (no lo enfoques tú) y pone el título del documento (lo calcula el router).
2. **No pintes cabecera ni pie**: App pone `Header` (o `FocusBar` en el reproductor) y `Footer` (solo cuando la vista está lista).
3. Envuelve en `<section class="band">` + `<div class="wrap">` (o `.read` para columna de lectura); `class="band alt"` para la banda alterna.
4. Datos pesados: o bien `<script module> export async function load(ruta) {…}` (App muestra el esqueleto hasta que termina:
   úsalo para datos pequeños imprescindibles), o bien pinta ya lo que sale del índice y trae lo demás dentro con
   `cargarApuntes(mid)` / `import()` mostrando `<Skeleton>` del mismo tamaño (mejor para el LCP: así lo hace el `Player` provisional).
5. Anclas: pon `id` en la sección; App hace scroll y enfoca su título si `ruta.anchor` coincide. Al volver atrás, App restaura la posición.
6. Pestañas del curso: usa `<Tabs>` y llama a `setTab(id)` del router (cambia la URL sin crear entrada en el historial).
7. Reproductor: llama a `A.visit(mi, el)` al abrir un elemento (pone el curso «en curso» y alimenta «Reanudar»). El índice lateral
   en móvil va en `<Sheet side="left">`. Barras fijas ≤ 12 % de la pantalla (la barra de foco mide 48 px).
8. Anuncia los cambios con `say(texto)`; abre los momentos de cierre con `celebrar(id, {...})`.
9. Un solo botón principal (`<Button>` sin `variant`) por pantalla.
10. Sin estilos en línea salvo valores calculados (anchos de barras…). CSS con ámbito en el `<style>` del componente.

Esqueleto:

```svelte
<script>
  import {cu, se, A, datos, say} from '../lib/store.svelte.js';
  import Card from '../components/ui/Card.svelte';
  let {ruta} = $props();
  const c = $derived(cu.courseStat(ruta.mi));      // reactivo: se recalcula al cambiar el avance
</script>

<section class="band"><div class="wrap">
  <h1>{@html datos.M[ruta.mi].title}</h1>
  <Card>…</Card>
</div></section>
```

Para añadir una ruta nueva: añade la vista en `src/views/index.js`, el nombre en `VISTAS` y `TITLES` de `router.svelte.js`.

Reglas del enrutado (integración): App solo vuelve a montar o reenfocar cuando cambia `ruta.seq` (una navegación real). `setTab(id)` cambia la
pestaña y la URL sin entrada nueva en el historial y **sin** volver a montar la vista ni mover el foco. `qz.session()`, `qz.chkSession()` y demás
devuelven una copia superficial nueva en cada lectura (así `$derived` ve el cambio): no la modifiques, usa las acciones de `A`.

## 4. API del store (`src/lib/store.svelte.js`)

Todo lo que se lee de `cu`, `se`, `qz`, `g`, `nota`, `logros`, `esNuevo`, `apuntes` dentro de una plantilla o de `$derived` es
**reactivo**: se repinta solo cuando cambia el avance (aquí, en otra pestaña o desde la nube). Lo que cambia el avance va por `A`.

| Export | Qué es |
|---|---|
| `estado` | `$state`: `sync` (texto de guardado), `pill`, `noteState`, `lsWarn`, `cloud` (`off·connecting·ok·error`), `uid`, `team` (filas del panel de equipo o `null`), `anuncio`, `cierre`, `tema` |
| `datos` | `M` (cursos), `ROUTES`, `LABINFO` (`nombre → [título, descripción, curso]`), `WEEK`, `METHODS`, `AVISOS`, `IDX`, `EST` |
| `cu` | estructura y progreso (`lib/curso.js`) |
| `se` | semana y constancia (`lib/semana.js`) |
| `qz` | cuestionarios (`lib/cuestionarios.js`) |
| `A` | acciones (guardan, suben a la nube y repintan) |
| `g(k)` | valor guardado del progreso (p. ej. `g('name')`, `g('share')`) |
| `nota(mid)` | notas del curso; se cambian con `A.setNote(mid, texto)` |
| `logros()` | `[{id, ok, t, d}]` (10 logros de la v5) |
| `esNuevo()` | `true` si no hay avance: Inicio de presentación; si no, «Hola de nuevo» |
| `apuntes(mid)` / `cargarApuntes(mid)` | apuntes completos si ya están cargados / los carga (`import()` dinámico) |
| `pe` | persistencia: `exportJSON()`, `saveFile(nombre, datos, mime)` → `{ok,msg}`, `profiles(ids)`, `shareOn()`, `flushAll()`, `LSOK` |
| `say(t)` | región viva (`role=status`) |
| `celebrar(id, {titulo, cifra, frase, href?, accion?}, force?)` | momento de cierre, una vez por `id` (se guarda `cel:<id>`) |
| `setTema('light'\|'dark'\|'auto')`, `temaEfectivo()` | tema (solo en este dispositivo) |
| `elegirRuta(id)` | guarda la ruta y la anuncia con un único texto (lo usan Inicio para quien empieza y el Programa); devuelve el texto |

### `cu` (estructura y progreso)

- `structOf(mi)` → `{mi, id, nivel, habilidades, mods, proyecto, els}`. `mods[]`: `{id, t, desc, aprenderas, temas, recursos, els, pool, share, cont, final?}`.
  Elemento: `{key, type: 'lectura'|'practica'|'lab'|'recurso'|'quiz'|'examen'|'proyecto', title, min, mod, T? (tema), lab?, it? (recurso), spread?}`.
  `T`: `{t: {t (título HTML), id, min, labs}, k (índice en apuntes.temas), tk (clave guardada), dom}`.
- `courseStat(mi)` → `{inR, scope, graded, grade, gradeProvisional, delivered, sup, pct, started, next, ps, nt, tdone, hours, hoursDone, rem, st}`.
  `graded[]`: `{e, w, wInt (peso entero; suman 100), pass, score (0–1 o null), s0?, p?}`. **`grade`: nota provisional sobre lo entregado (null si nada)**;
  muéstrala como «Nota provisional» mientras `gradeProvisional`.
- `totals()` → `{H, cur, kn, acr, opt, rem, pay, sup, nmods, pct}` (horas de la ruta, cursadas, acreditadas, optativas, restantes, de pago; cursos completados).
- **v7, rutas:** `structOf(mi)` depende de la ruta y de «Solo recursos gratuitos» (se guarda por ruta: los elementos son los mismos objetos mientras no cambie
  ninguna de las dos). `scopeOf(mi, ruta?, gratis?)` aplica `temas`, `proyectos`, `variante`, `cuadernos`/`cuadernosOpcionales` de `ROUTES`.
  `horasDesglose(ruta?, gratis?)` → `{propias, proyectos, gratis, pago, total, porCurso}` (misma base que `horasPrograma`). `GRATIS()`, `routeSetOf(r, gratis)`,
  `sustitutosDe(id)`, `estadoRecurso(it)` → `{etq, alt, req, sust}` (etiqueta «De pago · núcleo de tu ruta», «Sustituido por…»), `rubOf(mi)` → rúbrica de la ruta
  `{proyecto, criterios, variante, pre}` (`rubrica.negocio` en las rutas sin código; niveles guardados en `rub:` o `rubn:`), `practicaOf(mid)`, `calificadasOf(mid)`,
  `quizPool(mi, md)` y `examPool(mi)` (bancos separados por `uso`, filtrados por los temas de la ruta y, en negocio, sin preguntas de código), `temasSet(r, mi)`, `projSet(r)`.
  Elemento nuevo `type: 'cuaderno'` (`e.nb = {id, t, min, n, sol}`) tras las lecturas del módulo; el elemento proyecto lleva `e.pjs` (los proyectos de la ruta).
- **Horas (una sola fuente):** `horasCurso(mi)`, `horasPrograma(ruta?)`, `horasPago(ruta?)`. No sumes horas por tu cuenta.
- `eDone(mi, e)`, `eFrac(mi, e)`, `elLink(mi, e)`, `modOf(mi, id)`, `elOf(mi, mod, key)`, `etype(e)` (en `lib/curso.js`), `modCounts(md)` → `{parts, min}`.
- `resumeOf(mi)` (enlace de **Reanudar**: último visitado sin terminar), `resumeEl(mi)`, `activeIdx()` (curso de «Continuar»), `curIdx()`, `stateWord(mi)`, `doneDate(mi)`.
- `deadlines(mi)` → `{idMódulo: 'AAAA-MM-DD'}`, `behind(mi)`, `modDone(mi, md)`; reajuste con `A.readjust(mi)`.
- `mqStatus(mi, md)` → `{at, best, pass, viaEx, last, lock, cur}`; `lastAtt(mid)`, `lockUntil(mid)`, `examBest(mid)`, `projState(mi)` → `{pass, legacy, score, crit, lv, rated}`, `rubCrit(mi)`.
- Recursos: `partsOf(it)`, `partsDone(it)`, `studied(it)`, `isDone(id)`, `ROUTE()`, `RS()` (ids de la ruta), `pace()`, `routeMods()`, `labsSorted()`, `coursesOfLab(lab)`, `temasOf(mid)`, `lecDone(mid, T)`, `temaState(mid, T)`, `poolOf(mid)`.
- Constantes exportadas de `lib/curso.js`: `PESOS {quiz:40, examen:35, proyecto:25}`, `NEED(mode, n)`, `MQNEED(n)`, `TL`, `ETYPE`, `recLabel`.

### `se` (semana)

`weekStats()` → `{total, streak, joker, weeks, first}`; **`ribbon(n=12)`** → `[{key, num, now, state:'ok'|'joker'|'miss'|'current', lv, letter}]`
(empieza en tu primera semana); `wkLv(k)`, `wkSteps(k)`, `wkHours(k)`, `wkCl(k)`, `wDone(k)`, `lvTarget(lv)`, `LV`, `planOf(k)`, `dueReviews()`,
`doneToday()`, `weekRows(lv?)` (semana tipo repartida), `calendar()` → `{rows:[{mi,start,len,ok}], weeks}`, `eta()` → `{done, rem, weeks, end, endSlow}`.
Semana actual: `WK()` de `lib/fechas.js`.

### `qz` (cuestionarios; necesitan los apuntes cargados para el texto de las preguntas)

`qById(qid)` → `{q, o, a, e, t}` o `null`; `optOrder(ctx, qid, q)` (orden de opciones); `chkSession(mid, T)` (práctica de una lectura, clave `chk:<mid>:<tk>`);
`session(clave)` (`prac:<mid>`, `rev:<mid>`, `diag:<mid>`); `diagSession(mid)`; `answered(S)`, `scoreOf(S)`; `draft(mid)`, `mqDraft(mid, md)`;
`warned(mid)`, `mqWarned(mid, md)`; `repasar(q, r)` → `{fails, temas:[{mid, T, mi}]}`; `correccion(q, r)` → `[{qid, q, r, ok, answer, right}]`; `wrongOf(mid)`.

### `A` (acciones)

`markItem(id, on)`, `markPart(id, k, on)`, `toggleKnown(id)`, `markElement(mi, e, on)` (lectura, laboratorio o recurso), `readToEnd(mi, e)`,
`touchLab(lab, mi=-1)` (dentro de un curso, `mi` del curso; en `#laboratorio`/`#lab-x`, `-1`: solo «probado»), `visit(mi, e)`,
`setRoute(id)`, `setPace(h)`, `setLevel(lv)`, `setNextLevel(lv)`, `setWeekHours(v)`, `addWeekHours(±0.5)`, `setPlanCourse(mi)`, `setGoal(t)`,
`setWeekClose(campo, valor)` (`obj`: `si|parte|no`; `hice|costo|ajusto`), `setName(t)`, `setNote(mid, t)`, `setRubric(mid, j, nivel)`, `setRubricUrl(mid, url)` → bool,
`readjust(mi)`, `setShare(on)` → bool (sin cuenta, `false`),
`answer(clave, qid, k)` → `{right, all, score, n, text}` (anuncia `text` con `say`), `markRead(mi, T, on)`, `chkMore(mid, T)`, `pracStart(mid, fallos)`,
`startTest(mid, 'dom'|'domino')`, `setDraft(mid, qid, k)`, `submitTest(mid)` → `'warn'|'pass'|'fail'`, `mqStart(mi, md)`, `setMqDraft(mid, md, qid, k)`,
`mqSend(mi, md)` → `'warn'|'pass'|'fail'`, `revStart(mid)`, `revClose(mid)`, `celebrate(id)`, `importJSON(texto)` → `{ok, msg}`, `resetProgress()`, `resetAll()` → `Promise<bool>`.

**v7, acciones nuevas:** `setGratis(on)`, `markNotebook(mi, md, on)`, `examenServidor(mid, resultado)` (guarda el examen corregido en el servidor en el
avance), `entregaAprobada(mid, on)`, `setAlfa(campo, valor)` (registro de alfabetización). **Textos largos bajo demanda:** las notas de los recursos y los textos y
cifras de las rutas están en `src/data/textos.js`; `cargarTextos()` los funde en `datos.M`/`datos.ROUTES` y `textos.cargados` dice si ya están (léelo en la plantilla
antes de `it.note`, `r.promesa`, `r.costeEuros`…). Plan e Incluye los esperan en `load()`.

Descargas (`lib/descargas.js`): `notesMd(i, M[i], apuntes, LABINFO)`, `notebook(i, M[i], apuntes)`, `makeZip([{name, text}])`, `progressHTML(datos, logoSvg)`;
guárdalas con `pe.saveFile(nombre, datos, mime)`. Exportar: `pe.saveFile('elevate-academy-avance-AAAA-MM-DD.json', pe.exportJSON(), 'application/json')`.
Utilidades: `lib/util.js` (`fmt`, `pl`, `dur`, `pctS`, `strip`, `esc`, `NB`…), `lib/fechas.js` (`TODAY`, `WK`, `shortD`, `longDate`, `dateTime`…).

## 5. Lo que ya está arreglado en la lógica (fase 1)

- **Laboratorio por curso:** marca `labc:<curso>:<lab>`; `lab:<lab>` es solo «probado» en la página Laboratorio. Migración v6: las marcas antiguas pasan
  a los cursos con avance propio. Un curso está «en curso» si lo abriste (`cstart`) o tiene avance propio.
- **Nota provisional** sobre lo entregado; pesos enteros que suman 100 (`wInt`).
- **Una sola fuente de horas** (`horasCurso`/`horasPrograma`): programa completo ≈ 878 h; negocio 222 h; datos 566 h; ingeniería 393 h.
- **Minutos de lectura** recalculados en `convertir.mjs`: `min = max(10, múltiplo de 5 hacia arriba de ceil(palabras/180) + práctica)`;
  práctica: 5 min por ejercicio, 3 por ejemplo resuelto, 2 por fórmula, 1 por figura, 3 por bloque de código + 1 por cada 10 líneas.
  Apuntes: 76,2 h → 31,2 h (detalle por tema en `scripts/minutos.json`). Laboratorio 15 min, práctica 5, cuestionario 15, examen 30.
- **Cinta de constancia** desde tu primera semana (`se.ribbon()`).
- **Reanudar** → último elemento visitado sin terminar del curso (`lastc:<curso>`), si no el siguiente pendiente.
- **Fracciones**: `<span class="frac">` con raya del ancho del término mayor (CSS en `content.css`).

Pendiente de las vistas (no es lógica): botón «Seguir» al aprobar y «Subir nota» secundario; correcta en verde (`--ok`) con icono y distinta de la
selección (`--sel`); índice del reproductor en hoja en móvil; botones que no se parten; texto al 200 % y alturas ≤ 480 px; pestaña visible; Inicio en dos
versiones; Mi progreso con 4 cifras; Bullet en calificaciones; momentos de cierre; gráficos con tooltip y tabla alternativa; estados vacíos.

## 6. Componentes

Apuntes y laboratorios:
- `<Blocks blocks={tema.b} curso={mi} />`: pinta los bloques con `renderBlocks` de la v5, dibuja figuras, monta laboratorios bajo demanda, resaltado de Python, copiar código.
- `use:lab={'temp'}` o `use:lab={{nombre, curso: mi, grande: true}}` (`lib/lab.js`): monta `LABS[nombre](el)`; `preloadLab(nombre)` para precargar.
- Ilustraciones de la v5: `const ILLUS = (await import('../vendor/illus.js')).default; {@html ILLUS[m.id]}`.

Marca: `<Isotipo size mono label />`, `<Logo width label academy accent />` (por debajo de 240 px usa la versión reducida).

`src/components/ui/` (props completas en el comentario de cabecera de cada archivo):

| Componente | Uso |
|---|---|
| `Button` | `variant` primary (por defecto) · secondary · tertiary · icon (con `label`) · danger; `size` sm; `href`; `pressed`; `block`; `wrap` (deja partir el texto; no afecta a `icon`); snippet `icon` |
| `Card` | `as`, `tone` default · tint · dark · flat, `pad`, `interactive` (+ enlace `class="stretch"`; se eleva y lleva brillo que sigue al puntero), `destacada` (borde con luz: lo que importa ahora) |
| `Chip` | estático o conmutador (`pressed`/`onclick`); `tone` accent · ok · warn · dark |
| `Badge` | `tone` ok («Completado» con chevron) · neutral · info · warn · provisional |
| `Tabs` | `tabs`, `bind:selected`, `label`, `idPrefix`, `onchange`, `sticky`; snippet `children(id)` con el panel. Indicador que se desliza y panel que sube al cambiar |
| `Meter` | `value`, `max`, `label` (obligatorio), `showValue`, `size`, `tone`. Se llena desde 0 la primera vez que se ve |
| `Stat` | `value`, `unit`, `label`, `sub`, `size` md · lg · xl (los negativos llevan el signo menos tipográfico U+2212). La cifra cuenta al aparecer (`use:contar`) |
| `Bullet` | `value` 0–1 o null, `target` (.8), `label`, `compact`. La barra crece al aparecer |
| `Ring` | `value` 0–100, `size`, `stroke`, `label`; snippet central. Se dibuja al aparecer (halo cian en oscuro y en banda navy) |
| `Closure` | lo pinta App con `celebrar()`; también usable con `bind:open`. Isotipo que sube con estela, ondas, cifra que cuenta y firma letra a letra |
| `FondoVivo` | fondo vivo de las portadas navy (primer hijo de una sección con `position:relative; overflow:hidden`): `red` (true), `isotipo` (false), `tono` hero · compacto. Ver §13 |
| `Palabras` | titular palabra a palabra, dentro del `h1`: `texto` (solo texto), `retraso`, `paso` |
| `Empty` | `titulo`, texto, snippet `action` |
| `Tooltip` | `text` (o `html`), disparador enfocable como hijo |
| `Sheet` | `bind:open`, `titulo`, `side` bottom · left · right; snippet `footer` |
| `Skeleton` | `variant` text · block · circle · view; `lines`, `height`, `width` |
| `DataTable` | `columns [{key,label,num}]`, `rows`, `caption`, `captionHidden`, `stack`, snippet `cell(row, col)` |

## 7. CSS y nombres

- Tokens en `src/styles/tokens.css` (comentario inicial = documentación). **Usa siempre variables.** Superficies: `--bg < --surf < --card < --card-2`;
  texto `--ink`, `--ink-2`, `--muted`; bordes `--rule`, `--rule-strong`, `--line`; acento `--link`, `--accent-fill`, `--focus`; **selección `--sel`/`--sel-bg` ≠ correcto `--ok`/`--ok-bg`**;
  datos `--data-track`, `--data-fill`, `--data-target`; elevación `--elev-1..3`; radios `--r-s/m/l/xl`; espacio `--sp-1..9`; movimiento `--t-fast/med/slow`, `--ease-out`.
- Banda navy: añade `class="on-dark"` (ajusta foco, enlaces, primario y medidores). Zonas con tema forzado: `.tema-claro`, `.tema-oscuro`.
- Globales (`base.css`): `.band`, `.band.tight`, `.alt`, `.wrap`, `.read`, `.sec-h`, `.sr`, `.fine`, `.muted`, `.lead`, `.intro2`, `.kicker`, `.num-f`, `.nw`, `.scroll`, `.tbl`.
  **No uses `.band` como nombre de clase dentro de un componente** (es global y lleva relleno).
- Clases de componentes: en español o abreviadas, en minúscula con guiones, con ámbito del componente. Para el HTML de `{@html}` usa `:global()` dentro de un contenedor propio.
- Movimiento reducido: las duraciones de los tokens valen 0; las animaciones nuevas deben respetar `prefers-reduced-motion`. Movimiento nuevo: §13.
- `forced-colors`: añade bordes (`CanvasText`/`ButtonText`) y `Highlight` en lo que indique estado (actual, seleccionado, progreso).
- Móvil desde 320 px; objetivos táctiles ≥ 44 px (40 en barras compactas).

## 8. Persistencia (no cambia respecto a la v5)

localStorage `umachina-progreso-v2` y `umachina-notas-v2` (`{schema:2, e, r:{clave:[valor, marca, dispositivo]}}`), `umachina-dev`, borradores en sessionStorage
`umachina-borrador-<mid>[-<módulo>]`; nube `data/users/<uid>/progreso`, `notas-v2`, `equipo/<uid>`; migración v1 (`umachina-ruta-v1`, documentos `ruta` y `notas`),
v4→v5 (`v5ok`, `mig:v5`, tras la primera copia de la nube si hay cuenta), v6 (`labc`, `mig:v6`) y v7 (`mig:v7`, ver abajo). Claves nuevas v6: `labc:`, `lastc:`, `cel:`.
Claves nuevas v7: `gratis` (1/0), `nbc:<curso>:<módulo>` (cuaderno hecho), `rubn:<curso>:<j>` (rúbrica sin código), `pjok:<curso>` (proyecto aprobado con la rúbrica
de la v6), `entok:<curso>` (entrega aprobada en el servidor), `alfa` (registro de alfabetización). Tema: `elevate-tema` (solo local).
**Migración v6 → v7** (`migV7`, una vez): el avance se identifica por id; los niveles de rúbrica guardados por posición se desplazan donde la v7 insertó un
criterio (m5 y m6 en la posición 0, m7 en la 4) y el proyecto aprobado con la rúbrica de la v6 queda `pjok`; `cdl:m8` se desplaza por el módulo nuevo m8-s6;
`gratis` = 1 para quien empieza y 0 para quien ya tenía avance. Prueba con un estado real: `tests/v5/06-estado-real-v6.spec.js` (`fixtures/generar-estado-v6.mjs`).
Aviso: una pestaña antigua de la v5 abierta a la vez descartaría al subir las claves nuevas de la v6 (ventana de transición; después no aplica).

## 9. Pruebas

Estado al cierre de la integración (3 de diciembre de 2026): **56 pruebas Vitest + 141 Playwright, todas en verde**. Tras el movimiento v6.1 (4 de diciembre): **75 Vitest + 151 Playwright, en verde**; barrido de 1624 combinaciones sin errores de consola ni desbordes (`npm test`, `npm run build && npm run e2e`).
Tras la v7 (4 de diciembre): **100 Vitest + 160 Playwright, en verde**; barrido de 1832 combinaciones sin desbordes (los únicos errores de consola son las llamadas a Supabase de `#verificar`, bloqueadas en este entorno). Lanza Playwright con cualquier `TZ`: `playwright.config.js` fija `TZ=Europe/Madrid` para Node.

- `npm test`: Vitest en `tests/*.test.js` con dobles (`tests/helpers.js`: `motor()`, `memStorage()`, `fakeCloud()`, `v2()`, `setClock` de `lib/fechas.js`).
  Cubre registros y fusión, validadores, localStorage, evento storage, nube con reintentos, pagehide, compartir, exportar, importar, borrar, migraciones v1/v5/v6,
  semana ISO, racha y comodín, cinta, estructura, horas, nota provisional, pesos, Reanudar, fechas sugeridas, cuestionarios, repasos, descargas y rutas.
- `tests/v5/`: las **77 pruebas Playwright de la v5 portadas** (guardado, fusión, pestañas, nube, compartir, migraciones, semana, cuestionarios,
  accesibilidad y descargas), con el mismo doble de `window.claude` (`tests/v5/helpers.js`), más **2 de migración real**: `05-estado-real-v5.spec.js`
  abre en la v6 un estado guardado real de la v5 (`fixtures/estado-v5.json`, generado por `fixtures/generar-estado-v5.mjs` sobre la web v5) desde
  localStorage y desde la nube, y comprueba que no se pierde ningún registro (mismo valor y misma marca de tiempo) ni nada visible.
- `tests/e2e/`: las suites de cada área de vistas (inicio, curso, player, referencia): 62 pruebas.
- Todo corre contra `dist/` servido bajo la subruta `/publicado/elevate/` (`scripts/servir.mjs`), como se publica dentro de un iframe.
- Barrido (`scripts/barrido.mjs`): 1624 combinaciones (todas las rutas, un elemento de cada tipo en el reproductor, 6 anchos, 2 temas, persona nueva
  y con avance; vistas principales con texto al 200 % y con colores forzados): sin errores de consola ni desbordes.

## 10. Medición del arranque (integración final, 3 de diciembre de 2026)

`npm run build`, `npm run servir` y `npm run medir -- http://127.0.0.1:4174/publicado/elevate/`. Chromium, red «3G» de DevTools (1,44 Mbps, 562,5 ms),
CPU ×4, servidor con gzip. Peor valor de tres pasadas.

| Medida | Valor | Objetivo |
|---|---|---|
| JS inicial (gzip) | **89,5 KB** en 2 archivos: núcleo 63,5 KB + `ui` 28,1 KB (componentes del sistema y bloques internos de Svelte) | ≤ 120 KB |
| CSS inicial (gzip) | 9,9 KB | |
| CLS (`#inicio`, `#plan`, `#modulo-3`, reproductor) | **0,000–0,001** | < 0,05 |
| LCP `#inicio` móvil / escritorio | **2,22 s / 2,10 s** | < 2,5 s |
| LCP `#plan` móvil / escritorio | **2,28 s / 2,26 s** | < 2,5 s |
| LCP `#modulo-3` móvil / escritorio | **2,26 s / 2,27 s** | < 2,5 s |
| LCP reproductor `#modulo-3/m3-s1/tema-m3-repaso` móvil / escritorio | **2,52 s / 2,40 s** (el mayor elemento es el texto de la lectura) | < 2,5 s (en el límite) |

Cambios de la integración que bajaron el LCP de 4–5 s a ≈ 2,2 s: un solo fragmento `ui` para los componentes compartidos (antes cada vista pedía
10–15 archivos pequeños en cascada), `crossorigin` en la precarga de la hoja de estilo de la vista (evitaba una segunda descarga), precarga de los
datos que la vista pide al cargarse (p. ej. `estado.js` en el Programa) y sin precarga de fuentes en `index.html` (competían con el JS; `font-display:swap`).
Probado y descartado: precargar los apuntes con `import()` en lugar de `modulepreload` (sin mejora medible).
Sin gzip en el servidor las cifras empeoran ≈ 1,3 s: publica con compresión.

## 11. Publicar

`dist/` es autocontenido: rutas relativas (`./assets/…`, `./img/…`), sin service worker, sin CDN ni fuentes externas. Funciona en cualquier subruta
y dentro de un iframe de otro origen (comprobado). Sube la carpeta tal cual.

## 12. Cuentas propias (fuera de claude.ai)

- Dentro de claude.ai (`window.claude`) nada cambia. Fuera, sin sesión: solo localStorage. Con sesión de Supabase: `persistencia` arranca con
  `src/lib/nube-supabase.js`, un adaptador con la misma interfaz que `window.claude` (`documentos`, `equipo`, `admins`, `perfiles`; Realtime).
- `src/lib/cuenta.svelte.js` (JS inicial, pequeño): configuración pública, estado `cuenta` ({disponible, comprobando, sesion, recuperando, aviso}),
  `nubeInicial()` (lo usa `store.svelte.js`), `cliente()` (carga `@supabase/supabase-js` con `import()`; en pruebas lo sustituye `window.__elevateSupabase`).
- `src/lib/cuenta-acciones.js` (bajo demanda): registrar, entrar, recuperar, cambiar nombre y contraseña, salir, borrar la cuenta, errores en español.
- Vistas `#cuenta` (`#cuenta/crear|entrar|recuperar|salir`) y `#privacidad`. Entrar y salir recargan la página (persistencia arranca una vez).
- Pruebas: `tests/nube-supabase.test.js` (Vitest) y `tests/cuentas/` (Playwright), con el doble `tests/dobles/supabase-falso.js`.
- Publicar: `.github/workflows/pages.yml` (GitHub Pages con las acciones oficiales).

## 13. Movimiento («todo sube», v6.1, 3 de diciembre de 2026)

Principio: lo que entra, entra **desde abajo**; las cifras se **construyen** desde 0; un solo momento orquestado por portada
(fondo → titular → isotipo con estela → cifras) y, después, solo lo que responde a lo que haces. Nada que tape el contenido si
el JS falla, nada que retrase el LCP y, con `prefers-reduced-motion: reduce`, **nada se mueve** (valor final directo).

**Tokens** (`tokens.css`): `--t-enter` (.7s, entradas) · `--t-draw` (1.1s, cifras, barras y anillos) · `--t-ambient` (28s, deriva
de los fondos) · `--ease-rise` (sube y se posa) · `--ease-press` (rebote corto al pulsar) · `--stagger` (60ms) · `--rise` (18px) ·
`--glow` (halo cian de lo destacado; más intenso en oscuro). Con movimiento reducido valen 0.

**Acciones** (`src/components/ui/movimiento.js`; van en el fragmento `ui`, sin librerías):

| Acción | Uso |
|---|---|
| `use:revelar` / `use:revelar={{hijos: ':scope > li', inverso}}` | la pieza (o sus hijos, escalonados 60 ms) sube y aparece al entrar en pantalla. Lo que ya se ve al montar se queda quieto; lo de abajo se esconde con el primer aviso de IntersectionObserver (sin medir al montar). `inverso`: del último al primero (una pila que se construye desde abajo, p. ej. la pila de Estado) |
| `use:contar` / `use:contar={valor}` | la primera cifra del texto cuenta desde 0 al verse (y desde el valor anterior si cambia). El texto real no cambia (lectores de pantalla y pruebas leen el final); el número se pinta en `::after` |
| `use:brillo` / `use:brillo={activo}` | luz cian que sigue al puntero (solo con ratón); la pieza necesita `position` |
| `use:enVista` | pone `data-pausa` fuera de pantalla o con la pestaña oculta (lo usa FondoVivo para pausar) |
| `use:alAparecer={fn}` | `fn()` una vez, la primera vez que se ve (Meter, Ring, Bullet) |
| `quieto()` | `true` si hay que respetar «reducir movimiento» |

**Clases globales** (`src/styles/movimiento.css`, en el CSS inicial): `.ea-sube` (entrada al montar, escalonable con `--rv-i`; no en
el elemento LCP) · `.ea-alza` (solo transform, para la primera pantalla) · `.ea-check` (casilla «hecho» con check que se dibuja:
`<label class="ck ea-check"><input type="checkbox">` + `<svg viewBox="0 0 24 24"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5"/></svg>`) ·
`.ea-destacada` (borde con luz) · `.ea-trazo` (icono que se dibuja; el `path` con `pathLength="1"`). Las `.ea-rv*` y `.ea-cuenta` las ponen las acciones.

**Componentes**: `FondoVivo` (malla de luz azul/cian que deriva, rejilla de puntos que sube, red neuronal con pulsos de izquierda a
derecha y de abajo arriba, isotipo que sube con estela). El primer pintado solo lleva una luz quieta; las capas llegan en
`requestIdleCallback` y se funden (no compiten con el LCP). Sin red en móvil (el texto ocupa todo el ancho) y con la luz más baja;
contraste del texto medido sobre el píxel más claro de cuatro instantes: ≥ 6,9:1. `Palabras` (titular por palabras, solo
transform y opacidad). Dónde están: Inicio (las dos versiones), Programa, cabeceras de referencia (Estado, Laboratorio, Glosario,
Biblioteca, Accesibilidad, Cuenta) y página del curso (sin red donde hay contenido a la derecha).

**Transición entre vistas** (App): con View Transitions, el cambio va en `document.startViewTransition` (fundido de la raíz; la
cabecera no cambia). Mientras llega la vista nueva sigue la vieja con `aria-busy=true`; si tarda más de 180 ms sale el esqueleto y
la vista entra con `.ea-vista-entra`. La primera vista no se anima. El reproductor no cambia de vista al pasar de elemento: el
elemento nuevo sube un poco (Web Animations) y, en la barra, «Completado» dibuja su check y la barra de lectura lleva punta luminosa.

**Reglas para quien añada movimiento**: solo `transform`/`opacity` (y `filter` ligero); fondos animados pausados fuera de pantalla;
nada en el elemento LCP que empiece en opacidad 0 con retraso; nada que dependa de medir el DOM al montar (usa IntersectionObserver);
nada imprescindible solo en la animación; sin parpadeos de más de 3 por segundo; pruébalo con `reducedMotion: 'reduce'`.

**Medición v7** (una pasada, misma máquina): JS inicial **96,8 KB** gzip (las notas de los recursos y los textos de las rutas van aparte, en `textos.js`) · CSS 12,9 KB · CLS 0,000–0,001 · LCP `#inicio` 2,28–2,55 s · `#plan` 2,48–2,85 s · `#modulo-3` 2,46–2,53 s · reproductor 2,51–2,60 s.

**Medición tras el movimiento** (`npm run medir`, misma máquina, tres pasadas intercaladas con la versión anterior; mediana antes → después):
JS inicial 91,7 → **94,8 KB** gzip (≤ 100) · CSS inicial 10,2 → 12,9 KB · CLS 0,000–0,001 sin cambios ·
LCP `#inicio` 2,14 → 2,22 s (móvil) y 2,20 → 2,30 s (escritorio) · `#plan` 2,36 → 2,34 / 2,40 → 2,43 · `#modulo-3` 2,36 → 2,37 / 2,26 → 2,29 ·
reproductor 2,44 → 2,41 / 2,40 → 2,48. El ruido entre pasadas es de ±0,3 s; mide siempre intercalando con la versión de referencia.
Nota de pruebas: `tests/e2e/inicio.spec.js` («repasos») compara la fecha del navegador (Europe/Madrid) con `TODAY()` en Node: entre las
23:00 y las 24:00 UTC falla si Node no corre en hora de Madrid. Lánzalo con `TZ=Europe/Madrid npm run e2e` (no es del movimiento).


## 14. Evaluación verificable, cuadernos y transparencia (v7, 4 de diciembre de 2026)

Principio: **lo que certifica se decide en el servidor**. Los cuestionarios de práctica y de módulo siguen en el navegador; el examen final, el proyecto y los
certificados son verificables con cuenta propia (fuera de claude.ai). Sin cuenta o en claude.ai, el examen es de práctica (con aviso) y el proyecto, autoevaluado.

**Esquema** (`supabase/migraciones/2026-12-04-evaluacion.sql`, aplicado como `evaluacion_verificable` y `examen_ruta_pocos_temas`):

| Objeto | Qué es | Acceso |
|---|---|---|
| `banco_examen(id 'mN-<md5>', curso, q, o, a, e, t, tema, num, codigo, negocio, activo)` | banco privado del examen (se carga aparte, nunca en el repositorio) | RLS sin políticas y sin permisos: nadie lo lee |
| `intentos_examen(id, user_id, curso, variante, ruta, modo, preguntas, respuestas, inicio, limite, enviado, aciertos, total, aprobado, repasar)` | intentos | su dueño lee; se escribe solo por RPC |
| `entregas(id, user_id, curso, variante, version, url_repo, url_demo, memoria, creado, estado, resuelto)` | proyecto (una activa por curso; `pendiente`·`aprobada`·`a_mejorar`·`sustituida`) | su dueño lee; RPC |
| `revisiones`, `asignaciones` | revisiones anónimas y entregas asignadas a quien revisa | solo RPC |
| `certificados(codigo 'EA-XXXX-XXXX-XXXX-XXXX', user_id, objetivo, tipo, variante, nombre, emitido, detalle, revocado)` | certificado de curso o de ruta | su dueño lee; verificación pública por RPC |
| `privado.rutas_cursos(ruta, curso, variante, temas, proyecto)`, `privado.rubricas(curso, variante, n)` | configuración: temas del examen por ruta y número de criterios | esquema no expuesto |

**RPC** (todas `security definer` con `search_path = ''`; internas en `privado`): `empezar_examen(curso, variante, ruta, modo)` (10 preguntas sin `a` ni `e`,
temas distintos, sin repetir las vistas mientras queden; 60 min; si suspendiste hace < 24 h, error `espera` con la hora en `details`), `enviar_examen(intento,
respuestas)` (aciertos, total, aprobado con 8/10 o 9/10 en «Ya lo domino», temas a repasar), `enviar_entrega(curso, variante, url_repo, url_demo, memoria)`,
`mi_entrega(curso)`, `pedir_entrega_para_revisar(curso[, entrega])` (solo con el examen aprobado en el servidor, o admin), `enviar_revision(entrega, niveles,
comentario)` (aprobada con 2 revisiones sin ningún 0 o con la de un admin; «a mejorar» con un 0), `emitir_certificado(objetivo[, variante])` (curso `mN` o ruta),
`revocar_certificado(codigo)`, `verificar_certificado(codigo)` (también `anon`), `estado_evaluacion()` (resumen para la interfaz), `admin_resumen()`.
Errores: `message` = clave (`espera`, `sin_examen`, `no_asignada`, `propia`, `niveles`, `comentario`, `sin_nombre`, `no_cumple`…) traducida en `src/lib/evaluacion.js`.
Las reglas están duplicadas a propósito en `src/lib/evaluacion-reglas.js` (las usa el doble de las pruebas): si cambias una, cambia las dos.

**Cargar el banco** (privado): `node scratchpad/v7/cargar-banco.mjs` genera `sql/banco-mN.sql` y `sql/config.sql` (idempotentes) que se aplican con
`execute_sql` del MCP de Supabase. Quién gestiona: añade su `user_id` a `admins` en el panel de Supabase.

**Interfaz:** `src/lib/evaluacion.js` (bajo demanda: RPC y textos), `components/eval/` (`ExamenServidor`, `Entrega`, `Certificados`), vistas `Revisar`,
`Verificar`, `Admin`, `Incluye`; Mi progreso con «Tus certificados» (`#expediente/certificados`) y la «Constancia de formación en IA» (`#expediente/alfabetizacion`,
`src/lib/alfabetizacion.js`: CSV, documento imprimible y combinar CSV de equipo). Cuadernos: `components/player/Cuaderno.svelte`; plantillas de trabajo por
módulo y de proyecto: `src/lib/plantillas.js`.

**Pruebas v7:** Vitest `tests/evaluacion.test.js` (selección, corrección, estados y validaciones; recorridos con el doble) y `tests/v7-rutas.test.js` (horas por ruta
frente a las cifras de `ROUTES`, alcance con temas y proyectos, cuadernos, «Solo recursos gratuitos», bancos separados, migración v6 → v7). Playwright:
`tests/cuentas/evaluacion.spec.js`, `tests/e2e/v7.spec.js`, `tests/v5/06-estado-real-v6.spec.js`. Seguridad del servidor probada con SQL (transacción que se
deshace, `set role authenticated`/`anon` y `request.jwt.claims`): ver el informe de la integración v7.
