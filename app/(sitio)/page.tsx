import Link from 'next/link';
import { Cierre, Preguntas, ServiciosResumen } from '@/components/Bloques';
import { Hero } from '@/components/Hero';
import { ModeloPanel } from '@/components/ModeloPanel';
import { Pasos } from '@/components/Pasos';
import { Planes } from '@/components/Planes';
import { Trabajos } from '@/components/Trabajos';
import { Yapa } from '@/components/Yapa';
import { meta } from '@/lib/meta';
export const metadata = meta('Yapaweb | Páginas web y tiendas virtuales en Moquegua, Perú', 'Páginas web desde S/ 300 y tiendas virtuales desde S/ 450, en 3 cuotas. Ves un boceto antes de pagar. Moquegua y todo el Perú.', '/');
export default function Inicio() {
  return (<><Hero /><Planes /><Pasos />
    <section className="prueba" aria-labelledby="t-prueba"><div className="marco"><div className="trabajos-cab"><h2 id="t-prueba" data-rev="">Prueba el panel de ventas</h2><p data-rev="">Es la pantalla privada donde controlas ventas, pedidos y stock. Tócala: los datos son inventados. <Link className="enlace" href="/panel-de-ventas/">Conocer más del panel</Link></p></div><ModeloPanel /></div></section>
    <Trabajos /><Yapa /><ServiciosResumen /><Preguntas /><Cierre /></>);
}
