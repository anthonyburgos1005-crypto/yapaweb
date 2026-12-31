'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { PROYECTOS, SALUDO, wa } from '@/lib/sitio';

export const Anio = () => <span suppressHydrationWarning>{new Date().getFullYear()}</span>;

/** Muestra cada bloque [data-rev] cuando entra en pantalla. */
export function Aparecer() {
  const ruta = usePathname();
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('[data-rev]:not(.visto)')];
    const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('visto'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    els.forEach((el) => {
      const hermanos = [...(el.parentElement?.children ?? [])].filter((h) => h.hasAttribute('data-rev'));
      el.style.setProperty('--i', String(Math.min(hermanos.indexOf(el), 6))); io.observe(el);
    });
    return () => io.disconnect();
  }, [ruta]);
  return null;
}

export function WhatsAppFlotante() {
  const ruta = usePathname();
  const p = PROYECTOS.find((x) => ruta.includes(x.id));
  const texto = p ? `Hola, Yapaweb. Vi el proyecto ${p.nombre} y quiero una web así para mi negocio.`
    : ruta.startsWith('/planes') ? 'Hola, Yapaweb. Estoy viendo los planes y quisiera ayuda para elegir uno.'
    : ruta.startsWith('/servicios') ? 'Hola, Yapaweb. Quisiera información sobre sus servicios.' : SALUDO;
  if (ruta.startsWith('/cotizador')) return null;
  return (
    <a className="wa" href={wa(texto)} target="_blank" rel="noopener" aria-label="Escribir por WhatsApp">
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.300-1.200l-.3-.2-3.100.8.8-3-.2-.3A8.200 8.200 0 1 1 12 20.200Zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.700.7 2.300.8 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.1-.3-.2-.8-.4Z" /></svg>
    </a>
  );
}
