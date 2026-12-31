// Precios de la cotización de Yapaweb. Para cambiar un precio, edítalo solo aquí.
export type PlanId = 'web' | 'tienda' | 'panel';
export type Dominio = 'sin' | 'com' | 'pe';

export const DOMINIO = { sin: 0, com: 73, pe: 125 } as const;
export const RENOVACION = { com: 120, pe: 165 } as const;
export const MANTENIMIENTO = 15;
export const PRODUCTOS_BASE = 50;
export const PRODUCTOS_BLOQUE = 30;
export const PRODUCTOS_BLOQUE_PRECIO = 10;

export const PLANES = {
  web: { nombre: 'Página web', cuota: 100, sinDominio: 300, entrega: '5 a 7 días' },
  tienda: { nombre: 'Tienda virtual', cuota: 150, sinDominio: 450, entrega: '7 a 10 días' },
  // Este plan siempre lleva dominio y hosting: S/ 680 con .com o S/ 732 con .pe.
  panel: { nombre: 'Tienda + panel de ventas', cuota: 200, sinDominio: 607, entrega: '2 a 3 semanas' },
} as const;

export function dominioDe(plan: PlanId, dominio: Dominio): Dominio {
  return plan === 'panel' && dominio === 'sin' ? 'com' : dominio;
}
export function extraProductos(cantidad: number): number {
  const sobra = Math.max(0, Math.ceil(cantidad) - PRODUCTOS_BASE);
  return Math.ceil(sobra / PRODUCTOS_BLOQUE) * PRODUCTOS_BLOQUE_PRECIO;
}
export function calcular(plan: PlanId, dominio: Dominio, productos = 0) {
  const d = dominioDe(plan, dominio);
  const p = PLANES[plan];
  const extra = extraProductos(productos);
  const total = p.sinDominio + DOMINIO[d] + extra;
  return { total, dominio: d, extra, cuotas: [total - 2 * p.cuota, p.cuota, p.cuota] as const };
}
export const soles = (n: number) => `S/\u00a0${n.toLocaleString('en-US')}`;
