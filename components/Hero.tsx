'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { PROYECTOS } from '@/lib/sitio';
import { Flecha } from './Flecha';
import { Ventana } from './Ventana';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const rotateX = useTransform(scrollYProgress, [0, 0.55], quieto ? [0, 0] : [16, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.55], quieto ? [1, 1] : [1.04, 1]);
  const sube = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [0, -90]);
  const baja = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [0, 60]);
  return (
    <section className="hero" ref={ref}>
      <div className="hero-texto marco">
        <p className="lugar"><span className="punto" />Estudio digital independiente · Perú</p>
        <h1><span className="linea"><span>Tu negocio merece una web</span></span> <span className="linea"><span className="acento">extraordinaria.</span></span></h1>
        <div className="hero-pie">
          <p>Diseñamos y desarrollamos páginas y tiendas que muestran lo que vendes y llevan a tus clientes directo a tu WhatsApp.</p>
          <div className="acciones"><Link className="boton lima" href="/cotizador/">Quiero mi página web <Flecha /></Link><Link className="boton tono" href="/proyectos/">Explorar proyectos</Link></div>
        </div>
      </div>
      <div className="escena">
        <motion.div className="mesa" style={{ rotateX, scale }}>
          {PROYECTOS.map((p, i) => (
            <motion.div key={p.id} className="columna" style={{ y: i % 2 ? baja : sube }}>
              <Link href={`/proyectos/${p.id}/`} aria-label={`Ver el proyecto ${p.nombre}`}>
                <Ventana url={p.visible}><img className="pasea" style={{ animationDelay: `${i * -7}s` }} src={`/proyectos/${p.id}-mini.webp`} alt={`Página web de ${p.nombre}`} width={640} height={2044} fetchPriority={i < 2 ? 'high' : 'auto'} /></Ventana>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
