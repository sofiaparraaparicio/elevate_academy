# Runbook: servicio del modelo

## Objetivos de nivel de servicio (SLO)
- Disponibilidad mensual ≥ 99,5 %; latencia p95 de /predecir < 300 ms
- Métrica de calidad semanal (cuando lleguen las etiquetas reales): fija aquí su umbral

## Alertas y primera respuesta
| Alerta | Qué miro primero | Acción |
|---|---|---|
| /health falla 3 veces seguidas | registros del contenedor, memoria | reiniciar; si sigue, volver a la versión anterior |
| p95 > 300 ms durante 10 min | despliegue reciente, tráfico | parar el despliegue gradual; volver atrás |
| PSI > 0,2 en alguna variable | ¿cambio real o fallo de los datos? | si son los datos, corregir la canalización; si es real, abrir reentrenamiento |
| > 5 % fuera_de_distribucion | qué variables y desde cuándo | avisar a negocio; valorar reentrenar |

## Volver atrás (menos de 5 minutos)
1. Desplegar la imagen anterior (etiqueta en el registro de imágenes) o mover el alias del registro de modelos
2. Comprobar /health y una predicción de prueba; anotar la hora

## Después del incidente
Causa, impacto, línea temporal y qué cambiamos (sin buscar culpables). Si hubo datos personales afectados, avisar a quien hace de delegado de protección de datos.
