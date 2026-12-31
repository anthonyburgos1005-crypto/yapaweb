'use client';
import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import type { Almacen, Sesion } from '@/lib/almacen';
import { dinero, diasEntre, ETAPAS, fechaCorta, hoy, MEDIOS, type Cobro, type Datos, type Medio } from '@/lib/gestion';
import { PLANES } from '@/lib/precios';
import type { Tipo } from '@/lib/solicitud';

export type Ctx = { d: Datos; bd: Almacen; sesion: Sesion; hacer: (f: () => Promise<unknown>, aviso: string) => Promise<boolean>; ocupado: boolean };
export const Contexto = createContext<Ctx | null>(null);
export const usePanel = () => useContext(Contexto)!;
export const nombrePlan = (p: Tipo) => (p === 'sistema' ? 'Sistema a medida' : PLANES[p].nombre);
export const ir = (r: string) => { location.hash = `/${r}`; };

export function Titulo({ t, sub, children }: { t: string; sub?: ReactNode; children?: ReactNode }) {
  return <header className="titulo"><div><h1 tabIndex={-1}>{t}</h1>{sub && <p>{sub}</p>}</div>{children && <div className="fila">{children}</div>}</header>;
}
export function Tarjeta({ t, extra, children, clase = '' }: { t: string; extra?: ReactNode; children: ReactNode; clase?: string }) {
  return <section className={`tarjeta ${clase}`}><header><h2>{t}</h2>{extra}</header>{children}</section>;
}
export const Vacio = ({ children }: { children: ReactNode }) => <p className="vacio">{children}</p>;

export function Campo({ t, ayuda, error, children }: { t: string; ayuda?: string; error?: string; children: (p: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode }) {
  const id = useId(), nota = error || ayuda;
  return <div className="campo"><label htmlFor={id}>{t}</label>{children({ id, 'aria-describedby': nota ? `${id}-n` : undefined, 'aria-invalid': error ? true : undefined })}{nota && <p id={`${id}-n`} className={error ? 'mal' : ''}>{nota}</p>}</div>;
}
export function Avance({ etapa }: { etapa: number }) {
  return <div className="avance"><div role="img" aria-label={`Etapa ${etapa + 1} de ${ETAPAS.length}: ${ETAPAS[etapa]}`}>{ETAPAS.map((e, i) => <i key={e} className={i <= etapa ? 'si' : ''} />)}</div><span>{ETAPAS[etapa]}</span></div>;
}
export function Plazo({ c }: { c: Cobro }) {
  if (c.pagado) return <span className="gris">Pagado el {fechaCorta(c.pagado)}, {c.medio}</span>;
  if (!c.vence) return <span className="gris">Al entregar la página</span>;
  const n = diasEntre(hoy(), c.vence);
  return n < 0 ? <span className="mal">Venció hace {-n} {n === -1 ? 'día' : 'días'}</span> : <span className="gris">{n === 0 ? 'Vence hoy' : `Vence el ${fechaCorta(c.vence)}`}</span>;
}
/** Registrar un pago pide el medio antes de guardar, para que no se marque por accidente. */
export function Pagar({ c }: { c: Cobro }) {
  const { bd, hacer, ocupado } = usePanel();
  const [abierto, setAbierto] = useState(false);
  const [medio, setMedio] = useState<Medio>('Yape');
  const [dia, setDia] = useState(hoy());
  if (c.pagado) return <button className="texto" disabled={ocupado} onClick={() => confirm(`¿Quitar el pago de ${dinero(c.monto)} (${c.concepto})?`) && hacer(() => bd.cambiar('cobros', c.id, { pagado: null, medio: null }), 'Pago quitado')}>Deshacer pago</button>;
  if (!abierto) return <button className="btn" onClick={() => setAbierto(true)}>Registrar pago</button>;
  return <form className="pagar" onSubmit={(e) => { e.preventDefault(); hacer(() => bd.cambiar('cobros', c.id, { pagado: dia, medio }), 'Pago registrado').then((ok) => ok && setAbierto(false)); }}>
    <select aria-label="Medio de pago" value={medio} onChange={(e) => setMedio(e.target.value as Medio)}>{MEDIOS.map((m) => <option key={m}>{m}</option>)}</select>
    <input aria-label="Fecha del pago" type="date" required max={hoy()} value={dia} onChange={(e) => setDia(e.target.value)} />
    <button className="btn lleno" disabled={ocupado}>Guardar</button><button type="button" className="texto" onClick={() => setAbierto(false)}>Cancelar</button></form>;
}
