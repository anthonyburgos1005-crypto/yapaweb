import Link from 'next/link';
import { PREGUNTAS, SERVICIOS, SITIO, MENU, wa, SALUDO } from '@/lib/sitio';
import { BASE } from '@/lib/base';
import { CONECTADO, DEMO } from '@/lib/conexion';
import { Flecha } from './Flecha';
import { Logo } from './Logo';
import { Anio } from './Efectos';

export function ServiciosResumen() {
  return (
    <section className="servicios marco" aria-labelledby="t-servicios">
      <div className="servicios-cab"><h2 id="t-servicios" data-rev="">También hacemos</h2><p data-rev="">Si ya tienes web o necesitas algo más, esto lo vemos aparte.</p></div>
      <ul>{SERVICIOS.filter((s) => !['web', 'tiendas'].includes(s.id)).map((s) => (
        <li key={s.id} data-rev=""><Link href={`/servicios/#${s.id}`}><h3>{s.t}</h3><p>{s.d}</p><span>{s.precio}</span></Link></li>))}</ul>
    </section>);
}
export function Preguntas({ cuantas = 6, como: H = 'h2' }: { cuantas?: number; como?: 'h1' | 'h2' }) {
  return (
    <section className="preguntas marco" aria-labelledby="t-preguntas">
      <H id="t-preguntas" data-rev="">Preguntas frecuentes</H>
      <div>{PREGUNTAS.slice(0, cuantas).map((q) => <details key={q.p} data-rev=""><summary>{q.p}<i aria-hidden="true" /></summary><p>{q.r}</p></details>)}
        {cuantas < PREGUNTAS.length && <p data-rev=""><Link className="enlace" href="/preguntas/">Ver todas las preguntas</Link></p>}</div>
    </section>);
}
export function Cierre({ titulo = 'Cuéntanos qué vende tu negocio', texto = 'Te respondemos por WhatsApp y te mostramos un boceto antes de que pagues.' }) {
  return (
    <section className="cierre" aria-labelledby="t-cierre">
      <div className="marco"><div><h2 id="t-cierre" data-rev="">{titulo}</h2><p data-rev="">{texto}</p>
        <div className="acciones" data-rev=""><Link className="boton sol" href="/cotizador/">Calcular mi precio <Flecha /></Link><a className="boton blanco" href={wa(SALUDO)} target="_blank" rel="noopener">Escribir por WhatsApp</a></div></div>
        <div className="cierre-fotos" aria-hidden="true">{['la-gran-alameda', 'suplementos-mqg', 'silvia-salas'].map((p) => <img key={p} data-rev="" src={`${BASE}/proyectos/${p}-movil.webp`} alt="" width={585} height={1266} loading="lazy" />)}</div></div>
    </section>);
}
export function Pie() {
  return (
    <footer className="pie"><div className="marco">
      <div className="pie-columnas">
        <div><p><strong>{SITIO.lema}</strong></p><p>Diseñado y desarrollado con tecnología, creatividad y una buena yapa.</p></div>
        <nav aria-label="Pie de página"><ul>{MENU.map((m) => <li key={m.h}><Link href={m.h}>{m.t}</Link></li>)}</ul></nav>
        <ul><li><Link href="/cotizador/">Cotizador</Link></li><li><Link href="/preguntas/">Preguntas frecuentes</Link></li><li><Link href="/privacidad/">Política de privacidad</Link></li><li><Link href="/terminos/">Términos y condiciones</Link></li>{(CONECTADO || DEMO) && <li><a href={`${BASE}/panel/`}>Área de clientes</a></li>}</ul>
        <ul><li><a href={wa(SALUDO)} target="_blank" rel="noopener">WhatsApp {SITIO.whatsappVisible}</a></li>{SITIO.correo && <li><a href={`mailto:${SITIO.correo}`}>{SITIO.correo}</a></li>}{SITIO.redes.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener">{r.nombre}</a></li>)}<li>Hecho en Perú</li></ul>
      </div>
      <Logo className="pie-logo" />
      <p className="legal">© <Anio /> Yapaweb. Las capturas pertenecen a los sitios de cada proyecto.</p>
    </div></footer>);
}
