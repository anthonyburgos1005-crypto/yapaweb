import Link from 'next/link';
import { meta } from '@/lib/meta';
import { SALUDO, SITIO, wa } from '@/lib/sitio';
export const metadata = meta('Contacto | Yapaweb', 'Escríbenos por WhatsApp al 961 065 539 y cuéntanos qué necesita tu negocio.', '/contacto/');
const m = [['Quiero una página web', 'Hola, Yapaweb. Quiero una página web para mi negocio.'], ['Quiero una tienda virtual', 'Hola, Yapaweb. Quiero una tienda virtual para vender mis productos.'], ['Ya tengo una web y quiero mejorarla', 'Hola, Yapaweb. Ya tengo una página web y quiero mejorarla.'], ['Necesito un sistema a medida', 'Hola, Yapaweb. Necesito un sistema a medida para mi negocio.']];
export default function P() {
  return (<div className="sin-hero"><section className="contacto marco"><div><h1>Hablemos de tu negocio</h1><p className="grande">Escríbenos por WhatsApp y te respondemos personalmente.</p><a className="numero" href={wa(SALUDO)} target="_blank" rel="noopener">{SITIO.whatsappVisible}</a>
    {SITIO.correo && <p><a className="enlace" href={`mailto:${SITIO.correo}`}>{SITIO.correo}</a></p>}<p>Moquegua, Perú. Atendemos en línea a todo el país.</p></div>
    <div className="atajos"><h2>¿Qué necesitas?</h2>{m.map(([t, x]) => <a key={t} href={wa(x)} target="_blank" rel="noopener">{t}</a>)}<Link href="/cotizador/">Prefiero calcular mi precio</Link></div></section></div>);
}
