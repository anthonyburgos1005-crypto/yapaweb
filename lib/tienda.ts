// Lógica del modelo de panel de ventas. Todo es inventado y vive en la memoria del navegador.
export type Producto = { id: string; nombre: string; precio: number; stock: number; min: number };
export type Item = { id: string; nombre: string; precio: number; cant: number };
export type Medio = 'Efectivo' | 'Yape' | 'Plin' | 'Transferencia';
export type Venta = { id: number; dia: string; canal: 'Local' | 'Web'; medio: Medio; items: Item[]; total: number };
export type EstadoPedido = 'Pendiente' | 'Pagado' | 'Entregado';
export type Pedido = { id: number; cliente: string; items: Item[]; total: number; estado: EstadoPedido };
export type Tienda = { productos: Producto[]; ventas: Venta[]; pedidos: Pedido[] };
export type Paso = { tienda: Tienda; aviso: string; ok: boolean };
export const MEDIOS: Medio[] = ['Efectivo', 'Yape', 'Plin', 'Transferencia'];

const redondo = (n: number) => Math.round(n * 100) / 100;
export const totalDe = (xs: { precio: number; cant: number }[]) => redondo(xs.reduce((s, x) => s + x.precio * x.cant, 0));
export const sumar = (xs: { total: number }[]) => redondo(xs.reduce((s, x) => s + x.total, 0));
const utc = (dia: string) => new Date(`${dia}T00:00:00Z`);
export const masDias = (dia: string, n: number) => { const f = utc(dia); f.setUTCDate(f.getUTCDate() + n); return f.toISOString().slice(0, 10); };

const BASE: [string, string, number, number, number][] = [
  ['miel', 'Miel de abeja 500\u00a0g', 22, 14, 5], ['granola', 'Granola 400\u00a0g', 16, 3, 6], ['cafe', 'Café molido 250\u00a0g', 18, 21, 6],
  ['cacao', 'Chocolate 70\u00a0% 100\u00a0g', 12, 26, 8], ['quinua', 'Quinua 1\u00a0kg', 14, 18, 6], ['aceite', 'Aceite de oliva 500\u00a0ml', 34, 2, 4],
  ['mermelada', 'Mermelada de fresa 250\u00a0g', 11, 12, 5], ['pecanas', 'Pecanas 250\u00a0g', 20, 9, 4]];

/** Crea la tienda de ejemplo. Con la misma fecha, siempre salen los mismos datos. */
export function abrir(hoy: string): Tienda {
  const productos = BASE.map(([id, nombre, precio, stock, min]) => ({ id, nombre, precio, stock, min }));
  let s = 41; const azar = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const item = (i: number, cant: number): Item => ({ id: productos[i].id, nombre: productos[i].nombre, precio: productos[i].precio, cant });
  const ventas: Venta[] = [];
  const mes = utc(`${hoy.slice(0, 7)}-01`); mes.setUTCMonth(mes.getUTCMonth() - 2);
  for (let dia = mes.toISOString().slice(0, 10); dia <= hoy; dia = masDias(dia, 1)) {
    const finde = [0, 6].includes(utc(dia).getUTCDay()), n = 2 + Math.floor(azar() * 3) + (finde ? 2 : 0);
    for (let k = 0; k < n; k++) {
      const a = Math.floor(azar() ** 1.7 * 8), b = (a + 1 + Math.floor(azar() * 7)) % 8, items = azar() < 0.55 ? [item(a, 1 + Math.floor(azar() * 2))] : [item(a, 1), item(b, 1)];
      const canal = azar() < 0.42 ? 'Web' : 'Local', m = Math.floor(azar() * 4);
      ventas.push({ id: ventas.length + 1, dia, canal, medio: canal === 'Web' && m === 0 ? 'Yape' : MEDIOS[m], items, total: totalDe(items) });
    }
  }
  const pedido = (id: number, cliente: string, items: Item[], estado: EstadoPedido): Pedido => ({ id, cliente, items, total: totalDe(items), estado });
  return { productos, ventas, pedidos: [
    pedido(104, 'Cliente de ejemplo A', [item(0, 1), item(3, 2)], 'Pendiente'), pedido(103, 'Cliente de ejemplo B', [item(2, 2)], 'Pendiente'),
    pedido(102, 'Cliente de ejemplo C', [item(4, 1), item(7, 1)], 'Pagado'), pedido(101, 'Cliente de ejemplo D', [item(6, 2)], 'Entregado')] };
}

export const porAcabarse = (t: Tienda) => t.productos.filter((p) => p.stock <= p.min).sort((a, b) => a.stock - b.stock);
const mal = (tienda: Tienda, aviso: string): Paso => ({ tienda, aviso, ok: false });

/** Registra una venta: descuenta el stock y la suma al reporte. Si no alcanza, no cambia nada. */
export function vender(t: Tienda, cantidades: Record<string, number>, canal: Venta['canal'], medio: Medio, hoy: string): Paso {
  const items = Object.entries(cantidades).filter(([, c]) => c > 0).map(([id, cant]) => { const p = t.productos.find((x) => x.id === id)!; return { id, nombre: p.nombre, precio: p.precio, cant }; });
  if (!items.length) return mal(t, 'Agrega al menos un producto a la venta.');
  return cobrar(t, items, canal, medio, hoy);
}
function cobrar(t: Tienda, items: Item[], canal: Venta['canal'], medio: Medio, hoy: string): Paso {
  const falta = items.find((i) => (t.productos.find((p) => p.id === i.id)?.stock ?? 0) < i.cant);
  if (falta) return mal(t, `No alcanza el stock de ${falta.nombre}.`);
  const productos = t.productos.map((p) => { const i = items.find((x) => x.id === p.id); return i ? { ...p, stock: p.stock - i.cant } : p; });
  const venta: Venta = { id: t.ventas.length + 1, dia: hoy, canal, medio, items, total: totalDe(items) }, uno = items[0];
  return { ok: true, tienda: { ...t, productos, ventas: [...t.ventas, venta] }, aviso: `Venta registrada. ${uno.nombre}: ahora quedan ${productos.find((p) => p.id === uno.id)!.stock}.` };
}
/** Pendiente → Pagado (cuenta como venta web y descuenta stock) → Entregado. */
export function avanzar(t: Tienda, id: number, hoy: string): Paso {
  const p = t.pedidos.find((x) => x.id === id);
  if (!p || p.estado === 'Entregado') return mal(t, 'Ese pedido ya está cerrado.');
  const poner = (x: Tienda, estado: EstadoPedido) => ({ ...x, pedidos: x.pedidos.map((y) => (y.id === id ? { ...y, estado } : y)) });
  if (p.estado === 'Pagado') return { ok: true, tienda: poner(t, 'Entregado'), aviso: `Pedido ${id} entregado.` };
  const r = cobrar(t, p.items, 'Web', 'Yape', hoy);
  return r.ok ? { ok: true, tienda: poner(r.tienda, 'Pagado'), aviso: `Pedido ${id} pagado. Se sumó a tus ventas y se descontó el stock.` } : r;
}
export function editar(t: Tienda, id: string, campo: 'precio' | 'stock', valor: number): Paso {
  const p = t.productos.find((x) => x.id === id)!;
  if (!Number.isFinite(valor) || (campo === 'precio' ? valor <= 0 : valor < 0 || !Number.isInteger(valor)) || valor > 99999) return mal(t, campo === 'precio' ? 'El precio debe ser mayor que cero.' : 'El stock debe ser un número entero.');
  const v = redondo(valor); if (p[campo] === v) return { tienda: t, aviso: '', ok: true };
  return { ok: true, tienda: { ...t, productos: t.productos.map((x) => (x.id === id ? { ...x, [campo]: v } : x)) }, aviso: `${p.nombre}: ${campo === 'precio' ? 'precio cambiado' : 'stock actualizado'}.` };
}
export function agregar(t: Tienda, nombre: string, precio: number, stock: number): Paso {
  const igual = (x: string) => x.replace(/\s+/g, ' ').toLowerCase(), n = nombre.trim(); if (n.length < 2) return mal(t, 'Escribe el nombre del producto.');
  if (t.productos.some((p) => igual(p.nombre) === igual(n))) return mal(t, 'Ya tienes un producto con ese nombre.');
  const nuevo: Producto = { id: `n${t.productos.length}`, nombre: n, precio: 0, stock: 0, min: 3 };
  const a = editar({ ...t, productos: [...t.productos, nuevo] }, nuevo.id, 'precio', precio); if (!a.ok) return mal(t, a.aviso);
  const b = editar(a.tienda, nuevo.id, 'stock', stock); return b.ok ? { ...b, aviso: `${n} agregado.` } : mal(t, b.aviso);
}
export function reporte(t: Tienda, modo: 'dia' | 'mes', hoy: string) {
  const claves = modo === 'dia' ? Array.from({ length: 7 }, (_, i) => masDias(hoy, i - 6)) : [...new Set(t.ventas.map((v) => v.dia.slice(0, 7)))].sort().slice(-3);
  const barras = claves.map((c) => ({ clave: c, total: sumar(t.ventas.filter((v) => v.dia.startsWith(c))) }));
  const dentro = t.ventas.filter((v) => claves.some((c) => v.dia.startsWith(c))), m = new Map<string, number>();
  dentro.forEach((v) => v.items.forEach((i) => m.set(i.nombre, (m.get(i.nombre) ?? 0) + i.cant)));
  return { barras, total: sumar(dentro), web: sumar(dentro.filter((v) => v.canal === 'Web')), local: sumar(dentro.filter((v) => v.canal === 'Local')), top: [...m].sort((a, b) => b[1] - a[1]).slice(0, 4) };
}
