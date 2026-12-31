'use client';
import { useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { PLANES, type PlanId } from '@/lib/precios';
import { YAPAS } from '@/lib/sitio';

const ids: PlanId[] = ['web', 'tienda', 'panel'];
const giro = [-2, 1.5, -1, 2, -1.5, 1, 2, -2, 1.5, -1.5, 2];
export function Yapa() {
  const [plan, setPlan] = useState<PlanId>('panel');
  const caja = useRef<HTMLDivElement>(null);
  const visto = useInView(caja, { once: true, amount: 0.3 });
  const quieto = useReducedMotion();
  return (
    <section className="yapa" aria-labelledby="t-yapa">
      <div className="marco">
        <h2 id="t-yapa" data-rev="">Siempre hay una yapa.</h2>
        <div className="yapa-texto">
          <p data-rev="">En el mercado, la yapa es lo que la casera te pone de más. Aquí también: esto viene con tu proyecto, sin pagar aparte.</p>
          <div className="selector" role="group" aria-label="Elige un plan para ver su yapa" data-rev="">
            {ids.map((i) => <button key={i} aria-pressed={plan === i} onClick={() => setPlan(i)}>{i === 'panel' ? 'Tienda + panel' : PLANES[i].nombre}</button>)}
          </div>
        </div>
        <div className="bolsa" ref={caja}>
          <ul key={plan}>
            {YAPAS.filter((y) => y.en.includes(plan)).map((y, i) => (
              <motion.li key={y.t} initial={quieto ? false : { y: -420, rotate: giro[i] * 12, opacity: 0 }}
                animate={visto || quieto ? { y: 0, rotate: quieto ? 0 : giro[i], opacity: 1 } : undefined}
                transition={quieto ? { duration: 0 } : { type: 'spring', stiffness: 150, damping: 13, mass: 0.9, delay: i * 0.07 }}>{y.t}</motion.li>))}
          </ul>
        </div>
      </div>
    </section>
  );
}
