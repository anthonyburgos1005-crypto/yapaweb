'use client';
import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { BASE } from '@/lib/base';
import { PASOS } from '@/lib/sitio';

export function Proceso() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 55%'] });
  const v = useSpring(scrollYProgress, { stiffness: 140, damping: 28 });
  const top = useTransform(v, (x) => `${x * 100}%`);
  return (
    <section className="proceso marco" aria-labelledby="t-proceso">
      <div className="proceso-titulo"><h2 id="t-proceso" data-rev="">Paso a paso</h2><p data-rev="">Siete pasos, de la primera conversación a tu página publicada.</p>
        <img data-rev="" src={`${BASE}/proyectos/silvia-salas-tablet.webp`} alt="Página de Silvia Salas Joyería vista en una tablet" width={768} height={1024} loading="lazy" /></div>
      <div className="pasos">
        <div className="riel" aria-hidden="true"><motion.div className="lleno" style={{ scaleY: v }} /><motion.span style={{ top }} /></div>
        <ol ref={ref}>{PASOS.map((p) => <li key={p.t} data-rev=""><h3>{p.t}</h3><p>{p.d}</p></li>)}</ol>
      </div>
    </section>
  );
}
