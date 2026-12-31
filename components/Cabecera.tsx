'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { MENU } from '@/lib/sitio';
import { Logo } from './Logo';
import { Flecha } from './Flecha';

export function Cabecera() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const [bajo, setBajo] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => setAbierto(false), [ruta]);
  useEffect(() => {
    const f = () => setBajo(window.scrollY > 24);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('sin-scroll', abierto);
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAbierto(false); boton.current?.focus(); } };
    if (abierto) window.addEventListener('keydown', tecla);
    return () => { window.removeEventListener('keydown', tecla); document.documentElement.classList.remove('sin-scroll'); };
  }, [abierto]);
  return (
    <header className={`cabecera${bajo || abierto ? ' con-fondo' : ''}`}>
      <Link href="/" className="marca" aria-label="Yapaweb, ir al inicio"><Logo /></Link>
      <nav id="menu" className={abierto ? 'abierto' : ''} aria-label="Principal">
        <Link href="/" className="solo-movil" aria-current={ruta === '/' ? 'page' : undefined} onClick={() => setAbierto(false)}>Inicio</Link>
        {MENU.map((m) => <Link key={m.h} href={m.h} aria-current={ruta.startsWith(m.h) ? 'page' : undefined} onClick={() => setAbierto(false)}>{m.t}</Link>)}
        <Link href="/cotizador/" className="boton lima" onClick={() => setAbierto(false)}>Calcular mi precio <Flecha /></Link>
      </nav>
      <button ref={boton} className="menu-boton" aria-expanded={abierto} aria-controls="menu" onClick={() => setAbierto(!abierto)}>{abierto ? 'Cerrar' : 'Menú'}</button>
    </header>
  );
}
