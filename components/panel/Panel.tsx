'use client';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { almacen, type Sesion } from '@/lib/almacen';
import { DEMO } from '@/lib/conexion';
import type { Datos } from '@/lib/gestion';
import { SITIO, wa } from '@/lib/sitio';
import { Logo } from '../Logo';
import { Contexto, Campo, Titulo } from './Piezas';
import { Clientes, Cobros, FormCliente, NuevoProyecto, Proyecto, Proyectos, Resumen, Solicitudes } from './Admin';
import { MiProyecto } from './Cliente';

const MENU = [['', 'Resumen'], ['solicitudes', 'Solicitudes'], ['proyectos', 'Proyectos'], ['cobros', 'Cobros'], ['clientes', 'Clientes']];

export function Panel() {
  const [sesion, setSesion] = useState<Sesion | null | undefined>(undefined);
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [ruta, setRuta] = useState<string[]>(['']);
  const cuerpo = useRef<HTMLElement>(null), cambio = useRef(false);

  const cargar = useCallback(async () => { setError(''); try { setD(await almacen!.leer()); } catch (e) { setError((e as Error).message); } }, []);
  useEffect(() => {
    if (!almacen) { setSesion(null); return; }
    almacen.sesion().then(setSesion).catch((e) => { setError(e.message); setSesion(null); });
    const f = () => { setRuta(location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)); if (cambio.current) scrollTo(0, 0); cambio.current = true; };
    f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  useEffect(() => { if (sesion) cargar(); else setD(null); }, [sesion, cargar]);
  useEffect(() => { cuerpo.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true }); }, [ruta]);
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(''), 3500); return () => clearTimeout(t); }, [aviso]);

  const hacer = useCallback(async (f: () => Promise<unknown>, texto: string) => {
    setOcupado(true); setError('');
    try { await f(); setD(await almacen!.leer()); setAviso(texto); return true; }
    catch (e) { setError((e as Error).message); return false; } finally { setOcupado(false); }
  }, []);
  const salir = async () => { await almacen!.salir(); location.hash = ''; setError(''); setSesion(null); };

  if (!almacen) return <Puerta><h1>Área de clientes</h1><p>Todavía no está activa. Mientras tanto, te atendemos por WhatsApp.</p><a className="btn lleno" href={wa('Hola, Yapaweb. Quiero saber cómo va mi proyecto.')} target="_blank" rel="noopener">Escribir por WhatsApp</a></Puerta>;
  if (sesion === undefined) return <Puerta><p role="status">Abriendo tu cuenta…</p></Puerta>;
  if (!sesion) return <Entrar error={error} listo={(s) => { setError(''); setSesion(s); }} />;

  const [a, b, c] = ruta;
  const vista = () => {
    if (a === 'cuenta') return <Cuenta />;
    if (!sesion.admin) return <MiProyecto />;
    if (a === 'solicitudes') return <Solicitudes />;
    if (a === 'proyectos') return b === 'nuevo' ? <NuevoProyecto key={c} solicitud={c} /> : b ? <Proyecto key={b} id={b} /> : <Proyectos />;
    if (a === 'cobros') return <Cobros />;
    if (a === 'clientes') return b ? <FormCliente key={b} id={b} /> : <Clientes />;
    return <Resumen />;
  };
  const nuevas = d?.solicitudes.filter((s) => s.estado === 'nueva').length ?? 0;
  return (
    <div className="pn">
      {DEMO && <p className="demo">Demostración con datos inventados. Se guardan solo en este navegador.</p>}
      <div className={`marco-pn${sesion.admin ? '' : ' cliente'}`}>
        <aside><a className="logo" href="/" aria-label="Yapaweb, ir a la web"><Logo /></a>
          {sesion.admin && <nav aria-label="Panel">{MENU.map(([h, t]) => <a key={h} href={`#/${h}`} aria-current={a === h ? 'page' : undefined}>{t}{h === 'solicitudes' && nuevas > 0 && <b aria-label={`${nuevas} nuevas`}>{nuevas}</b>}</a>)}</nav>}
          <div className="usuario"><span title={sesion.correo}>{sesion.correo}</span>{!sesion.admin && a === 'cuenta' && <a href="#/">Mi proyecto</a>}<a href="#/cuenta" aria-current={a === 'cuenta' ? 'page' : undefined}>Mi cuenta</a><button className="texto" onClick={salir}>Salir</button></div></aside>
        <main ref={cuerpo} aria-busy={ocupado}>
          {error && <div className="error" role="alert"><p>{error}</p>{!d && <button className="btn" onClick={cargar}>Reintentar</button>}</div>}
          {d ? <Contexto.Provider value={{ d, bd: almacen, sesion, hacer, ocupado }}>{vista()}</Contexto.Provider> : !error && <Cargando />}
        </main>
      </div>
      <p className={`aviso${aviso ? ' si' : ''}`} role="status">{aviso}</p>
    </div>);
}
const Cargando = () => <div className="cargando" role="status"><span className="oculto">Cargando</span><i /><i /><i /><i /></div>;
function Puerta({ children }: { children: React.ReactNode }) { return <div className="pn puerta"><a className="logo" href="/" aria-label="Yapaweb, ir a la web"><Logo /></a><main>{children}</main></div>; }

function Entrar({ listo, error: previo }: { listo: (s: Sesion) => void; error: string }) {
  const [correo, setCorreo] = useState(''), [clave, setClave] = useState(''), [error, setError] = useState(previo), [ocupado, setOcupado] = useState(false);
  const entrar = async (c: string, k: string) => { setOcupado(true); setError(''); try { listo(await almacen!.entrar(c.trim().toLowerCase(), k)); } catch (e) { setError((e as Error).message); setOcupado(false); } };
  if (DEMO) return <Puerta><h1>Prueba el panel</h1><p>Todos los datos son inventados. Elige cómo quieres entrar.</p>{error && <p className="mal" role="alert">{error}</p>}<div className="fila"><button className="btn lleno" onClick={() => entrar('dueno@ejemplo.test', '')}>Como dueño</button><button className="btn" onClick={() => entrar('cliente1@ejemplo.test', '')}>Como cliente</button></div></Puerta>;
  return <Puerta><h1>Entra a tu cuenta</h1><form onSubmit={(e: FormEvent) => { e.preventDefault(); entrar(correo, clave); }}>
    <Campo t="Correo">{(p) => <input {...p} type="email" autoComplete="username" required value={correo} onChange={(e) => setCorreo(e.target.value)} />}</Campo>
    <Campo t="Contraseña">{(p) => <input {...p} type="password" autoComplete="current-password" required value={clave} onChange={(e) => setClave(e.target.value)} />}</Campo>
    {error && <p className="mal" role="alert">{error}</p>}<button className="btn lleno" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</button></form>
    <p>¿Olvidaste tu contraseña? <a href={wa('Hola, Yapaweb. Olvidé mi contraseña del área de clientes.')} target="_blank" rel="noopener">Escríbenos al {SITIO.whatsappVisible}</a>.</p></Puerta>;
}
function Cuenta() {
  const [clave, setClave] = useState(''), [otra, setOtra] = useState(''), [nota, setNota] = useState<{ ok: boolean; t: string } | null>(null), [ocupado, setOcupado] = useState(false);
  const guardar = async (e: FormEvent) => {
    e.preventDefault(); if (clave !== otra) { setNota({ ok: false, t: 'Las dos contraseñas no son iguales.' }); return; }
    setOcupado(true); try { await almacen!.cambiarClave(clave); setNota({ ok: true, t: 'Contraseña cambiada.' }); setClave(''); setOtra(''); } catch (x) { setNota({ ok: false, t: (x as Error).message }); } setOcupado(false);
  };
  return <><Titulo t="Mi cuenta" sub="Cambia tu contraseña cuando quieras." /><form className="tarjeta angosta form" onSubmit={guardar}>
    <Campo t="Contraseña nueva" ayuda="Mínimo 10 caracteres.">{(p) => <input {...p} type="password" autoComplete="new-password" minLength={10} required value={clave} onChange={(e) => setClave(e.target.value)} />}</Campo>
    <Campo t="Repite la contraseña">{(p) => <input {...p} type="password" autoComplete="new-password" required value={otra} onChange={(e) => setOtra(e.target.value)} />}</Campo>
    {nota && <p role="status" className={nota.ok ? 'bien' : 'mal'}>{nota.t}</p>}<div><button className="btn lleno" disabled={ocupado}>Cambiar contraseña</button></div></form></>;
}
