import Link from 'next/link';
import { Cierre } from '@/components/Bloques';
import { Flecha } from '@/components/Flecha';
import { Ventana } from '@/components/Ventana';
import { BASE } from '@/lib/base';
import { meta } from '@/lib/meta';
import { PROYECTOS } from '@/lib/sitio';
export const metadata = meta('Proyectos: páginas web hechas en Moquegua | Yapaweb', 'Hoteles Sagitario, Silvia Salas Joyería, Suplementos MQG y La Gran Alameda: cuatro sitios publicados que puedes visitar.', '/proyectos/');
export default function P() {
  return (<div className="sin-hero"><header className="portada marco"><h1>Webs que ya hicimos</h1><p>Cuatro negocios y cuatro webs distintas. Todas están en internet: entra y pruébalas.</p></header>
    <div className="galeria marco">{PROYECTOS.map((x) => (
      <article key={x.id} data-rev=""><Link href={`/proyectos/${x.id}/`} className="lamina" style={{ background: x.fondo }} aria-label={`Ver el proyecto ${x.nombre}`}>
        <Ventana url={x.visible}><img src={`${BASE}/proyectos/${x.id}-escritorio.webp`} alt={`Portada de ${x.nombre} en computadora`} width={1200} height={750} /></Ventana>
        <Ventana url="" className="telefono"><img src={`${BASE}/proyectos/${x.id}-movil.webp`} alt={`Portada de ${x.nombre} en celular`} width={585} height={1266} /></Ventana></Link>
        <h2>{x.nombre}</h2><p><strong>{x.sector}, {x.ciudad}.</strong> {x.resumen}</p>
        <div className="acciones"><Link className="boton lima" href={`/proyectos/${x.id}/`}>Ver proyecto</Link><a className="boton tono" href={x.url} target="_blank" rel="noopener">Visitar página <Flecha /></a></div></article>))}</div><Cierre /></div>);
}
