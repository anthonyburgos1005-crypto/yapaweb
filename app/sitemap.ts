import type { MetadataRoute } from 'next';
import { PROYECTOS, SITIO } from '@/lib/sitio';
export const dynamic = 'force-static';
export default function sitemap(): MetadataRoute.Sitemap {
  return ['', 'servicios/', 'proyectos/', ...PROYECTOS.map((p) => `proyectos/${p.id}/`), 'planes/', 'panel-de-ventas/', 'cotizador/', 'nosotros/', 'preguntas/', 'contacto/', 'privacidad/', 'terminos/'].map((r) => ({ url: `${SITIO.url}/${r}` }));
}
