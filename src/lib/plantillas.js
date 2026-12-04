/* Plantillas de trabajo (public/plantillas/, se copian tal cual a dist/plantillas/) y plantillas de proyecto
   (plantillas-proyecto/c<N>/, que el build empaqueta en dist/plantillas-proyecto/c<N>.zip). Ver los handoff c1, c7 y c8. */
import {REPO} from './curso.js';

/* archivo → título */
export const PLANTILLAS = {
  'prd-funcion-ia.md': 'PRD de una función con IA',
  'scorecard-proveedores-modelos.md': 'Scorecard para comparar proveedores de modelos',
  'business-case-margen.md': 'Business case con cálculo de margen, sensibilidad y piloto',
  'registro-casos-uso-ia.md': 'Registro de casos de uso de IA, itinerario y registro de formación',
  'c8-inventario-sistemas-ia.csv': 'Inventario de sistemas de IA (hoja de cálculo)',
  'c8-lista-comprobacion-ria.md': 'Lista de comprobación del Reglamento de IA',
  'c8-eipd-fria.md': 'Evaluación de impacto (EIPD y FRIA)',
  'c8-scoring-ejemplo.csv': 'Datos de ejemplo del caso de crédito'
};
/* tema → plantillas que usa (el bloque «Plantillas de trabajo» de cada módulo reúne las de sus temas) */
export const PLANTILLAS_TEMA = {
  'm1-riesgos-trabajo': ['registro-casos-uso-ia.md'],
  'm1-alfabetizacion': ['registro-casos-uso-ia.md'],
  'm1-prod-economia': ['business-case-margen.md'],
  'm1-prod-proveedor': ['scorecard-proveedores-modelos.md'],
  'm1-prod-prd': ['prd-funcion-ia.md'],
  'm1-prod-business': ['business-case-margen.md'],
  'm8-proveedores': ['scorecard-proveedores-modelos.md'],
  'm8-inventario': ['c8-inventario-sistemas-ia.csv'],
  'm8-obligaciones': ['c8-lista-comprobacion-ria.md'],
  'm8-rgpd-modelos': ['c8-eipd-fria.md'],
  'm8-caso-credito': ['c8-scoring-ejemplo.csv', 'c8-eipd-fria.md']
};
/* plantillas de un módulo de cu.structOf: [[archivo, título]] */
export const plantillasDe = md => [...new Set(md.temas.flatMap(x => PLANTILLAS_TEMA[x.t.id] || []))].map(f => [f, PLANTILLAS[f] || f]);

/* plantillas de proyecto que existen (cursos 2 a 8) */
export const CURSOS_CON_PLANTILLA = [2, 3, 4, 5, 6, 7, 8];
export const plantillaProyecto = (n, variante = 'tecnica') => {
  if (n === 7 && variante === 'negocio') return {zip: 'plantillas-proyecto/c7.zip', github: `https://github.com/${REPO}/tree/main/plantillas-proyecto/c7/negocio`, sub: 'negocio/'};
  if (n === 8 && variante === 'negocio') return {zip: null, github: null, plantillas: ['c8-inventario-sistemas-ia.csv', 'c8-lista-comprobacion-ria.md', 'c8-eipd-fria.md', 'c8-scoring-ejemplo.csv']};
  if (n === 1) return {zip: null, github: null, plantillas: ['prd-funcion-ia.md', 'business-case-margen.md', 'scorecard-proveedores-modelos.md']};
  if (!CURSOS_CON_PLANTILLA.includes(n)) return null;
  return {zip: `plantillas-proyecto/c${n}.zip`, github: `https://github.com/${REPO}/tree/main/plantillas-proyecto/c${n}`};
};
