'use client';
import './modelo.css';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { dinero, hoy as leerHoy } from '@/lib/gestion';
import { abrir, agregar, avanzar, editar, MEDIOS, porAcabarse, reporte, sumar, totalDe, vender, type Medio, type Paso, type Producto, type Tienda } from '@/lib/tienda';

const VISTAS = [['inicio', 'Inicio'], ['vender', 'Vender'], ['pedidos', 'Pedidos'], ['productos', 'Productos'], ['reporte', 'Reporte']] as const;
type Vista = (typeof VISTAS)[number][0];
const RETOS = [['vender', 'Registra una venta', 'El stock baja solo.'], ['pedidos', 'Cobra un pedido', 'Pasa de pendiente a pagado.'], ['productos', 'Cambia un precio', 'Lo haces tú, sin llamar a nadie.']] as const;
type Reto = (typeof RETOS)[number][0];
const fecha = (f: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('es-PE', { ...o, timeZone: 'UTC' }).format(new Date(f.length === 7 ? `${f}-01` : f));

export function ModeloPanel() {
  const [t, setT] = useState<Tienda | null>(null);
  const [hoy, setHoy] = useState('');
  const [vista, setVista] = useState<Vista>('inicio');
  const [aviso, setAviso] = useState<{ t: string; ok: boolean } | null>(null);
  const [hechos, setHechos] = useState<Reto[]>([]);
  const caja = useRef<HTMLDivElement>(null);
  const empezar = () => { const h = leerHoy(); setHoy(h); setT(abrir(h)); setVista('inicio'); setAviso(null); setHechos([]); };
  useEffect(empezar, []);
  // En celular, el botón flotante de WhatsApp se esconde mientras se usa el modelo.
  useEffect(() => { const h = document.documentElement.classList, o = new IntersectionObserver(([x]) => h.toggle('con-modelo', x.isIntersecting), { rootMargin: '-35% 0px -20% 0px' }); o.observe(caja.current!); return () => { o.disconnect(); h.remove('con-modelo'); }; }, []);
  const ir = (v: Vista) => { setVista(v); setAviso(null); };
  const hacer = (r: Paso, reto?: Reto) => {
    setT(r.tienda); setAviso(r.aviso ? { t: r.aviso, ok: r.ok } : null);
    if (r.ok && r.aviso && reto) setHechos((x) => (x.includes(reto) ? x : [...x, reto]));
    return r.ok;
  };
  return (
    <div className="modelo">
      <div className="mo-retos"><p><strong>{hechos.length === 3 ? 'Listo, así de simple es.' : 'Pruébalo tú:'}</strong></p>
        <ul>{RETOS.map(([v, a, b]) => <li key={v}><button className={hechos.includes(v) ? 'hecho' : ''} onClick={() => { ir(v); caja.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }}>
          <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><circle cx="12" cy="12" r="11" /><path d="m7 12.500 3.500 3.500L17 9" /></svg><span><b>{a}</b>{hechos.includes(v) ? 'Hecho' : b}</span></button></li>)}</ul></div>
      <div className="mo-marco" ref={caja} data-ui="">
        <div className="mo-barra"><p><b>Tienda de ejemplo</b> <span>Datos inventados</span></p><button onClick={empezar}>Reiniciar</button></div>
        <div className="mo-cuerpo">
          <div className="mo-menu" role="group" aria-label="Secciones del panel">{VISTAS.map(([v, n]) => <button key={v} aria-pressed={vista === v} onClick={() => ir(v)}>{n}</button>)}</div>
          <div className="mo-vista">
            <p className={`mo-aviso${aviso ? (aviso.ok ? ' si' : ' mal') : ''}`} role="status">{aviso?.t}</p>
            {!t ? <p className="mo-carga">Cargando el modelo. Si no aparece, activa JavaScript en tu navegador.</p>
              : vista === 'inicio' ? <Inicio t={t} hoy={hoy} ir={ir} /> : vista === 'vender' ? <Vender t={t} hacer={(c, m) => hacer(vender(t, c, 'Local', m, hoy), 'vender')} />
              : vista === 'pedidos' ? <Pedidos t={t} mover={(id) => hacer(avanzar(t, id, hoy), 'pedidos')} />
              : vista === 'productos' ? <Productos t={t} hacer={hacer} /> : <Reporte t={t} hoy={hoy} />}
          </div>
        </div>
      </div>
    </div>);
}

function Inicio({ t, hoy, ir }: { t: Tienda; hoy: string; ir: (v: Vista) => void }) {
  const bajos = porAcabarse(t), pend = t.pedidos.filter((p) => p.estado === 'Pendiente'), del = (f: string) => sumar(t.ventas.filter((v) => v.dia.startsWith(f)));
  return <><h3>Hoy en tu tienda</h3>
    <dl className="mo-cifras"><div><dt>Vendido hoy</dt><dd>{dinero(del(hoy))}</dd></div><div><dt>Vendido este mes</dt><dd>{dinero(del(hoy.slice(0, 7)))}</dd></div><div><dt>Pedidos por cobrar</dt><dd>{pend.length}</dd></div></dl>
    <div className="mo-dos"><section><h4>Se están acabando</h4>{bajos.length ? <ul className="mo-lista">{bajos.map((p) => <li key={p.id}><span>{p.nombre}</span><b className="mo-alerta">{p.stock ? `Quedan ${p.stock}` : 'Agotado'}</b></li>)}</ul> : <p>Todo tiene stock suficiente.</p>}<button className="mo-link" onClick={() => ir('productos')}>Actualizar stock</button></section>
      <section><h4>Pedidos de tu web</h4>{pend.length ? <ul className="mo-lista">{pend.map((p) => <li key={p.id}><span>{p.cliente}</span><b>{dinero(p.total)}</b></li>)}</ul> : <p>No hay pedidos pendientes.</p>}<button className="mo-link" onClick={() => ir('pedidos')}>Ver pedidos</button></section></div></>;
}

function Vender({ t, hacer }: { t: Tienda; hacer: (c: Record<string, number>, m: Medio) => boolean }) {
  const [c, setC] = useState<Record<string, number>>({}), [medio, setMedio] = useState<Medio>('Efectivo');
  const poner = (p: Producto, n: number) => setC({ ...c, [p.id]: Math.max(0, Math.min(p.stock, n)) });
  const lineas = t.productos.filter((p) => c[p.id]), total = totalDe(lineas.map((p) => ({ precio: p.precio, cant: c[p.id] })));
  return <><h3>Venta en tu local</h3><p>Toca los productos que se lleva tu cliente.</p>
    <div className="mo-dos venta"><ul className="mo-productos">{t.productos.map((p) => { const n = c[p.id] ?? 0; return <li key={p.id}><button disabled={n >= p.stock} className={n ? 'puesto' : ''} onClick={() => poner(p, n + 1)}><b>{p.nombre}</b><span>{dinero(p.precio)}</span><span className={p.stock - n <= p.min ? 'mo-alerta' : ''}>{p.stock - n ? `Quedan ${p.stock - n}` : 'Sin stock'}</span></button></li>; })}</ul>
      <form className="mo-ticket" onSubmit={(e) => { e.preventDefault(); if (hacer(c, medio)) setC({}); }}><h4>Cuenta</h4>
        {lineas.length ? <ul className="mo-lista">{lineas.map((p) => <li key={p.id}><span>{p.nombre}<small>{dinero(p.precio * c[p.id])}</small></span><span className="mo-cant"><button type="button" aria-label={`Quitar un ${p.nombre}`} onClick={() => poner(p, c[p.id] - 1)}>−</button><b>{c[p.id]}</b><button type="button" aria-label={`Agregar un ${p.nombre}`} disabled={c[p.id] >= p.stock} onClick={() => poner(p, c[p.id] + 1)}>+</button></span></li>)}</ul> : <p>Aún no hay productos.</p>}
        <label>Cómo paga<select value={medio} onChange={(e) => setMedio(e.target.value as Medio)}>{MEDIOS.map((m) => <option key={m}>{m}</option>)}</select></label>
        <p className="mo-total">Total <b>{dinero(total)}</b></p><button className="mo-boton">Registrar venta</button></form></div></>;
}

function Pedidos({ t, mover }: { t: Tienda; mover: (id: number) => void }) {
  return <><h3>Pedidos de tu web</h3><p>Cuando confirmas el pago, se suma a tus ventas y baja el stock.</p>
    <ul className="mo-lista pedidos">{t.pedidos.map((p) => <li key={p.id}><span><b>Pedido {p.id}</b><small>{p.cliente}: {p.items.map((i) => `${i.cant} ${i.nombre}`).join(', ')}</small></span><span className={`mo-estado ${p.estado.toLowerCase()}`}>{p.estado}</span><b>{dinero(p.total)}</b>
      <span>{p.estado !== 'Entregado' && <button className="mo-boton borde" onClick={() => mover(p.id)}>{p.estado === 'Pendiente' ? 'Confirmar pago' : 'Marcar entregado'}<span className="oculto"> del pedido {p.id}</span></button>}</span></li>)}</ul></>;
}

function Productos({ t, hacer }: { t: Tienda; hacer: (r: Paso, reto?: Reto) => boolean }) {
  const [nuevo, setNuevo] = useState({ n: '', p: '', s: '' });
  const crear = (e: FormEvent) => { e.preventDefault(); if (hacer(agregar(t, nuevo.n, Number(nuevo.p), nuevo.s === '' ? NaN : Number(nuevo.s)))) setNuevo({ n: '', p: '', s: '' }); };
  return <><h3>Tus productos</h3><p>Escribe el nuevo precio o stock y presiona Enter.</p>
    <table><thead><tr><th scope="col">Producto</th><th scope="col">Precio (S/)</th><th scope="col">Stock</th></tr></thead><tbody>{t.productos.map((p) => <tr key={p.id}><th scope="row">{p.nombre}{p.stock <= p.min && <small className="mo-alerta">Stock bajo</small>}</th>
      <td><Numero v={p.precio} paso="0.10" nombre={`Precio de ${p.nombre}`} poner={(v) => hacer(editar(t, p.id, 'precio', v), 'productos')} /></td><td><Numero v={p.stock} paso="1" nombre={`Stock de ${p.nombre}`} poner={(v) => hacer(editar(t, p.id, 'stock', v))} /></td></tr>)}</tbody></table>
    <form className="mo-nuevo" onSubmit={crear} noValidate><h4>Agregar un producto</h4><label>Nombre<input maxLength={40} value={nuevo.n} onChange={(e) => setNuevo({ ...nuevo, n: e.target.value })} /></label><label>Precio (S/)<input type="number" min="0" step="0.10" inputMode="decimal" value={nuevo.p} onChange={(e) => setNuevo({ ...nuevo, p: e.target.value })} /></label><label>Stock<input type="number" min="0" step="1" inputMode="numeric" value={nuevo.s} onChange={(e) => setNuevo({ ...nuevo, s: e.target.value })} /></label><button className="mo-boton borde">Agregar</button></form></>;
}
function Numero({ v, paso, nombre, poner }: { v: number; paso: string; nombre: string; poner: (v: number) => boolean }) {
  const [x, setX] = useState(String(v));
  useEffect(() => setX(String(v)), [v]);
  const guardar = () => { if (x.trim() !== '' && Number(x) === v) return; if (!poner(x.trim() === '' ? NaN : Number(x))) setX(String(v)); };
  return <input type="number" min="0" step={paso} inputMode="decimal" aria-label={nombre} value={x} onChange={(e) => setX(e.target.value)} onBlur={guardar} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); guardar(); } }} />;
}

function Reporte({ t, hoy }: { t: Tienda; hoy: string }) {
  const [modo, setModo] = useState<'dia' | 'mes'>('dia'), r = reporte(t, modo, hoy), max = Math.max(...r.barras.map((b) => b.total), 1), top = r.top[0]?.[1] ?? 1;
  const nombre = (c: string) => (modo === 'mes' ? fecha(c, { month: 'long' }) : c === hoy ? 'hoy' : fecha(c, { weekday: 'short', day: 'numeric' }));
  return <><div className="mo-cab"><div><h3>{modo === 'dia' ? 'Últimos 7 días' : 'Últimos 3 meses'}: {dinero(r.total)}</h3><p>En tu local, {dinero(r.local)}. Por tu web, {dinero(r.web)}.</p></div>
      <div className="mo-modo" role="group" aria-label="Ver el reporte"><button aria-pressed={modo === 'dia'} onClick={() => setModo('dia')}>Por día</button><button aria-pressed={modo === 'mes'} onClick={() => setModo('mes')}>Por mes</button></div></div>
    <ol className="mo-barras">{r.barras.map((b) => <li key={b.clave}><b>{Math.round(b.total).toLocaleString('en-US')}</b><i style={{ height: `${(b.total / max) * 100}%` }} /><span>{nombre(b.clave)}</span></li>)}</ol><p className="mo-pie">Montos en soles.</p>
    <h4>Lo que más se vende</h4><ul className="mo-top">{r.top.map(([n, c]) => <li key={n}><span>{n}</span><i><i style={{ width: `${(c / top) * 100}%` }} /></i><b>{c}</b></li>)}</ul></>;
}
