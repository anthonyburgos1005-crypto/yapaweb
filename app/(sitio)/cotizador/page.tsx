import { Cotizador } from '@/components/Cotizador';
import { meta } from '@/lib/meta';
export const metadata = meta('Cotizador: cuánto cuesta tu página web | Yapaweb', 'Calcula en un minuto el precio de tu página o tienda virtual, con dominio, productos y 3 cuotas.', '/cotizador/');
export default function P() { return (<div className="sin-hero"><header className="portada corta marco"><h1>Calcula el precio de tu web</h1><p>Responde cuatro preguntas cortas. El precio cambia mientras eliges.</p></header><Cotizador /></div>); }
