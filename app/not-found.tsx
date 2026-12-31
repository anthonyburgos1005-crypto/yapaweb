import Link from 'next/link';
import { Marco } from '@/components/Marco';
export default function N() { return (<Marco><section className="contacto marco sin-hero"><div><h1>Esta página no existe</h1><p className="grande">Puede que el enlace haya cambiado.</p><div className="acciones"><Link className="boton lima" href="/">Volver al inicio</Link><Link className="boton tono" href="/proyectos/">Ver proyectos</Link></div></div></section></Marco>); }
