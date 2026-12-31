'use client';
import Link from 'next/link';
import { useState } from 'react';
import { calcular, DOMINIO, MANTENIMIENTO, PLANES, PRODUCTOS_BASE, PRODUCTOS_BLOQUE, PRODUCTOS_BLOQUE_PRECIO, RENOVACION, soles, type Dominio } from '@/lib/precios';
import { PLANES_INFO } from '@/lib/sitio';

const op: [Dominio, string][] = [['sin', 'Sin dominio'], ['com', 'Con .com'], ['pe', 'Con .pe']];
const SABER = [
  ['¿Qué es el dominio y el hosting?', `El dominio es tu dirección en internet, como tunegocio.com. El hosting es el espacio donde vive tu página. Juntos cuestan ${soles(DOMINIO.com)} con .com o ${soles(DOMINIO.pe)} con .pe el primer año.`],
  ['¿Qué pago después?', `Renovar dominio y hosting cuesta ${soles(RENOVACION.com)} al año con .com o ${soles(RENOVACION.pe)} con .pe. El mantenimiento es de ${soles(MANTENIMIENTO)} al mes desde el segundo mes.`],
  ['¿Cuántos productos entran?', `Hasta ${PRODUCTOS_BASE}. Cada ${PRODUCTOS_BLOQUE} productos más cuestan ${soles(PRODUCTOS_BLOQUE_PRECIO)}.`],
  ['¿Qué no incluye?', 'La toma de fotos. Nos las entregas tú, listas para usar.'],
];
export function Planes({ titulo = 'Elige según lo que necesitas', como = 'h2' }: { titulo?: string; como?: 'h1' | 'h2' }) {
  const [dom, setDom] = useState<Dominio>('sin');
  const H = como;
  return (
    <section className="planes" aria-labelledby="t-planes">
      <div className="marco">
        <div className="planes-cab">
          <H id="t-planes" data-rev="">{titulo}</H>
          <div data-rev=""><p>¿Quieres tu propia dirección en internet, como tunegocio.com?</p>
            <div className="selector" role="group" aria-label="Dominio">{op.map(([id, t]) => <button key={id} aria-pressed={dom === id} onClick={() => setDom(id)}>{t}</button>)}</div></div>
        </div>
        <div className="planes-lista" aria-live="polite">
          {PLANES_INFO.map((p) => {
            const r = calcular(p.id, dom);
            return (
              <article key={p.id} className={p.id === 'panel' ? 'recomendado' : ''} data-rev="">
                <h3>{p.para}</h3>
                <p className="plan-nombre"><strong>{PLANES[p.id].nombre}</strong>{p.id === 'panel' && <span>La que más recomendamos</span>}</p>
                <p className="cifra" key={r.total}>{soles(r.total)}</p>
                <p className="plan-cuotas"><strong>3 cuotas: {r.cuotas.map(soles).join(' + ')}</strong><br />{r.dominio === 'sin' ? 'Sin dominio ni hosting' : `Con dominio .${r.dominio} y hosting por 1 año`}</p>
                <ul>{p.incluye.map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="plan-dato">Ideal para {p.ideal}. Lista en {PLANES[p.id].entrega}.</p>
                <div className="acciones"><Link className="boton" href={`/cotizador/?plan=${p.id}&dominio=${r.dominio}`}>Cotizar este plan</Link>{p.id === 'panel' && <Link className="enlace" href="/panel-de-ventas/">Probar el panel</Link>}</div>
              </article>);
          })}
        </div>
        <p className="aparte" data-rev="">¿Necesitas otra cosa, como reservas o un sistema propio? <Link className="enlace" href="/cotizador/?plan=sistema">Cuéntanos y lo cotizamos</Link></p>
        <dl className="saber">{SABER.map(([t, d]) => <div key={t} data-rev=""><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      </div>
    </section>
  );
}
