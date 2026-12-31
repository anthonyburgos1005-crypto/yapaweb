import { calcular, RENOVACION, type Dominio } from './precios.ts';
import type { Tipo } from './solicitud.ts';

export const ETAPAS = ['Conversación', 'Material', 'Boceto', 'Desarrollo', 'Ajustes', 'Publicación', 'Acompañamiento'] as const;
export const MEDIOS = ['Yape', 'Plin', 'Transferencia', 'Efectivo'] as const;
export const ESTADOS = { nueva: 'Nueva', contactada: 'Contactada', ganada: 'Ganada', perdida: 'Perdida' } as const;
export type Estado = keyof typeof ESTADOS;
export type Medio = (typeof MEDIOS)[number];
export type Cliente = { id: string; nombre: string; negocio: string; celular: string; correo: string | null; documento: string | null; creado: string };
export type Solicitud = { id: string; codigo: string; plan: Tipo; dominio: Dominio; productos: number; extras: string[]; nombre: string; negocio: string; celular: string; rubro: string; detalle: string; estado: Estado; creado: string };
export type ProyectoG = { id: string; cliente_id: string; plan: Tipo; dominio: Dominio; productos: number; total: number; etapa: number; url: string | null; inicio: string; renueva: string | null; creado: string };
export type Cobro = { id: string; proyecto_id: string; concepto: string; monto: number; vence: string | null; pagado: string | null; medio: Medio | null; creado: string };
export type Novedad = { id: string; proyecto_id: string; texto: string; creado: string };
export type Datos = { clientes: Cliente[]; solicitudes: Solicitud[]; proyectos: ProyectoG[]; cobros: Cobro[]; novedades: Novedad[] };
export type Tabla = keyof Datos;
export type Forma = '3' | '2' | '1';
export type CobroNuevo = Pick<Cobro, 'concepto' | 'monto' | 'vence'>;
export type ProyectoNuevo = {
  clienteId: string | null; cliente: Pick<Cliente, 'nombre' | 'negocio' | 'celular' | 'correo' | 'documento'> | null;
  proyecto: Pick<ProyectoG, 'plan' | 'dominio' | 'productos' | 'total' | 'inicio' | 'renueva'>; cobros: CobroNuevo[]; solicitudId: string | null;
};

/** Fecha de hoy en Perú, como 2027-01-31. */
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date());
/** Suma meses sin saltarse el fin de mes: 31 de enero + 1 = 28 de febrero. */
export function sumarMeses(fecha: string, n: number) {
  const [a, m, d] = fecha.split('-').map(Number);
  const ultimo = new Date(Date.UTC(a, m - 1 + n + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + n, Math.min(d, ultimo))).toISOString().slice(0, 10);
}
export const diasEntre = (de: string, a: string) => Math.round((Date.parse(a) - Date.parse(de)) / 864e5);
export const fechaCorta = (f: string) => new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(f.slice(0, 10)));
/** Un momento guardado en hora universal, mostrado como día de Perú. */
export const diaDe = (momento: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date(momento));
export const dinero = (n: number) => `S/\u00a0${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const suma = (xs: { monto: number }[]) => xs.reduce((t, x) => t + Math.round(x.monto * 100), 0) / 100;

/** Reparte el total según el contrato. En 3 cuotas, las dos últimas son las del plan y el dominio va en la primera. */
export function planPagos(total: number, forma: Forma, inicio: string, plan: Tipo, dominio: Dominio, productos: number): CobroNuevo[] {
  const c = Math.round(total * 100);
  if (forma === '1') return [{ concepto: 'Pago al contado', monto: total, vence: inicio }];
  if (forma === '2') { const b = Math.floor(c / 200); return [{ concepto: 'Primer pago (50%)', monto: (c - b * 100) / 100, vence: inicio }, { concepto: 'Saldo al entregar (50%)', monto: b, vence: null }]; }
  const lista = plan === 'sistema' ? null : calcular(plan, dominio, productos);
  const resto = lista && lista.total === total ? lista.cuotas[1] : Math.floor(c / 300);
  return [{ concepto: 'Primera cuota', monto: (c - 2 * resto * 100) / 100, vence: inicio }, { concepto: 'Segunda cuota', monto: resto, vence: sumarMeses(inicio, 1) }, { concepto: 'Tercera cuota', monto: resto, vence: sumarMeses(inicio, 2) }];
}

export function resumir(d: Datos, dia: string) {
  const abiertos = d.cobros.filter((c) => !c.pagado).sort((a, b) => (a.vence ?? '9999').localeCompare(b.vence ?? '9999'));
  const vencidos = abiertos.filter((c) => c.vence && c.vence < dia);
  return {
    abiertos, vencidos,
    proximos: abiertos.filter((c) => c.vence && c.vence >= dia && diasEntre(dia, c.vence) <= 30),
    cobradoMes: suma(d.cobros.filter((c) => c.pagado?.slice(0, 7) === dia.slice(0, 7))),
    nuevas: d.solicitudes.filter((s) => s.estado === 'nueva'),
    enMarcha: d.proyectos.filter((p) => p.etapa < 6),
    renuevan: d.proyectos.filter((p) => p.renueva && diasEntre(dia, p.renueva) <= 30).sort((a, b) => a.renueva!.localeCompare(b.renueva!)),
  };
}
export const costoRenovar = (d: Dominio) => (d === 'sin' ? null : RENOVACION[d]);
export const waCliente = (celular: string, texto: string) => `https://wa.me/51${celular}?text=${encodeURIComponent(texto.replace(/\u00a0/g, ' '))}`;
