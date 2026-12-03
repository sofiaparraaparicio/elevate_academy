<!-- Ilustraciones propias de las vistas de referencia: trazo de 2 px sobre la banda navy, acentos en el degradado de la
     marca (azul → cian) y sin disco de fondo. Decorativas (aria-hidden en la cabecera).
     tipo 'estado': setenta años de IA como estratos que suben hasta una curva de escala, con el «hoy» en cian.
     tipo 'laboratorio': un matraz con una curva de aprendizaje dentro y un deslizador que la controla.
     Las vistas de herramienta (Glosario, Biblioteca, Accesibilidad y cada laboratorio) no llevan ilustración: no aporta. -->
<script>
  let {tipo} = $props();
  const uid = $props.id();
  const g = 'ilg-' + uid;
</script>

{#if tipo === 'estado'}
  <svg viewBox="0 0 300 220" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs><linearGradient id={g} x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0066FF" /><stop offset="1" stop-color="#00D9FF" /></linearGradient></defs>
    <!-- eje del tiempo con marcas de década -->
    <path d="M18 196H286" stroke="#7a8ba6" stroke-width="2" />
    {#each [18, 56, 94, 132, 170, 208, 246] as x}<path d="M{x} 196v6" stroke="#7a8ba6" stroke-width="2" />{/each}
    <!-- estratos: eras apiladas, cada una más alta (la escala crece) -->
    <rect x="18" y="168" width="84" height="22" rx="4" stroke="#c7d2e2" stroke-width="2" />
    <rect x="108" y="168" width="22" height="22" rx="4" stroke="#7a8ba6" stroke-width="2" stroke-dasharray="3 4" />
    <rect x="136" y="150" width="62" height="40" rx="4" stroke="#c7d2e2" stroke-width="2" />
    <rect x="204" y="122" width="34" height="68" rx="4" stroke="#7ab8ff" stroke-width="2" />
    <rect x="244" y="70" width="42" height="120" rx="4" stroke={`url(#${g})`} stroke-width="2.5" />
    <!-- curva de escala que sube con la era actual -->
    <path d="M24 160C90 158 150 150 196 128S252 64 282 30" stroke={`url(#${g})`} stroke-width="2.5" />
    <!-- hitos -->
    {#each [[40, 159], [120, 155], [196, 128], [232, 92]] as [x, y]}<circle cx={x} cy={y} r="4.5" fill="#0B1320" stroke="#c7d2e2" stroke-width="2" />{/each}
    <circle cx="282" cy="30" r="7" fill="#00D9FF" />
    <circle cx="282" cy="30" r="13" stroke="#00D9FF" stroke-width="1.5" opacity=".5" />
    <!-- red mínima dentro de la era actual -->
    <g stroke="#6ee8ff" stroke-width="1.5" opacity=".9"><path d="M254 150 265 128 276 150M254 150 276 150M265 128 265 108" /><circle cx="254" cy="150" r="3" /><circle cx="276" cy="150" r="3" /><circle cx="265" cy="128" r="3" /><circle cx="265" cy="108" r="3" /></g>
  </svg>
{:else if tipo === 'laboratorio'}
  <svg viewBox="0 0 300 220" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs><linearGradient id={g} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0066FF" /><stop offset="1" stop-color="#00D9FF" /></linearGradient></defs>
    <!-- matraz -->
    <path d="M118 22h64M128 22v52L72 184c-5 11 3 22 15 22h126c12 0 20-11 15-22L172 74V22" stroke="#c7d2e2" stroke-width="2" />
    <path d="M96 140h108" stroke="#7a8ba6" stroke-width="2" stroke-dasharray="4 5" />
    <!-- curva de pérdida que baja dentro del matraz -->
    <path d="M92 152C110 176 124 186 150 189S196 190 208 190" stroke={`url(#${g})`} stroke-width="2.5" />
    {#each [[92, 152], [112, 174], [134, 185], [160, 189], [190, 190]] as [x, y], i}<circle cx={x} cy={y} r={i === 4 ? 5 : 3.5} fill={i === 4 ? '#00D9FF' : '#0B1320'} stroke={i === 4 ? '#00D9FF' : '#7ab8ff'} stroke-width="2" />{/each}
    <!-- burbujas -->
    <circle cx="150" cy="112" r="5" stroke="#7ab8ff" stroke-width="2" /><circle cx="138" cy="94" r="3" stroke="#7ab8ff" stroke-width="2" /><circle cx="160" cy="80" r="2" stroke="#7ab8ff" stroke-width="2" />
    <!-- deslizador que controla el experimento -->
    <path d="M228 60H290" stroke="#7a8ba6" stroke-width="2" /><path d="M228 60H262" stroke={`url(#${g})`} stroke-width="3" /><circle cx="262" cy="60" r="7" fill="#0B1320" stroke="#00D9FF" stroke-width="2.5" />
    <path d="M228 92H290" stroke="#7a8ba6" stroke-width="2" /><path d="M228 92H244" stroke={`url(#${g})`} stroke-width="3" /><circle cx="244" cy="92" r="7" fill="#0B1320" stroke="#7ab8ff" stroke-width="2.5" />
    <path d="M10 70h38M10 92h24M10 114h32" stroke="#7a8ba6" stroke-width="2" />
  </svg>
{/if}
