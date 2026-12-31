import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, extraProductos } from '../lib/precios.ts';

// Tabla de la cotización en PDF: total y las tres cuotas.
const tabla = [
  ['web', 'sin', 300, 100, 100, 100], ['tienda', 'sin', 450, 150, 150, 150],
  ['web', 'com', 373, 173, 100, 100], ['tienda', 'com', 523, 223, 150, 150], ['panel', 'com', 680, 280, 200, 200],
  ['web', 'pe', 425, 225, 100, 100], ['tienda', 'pe', 575, 275, 150, 150], ['panel', 'pe', 732, 332, 200, 200],
] as const;
for (const [plan, dom, total, ...cuotas] of tabla)
  test(`${plan} con dominio ${dom}`, () => {
    const r = calcular(plan, dom, 50);
    assert.equal(r.total, total); assert.deepEqual([...r.cuotas], cuotas);
  });
test('el plan con panel nunca queda sin dominio', () => assert.equal(calcular('panel', 'sin').total, 680));
test('productos: 50 incluidos y S/ 10 por cada 30 más', () => {
  assert.deepEqual([0, 50, 51, 80, 81, 110].map(extraProductos), [0, 0, 10, 10, 20, 20]);
});
