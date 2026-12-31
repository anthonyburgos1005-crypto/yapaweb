// Datos inventados para la demostración. Solo se usan con NEXT_PUBLIC_DEMO=1; nunca en la web publicada.
import { hoy, planPagos, sumarMeses, type Datos, type Forma } from './gestion.ts';
import { calcular, type Dominio, type PlanId } from './precios.ts';

const dia = (n: number) => new Date(Date.parse(hoy()) + n * 864e5).toISOString().slice(0, 10);
export function ejemplo(): Datos {
  const d: Datos = { clientes: [], solicitudes: [], proyectos: [], cobros: [], novedades: [] };
  const agrega = (n: number, negocio: string, nombre: string, plan: PlanId, dominio: Dominio, forma: Forma, inicio: string, etapa: number, pagados: number, notas: string[], productos = 50) => {
    const id = `ej-${n}`, total = calcular(plan, dominio, productos).total, creado = `${inicio}T15:00:00Z`;
    d.clientes.push({ id: `c${id}`, nombre, negocio, celular: `90000000${n}`, correo: `cliente${n}@ejemplo.test`, documento: null, creado });
    d.proyectos.push({ id, cliente_id: `c${id}`, plan, dominio, productos, total, etapa, url: null, inicio, renueva: dominio === 'sin' ? null : sumarMeses(inicio, 12), creado });
    planPagos(total, forma, inicio, plan, dominio, productos).forEach((c, i) => d.cobros.push({ ...c, id: `${id}-${i}`, proyecto_id: id, creado, pagado: i < pagados ? (c.vence ?? inicio) : null, medio: i < pagados ? 'Yape' : null }));
    notas.forEach((texto, i) => d.novedades.unshift({ id: `${id}-n${i}`, proyecto_id: id, texto, creado: new Date(Date.parse(creado) + i * 3 * 864e5).toISOString() }));
  };
  agrega(1, 'Cafetería de ejemplo', 'Rosa Ejemplo', 'tienda', 'com', '3', dia(-36), 5, 1, ['Tu boceto fue aprobado. Empezamos el desarrollo.', 'Ya cargamos tus productos. Revisa los precios.', 'Tus ajustes están listos. Publicamos esta semana.']);
  agrega(2, 'Ferretería de ejemplo', 'Luis Ejemplo', 'panel', 'com', '3', dia(-9), 3, 1, ['Tu boceto fue aprobado. Empezamos el desarrollo.'], 110);
  agrega(3, 'Peluquería de ejemplo', 'Carla Ejemplo', 'web', 'sin', '2', dia(-4), 4, 1, ['Estamos con tu primera ronda de ajustes.']);
  agrega(4, 'Hostal de ejemplo', 'Jorge Ejemplo', 'web', 'pe', '1', dia(-347), 6, 1, ['Tu página está publicada.']);
  const s = (n: number, plan: PlanId | 'sistema', dominio: Dominio, negocio: string, nombre: string, detalle: string, dias: number, estado: 'nueva' | 'contactada') =>
    d.solicitudes.push({ id: `s${n}`, codigo: `YW-EJEMPLO-${n}`, plan, dominio, productos: 50, extras: n === 1 ? ['Reservas en línea'] : [], nombre, negocio, celular: `90000001${n}`, rubro: '', detalle, estado, creado: new Date(Date.now() - dias * 864e5).toISOString() });
  s(1, 'tienda', 'pe', 'Pastelería de ejemplo', 'Ana Ejemplo', 'Quiero que hagan pedidos para cumpleaños con fecha de recojo.', 0.1, 'nueva');
  s(2, 'web', 'com', 'Consultorio de ejemplo', 'Raúl Ejemplo', 'Necesito mostrar mis servicios y horarios.', 1.2, 'nueva');
  s(3, 'sistema', 'sin', 'Transportes de ejemplo', 'Eva Ejemplo', 'Controlar rutas y entregas.', 5, 'contactada');
  return d;
}
