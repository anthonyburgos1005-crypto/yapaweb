import { Cierre, Preguntas } from '@/components/Bloques';
import { Comparar } from '@/components/Comparar';
import { Planes } from '@/components/Planes';
import { meta } from '@/lib/meta';
export const metadata = meta('Planes y precios de páginas web | Yapaweb', 'Página web desde S/ 300, tienda virtual desde S/ 450 y tienda con panel de ventas a S/ 680. En 3 cuotas sin intereses.', '/planes/');
export default function P() { return (<div className="sin-hero"><Planes titulo="Planes y precios" como="h1" /><Comparar /><Preguntas cuantas={6} /><Cierre titulo="¿No sabes cuál elegir?" texto="Escríbenos qué vendes y te decimos qué plan te alcanza, sin compromiso." /></div>); }
