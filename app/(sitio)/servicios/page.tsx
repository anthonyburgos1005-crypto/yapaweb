import Link from 'next/link';
import { Cierre } from '@/components/Bloques';
import { Ventana } from '@/components/Ventana';
import { BASE } from '@/lib/base';
import { meta } from '@/lib/meta';
import { PROYECTOS, SERVICIOS, wa } from '@/lib/sitio';
export const metadata = meta('Servicios de diseño y desarrollo web en Perú | Yapaweb', 'Páginas web, tiendas virtuales, sistemas a medida, automatización, marca y mantenimiento para negocios peruanos.', '/servicios/');
export default function P() {
  return (<div className="sin-hero"><header className="portada marco"><h1>Todo lo que hacemos por tu negocio</h1><p>Empieza por lo que necesitas hoy. Lo demás lo sumas cuando te haga falta.</p></header>
    {SERVICIOS.map((s) => { const p = PROYECTOS.find((x) => x.id === s.captura); return (
      <section key={s.id} id={s.id} className={`servicio marco${p ? ' con-foto' : ''}`} aria-labelledby={`s-${s.id}`}>
        <div><h2 id={`s-${s.id}`} data-rev="">{s.t}</h2><p className="grande" data-rev="">{s.d}</p><p data-rev=""><strong>{s.precio}</strong></p>
          <div className="acciones" data-rev=""><a className="boton lima" href={wa(`Hola, Yapaweb. ${s.cta} para mi negocio.`)} target="_blank" rel="noopener">{s.cta}</a>{s.id === 'tiendas' && <Link className="boton tono" href="/panel-de-ventas/">Probar el panel</Link>}</div></div>
        <ul data-rev="">{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
        {p && <Link className="lamina" data-rev="" href={`/proyectos/${p.id}/`} style={{ background: p.fondo }} aria-label={`Ver ${p.nombre}`}><Ventana url={p.visible}><img src={`${BASE}/proyectos/${p.id}-escritorio.webp`} alt={`Página de ${p.nombre}`} width={1200} height={750} loading="lazy" /></Ventana></Link>}
      </section>); })}<Cierre /></div>);
}
