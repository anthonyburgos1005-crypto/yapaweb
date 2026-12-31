import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { SITIO } from '@/lib/sitio';

export const metadata: Metadata = { metadataBase: new URL(SITIO.url), applicationName: 'Yapaweb', formatDetection: { telephone: false } };
export const viewport: Viewport = { themeColor: '#4B1024', colorScheme: 'light' };
const negocio = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: 'Yapaweb', url: SITIO.url, slogan: SITIO.lema, telephone: `+${SITIO.whatsapp}`, areaServed: { '@type': 'Country', name: 'Perú' }, founder: { '@type': 'Person', name: SITIO.responsable }, priceRange: 'S/ 300 - S/ 732', image: `${SITIO.url}/og.png`, address: { '@type': 'PostalAddress', addressLocality: 'Moquegua', addressCountry: 'PE' } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" className={GeistSans.variable} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(negocio) }} /></head>
      <body>{children}</body>
    </html>);
}
