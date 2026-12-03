import {describe, it, expect} from 'vitest';
import {parse} from '../src/lib/router.svelte.js';

describe('rutas por hash (mismas que la v5)', () => {
  it('vistas y canónicas', () => {
    expect(parse('')).toMatchObject({name: 'inicio', canon: '#inicio'});
    expect(parse('plan/rutas')).toMatchObject({name: 'plan', anchor: 'rutas', canon: '#plan/rutas'});
    expect(parse('expediente/s-datos')).toMatchObject({name: 'expediente', anchor: 's-datos'});
    expect(parse('ui')).toMatchObject({name: 'ui'});
    expect(parse('lo-que-sea')).toMatchObject({name: 'inicio'});
  });
  it('redirecciones antiguas', () => {
    expect(parse('leccion').name).toBe('estado'); expect(parse('caduca').name).toBe('estado');
    expect(parse('m3')).toMatchObject({name: 'curso', mi: 2, canon: '#modulo-3'});
    expect(parse('top').name).toBe('inicio'); expect(parse('itinerario').name).toBe('plan'); expect(parse('programa').name).toBe('plan');
    expect(parse('semana')).toMatchObject({name: 'inicio', anchor: 'semana', canon: '#inicio/semana'});
    expect(parse('modulo-9').name).toBe('inicio'); expect(parse('lab-nada').name).toBe('laboratorio');
  });
  it('curso: pestañas, elementos y enlaces profundos de versiones anteriores', () => {
    expect(parse('modulo-3/calificaciones')).toMatchObject({name: 'curso', tab: 'calificaciones', canon: '#modulo-3/calificaciones'});
    expect(parse('modulo-3/info')).toMatchObject({tab: 'info', canon: '#modulo-3'});
    const p = parse('modulo-3/m3-s1/tema-m3-repaso'); expect(p).toMatchObject({name: 'player', mi: 2, focus: true}); expect(p.el.type).toBe('lectura');
    expect(parse('modulo-4/t-2')).toMatchObject({name: 'player', canon: '#modulo-4/m4-s1/tema-m4-validacion'});
    expect(parse('modulo-2/s-dominio').el.type).toBe('examen');
    expect(parse('modulo-2/s-proyecto').el.type).toBe('proyecto');
    expect(parse('modulo-2/s-notas')).toMatchObject({tab: 'notas'});
    expect(parse('modulo-2/s-practica')).toMatchObject({tab: 'calificaciones'});
    expect(parse('modulo-2/s-entre')).toMatchObject({tab: 'recursos', anchor: 's-entre'});
    expect(parse('modulo-1/i-m1a')).toMatchObject({tab: 'recursos', anchor: 'i-m1a'});
    expect(parse('modulo-3/tema-m3-repaso').name).toBe('player');
    expect(parse('modulo-3/m3-s1/nada')).toMatchObject({name: 'curso', tab: 'info'});
    expect(parse('lab-temp')).toMatchObject({name: 'lab', lab: 'temp', title: 'Temperatura'});
  });
});
