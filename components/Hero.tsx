'use client';
import Link from 'next/link';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { BASE } from '@/lib/base';
import { PROYECTOS } from '@/lib/sitio';
import { Flecha } from './Flecha';
import { Ventana } from './Ventana';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const rotateX = useTransform(scrollYProgress, [0, 0.55], quieto ? [0, 0] : [14, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.55], quieto ? [1, 1] : [1.03, 1]);
  const sube = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [0, -80]);
  const baja = useTransform(scrollYProgress, [0, 1], quieto ? [0, 0] : [0, 50]);
  return (
    <section className="hero" ref={ref}>
      <div className="hero-texto marco">
        <h1><span className="linea"><span>Páginas web para</span></span> <span className="linea"><span className="acento">vender por WhatsApp</span></span></h1>
        <div className="hero-pie">
          <p>Hacemos la web de tu negocio desde S/&nbsp;300, en 3 cuotas. Primero te mostramos un boceto; si no te gusta, no pagas.</p>
          <div className="acciones"><Link className="boton sol" href="/cotizador/">Calcular mi precio <Flecha /></Link><Link className="boton hondo" href="/#t-planes">Ver los planes</Link></div>
        </div>
      </div>
      <div className="escena">
        <motion.div className="mesa" style={{ rotateX, scale }}>
          {PROYECTOS.map((p, i) => (
            <motion.div key={p.id} className="columna" style={{ y: i % 2 ? baja : sube }}>
              <Link href={`/proyectos/${p.id}/`} aria-label={`Ver el proyecto ${p.nombre}`}>
                <Ventana url={p.visible}><img className="pasea" style={{ animationDelay: `${i * -7}s` }} src={`${BASE}/proyectos/${p.id}-mini.webp`} alt={`Página web de ${p.nombre}`} width={640} height={2044} fetchPriority={i < 2 ? 'high' : 'auto'} /></Ventana>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
