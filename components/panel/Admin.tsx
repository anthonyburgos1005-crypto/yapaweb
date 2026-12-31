'use client';
import { useMemo, useState, type FormEvent } from 'react';
import { costoRenovar, diaDe, diasEntre, dinero, ESTADOS, ETAPAS, fechaCorta, hoy, planPagos, resumir, suma, sumarMeses, waCliente, type Cobro, type Estado, type Forma, type Solicitud } from '@/lib/gestion';
import { calcular, dominioDe, type Dominio } from '@/lib/precios';
import type { Tipo } from '@/lib/solicitud';
import { Avance, Campo, ir, nombrePlan, Pagar, Plazo, Tarjeta, Titulo, usePanel, Vacio } from './Piezas';

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
const nombreDominio = (d: Dominio) => (d === 'sin' ? 'sin dominio' : `con .${d}`);
function useCliente() { const { d } = usePanel(); return (pid: string) => { const p = d.proyectos.find((x) => x.id === pid)!; return { p, c: d.clientes.find((x) => x.id === p.cliente_id)! }; }; }

function FilaCobro({ c }: { c: Cobro }) {
  const { c: cl, p } = useCliente()(c.proyecto_id);
  const texto = `Hola, ${cl.nombre}. Te escribe Yapaweb. Te recuerdo el pago de ${dinero(c.monto)} (${c.concepto.toLowerCase()}) de la página de ${cl.negocio}${c.vence ? `, con fecha ${fechaCorta(c.vence)}` : ''}. Puedes pagar por Yape, Plin o transferencia. ¡Gracias!`;
  return <li><div><a href={`#/proyectos/${p.id}`}><b>{cl.negocio}</b></a><span className="gris">{c.concepto}</span><Plazo c={c} /></div><strong className="num">{dinero(c.monto)}</strong><div className="fila">{!c.pagado && <a className="texto" href={waCliente(cl.celular, texto)} target="_blank" rel="noopener">Recordar por WhatsApp</a>}<Pagar c={c} /></div></li>;
}

export function Resumen() {
  const { d } = usePanel(); const r = resumir(d, hoy()), de = useCliente();
  const cobrar = [...r.vencidos, ...r.proximos];
  const sub = r.vencidos.length ? <>{plural(r.vencidos.length, 'cobro vencido suma', 'cobros vencidos suman')} <b className="mal">{dinero(suma(r.vencidos))}</b>.</> : r.nuevas.length ? `No hay cobros vencidos. ${plural(r.nuevas.length, 'solicitud espera', 'solicitudes esperan')} tu respuesta.` : 'Estás al día: no hay cobros vencidos ni solicitudes sin responder.';
  return <><Titulo t="Resumen" sub={sub}><a className="btn lleno" href="#/proyectos/nuevo">Nuevo proyecto</a></Titulo>
    <dl className="cifras"><div className="guia"><dt>Por cobrar</dt><dd>{dinero(suma(r.abiertos))}</dd></div><div><dt>Cobrado este mes</dt><dd>{dinero(r.cobradoMes)}</dd></div><div><dt>Proyectos en marcha</dt><dd>{r.enMarcha.length}</dd></div><div><dt>Solicitudes nuevas</dt><dd>{r.nuevas.length}</dd></div></dl>
    <div className="dos"><Tarjeta t="Cobros vencidos y próximos 30 días" extra={<a href="#/cobros">Ver todos</a>}>{cobrar.length ? <ul className="lista cobros">{cobrar.slice(0, 6).map((c) => <FilaCobro key={c.id} c={c} />)}</ul> : <Vacio>No hay pagos por cobrar en los próximos 30 días.</Vacio>}</Tarjeta>
      <div className="pila"><Tarjeta t="Solicitudes sin responder" extra={<a href="#/solicitudes">Ver todas</a>}>{r.nuevas.length ? <ul className="lista">{r.nuevas.slice(0, 4).map((s) => <li key={s.id}><div><a href="#/solicitudes"><b>{s.negocio}</b></a><span className="gris">{nombrePlan(s.plan)}, {fechaCorta(diaDe(s.creado))}</span></div></li>)}</ul> : <Vacio>Las cotizaciones de tu web aparecerán aquí.</Vacio>}</Tarjeta>
        <Tarjeta t="Proyectos en marcha" extra={<a href="#/proyectos">Ver todos</a>}>{r.enMarcha.length ? <ul className="lista">{r.enMarcha.slice(0, 5).map((p) => <li key={p.id}><div><a href={`#/proyectos/${p.id}`}><b>{de(p.id).c.negocio}</b></a><Avance etapa={p.etapa} /></div></li>)}</ul> : <Vacio>Crea tu primer proyecto cuando un cliente apruebe el boceto.</Vacio>}</Tarjeta>
        {r.renuevan.length > 0 && <Tarjeta t="Dominios por renovar"><ul className="lista">{r.renuevan.map((p) => { const { c } = de(p.id), n = diasEntre(hoy(), p.renueva!), costo = costoRenovar(p.dominio); return <li key={p.id}><div><a href={`#/proyectos/${p.id}`}><b>{c.negocio}</b></a><span className={n < 0 ? 'mal' : 'gris'}>{n < 0 ? 'Venció' : 'Vence'} el {fechaCorta(p.renueva!)}{costo ? `, ${dinero(costo)}` : ''}</span></div><a className="texto" href={waCliente(c.celular, `Hola, ${c.nombre}. Te escribe Yapaweb. El dominio y hosting de ${c.negocio} vence el ${fechaCorta(p.renueva!)}. Renovarlo por 1 año cuesta ${dinero(costo ?? 0)}. ¿Deseas renovar?`)} target="_blank" rel="noopener">Avisar</a></li>; })}</ul></Tarjeta>}</div></div></>;
}

export function Solicitudes() {
  const { d, bd, hacer, ocupado } = usePanel(); const [f, setF] = useState<Estado | 'todas'>('todas');
  const xs = d.solicitudes.filter((s) => f === 'todas' || s.estado === f), n = (e: Estado) => d.solicitudes.filter((s) => s.estado === e).length;
  const precio = (s: Solicitud) => (s.plan === 'sistema' ? 'A cotizar' : dinero(calcular(s.plan, s.dominio, s.productos).total));
  return <><Titulo t="Solicitudes" sub={n('nueva') ? `${plural(n('nueva'), 'espera', 'esperan')} tu respuesta.` : 'Todas tienen respuesta.'} />
    <div className="filtros" role="group" aria-label="Filtrar por estado">{(['todas', ...Object.keys(ESTADOS)] as (Estado | 'todas')[]).map((e) => <button key={e} aria-pressed={f === e} onClick={() => setF(e)}>{e === 'todas' ? 'Todas' : ESTADOS[e]} <span>{e === 'todas' ? d.solicitudes.length : n(e)}</span></button>)}</div>
    {xs.length ? <ul className="tarjetas">{xs.map((s) => <li key={s.id} className="tarjeta"><header><div><h2>{s.negocio}</h2><p className="gris">{s.nombre}, {s.celular.replace(/(...)(...)(...)/, '$1 $2 $3')}{s.rubro && `, ${s.rubro}`}</p></div><strong className="num">{precio(s)}</strong></header>
      <p>{nombrePlan(s.plan)}{s.plan !== 'sistema' && `, ${nombreDominio(s.dominio)}, ${s.productos} productos`}.{s.extras.length > 0 && ` Pide además: ${s.extras.join(', ')}.`}</p>{s.detalle && <blockquote>{s.detalle}</blockquote>}
      <p className="gris">{s.codigo}, recibida el {fechaCorta(diaDe(s.creado))}</p>
      <footer><select aria-label={`Estado de ${s.negocio}`} disabled={ocupado} value={s.estado} onChange={(e) => hacer(() => bd.cambiar('solicitudes', s.id, { estado: e.target.value }), 'Estado guardado')}>{Object.entries(ESTADOS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
        <a className="btn" href={waCliente(s.celular, `Hola, ${s.nombre}. Te escribe Yapaweb por tu cotización ${s.codigo} para ${s.negocio}.`)} target="_blank" rel="noopener">WhatsApp</a>{s.estado !== 'ganada' && <a className="btn" href={`#/proyectos/nuevo/${s.id}`}>Crear proyecto</a>}
        <button className="texto" disabled={ocupado} onClick={() => confirm(`¿Borrar la solicitud de ${s.negocio}? No se puede deshacer.`) && hacer(() => bd.borrar('solicitudes', s.id), 'Solicitud borrada')}>Borrar</button></footer></li>)}</ul>
      : <Vacio>{d.solicitudes.length ? 'No hay solicitudes con este estado.' : 'Cuando alguien use el cotizador de tu web, su solicitud llegará aquí.'}</Vacio>}</>;
}

export function Proyectos() {
  const { d } = usePanel(); const de = useCliente(), marcha = d.proyectos.filter((p) => p.etapa < 6).length;
  return <><Titulo t="Proyectos" sub={`${marcha} en marcha, ${plural(d.proyectos.length - marcha, 'terminado', 'terminados')}.`}><a className="btn lleno" href="#/proyectos/nuevo">Nuevo proyecto</a></Titulo>
    {d.proyectos.length ? <div className="tarjeta"><table><thead><tr><th>Negocio</th><th>Etapa</th><th className="num">Total</th><th className="num">Falta cobrar</th></tr></thead><tbody>{[...d.proyectos].sort((a, b) => Number(a.etapa === 6) - Number(b.etapa === 6)).map((p) => { const falta = suma(d.cobros.filter((c) => c.proyecto_id === p.id && !c.pagado)); return <tr key={p.id}><td><a href={`#/proyectos/${p.id}`}><b>{de(p.id).c.negocio}</b></a><span className="gris">{nombrePlan(p.plan)}, {nombreDominio(p.dominio)}</span></td><td><Avance etapa={p.etapa} /></td><td className="num" data-t="Total">{dinero(p.total)}</td><td className="num" data-t="Falta">{dinero(falta)}</td></tr>; })}</tbody></table></div> : <Vacio>Aún no hay proyectos. Crea el primero desde una solicitud o con el botón «Nuevo proyecto».</Vacio>}</>;
}

export function Proyecto({ id }: { id: string }) {
  const { d, bd, hacer, ocupado } = usePanel(); const p = d.proyectos.find((x) => x.id === id);
  const [url, setUrl] = useState(p?.url ?? ''), [nota, setNota] = useState(''), [n, setN] = useState({ concepto: '', monto: '', vence: hoy() }), [errUrl, setErrUrl] = useState('');
  if (!p) return <><Titulo t="No encontramos ese proyecto" /><a className="btn" href="#/proyectos">Ver proyectos</a></>;
  const c = d.clientes.find((x) => x.id === p.cliente_id)!, cobros = d.cobros.filter((x) => x.proyecto_id === id).sort((a, b) => (a.vence ?? '9999').localeCompare(b.vence ?? '9999')), notas = d.novedades.filter((x) => x.proyecto_id === id), falta = suma(cobros.filter((x) => !x.pagado));
  const guardarUrl = (e: FormEvent) => { e.preventDefault(); let v: string | null = url.trim() || null; if (v && !/^https?:\/\//.test(v)) v = `https://${v}`; try { if (v) new URL(v); } catch { setErrUrl('Escribe una dirección como mitienda.com'); return; } setErrUrl(''); hacer(() => bd.cambiar('proyectos', id, { url: v }), 'Dirección guardada').then((ok) => ok && setUrl(v ?? '')); };
  return <><Titulo t={c.negocio} sub={`${nombrePlan(p.plan)}, ${nombreDominio(p.dominio)}, ${p.productos} productos. Empezó el ${fechaCorta(p.inicio)}.`}><a className="btn" href={`#/clientes/${c.id}`}>Datos del cliente</a><a className="btn" href={waCliente(c.celular, `Hola, ${c.nombre}. Te escribe Yapaweb sobre la página de ${c.negocio}.`)} target="_blank" rel="noopener">WhatsApp</a></Titulo>
    <fieldset className="etapas tocar" disabled={ocupado}><legend>Etapa. El cliente la ve en su cuenta.</legend>{ETAPAS.map((e, i) => <label key={e} className={i < p.etapa ? 'si' : i === p.etapa ? 'si ahora' : ''}><input type="radio" name="etapa" checked={i === p.etapa} onChange={() => hacer(() => bd.cambiar('proyectos', id, { etapa: i }), `Etapa: ${e}`)} /><i />{e}</label>)}</fieldset>
    <div className="dos"><Tarjeta t="Cobros" extra={<span className="num">{falta ? <>Falta <b>{dinero(falta)}</b></> : 'Todo pagado'}</span>}><ul className="lista cobros">{cobros.map((x) => <li key={x.id}><div><b>{x.concepto}</b><Plazo c={x} /></div><strong className="num">{dinero(x.monto)}</strong><div className="fila">{!x.pagado && <button className="texto" disabled={ocupado} onClick={() => confirm(`¿Borrar el cobro «${x.concepto}» de ${dinero(x.monto)}?`) && hacer(() => bd.borrar('cobros', x.id), 'Cobro borrado')}>Borrar</button>}<Pagar c={x} /></div></li>)}</ul>
        <form className="linea" onSubmit={(e) => { e.preventDefault(); hacer(() => bd.crear('cobros', { proyecto_id: id, concepto: n.concepto.trim(), monto: Number(n.monto), vence: n.vence || null }), 'Cobro agregado').then((ok) => ok && setN({ concepto: '', monto: '', vence: hoy() })); }}><h3>Agregar un cobro</h3>
          <Campo t="Concepto">{(q) => <input {...q} required minLength={2} maxLength={80} value={n.concepto} onChange={(e) => setN({ ...n, concepto: e.target.value })} />}</Campo><Campo t="Monto en soles">{(q) => <input {...q} type="number" required min="1" step="0.01" value={n.monto} onChange={(e) => setN({ ...n, monto: e.target.value })} />}</Campo><Campo t="Fecha">{(q) => <input {...q} type="date" value={n.vence} onChange={(e) => setN({ ...n, vence: e.target.value })} />}</Campo>
          <div className="fila"><button className="btn" disabled={ocupado}>Agregar</button><button type="button" className="texto" onClick={() => setN({ concepto: 'Mantenimiento mensual', monto: '15', vence: sumarMeses(hoy(), 1) })}>Mantenimiento</button>{costoRenovar(p.dominio) && <button type="button" className="texto" onClick={() => setN({ concepto: 'Renovación por 1 año', monto: String(costoRenovar(p.dominio)), vence: p.renueva ?? hoy() })}>Renovación</button>}</div></form></Tarjeta>
      <div className="pila"><Tarjeta t="Novedades para el cliente"><form className="form" onSubmit={(e) => { e.preventDefault(); hacer(() => bd.crear('novedades', { proyecto_id: id, texto: nota.trim() }), 'Novedad publicada').then((ok) => ok && setNota('')); }}><Campo t="Qué avanzaste">{(q) => <textarea {...q} rows={2} required minLength={2} maxLength={500} value={nota} onChange={(e) => setNota(e.target.value)} />}</Campo><div><button className="btn" disabled={ocupado}>Publicar</button></div></form>
          {notas.length > 0 && <ul className="notas">{notas.map((x) => <li key={x.id}><p>{x.texto}</p><span className="fila"><time>{fechaCorta(diaDe(x.creado))}</time><button className="texto" disabled={ocupado} onClick={() => confirm('¿Borrar esta novedad?') && hacer(() => bd.borrar('novedades', x.id), 'Novedad borrada')}>Borrar</button></span></li>)}</ul>}</Tarjeta>
        <Tarjeta t="Página y renovación"><form className="form" onSubmit={guardarUrl}><Campo t="Dirección de la página" error={errUrl}>{(q) => <input {...q} inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} />}</Campo><div className="fila"><button className="btn" disabled={ocupado}>Guardar</button>{p.url && <a className="texto" href={p.url} target="_blank" rel="noopener">Abrir página</a>}</div></form>
          <Campo t="Dominio y hosting vencen el" ayuda="Te avisamos en el resumen 30 días antes.">{(q) => <input {...q} type="date" disabled={ocupado} value={p.renueva ?? ''} onChange={(e) => hacer(() => bd.cambiar('proyectos', id, { renueva: e.target.value || null }), 'Fecha guardada')} />}</Campo></Tarjeta></div></div></>;
}

const limpio = { nombre: '', negocio: '', celular: '', correo: '', documento: '' };
type DatosCliente = typeof limpio;
const celu = (s: string) => s.replace(/\D/g, '').replace(/^51(?=9\d{8}$)/, '');
function revisar(c: DatosCliente) {
  const e: Partial<DatosCliente> = {};
  if (c.nombre.trim().length < 2) e.nombre = 'Escribe el nombre.'; if (c.negocio.trim().length < 2) e.negocio = 'Escribe el negocio.';
  if (!/^9\d{8}$/.test(celu(c.celular))) e.celular = 'Son 9 dígitos y empieza con 9.';
  if (c.correo.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.correo.trim())) e.correo = 'Revisa el correo.';
  if (c.documento.trim() && !/^(\d{8}|\d{11})$/.test(c.documento.trim())) e.documento = 'El DNI tiene 8 dígitos y el RUC, 11.';
  return e;
}
const listoCliente = (c: DatosCliente) => ({ nombre: c.nombre.trim(), negocio: c.negocio.trim(), celular: celu(c.celular), correo: c.correo.trim().toLowerCase() || null, documento: c.documento.trim() || null });
function CamposCliente({ c, set, e }: { c: DatosCliente; set: (c: DatosCliente) => void; e: Partial<DatosCliente> }) {
  const x = (k: keyof DatosCliente, t: string, ayuda?: string, mas = {}) => <Campo t={t} ayuda={ayuda} error={e[k]}>{(q) => <input {...q} {...mas} value={c[k]} onChange={(v) => set({ ...c, [k]: v.target.value })} />}</Campo>;
  return <div className="campos">{x('negocio', 'Negocio', undefined, { maxLength: 80 })}{x('nombre', 'Persona de contacto', undefined, { maxLength: 80 })}{x('celular', 'WhatsApp', undefined, { inputMode: 'tel' })}{x('documento', 'DNI o RUC (opcional)', undefined, { inputMode: 'numeric' })}{x('correo', 'Correo (opcional)', 'Con este correo entrará a ver su proyecto.', { inputMode: 'email' })}</div>;
}
export function Clientes() {
  const { d } = usePanel(); const [q, setQ] = useState(''); const xs = d.clientes.filter((c) => `${c.negocio} ${c.nombre} ${c.celular}`.toLowerCase().includes(q.trim().toLowerCase()));
  return <><Titulo t="Clientes" sub={plural(d.clientes.length, 'cliente registrado.', 'clientes registrados.')}><a className="btn" href="#/clientes/nuevo">Agregar cliente</a></Titulo>
    {d.clientes.length > 0 && <input className="buscar" type="search" aria-label="Buscar cliente" placeholder="Buscar por negocio, nombre o celular" value={q} onChange={(e) => setQ(e.target.value)} />}
    {xs.length ? <div className="tarjeta"><table><thead><tr><th>Negocio</th><th>Contacto</th><th className="num">WhatsApp</th><th className="num">Proyectos</th></tr></thead><tbody>{xs.map((c) => <tr key={c.id}><td><a href={`#/clientes/${c.id}`}><b>{c.negocio}</b></a><span className="gris">{c.correo ?? 'Sin correo'}</span></td><td>{c.nombre}</td><td className="num" data-t="WhatsApp">{c.celular.replace(/(...)(...)(...)/, '$1 $2 $3')}</td><td className="num" data-t="Proyectos">{d.proyectos.filter((p) => p.cliente_id === c.id).length}</td></tr>)}</tbody></table></div> : <Vacio>{q ? 'Nadie coincide con esa búsqueda.' : 'Tus clientes aparecerán aquí al crear su proyecto.'}</Vacio>}</>;
}
export function FormCliente({ id }: { id: string }) {
  const { d, bd, hacer, ocupado } = usePanel(); const c = d.clientes.find((x) => x.id === id), nuevo = id === 'nuevo';
  const [v, setV] = useState<DatosCliente>(c ? { nombre: c.nombre, negocio: c.negocio, celular: c.celular, correo: c.correo ?? '', documento: c.documento ?? '' } : limpio), [e, setE] = useState<Partial<DatosCliente>>({});
  if (!c && !nuevo) return <><Titulo t="No encontramos ese cliente" /><a className="btn" href="#/clientes">Ver clientes</a></>;
  const suyos = d.proyectos.filter((p) => p.cliente_id === id);
  const guardar = (x: FormEvent) => { x.preventDefault(); const m = revisar(v); setE(m); if (Object.keys(m).length) return; hacer(() => (nuevo ? bd.crear('clientes', listoCliente(v)) : bd.cambiar('clientes', id, listoCliente(v))), 'Cliente guardado').then((ok) => ok && nuevo && ir('clientes')); };
  return <><Titulo t={nuevo ? 'Nuevo cliente' : c!.negocio} sub={suyos.length ? <>Proyectos: {suyos.map((p, i) => <span key={p.id}>{i > 0 && ', '}<a href={`#/proyectos/${p.id}`}>{nombrePlan(p.plan)}</a></span>)}</> : undefined} /><form className="tarjeta angosta form" noValidate onSubmit={guardar}><CamposCliente c={v} set={setV} e={e} /><div className="fila"><button className="btn lleno" disabled={ocupado}>Guardar</button><a className="texto" href="#/clientes">Cancelar</a>{!nuevo && !suyos.length && <button type="button" className="texto mal" onClick={() => confirm(`¿Borrar a ${c!.negocio}? No se puede deshacer.`) && hacer(() => bd.borrar('clientes', id), 'Cliente borrado').then((ok) => ok && ir('clientes'))}>Borrar cliente</button>}</div></form></>;
}

export function Cobros() {
  const { d } = usePanel(); const [f, setF] = useState<'faltan' | 'pagados'>('faltan'); const r = resumir(d, hoy()), pagados = d.cobros.filter((c) => c.pagado).sort((a, b) => b.pagado!.localeCompare(a.pagado!)), xs = f === 'faltan' ? r.abiertos : pagados;
  return <><Titulo t="Cobros" sub={<>Por cobrar: <b>{dinero(suma(r.abiertos))}</b>. {r.vencidos.length ? <>Vencido: <b className="mal">{dinero(suma(r.vencidos))}</b>.</> : 'Nada vencido.'}</>} /><div className="filtros" role="group" aria-label="Filtrar cobros"><button aria-pressed={f === 'faltan'} onClick={() => setF('faltan')}>Por cobrar <span>{r.abiertos.length}</span></button><button aria-pressed={f === 'pagados'} onClick={() => setF('pagados')}>Pagados <span>{pagados.length}</span></button></div>
    {xs.length ? <div className="tarjeta ancha"><ul className="lista cobros">{xs.map((c) => <FilaCobro key={c.id} c={c} />)}</ul></div> : <Vacio>{f === 'faltan' ? 'No tienes nada por cobrar.' : 'Los pagos que registres aparecerán aquí.'}</Vacio>}</>;
}

export function NuevoProyecto({ solicitud }: { solicitud?: string }) {
  const { d, bd, hacer, ocupado } = usePanel(); const s = d.solicitudes.find((x) => x.id === solicitud), ya = s && d.clientes.find((c) => c.celular === s.celular);
  const [cid, setCid] = useState(ya?.id ?? ''), [c, setC] = useState<DatosCliente>(s ? { ...limpio, nombre: s.nombre, negocio: s.negocio, celular: s.celular } : limpio), [e, setE] = useState<Partial<DatosCliente>>({});
  const [plan, setPlan] = useState<Tipo>(s?.plan ?? 'tienda'), [dom, setDom] = useState<Dominio>(s?.dominio ?? 'com'), [prod, setProd] = useState(String(s?.productos ?? 50)), [inicio, setInicio] = useState(hoy()), [forma, setForma] = useState<Forma>('3'), [propio, setPropio] = useState('');
  const lista = plan === 'sistema' ? null : calcular(plan, dom, Number(prod) || 1), total = propio ? Number(propio) : lista?.total ?? 0, domFinal = plan === 'sistema' ? dom : dominioDe(plan, dom);
  const pagos = useMemo(() => (total > 0 && inicio ? planPagos(Math.round(total * 100) / 100, forma, inicio, plan, domFinal, Number(prod) || 1) : []), [total, forma, inicio, plan, domFinal, prod]);
  const guardar = async (x: FormEvent) => {
    x.preventDefault(); const m = cid ? {} : revisar(c); setE(m); if (Object.keys(m).length || !pagos.length) return;
    let id = '';
    const ok = await hacer(async () => { id = await bd.crearProyecto({ clienteId: cid || null, cliente: cid ? null : listoCliente(c), proyecto: { plan, dominio: domFinal, productos: Number(prod), total: suma(pagos), inicio, renueva: domFinal === 'sin' ? null : sumarMeses(inicio, 12) }, cobros: pagos, solicitudId: s?.id ?? null }); }, 'Proyecto creado');
    if (ok) ir(`proyectos/${id}`);
  };
  return <><Titulo t="Nuevo proyecto" sub={s ? `Desde la solicitud ${s.codigo}.` : 'Créalo cuando el cliente apruebe el boceto.'} /><form className="dos" onSubmit={guardar}>
    <div className="pila"><Tarjeta t="Cliente"><Campo t="Quién es">{(q) => <select {...q} value={cid} onChange={(x) => setCid(x.target.value)}><option value="">Cliente nuevo</option>{d.clientes.map((k) => <option key={k.id} value={k.id}>{k.negocio} ({k.nombre})</option>)}</select>}</Campo>{!cid && <CamposCliente c={c} set={setC} e={e} />}</Tarjeta>
      <Tarjeta t="Servicio"><div className="campos"><Campo t="Plan">{(q) => <select {...q} value={plan} onChange={(x) => { setPlan(x.target.value as Tipo); setPropio(''); }}>{(['web', 'tienda', 'panel', 'sistema'] as Tipo[]).map((k) => <option key={k} value={k}>{nombrePlan(k)}</option>)}</select>}</Campo><Campo t="Dominio y hosting">{(q) => <select {...q} value={domFinal} onChange={(x) => { setDom(x.target.value as Dominio); setPropio(''); }}>{plan !== 'panel' && <option value="sin">Sin dominio</option>}<option value="com">.com por 1 año</option><option value="pe">.pe por 1 año</option></select>}</Campo><Campo t="Productos">{(q) => <input {...q} type="number" required min={1} max={10000} value={prod} onChange={(x) => { setProd(x.target.value); setPropio(''); }} />}</Campo><Campo t="Fecha de inicio">{(q) => <input {...q} type="date" required value={inicio} onChange={(x) => setInicio(x.target.value)} />}</Campo></div></Tarjeta></div>
    <Tarjeta t="Pagos" clase="corta"><div className="campos"><Campo t="Total acordado, en soles" ayuda={lista ? `Precio de lista: ${dinero(lista.total)}` : 'Escribe el precio que acordaste.'}>{(q) => <input {...q} type="number" required min="3" step="0.01" value={propio || (lista ? String(lista.total) : '')} onChange={(x) => setPropio(x.target.value)} />}</Campo><Campo t="Forma de pago">{(q) => <select {...q} value={forma} onChange={(x) => setForma(x.target.value as Forma)}><option value="3">3 cuotas</option><option value="2">50% y 50%</option><option value="1">Al contado</option></select>}</Campo></div>
      <ul className="lista">{pagos.map((p) => <li key={p.concepto}><div><b>{p.concepto}</b><span className="gris">{p.vence ? fechaCorta(p.vence) : 'Al entregar la página'}</span></div><strong className="num">{dinero(p.monto)}</strong></li>)}</ul><div className="fila"><button className="btn lleno" disabled={ocupado}>Crear proyecto</button><a className="texto" href="#/proyectos">Cancelar</a></div></Tarjeta></form></>;
}
