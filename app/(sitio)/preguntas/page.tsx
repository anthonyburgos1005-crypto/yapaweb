import { Cierre, Preguntas } from '@/components/Bloques';
import { meta } from '@/lib/meta';
import { PREGUNTAS } from '@/lib/sitio';
export const metadata = meta('Preguntas frecuentes | Yapaweb', 'Precios, cuotas, plazos, dominio y fotos: lo que conviene saber antes de encargar tu página web.', '/preguntas/');
const datos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: PREGUNTAS.map((q) => ({ '@type': 'Question', name: q.p, acceptedAnswer: { '@type': 'Answer', text: q.r } })) };
export default function P() { return (<div className="sin-hero"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datos) }} /><Preguntas cuantas={99} como="h1" /><Cierre titulo="¿Te quedó otra duda?" /></div>); }
