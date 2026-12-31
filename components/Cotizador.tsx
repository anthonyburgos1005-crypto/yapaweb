'use client';
import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { calcular, extraProductos, PLANES, soles, type Dominio, type PlanId } from '@/lib/precios';
import { CONECTADO, DEMO } from '@/lib/conexion';
import { PROYECTOS, wa } from '@/lib/sitio';
import { codigo, esquema, EXTRAS, mensaje, type Datos, type Tipo } from '@/lib/solicitud';

const TIPOS: { id: Tipo; t: string; d: string }[] = [
  { id: 'web', t: 'Página web', d: 'Quiero que me encuentren y me escriban' }, { id: 'tienda', t: 'Tienda virtual', d: 'Quiero que hagan su pedido en mi web' },
  { id: 'panel', t: 'Tienda + panel', d: 'Quiero vender y controlar mi stock' }, { id: 'sistema', t: 'Sistema a medida', d: 'Reservas, GPS u otra idea' }];
const TITULOS = ['¿Qué necesita tu negocio?', '¿Cuántos productos tienes?', '¿Quieres tu propia dirección en internet?', '¿A quién le respondemos?', 'Tu cotización está lista'];
const vacio = { nombre: '', negocio: '', celular: '', rubro: '', detalle: '', acepta: false };

export function Cotizador() {
  const [paso, setPaso] = useState(0);
  const [tipo, setTipo] = useState<Tipo>('tienda');
  const [dom, setDom] = useState<Dominio>('com');
  const [productos, setProductos] = useState(50);
  const [extras, setExtras] = useState<string[]>([]);
  const [d, setD] = useState(vacio);
  const [err, setErr] = useState<Record<string, string>>({});
  const [listo, setListo] = useState<{ c: string; texto: string } | null>(null);
  const [copia, setCopia] = useState('');
  const [envio, setEnvio] = useState<'no' | 'enviando' | 'ok' | 'mal'>('no');
  const trampa = useRef<HTMLInputElement>(null), abierta = useRef(Date.now());
  const titulo = useRef<HTMLHeadingElement>(null);
  const primera = useRef(true);

  useEffect(() => {
    const q = new URLSearchParams(location.search), p = q.get('plan'), x = q.get('dominio'), c = PROYECTOS.find((y) => y.id === q.get('como'));
    if (p && ['web', 'tienda', 'panel', 'sistema'].includes(p)) setTipo(p as Tipo);
    if (x && ['sin', 'com', 'pe'].includes(x)) setDom(x as Dominio);
    if (c) setD((v) => ({ ...v, detalle: `Quiero una web como la de ${c.nombre}.` }));
  }, []);
  useEffect(() => { if (primera.current) { primera.current = false; return; } titulo.current?.focus(); }, [paso]);

  const r = tipo === 'sistema' ? null : calcular(tipo as PlanId, dom, productos);
  const campo = (k: keyof typeof vacio, v: string | boolean) => { setD({ ...d, [k]: v }); if (err[k]) setErr({ ...err, [k]: '' }); };
  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const x = esquema.safeParse(d);
    if (!x.success) {
      const m: Record<string, string> = {}; x.error.issues.forEach((i) => { m[String(i.path[0])] ??= i.message; }); setErr(m);
      document.getElementById(`c-${Object.keys(m)[0]}`)?.focus(); return;
    }
    const c = codigo();
    if (CONECTADO || DEMO) {
      setEnvio('enviando');
      const { acepta: _, ...datos } = x.data;
      const robot = trampa.current?.value || Date.now() - abierta.current < 3000;
      try { if (robot) throw new Error('robot'); const { enviarSolicitud } = await import('@/lib/almacen'); await enviarSolicitud({ codigo: c, plan: tipo, dominio: r?.dominio ?? dom, productos, extras, ...datos }); setEnvio('ok'); } catch { setEnvio('mal'); }
    }
    setListo({ c, texto: mensaje(c, tipo, dom, productos, extras, x.data as Datos) }); setCopia(''); setPaso(4);
  };
  const copiar = async () => { try { await navigator.clipboard.writeText(listo!.texto); setCopia('Resumen copiado'); } catch { setCopia('No se pudo copiar. Selecciona el texto del resumen.'); } };
  const texto = (k: 'nombre' | 'negocio' | 'celular' | 'rubro', t: string, extra: object = {}) => (
    <div className="campo"><label htmlFor={`c-${k}`}>{t}</label><input id={`c-${k}`} value={d[k]} onChange={(e) => campo(k, e.target.value)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} {...extra} />{err[k] && <p className="error" id={`e-${k}`}>{err[k]}</p>}</div>);

  return (
    <section className="cotizador marco">
      <div className="cot-panel">
        <div className="avance" role="progressbar" aria-label="Avance del cotizador" aria-valuemin={1} aria-valuemax={5} aria-valuenow={paso + 1} aria-valuetext={`Paso ${paso + 1} de 5`}>{TITULOS.map((t, i) => <i key={t} className={i <= paso ? 'hecho' : ''} />)}</div>
        <div className="paso" key={paso}>
          <h2 ref={titulo} tabIndex={-1}>{TITULOS[paso]}</h2>
          {paso === 0 && <fieldset className="opciones"><legend className="oculto">Tipo de proyecto</legend>{TIPOS.map((t) => (
            <label key={t.id}><input type="radio" name="tipo" checked={tipo === t.id} onChange={() => setTipo(t.id)} /><span><strong>{t.t}</strong>{t.d}</span></label>))}</fieldset>}
          {paso === 1 && <>
            {tipo !== 'sistema' && <div className="campo"><label htmlFor="productos">Productos o servicios que quieres publicar: <output>{productos === 500 ? '500 o más' : productos}</output></label>
              <input id="productos" type="range" min={10} max={500} step={10} value={productos} onChange={(e) => setProductos(+e.target.value)} />
              <p>{extraProductos(productos) ? `50 incluidos, y ${soles(extraProductos(productos))} por los demás.` : 'Incluidos en tu plan.'}</p></div>}
            <fieldset className="fichas"><legend>¿Algo más? Se cotiza aparte.</legend>{EXTRAS.map((x) => (
              <label key={x}><input type="checkbox" checked={extras.includes(x)} onChange={() => setExtras(extras.includes(x) ? extras.filter((y) => y !== x) : [...extras, x])} /><span>{x}</span></label>))}</fieldset></>}
          {paso === 2 && <><p className="explica">Se llama dominio. Es lo que tus clientes escriben para entrar a tu página.</p><fieldset className="opciones"><legend className="oculto">Dominio</legend>
            {([['com', 'tunegocio.com', '+ S/ 73, con hosting por 1 año'], ['pe', 'tunegocio.pe', '+ S/ 125, con hosting por 1 año'], ['sin', 'Sin dominio', 'Ya tengo uno o lo veré después']] as [Dominio, string, string][])
              .filter(([id]) => !(tipo === 'panel' && id === 'sin')).map(([id, t, x]) => (
                <label key={id}><input type="radio" name="dominio" checked={(r?.dominio ?? dom) === id} onChange={() => setDom(id)} /><span><strong>{t}</strong>{tipo === 'panel' ? (id === 'com' ? 'Incluido en tu plan, con hosting' : '+ S/ 52, con hosting') : x}</span></label>))}</fieldset></>}
          {paso === 3 && <form id="datos" onSubmit={enviar} noValidate>
            {texto('nombre', 'Tu nombre', { autoComplete: 'name' })}{texto('negocio', 'Nombre de tu negocio', { autoComplete: 'organization' })}
            {texto('celular', 'WhatsApp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel' })}{texto('rubro', 'Rubro (opcional)')}
            <div className="campo ancho"><label htmlFor="c-detalle">Cuéntanos tu idea (opcional)</label><textarea id="c-detalle" rows={3} maxLength={500} value={d.detalle} onChange={(e) => campo('detalle', e.target.value)} /></div>
            <div className="campo ancho"><label className="acepta"><input id="c-acepta" type="checkbox" checked={d.acepta} onChange={(e) => campo('acepta', e.target.checked)} aria-describedby={err.acepta ? 'e-acepta' : undefined} /><span>Acepto que usen mis datos para responder esta cotización, según la <Link href="/privacidad/">política de privacidad</Link>.</span></label>{err.acepta && <p className="error" id="e-acepta">{err.acepta}</p>}</div>
          <div className="oculto" aria-hidden="true"><label>No llenar<input ref={trampa} tabIndex={-1} autoComplete="off" /></label></div></form>}
          {paso === 4 && listo && <div className="resultado"><p>{envio === 'ok' ? 'Ya la recibimos. Si quieres una respuesta más rápida, envíala también por WhatsApp.' : envio === 'mal' ? 'No pudimos guardarla. Envíala por WhatsApp para que la revisemos.' : 'Envíala por WhatsApp para que la revisemos. Mientras no la envíes, no la hemos recibido.'}</p><p>Código: <strong>{listo.c}</strong></p><pre className="resumen">{listo.texto}</pre>
            <div className="acciones"><a className="boton lima" href={wa(listo.texto)} target="_blank" rel="noopener">Enviar por WhatsApp</a><button className="boton tono" onClick={copiar}>Copiar resumen</button></div><p role="status">{copia}</p></div>}
        </div>
        <div className="cot-nav">{paso > 0 && <button className="boton tono" onClick={() => setPaso(paso - 1)}>Atrás</button>}
          {paso < 3 && <button className="boton lima" onClick={() => setPaso(paso + 1)}>Continuar</button>}{paso === 3 && <button className="boton lima" type="submit" form="datos" disabled={envio === 'enviando'}>{envio === 'enviando' ? 'Guardando…' : 'Ver mi cotización'}</button>}</div>
      </div>
      <aside className="cot-total" aria-live="polite"><h2>{r ? 'Total estimado' : 'Tu proyecto'}</h2>
        <p className="cifra" key={r?.total ?? 0}>{r ? soles(r.total) : 'A cotizar'}</p>
        {r ? <><ul className="cuotas">{r.cuotas.map((c, i) => <li key={i}><strong>{soles(c)}</strong>{['al aprobar el boceto', 'un mes después', 'al mes siguiente'][i]}</li>)}</ul><p>Entrega: {PLANES[tipo as PlanId].entrega}. {r.dominio === 'sin' ? 'No incluye dominio ni hosting.' : `Incluye dominio .${r.dominio} y hosting por 1 año.`}</p></> : <p>Revisamos tu idea y te enviamos una propuesta con alcance, plazo y precio.</p>}
        {extras.length > 0 && <p>Por cotizar aparte: {extras.join(', ')}.</p>}<p>Precio referencial. Lo confirmamos por WhatsApp.</p></aside>
    </section>);
}
