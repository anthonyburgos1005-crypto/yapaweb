'use client';
import Link from 'next/link';
import { useState } from 'react';
import { calcular, MANTENIMIENTO, PLANES, RENOVACION, soles, type Dominio } from '@/lib/precios';
import { PLANES_INFO } from '@/lib/sitio';

const op: [Dominio, string][] = [['sin', 'Sin dominio'], ['com', 'Con .com'], ['pe', 'Con .pe']];
export function Planes({ titulo = 'Precios claros, en tres cuotas', como = 'h2' }: { titulo?: string; como?: 'h1' | 'h2' }) {
  const [dom, setDom] = useState<Dominio>('com');
  const H = como;
  return (
    <section className="planes" aria-labelledby="t-planes">
      <div className="marco">
        <div className="planes-cab">
          <H id="t-planes" data-rev="">{titulo}</H>
          <div data-rev=""><p>Elige si quieres incluir tu dominio y hosting por 1 año.</p>
            <div className="selector" role="group" aria-label="Dominio">{op.map(([id, t]) => <button key={id} aria-pressed={dom === id} onClick={() => setDom(id)}>{t}</button>)}</div></div>
        </div>
        <div className="planes-lista" aria-live="polite">
          {PLANES_INFO.map((p) => {
            const r = calcular(p.id, dom);
            return (
              <article key={p.id} className={p.id === 'panel' ? 'recomendado' : ''} data-rev="">
                <div className="plan-nombre"><h3>{PLANES[p.id].nombre}</h3><p>{p.para}</p>{p.id === 'panel' && <p><strong>La que más recomendamos</strong></p>}</div>
                <ul>{p.incluye.map((x) => <li key={x}>{x}</li>)}</ul>
                <div className="plan-precio">
                  <p className="cifra" key={r.total}>{soles(r.total)}</p>
                  <p>{r.dominio === 'sin' ? 'Sin dominio ni hosting' : `Con dominio .${r.dominio} y hosting`}<br />3 cuotas: {r.cuotas.map(soles).join(' + ')}<br />Entrega: {PLANES[p.id].entrega}</p>
                  <Link className="boton" href={`/cotizador/?plan=${p.id}&dominio=${r.dominio}`}>Cotizar este plan</Link>
                </div>
              </article>);
          })}
          <article data-rev=""><div className="plan-nombre"><h3>Sistema a medida</h3><p>Para procesos que ninguna plantilla resuelve.</p></div>
            <ul><li>Paneles y plataformas</li><li>Reservas y usuarios</li><li>Automatizaciones e integraciones</li></ul>
            <div className="plan-precio"><p className="cifra">A cotizar</p><p>Según el alcance de tu proyecto</p><Link className="boton" href="/cotizador/?plan=sistema">Contar mi proyecto</Link></div></article>
        </div>
        <p className="nota" data-rev="">El plan con panel siempre incluye dominio y hosting. Mantenimiento: {soles(MANTENIMIENTO)} al mes desde el segundo mes. Renovación de dominio y hosting desde el segundo año: {soles(RENOVACION.com)} con .com o {soles(RENOVACION.pe)} con .pe. Incluye hasta 50 productos; cada 30 más, S/&nbsp;10. No incluye toma de fotos.</p>
      </div>
    </section>
  );
}
