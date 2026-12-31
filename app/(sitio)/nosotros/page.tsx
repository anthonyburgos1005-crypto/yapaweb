import { Cierre } from '@/components/Bloques';
import { Proceso } from '@/components/Proceso';
import { BASE } from '@/lib/base';
import { meta } from '@/lib/meta';
import { SITIO } from '@/lib/sitio';
export const metadata = meta('Nosotros | Yapaweb, estudio digital en Moquegua', 'Yapaweb es un estudio digital independiente de Moquegua. Hacemos webs para negocios peruanos y siempre damos una yapa.', '/nosotros/');
const ideas = [['Trato directo', 'Hablas con quien construye tu página, por WhatsApp y sin intermediarios.'], ['Primero el boceto', 'Ves cómo va a quedar antes de pagar. Si no te convence, no pagas.'], ['Precios a la vista', 'Lo que cuesta, lo que incluye y lo que no incluye está escrito desde el inicio.'], ['Hecha para tu negocio', 'Un hotel no vende como una joyería. Por eso ninguna de nuestras webs se parece a otra.']];
export default function P() {
  return (<div className="sin-hero"><header className="portada marco"><h1>Un estudio que siempre da la yapa</h1><p>Yapaweb es un estudio digital independiente de Moquegua. Trabajamos en línea con negocios de todo el Perú.</p></header>
    <section className="nosotros marco" aria-labelledby="t-nombre"><img data-rev="" src={`${BASE}/proyectos/la-gran-alameda-escritorio.webp`} alt="Página de La Gran Alameda, restaurante y salón de eventos en Moquegua" width={1200} height={750} />
      <div><h2 id="t-nombre" data-rev="">De dónde viene el nombre</h2><p className="grande" data-rev="">En el mercado, la yapa es ese poquito más que te dan cuando vuelves donde tu casera.</p><p data-rev="">No es un descuento ni una promoción: es una forma de decir gracias y de cuidar a quien confía en ti. Así trabajamos cada proyecto. {SITIO.responsable} dirige el estudio y te acompaña desde la primera conversación.</p></div></section>
    <section className="caso marco" aria-labelledby="t-ideas"><div><h2 id="t-ideas" data-rev="">Cómo trabajamos</h2><p className="grande" data-rev="">Cuatro reglas que cumplimos con todos.</p></div><dl>{ideas.map(([t, d]) => <div key={t} data-rev=""><dt>{t}</dt><dd>{d}</dd></div>)}</dl></section><Proceso /><Cierre /></div>);
}
