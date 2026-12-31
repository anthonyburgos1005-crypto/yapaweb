'use client';
import { useRef, useState } from 'react';
import { BASE } from '@/lib/base';
import type { Proyecto } from '@/lib/sitio';
import { Ventana } from './Ventana';
const vistas = [['escritorio', 'Computadora', 1200], ['tablet', 'Tablet', 768], ['movil', 'Celular', 585], ['vivo', 'En vivo', 0]] as const;
type V = (typeof vistas)[number][0];
export function Visor({ p }: { p: Proyecto }) {
  const [v, setV] = useState<V>('escritorio');
  const dialogo = useRef<HTMLDialogElement>(null);
  const foto = v === 'vivo' ? 'escritorio' : v;
  const img = (<img src={`${BASE}/proyectos/${p.id}-${foto}-larga.webp`} alt={`Página de ${p.nombre} en ${foto === 'movil' ? 'celular' : foto === 'tablet' ? 'tablet' : 'computadora'}`} />);
  return (
    <section className="visor marco" aria-labelledby="t-visor">
      <div className="visor-cab"><h2 id="t-visor">Recorre la página</h2>
        <div className="acciones"><div className="selector" role="group" aria-label="Dispositivo">{vistas.map(([id, t]) => <button key={id} aria-pressed={v === id} onClick={() => setV(id)}>{t}</button>)}</div>
          {v !== 'vivo' && <button className="boton tono" onClick={() => dialogo.current?.showModal()}>Ampliar</button>}</div></div>
      <div className={`visor-fondo ${v}`} style={{ background: p.fondo }}>
        <Ventana url={p.visible} className={v === 'movil' ? 'telefono' : ''}>
          {v === 'vivo' ? <iframe src={p.url} title={`${p.nombre}, página en vivo`} loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups allow-forms" /> : <div className="recorre" key={v} tabIndex={0} role="region" aria-label="Captura desplazable">{img}</div>}
        </Ventana>
      </div>
      <dialog ref={dialogo} aria-label={`${p.nombre}, vista ampliada`} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        <button className="boton lima" onClick={() => dialogo.current?.close()}>Cerrar</button>{img}</dialog>
    </section>);
}
