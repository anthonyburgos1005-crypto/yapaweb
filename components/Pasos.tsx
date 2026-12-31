'use client';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
const PASOS = [
  { t: 'Conversamos', d: 'Nos cuentas qué vendes y nos envías tu logo, tus fotos y tus precios.', p: 'No pagas nada' },
  { t: 'Ves tu boceto', d: 'Te mostramos una versión previa de tu página. Si no te gusta, ahí termina.', p: 'No pagas nada' },
  { t: 'La construimos', d: 'Con tu aprobación empezamos. Puedes pedir hasta 2 rondas de ajustes.', p: 'Primera cuota' },
  { t: 'La publicamos', d: 'Tu página sale a internet y el primer mes de soporte va incluido.', p: 'Cuotas 2 y 3, una por mes' },
];
export function Pasos() {
  const ref = useRef<HTMLOListElement>(null), quieto = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'start 30%'] });
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  return (<section className="como marco" aria-labelledby="t-como"><h2 id="t-como" data-rev="">Primero ves, después pagas</h2>
    <div className="como-linea" aria-hidden="true"><motion.div style={{ scaleX: quieto ? 1 : scaleX }}><i /><i /></motion.div></div>
    <ol ref={ref}>{PASOS.map((x, i) => <li key={x.t} data-rev=""><h3>{x.t}</h3><p>{x.d}</p><p className={i > 1 ? 'paga' : 'gratis'}><strong>{x.p}</strong></p></li>)}</ol></section>);
}
