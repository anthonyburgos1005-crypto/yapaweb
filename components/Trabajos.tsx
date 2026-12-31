'use client';
import Link from 'next/link';
import { useState } from 'react';
import { BASE } from '@/lib/base';
import { PROYECTOS } from '@/lib/sitio';
import { Flecha } from './Flecha';
import { Ventana } from './Ventana';

type Vista = 'escritorio' | 'movil';
export function Trabajos() {
  const [activo, setActivo] = useState(0);
  const [vista, setVista] = useState<Vista>('escritorio');
  const p = PROYECTOS[activo];
  return (
    <section className="trabajos marco" aria-labelledby="t-trabajos">
      <div className="trabajos-cab"><h2 id="t-trabajos" data-rev="">Webs que ya hicimos</h2><p data-rev="">Las cuatro están en internet. Entra y pruébalas como si fueras un cliente.</p></div>
      <div className="fijo">
        <div className="indice">
          <ul>{PROYECTOS.map((x, i) => (<li key={x.id} className={i === activo ? 'activo' : ''}><button onClick={() => setActivo(i)} aria-pressed={i === activo}>{x.nombre}<span>{x.sector}</span></button></li>))}</ul>
          <div className="ficha" key={p.id}><p>{p.resumen}</p>
            <div className="acciones"><a className="boton lima" href={p.url} target="_blank" rel="noopener">Visitar página <Flecha /></a><Link className="boton tono" href={`/proyectos/${p.id}/`}>Ver proyecto</Link></div></div>
        </div>
        <div className="vitrina">
          <div className="selector" role="group" aria-label="Vista del proyecto"><button aria-pressed={vista === 'escritorio'} onClick={() => setVista('escritorio')}>Computadora</button><button aria-pressed={vista === 'movil'} onClick={() => setVista('movil')}>Celular</button></div>
          <div className="pila">{PROYECTOS.map((x, i) => (
            <div key={x.id} className={`capa${i === activo ? ' activa' : ''}`} aria-hidden={i !== activo} style={{ background: x.fondo }}>
              <Ventana url={x.visible} className={vista === 'movil' ? 'telefono' : ''}>
                <img className="pasea" src={`${BASE}/proyectos/${x.id}-${vista}-larga.webp`} alt={`Página de ${x.nombre} vista en ${vista === 'movil' ? 'celular' : 'computadora'}`} width={vista === 'movil' ? 585 : 1200} height={vista === 'movil' ? 5100 : 3833} loading="lazy" />
              </Ventana></div>))}</div>
        </div>
      </div>
      <div className="lista-movil">{PROYECTOS.map((x) => (
        <article key={x.id} data-rev="">
          <Link href={`/proyectos/${x.id}/`} className="lamina" style={{ background: x.fondo }}>
            <Ventana url={x.visible}><img src={`${BASE}/proyectos/${x.id}-escritorio.webp`} alt={`Portada de ${x.nombre} en computadora`} width={1200} height={750} loading="lazy" /></Ventana>
            <Ventana url="" className="telefono"><img src={`${BASE}/proyectos/${x.id}-movil.webp`} alt={`Portada de ${x.nombre} en celular`} width={585} height={1266} loading="lazy" /></Ventana>
          </Link>
          <h3>{x.nombre}</h3><p>{x.sector}, {x.ciudad}</p>
          <div className="enlaces"><a className="enlace" href={x.url} target="_blank" rel="noopener">Visitar página</a><Link className="enlace" href={`/proyectos/${x.id}/`}>Ver proyecto</Link></div>
        </article>))}</div>
    </section>
  );
}
