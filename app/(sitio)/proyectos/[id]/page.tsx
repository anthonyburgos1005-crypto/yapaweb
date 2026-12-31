import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Flecha } from '@/components/Flecha';
import { Visor } from '@/components/Visor';
import { BASE } from '@/lib/base';
import { meta } from '@/lib/meta';
import { PROYECTOS } from '@/lib/sitio';
type Q = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PROYECTOS.map(({ id }) => ({ id }));
export async function generateMetadata({ params }: Q) {
  const { id } = await params;
  const p = PROYECTOS.find((x) => x.id === id);
  if (!p) return {};
  return meta(`${p.nombre}: página web | Yapaweb`, p.resumen, `/proyectos/${id}/`, `/proyectos/${id}-escritorio.webp`);
}
export default async function P({ params }: Q) {
  const { id } = await params; const i = PROYECTOS.findIndex((x) => x.id === id); if (i < 0) notFound();
  const p = PROYECTOS[i], s = PROYECTOS[(i + 1) % PROYECTOS.length];
  return (<div className="sin-hero proyecto"><header className="portada marco"><h1>{p.nombre}</h1><div><p><strong>{p.sector}, {p.ciudad}.</strong> {p.resumen}</p>
      <div className="acciones"><a className="boton lima" href={p.url} target="_blank" rel="noopener">Visitar página web <Flecha /></a><Link className="boton tono" href={`/cotizador/?plan=${p.plan}&como=${p.id}`}>Quiero una web como esta</Link></div></div></header>
    <Visor p={p} />
    <section className="caso marco" aria-labelledby="t-caso"><div><h2 id="t-caso" data-rev="">Qué resuelve</h2><p className="grande" data-rev="">{p.reto}</p></div>
      <dl>{p.detalle.map((d) => <div key={d.t} data-rev=""><dt>{d.t}</dt><dd>{d.d}</dd></div>)}</dl></section>
    <section className="siguiente" style={{ background: s.fondo }} aria-labelledby="t-sig"><Link href={`/proyectos/${s.id}/`} className={`marco${s.id === 'hoteles-sagitario' ? '' : ' oscuro'}`}><h2 id="t-sig">Siguiente: {s.nombre}</h2><Ventanita id={s.id} nombre={s.nombre} /></Link></section></div>);
}
function Ventanita({ id, nombre }: { id: string; nombre: string }) { return <img src={`${BASE}/proyectos/${id}-escritorio.webp`} alt={`Portada de ${nombre}`} width={1200} height={750} loading="lazy" />; }
