import type { Metadata } from 'next';
export const meta = (title: string, description: string, ruta: string, imagen = '/og.png'): Metadata => ({
  title, description, alternates: { canonical: ruta },
  openGraph: { title, description, url: ruta, images: [{ url: imagen }], locale: 'es_PE', type: 'website', siteName: 'Yapaweb' },
  twitter: { card: 'summary_large_image', title, description, images: [imagen] },
});
