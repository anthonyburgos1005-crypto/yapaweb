import { z } from 'zod';
import { calcular, PLANES, soles, type Dominio, type PlanId } from './precios.ts';
export type Tipo = PlanId | 'sistema';
export const EXTRAS = ['Pago con tarjeta', 'Reservas en línea', 'Otro idioma', 'Chatbot o IA', 'Seguimiento GPS', 'Correo corporativo', 'Logo y marca', 'SEO avanzado'];
export const esquema = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(80, 'Usa hasta 80 caracteres.'),
  negocio: z.string().trim().min(2, 'Escribe el nombre de tu negocio.').max(80, 'Usa hasta 80 caracteres.'),
  celular: z.string().transform((s) => s.replace(/\D/g, '').replace(/^51(?=9\d{8}$)/, '')).refine((s) => /^9\d{8}$/.test(s), 'Escribe un celular de 9 dígitos que empiece con 9.'),
  rubro: z.string().trim().max(60, 'Usa hasta 60 caracteres.'),
  detalle: z.string().trim().max(500, 'Usa hasta 500 caracteres.'),
  acepta: z.literal(true, 'Marca la casilla para continuar.'),
});
export type Datos = z.infer<typeof esquema>;
export function codigo(fecha = new Date(), azar = crypto.getRandomValues(new Uint8Array(4))) {
  const f = [fecha.getFullYear() % 100, fecha.getMonth() + 1, fecha.getDate()].map((n) => String(n).padStart(2, '0')).join('');
  return `YW-${f}-${[...azar].map((b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('')}`;
}
export function mensaje(c: string, tipo: Tipo, dom: Dominio, productos: number, extras: string[], d: Datos) {
  const l = [`Hola, Yapaweb. Quiero cotizar mi proyecto.`, `Código: ${c}`, ''];
  if (tipo === 'sistema') l.push('Proyecto: Sistema a medida (por cotizar)');
  else {
    const r = calcular(tipo, dom, productos);
    l.push(`Plan: ${PLANES[tipo].nombre}`, `Dominio: ${r.dominio === 'sin' ? 'sin dominio' : `.${r.dominio} con hosting por 1 año`}`, `Productos: ${productos}`,
      `Estimado: ${soles(r.total)}`, `3 cuotas: ${r.cuotas.map(soles).join(' + ')}`);
  }
  if (extras.length) l.push(`Por cotizar aparte: ${extras.join(', ')}`);
  l.push('', `Nombre: ${d.nombre}`, `Negocio: ${d.negocio}`, `Celular: ${d.celular}`);
  if (d.rubro) l.push(`Rubro: ${d.rubro}`);
  if (d.detalle) l.push(`Detalle: ${d.detalle}`);
  return l.join('\n').replace(/\u00a0/g, ' ');
}
