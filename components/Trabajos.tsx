'use client';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PROYECTOS } from '@/lib/sitio';
import { Flecha } from './Flecha';
import { Ventana } from './Ventana';

type Vista = 'escritorio' | 'movil';
export function Selector({ vista, cambiar }: { vista: Vista; cambiar: (v: Vista) => void }) {
  return (<div className="selector" role="group" aria-label="Vista del proyecto">
    <button aria-pressed={vista === 'escritorio'} onClick={() => cambiar('escritorio')}>Computadora</button>
    <button aria-pressed={vista === 'movil'} onClick={() => cambiar('movil')}>Celular</button>
  </div>);
}

export function Trabajos() {
  const ref = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);
  const [vista, setVista] = useState<Vista>('escritorio');
  const quieto = useReducedMotion();
  const n = PROYECTOS.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActivo(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));
  // Dentro de cada proyecto, la página avanza mientras el visitante baja.
  const avance = useTransform(scrollYProgress, (v) => { const x = Math.min(v * n, n - 0.001); return quieto ? '0%' : `${-(x - Math.floor(x)) * 34}%`; });
  const ir = (i: number) => {
    const el = ref.current; if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y + ((el.offsetHeight - window.innerHeight) * (i + 0.04)) / n, behavior: quieto ? 'auto' : 'smooth' });
  };
  const p = PROYECTOS[activo];
  return (
    <section className="trabajos" aria-labelledby="t-trabajos">
      <div className="historia" ref={ref}>
        <div className="fijo marco">
          <div className="indice">
            <h2 id="t-trabajos">Nuestro trabajo habla por nosotros</h2>
            <ul>{PROYECTOS.map((x, i) => (
              <li key={x.id} className={i === activo ? 'activo' : ''}>
                <button onClick={() => ir(i)} aria-current={i === activo || undefined}>{x.nombre}</button>
              </li>))}
            </ul>
            <div className="ficha" key={p.id}>
              <p><strong>{p.sector}, {p.ciudad}.</strong> {p.resumen}</p>
              <div className="acciones"><Link className="boton lima" href={`/proyectos/${p.id}/`}>Ver proyecto</Link><a className="boton tono" href={p.url} target="_blank" rel="noopener">Visitar página <Flecha /></a></div>
            </div>
          </div>
          <div className="vitrina">
            <Selector vista={vista} cambiar={setVista} />
            <div className="pila">
              {PROYECTOS.map((x, i) => (
                <div key={x.id} className={`capa${i === activo ? ' activa' : ''}`} aria-hidden={i !== activo} style={{ background: x.fondo }}>
                  <Ventana url={x.visible} className={vista === 'movil' ? 'telefono' : ''}>
                    <motion.img style={{ y: i === activo ? avance : '0%' }} src={`/proyectos/${x.id}-${vista}-larga.webp`} alt={`Página de ${x.nombre} vista en ${vista === 'movil' ? 'celular' : 'computadora'}`} width={vista === 'movil' ? 585 : 1200} height={vista === 'movil' ? 5100 : 3833} loading="lazy" />
                  </Ventana>
                </div>))}
            </div>
          </div>
        </div>
      </div>
      <div className="lista-movil marco">
        <h2>Nuestro trabajo habla por nosotros</h2>
        {PROYECTOS.map((x) => (
          <article key={x.id} data-rev="">
            <Link href={`/proyectos/${x.id}/`} className="lamina" style={{ background: x.fondo }}>
              <Ventana url={x.visible}><img src={`/proyectos/${x.id}-escritorio.webp`} alt={`Portada de ${x.nombre} en computadora`} width={1200} height={750} loading="lazy" /></Ventana>
              <Ventana url="" className="telefono"><img src={`/proyectos/${x.id}-movil.webp`} alt={`Portada de ${x.nombre} en celular`} width={585} height={1266} loading="lazy" /></Ventana>
            </Link>
            <h3>{x.nombre}</h3><p><strong>{x.sector}, {x.ciudad}.</strong> {x.resumen}</p>
            <div className="acciones"><Link className="boton lima" href={`/proyectos/${x.id}/`}>Ver proyecto</Link><a className="boton tono" href={x.url} target="_blank" rel="noopener">Visitar página <Flecha /></a></div>
          </article>))}
      </div>
    </section>
  );
}
